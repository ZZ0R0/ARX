//! An isolated encrypted document per workspace. Never feed into reports, logs or recommendations.
use super::{Result, Store, db, invalid, workspace};
use argon2::{Algorithm, Argon2, Params, Version};
use arx_contracts::WorkspaceId;
use chacha20poly1305::{
    KeyInit, XChaCha20Poly1305, XNonce,
    aead::{Aead, Payload},
};
use rusqlite::{Connection, OptionalExtension, TransactionBehavior, params};
use serde::Serialize;
use std::sync::Mutex;
use zeroize::Zeroizing;

const MAX_BODY: usize = 1024 * 1024;
const MAX_REVISION: i64 = 2_147_483_647;
// One memory-hard operation at a time, even across IPC callers.
static KDF: Mutex<()> = Mutex::new(());
#[derive(Serialize)]
pub struct PrivateNote {
    pub revision: i64,
    pub body: String,
}
struct Envelope {
    revision: i64,
    format: i64,
    salt: Vec<u8>,
    nonce: Vec<u8>,
    ciphertext: Vec<u8>,
}
fn read(c: &Connection, w: WorkspaceId) -> Result<Option<Envelope>> {
    c.query_row(
        "SELECT revision,format,salt,nonce,ciphertext FROM private_notes WHERE workspace_id=?1",
        [w.to_string()],
        |r| {
            Ok(Envelope {
                revision: r.get(0)?,
                format: r.get(1)?,
                salt: r.get(2)?,
                nonce: r.get(3)?,
                ciphertext: r.get(4)?,
            })
        },
    )
    .optional()
    .map_err(db)
}
fn cipher(passphrase: &str, salt: &[u8]) -> Result<XChaCha20Poly1305> {
    if !(1..=1024).contains(&passphrase.len()) || salt.len() != 16 {
        return Err(invalid("Invalid private note parameters"));
    }
    let params =
        Params::new(65536, 3, 1, Some(32)).map_err(|_| invalid("Invalid KDF configuration"))?;
    let mut key = Zeroizing::new([0u8; 32]);
    Argon2::new(Algorithm::Argon2id, Version::V0x13, params)
        .hash_password_into(passphrase.as_bytes(), salt, &mut key[..])
        .map_err(|_| invalid("Key derivation failed"))?;
    XChaCha20Poly1305::new_from_slice(&key[..]).map_err(|_| invalid("Invalid encryption key"))
}
fn aad(w: WorkspaceId, revision: i64) -> String {
    format!("arx.private-note.v1|{}|{}", w, revision)
}
fn decrypt(w: WorkspaceId, e: &Envelope, passphrase: &str) -> Result<Zeroizing<Vec<u8>>> {
    if e.format != 1
        || !(1..=MAX_REVISION).contains(&e.revision)
        || e.nonce.len() != 24
        || !(16..=MAX_BODY + 16).contains(&e.ciphertext.len())
    {
        return Err(invalid("Invalid encrypted note format"));
    }
    let context = aad(w, e.revision);
    let plain = cipher(passphrase, &e.salt)?
        .decrypt(
            XNonce::from_slice(&e.nonce),
            Payload {
                msg: &e.ciphertext,
                aad: context.as_bytes(),
            },
        )
        .map_err(|_| invalid("Incorrect passphrase or damaged private note"))?;
    Ok(Zeroizing::new(plain))
}
impl Store {
    pub fn private_note_revision(&self, w: WorkspaceId) -> Result<i64> {
        let c = self.connection()?;
        workspace(&c, w)?;
        Ok(c.query_row(
            "SELECT revision FROM private_notes WHERE workspace_id=?1",
            [w.to_string()],
            |r| r.get(0),
        )
        .optional()
        .map_err(db)?
        .unwrap_or(0))
    }
    pub fn open_private_note(&self, w: WorkspaceId, passphrase: String) -> Result<PrivateNote> {
        let passphrase = Zeroizing::new(passphrase);
        let _guard = KDF
            .try_lock()
            .map_err(|_| invalid("Another private note operation is in progress"))?;
        let c = self.connection()?;
        workspace(&c, w)?;
        let e = read(&c, w)?.ok_or_else(|| invalid("No saved private note"))?;
        let plain = decrypt(w, &e, &passphrase)?;
        let body = std::str::from_utf8(&plain)
            .map_err(|_| invalid("Invalid private note text"))?
            .to_owned();
        Ok(PrivateNote {
            revision: e.revision,
            body,
        })
    }
    pub fn save_private_note(
        &self,
        w: WorkspaceId,
        expected: i64,
        passphrase: String,
        body: String,
    ) -> Result<i64> {
        let passphrase = Zeroizing::new(passphrase);
        let body = Zeroizing::new(body);
        if !(0..MAX_REVISION).contains(&expected)
            || !(12..=1024).contains(&passphrase.len())
            || body.len() > MAX_BODY
        {
            return Err(invalid(
                "Use a passphrase of at least 12 bytes and a note no larger than 1 MiB",
            ));
        }
        let _guard = KDF
            .try_lock()
            .map_err(|_| invalid("Another private note operation is in progress"))?;
        let mut c = self.connection()?;
        workspace(&c, w)?;
        let existing = read(&c, w)?;
        if existing.as_ref().map(|e| e.revision).unwrap_or(0) != expected {
            return Err(invalid(
                "Private note changed. Lock and reopen it before retrying",
            ));
        }
        // Authenticate before replacement, including an empty replacement. No password reset bypass.
        if let Some(ref e) = existing {
            let _plain = decrypt(w, e, &passphrase)?;
        }
        let revision = expected + 1;
        let mut salt = [0u8; 16];
        let mut nonce = [0u8; 24];
        getrandom::getrandom(&mut salt).map_err(|_| invalid("System randomness unavailable"))?;
        getrandom::getrandom(&mut nonce).map_err(|_| invalid("System randomness unavailable"))?;
        let context = aad(w, revision);
        let ciphertext = cipher(&passphrase, &salt)?
            .encrypt(
                XNonce::from_slice(&nonce),
                Payload {
                    msg: body.as_bytes(),
                    aad: context.as_bytes(),
                },
            )
            .map_err(|_| invalid("Private note encryption failed"))?;
        // Do not hold a write transaction during memory-hard derivation. Compare entire old envelope before publishing.
        let tx = c
            .transaction_with_behavior(TransactionBehavior::Immediate)
            .map_err(db)?;
        workspace(&tx, w)?;
        let now = read(&tx, w)?;
        let same = match (&existing, &now) {
            (None, None) => true,
            (Some(a), Some(b)) => {
                a.revision == b.revision
                    && a.format == b.format
                    && a.salt == b.salt
                    && a.nonce == b.nonce
                    && a.ciphertext == b.ciphertext
            }
            _ => false,
        };
        if !same {
            return Err(invalid(
                "Private note changed. Lock and reopen it before retrying",
            ));
        }
        tx.execute("INSERT INTO private_notes(workspace_id,revision,format,salt,nonce,ciphertext) VALUES(?1,?2,1,?3,?4,?5) ON CONFLICT(workspace_id) DO UPDATE SET revision=excluded.revision,format=excluded.format,salt=excluded.salt,nonce=excluded.nonce,ciphertext=excluded.ciphertext",params![w.to_string(),revision,&salt[..],&nonce[..],ciphertext]).map_err(db)?;
        tx.commit().map_err(db)?;
        Ok(revision)
    }
}
