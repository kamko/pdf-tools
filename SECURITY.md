# Security policy

The local-only guarantees below apply to PDF Join. See [PDF Sign](README.md#pdf-sign) for the separate signing workflow, optional server, and retention limits.


## Privacy boundary

PDF Join is a static client-side application. It has no backend, upload endpoint, analytics, remote fonts, or persistent document storage. The browser Content Security Policy blocks network connection APIs with `connect-src 'none'`.

After a successful download or an explicit clear action, the application removes its references to source files and revokes generated object URLs. The browser controls the exact timing of memory reclamation.

## Reporting a vulnerability

Please report security issues privately through GitHub's security advisory feature for this repository. Do not attach real private documents. A minimal synthetic PDF and reproduction steps are sufficient.
