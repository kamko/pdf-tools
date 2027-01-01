# PDF Tools

PDF Join merges files locally. PDF Sign supports local signing and optional self-hosted requests. See [deployment and Pages migration](DEPLOY.md).

## PDF Join

A bilingual Slovak and English PDF merger that runs entirely in the browser. Files are never uploaded.

Legacy static site: [kamko.github.io/pdf-tools](https://kamko.github.io/pdf-tools/)

## What it does

- Drag and drop multiple PDF files
- Inspect page counts and file sizes
- Reorder by dragging or accessible move buttons
- Merge and download locally
- Clear the queue and release application references automatically after download
- Work without analytics, cookies, localStorage, IndexedDB, an API, or a backend

## Verify the privacy claim

PDF Join ships a restrictive Content Security Policy with `connect-src 'none'`. This prevents `fetch`, XMLHttpRequest, WebSocket, EventSource, and beacon connections. The join page uses no backend routes and uses no persistent browser storage.

To check in a browser:

1. Open Developer Tools and the Network tab.
2. Add PDFs, reorder them, and merge them.
3. No new network request is made after the files are selected.

Browser memory is garbage collected by the browser itself. After a successful download or an explicit clear action, the app removes its references immediately; it cannot promise the exact instant at which the browser reclaims the underlying memory.

## Development

```bash
npm install
npm run dev
```

Validation:

```bash
npm test
npm run build
```

The production build is emitted to `dist/` and can be hosted on any static file host.

## License

MIT

## PDF Sign

The static site supports local PNG or drawn signatures. PDF Join retains its separate offline policy. To enable requests, serve the built site from this repository with Node 24 and a single server process:

1. Run `npm ci` and `npm run build`.
2. Set `OWNER_KEY` to a private random value (at least 24 characters). Run `npm start`. Default listener is 127.0.0.1:8080. Open the site through an HTTPS reverse proxy accessible from both devices and allow 20 MB uploads. Never send the owner key to signers.
3. Select Sign PDF, choose the page, move the field and adjust its width. Sign locally or select one of the following options.

**Offline sign** stores the original and signed PDF on the server for the selected 1–30 days from creation. Share the link manually. The recipient can review and sign without an account while the sender is offline. Anyone with the link can sign once. Return to Sign PDF and load requests with the owner key to download or delete the result. Expired entries are inaccessible and cleanup runs every minute while the server is running.

**Online sign** keeps the PDF on the desktop. Keep the tab open and scan the QR code. Only a PNG goes through server memory, for up to five minutes plus the cleanup interval. Reloading the desktop page loses the session. Restarting the server clears transfers.

SQLite metadata and local files live in `DATA_DIR` (default `./data`). Keep this directory private and outside dist. To use a private S3 or Backblaze B2 bucket, set `S3_BUCKET`, `S3_ENDPOINT`, `AWS_REGION`, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`. Grant GetObject, PutObject and DeleteObject. Keep storage configuration stable while requests exist. Configure lifecycle rules for historical object versions and backups separately.

Single-owner utility, one field per request. A signature is a visible image. There is no identity verification or certificate signing. Use trusted PDFs and protect access at the reverse proxy.
