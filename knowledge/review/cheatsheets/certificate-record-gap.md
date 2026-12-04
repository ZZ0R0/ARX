# Collect reviewed certificate metadata

- Select exact endpoint.
- Import a local certificate excerpt.
- Review source, facts and uncertainty.
- Confirm before saving.
- Check the replacement interpretation task.
- Never equate missing evidence with vulnerability.

## Local inspection

Select a public PEM certificate file in the metadata adapter. ARX invokes the fixed local OpenSSL reader and prepares the dates and fingerprint for review. The optional implicit TLS handshake template is available only for explicit TLS protocol labels over TCP. Without SNI, it may show the default certificate. FTPS is not assumed to be implicit. No chain or trust decision is made.
