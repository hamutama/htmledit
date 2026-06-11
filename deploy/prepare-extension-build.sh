#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
OUT_DIR="${1:-"$ROOT_DIR/dist/htmledit-extension"}"

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

copy_dir() {
  source_dir="$1"
  target_dir="$2"
  mkdir -p "$target_dir"
  tar -C "$source_dir" \
    --exclude '.DS_Store' \
    --exclude '__MACOSX' \
    -cf - . | tar -C "$target_dir" -xf -
}

cp "$ROOT_DIR/manifest.json" "$OUT_DIR/manifest.json"
cp "$ROOT_DIR/index.html" "$OUT_DIR/index.html"

mkdir -p "$OUT_DIR/src"
copy_dir "$ROOT_DIR/src/background" "$OUT_DIR/src/background"
copy_dir "$ROOT_DIR/src/content" "$OUT_DIR/src/content"
copy_dir "$ROOT_DIR/src/editor" "$OUT_DIR/src/editor"
copy_dir "$ROOT_DIR/src/popup" "$OUT_DIR/src/popup"
copy_dir "$ROOT_DIR/src/shared" "$OUT_DIR/src/shared"
copy_dir "$ROOT_DIR/src/web" "$OUT_DIR/src/web"
copy_dir "$ROOT_DIR/src/welcome" "$OUT_DIR/src/welcome"

mkdir -p "$OUT_DIR/logo"
cp "$ROOT_DIR/logo/favicon.png" "$OUT_DIR/logo/favicon.png"
cp "$ROOT_DIR/logo/htmledit_wide_transparent.png" "$OUT_DIR/logo/htmledit_wide_transparent.png"
cp "$ROOT_DIR/logo/htmledit_wide_transparent.webp" "$OUT_DIR/logo/htmledit_wide_transparent.webp"

mkdir -p "$OUT_DIR/samples"
cp "$ROOT_DIR/samples/htmledit-demo.html" "$OUT_DIR/samples/htmledit-demo.html"
cp "$ROOT_DIR/samples/htmledit-demo-en.html" "$OUT_DIR/samples/htmledit-demo-en.html"

require_file() {
  relative_path="$1"
  if [ ! -f "$OUT_DIR/$relative_path" ]; then
    printf 'Missing required extension file: %s\n' "$relative_path" >&2
    exit 1
  fi
}

for required_file in \
  manifest.json \
  index.html \
  src/background/service-worker.js \
  src/background/message-router.js \
  src/background/project-service.js \
  src/shared/messages.js \
  src/shared/constants.js \
  src/shared/url.js \
  src/shared/project-records.js \
  src/shared/project-store.js \
  src/shared/types.js \
  src/popup/popup.html \
  src/popup/popup.js \
  src/popup/popup-state.js \
  src/popup/popup-i18n.js \
  src/popup/popup.css \
  src/popup/icon-16.png \
  src/popup/icon-32.png \
  src/popup/icon-48.png \
  src/popup/icon-128.png \
  src/content/content-script.js \
  src/content/live-ui-host.js \
  src/content/page-inset.js \
  src/editor/editor.html \
  src/editor/editor.css \
  src/editor/editor.js \
  src/editor/editor-state.js \
  src/editor/live-session.js \
  src/editor/standalone-session.js \
  src/editor/persistence.js \
  src/editor/history.js \
  src/editor/selection.js \
  src/editor/ui-bindings.js \
  src/editor/export.js \
  src/web/web-runtime.js \
  src/web/web-import.js \
  src/web/web-app.js \
  src/web/web-app.css \
  src/welcome/welcome.html \
  src/welcome/welcome.css \
  src/welcome/welcome.js \
  samples/htmledit-demo.html \
  samples/htmledit-demo-en.html \
  logo/favicon.png \
  logo/htmledit_wide_transparent.png \
  logo/htmledit_wide_transparent.webp
do
  require_file "$required_file"
done

if grep -q '"content_scripts"' "$OUT_DIR/manifest.json"; then
  printf 'manifest.json must not declare static content_scripts.\n' >&2
  exit 1
fi

if ! grep -q '"version": "0.2.0"' "$OUT_DIR/manifest.json"; then
  printf 'manifest.json version is not 0.2.0.\n' >&2
  exit 1
fi

VERSION=$(sed -n 's/.*"version": "\([^"]*\)".*/\1/p' "$OUT_DIR/manifest.json" | head -n 1)
ZIP_PATH="$ROOT_DIR/dist/htmledit-extension-$VERSION.zip"
rm -f "$ZIP_PATH"
(cd "$OUT_DIR" && zip -qr "$ZIP_PATH" . -x '.*')

printf 'Extension build written to %s\n' "$OUT_DIR"
printf 'Store upload package: %s\n' "$ZIP_PATH"
