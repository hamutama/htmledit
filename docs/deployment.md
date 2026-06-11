# Deployment

htmledit.ai can be deployed as a static Web app.

## Build

```sh
./deploy/prepare-static-build.sh
```

The default output directory is:

```text
dist/html-editor
```

Deploy that directory with any static file server.

## Server Configs

- Nginx example: `deploy/nginx/html-editor.conf`
- Caddy example: `deploy/caddy/Caddyfile`

## Runtime Model

- The server serves static editor assets.
- Imported HTML files are read by the browser.
- Drafts are stored in browser-local storage.
- Exports are generated in the browser.
