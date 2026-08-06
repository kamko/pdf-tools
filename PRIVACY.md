# Privacy

PDF Spojka processes documents entirely inside the browser tab.

- No PDF is uploaded to a server.
- There is no application backend or API.
- There are no analytics, cookies, advertising scripts, remote fonts, or third-party assets.
- File data is not written to localStorage or IndexedDB.
- A restrictive Content Security Policy blocks network connection APIs.
- After download or clearing the queue, the application immediately releases its references to selected files and generated object URLs.

JavaScript memory is managed by the browser. The application can release its references immediately, but the browser decides when the corresponding memory is physically reclaimed. Browser extensions, modified browsers, and the operating system are outside the application's security boundary.
