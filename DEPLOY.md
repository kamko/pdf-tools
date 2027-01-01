# Move PDF Tools from Pages to a single Docker host

Use a dedicated hostname with HTTPS at the site root. The host needs Docker Compose, persistent storage and a reverse proxy. The old Pages URL has no custom domain. No server-side user data needs migration from Pages.

1. Check out the reviewed commit on the host. Create a private .env file once, for example on Linux with `(umask 077; set -C; echo "OWNER_KEY=$(openssl rand -hex 32)" > .env)`. Keep this key in a password manager. Only the owner needs it.
2. Choose local files (default) or set the private B2/S3 variables in [README](README.md#pdf-sign) before uploading any real document. SQLite always needs the pdf-data volume. Back up the volume and bucket consistently and apply matching retention to backups.
3. Run `docker compose up -d --build` and check `docker compose ps`. The app listens on loopback port 8080. Set PDF_PORT if occupied. Keep one replica for SQLite and in-memory transfers.
4. Point DNS at the server. Terminate TLS at the proxy, forward the whole origin to 127.0.0.1:8080, preserve Authorization and X-* headers, allow 20 MiB bodies, and avoid caching or logging document bodies and credentials. Example Caddy configuration:

```
pdf.example.org {
    reverse_proxy 127.0.0.1:8080
}
```

5. Verify the public URL on a real phone. Merge two sample PDFs locally. Create a one-day request, close the sender tab, sign in a separate browser, then reload requests and download. Verify the used link fails. Test QR transfer and delete the test request.
6. Only after verification, update the repository website and published links. The PR stops future Pages deployments. The last Pages site remains until unpublished. Either publish a temporary link to the new origin on Pages before retiring it, or unpublish it under repository Settings > Pages. The github.io address itself cannot be moved via your DNS.
7. For updates, pull the next reviewed commit and repeat the Compose command. Roll back by rebuilding the previous working commit against compatible backed-up data. Never use `down -v` for routine updates. If signup links are outstanding, keep the same hostname and storage. Restarting clears online transfers.
