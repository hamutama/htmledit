# Security

htmledit.ai is a static browser app. The open-source build has no application backend.

## Security Model

- Imported HTML runs in the user's browser.
- Imported project scripts may execute inside the editor canvas.
- Imported remote resources may make network requests from the user's browser.
- Project files are stored in browser-local IndexedDB unless the user exports them.
- A static deployment should not receive imported HTML or project assets.

The editor allows scripts in the canvas so interactive HTML and HTML/PPT documents can keep working. Treat imported HTML like executable web content.

## Guidance

- Edit HTML files you trust.
- Do not import unknown HTML if you would not open it in a browser.
- Deploy the generated static build directory, not the entire repository.
- Avoid adding server-side upload, preview, screenshot, or export features unless you are ready to handle untrusted HTML as hostile input.

The provided Nginx and Caddy examples use a permissive Content Security Policy because imported documents may contain inline scripts, inline styles, data URLs, blob URLs, remote media, and remote frames. Tightening CSP can improve security but may break imported HTML behavior.

## Reporting Vulnerabilities

If this project is hosted on GitHub, prefer GitHub Security Advisories when available. If advisories are not enabled, open a minimal issue asking for a private security contact and avoid posting exploit details publicly.
