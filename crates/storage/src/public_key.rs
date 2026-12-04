//! Offline inspection of one OpenSSH public key. No private material or network access.
use super::{Result, invalid};
use base64::{
    Engine as _,
    engine::general_purpose::{STANDARD, STANDARD_NO_PAD},
};
use sha2::{Digest, Sha256};

fn field<'a>(input: &mut &'a [u8]) -> Option<&'a [u8]> {
    let n = u32::from_be_bytes((*input).get(..4)?.try_into().ok()?) as usize;
    let rest = (*input).get(4..)?;
    let result = rest.get(..n)?;
    *input = rest.get(n..)?;
    Some(result)
}

// RFC 4251 positive canonical mpint; only report structural bit length.
fn positive_bits(value: &[u8]) -> Option<usize> {
    let first = *value.first()?;
    let magnitude = if first == 0 {
        let next = *value.get(1)?;
        if next & 0x80 == 0 {
            return None;
        }
        &value[1..]
    } else {
        if first & 0x80 != 0 {
            return None;
        }
        value
    };
    Some(
        magnitude
            .len()
            .checked_mul(8)?
            .checked_sub(magnitude[0].leading_zeros() as usize)?,
    )
}

pub fn inspect_ssh_public_key(raw: &str) -> Result<String> {
    if raw.len() > 16384 || raw.contains('\0') {
        return Err(invalid("Provide one public OpenSSH key up to 16 KiB"));
    }
    let line = raw.trim();
    if (line.contains('\r') || line.contains('\n'))
        || line.chars().any(|c| c.is_control() && c != '\t')
    {
        return Err(invalid("Expected one public key line"));
    }
    let mut tokens = line.split_ascii_whitespace();
    let algorithm = tokens
        .next()
        .ok_or_else(|| invalid("Missing public key algorithm"))?;
    if !matches!(
        algorithm,
        "ssh-ed25519"
            | "ssh-rsa"
            | "ecdsa-sha2-nistp256"
            | "ecdsa-sha2-nistp384"
            | "ecdsa-sha2-nistp521"
    ) {
        return Err(invalid(
            "Unsupported public key type; no private keys, authorized_keys options or certificates",
        ));
    }
    let encoded = tokens
        .next()
        .ok_or_else(|| invalid("Missing public key blob"))?;
    let blob = STANDARD
        .decode(encoded)
        .or_else(|_| STANDARD_NO_PAD.decode(encoded))
        .map_err(|_| invalid("Invalid public key base64"))?;
    if blob.len() > 8192 {
        return Err(invalid("Public key blob exceeds 8 KiB"));
    }
    let mut wire = blob.as_slice();
    if field(&mut wire) != Some(algorithm.as_bytes()) {
        return Err(invalid("Public key algorithm mismatch"));
    }
    let invalid_blob = || invalid("Invalid or unsupported public key structure");
    let (bits, label) = match algorithm {
        "ssh-ed25519" => {
            if field(&mut wire).ok_or_else(invalid_blob)?.len() != 32 {
                return Err(invalid_blob());
            }
            (256, "ED25519")
        }
        "ssh-rsa" => {
            let exponent = positive_bits(field(&mut wire).ok_or_else(invalid_blob)?)
                .ok_or_else(invalid_blob)?;
            let modulus = positive_bits(field(&mut wire).ok_or_else(invalid_blob)?)
                .ok_or_else(invalid_blob)?;
            if exponent < 2 || exponent > modulus || !(512..=16384).contains(&modulus) {
                return Err(invalid_blob());
            }
            (modulus, "RSA")
        }
        _ => {
            let (curve, bits, point_len) = match algorithm {
                "ecdsa-sha2-nistp256" => ("nistp256", 256, 65),
                "ecdsa-sha2-nistp384" => ("nistp384", 384, 97),
                "ecdsa-sha2-nistp521" => ("nistp521", 521, 133),
                _ => return Err(invalid_blob()),
            };
            if field(&mut wire) != Some(curve.as_bytes()) {
                return Err(invalid_blob());
            }
            let point = field(&mut wire).ok_or_else(invalid_blob)?;
            if point.len() != point_len || point.first() != Some(&4) {
                return Err(invalid_blob());
            }
            (bits, "ECDSA")
        }
    };
    if !wire.is_empty() {
        return Err(invalid_blob());
    }
    let digest = STANDARD_NO_PAD.encode(Sha256::digest(&blob));
    // OpenSSH-compatible fingerprint summary; do not retain the public blob or comment.
    Ok(format!("{bits} SHA256:{digest} ({label})"))
}
