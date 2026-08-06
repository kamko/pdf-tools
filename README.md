# PDF Spojka

A bilingual Slovak and English PDF merger that runs entirely in the browser. Files are never uploaded.

Live app: [kamko.github.io/pdf-spojka](https://kamko.github.io/pdf-spojka/)

## What it does

- Drag and drop multiple PDF files
- Inspect page counts and file sizes
- Reorder by dragging or accessible move buttons
- Merge and download locally
- Clear the queue and release application references automatically after download
- Work without analytics, cookies, localStorage, IndexedDB, an API, or a backend

## Verify the privacy claim

The application ships a restrictive Content Security Policy with `connect-src 'none'`. This prevents `fetch`, XMLHttpRequest, WebSocket, EventSource, and beacon connections. The app has no backend routes and uses no persistent browser storage.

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
