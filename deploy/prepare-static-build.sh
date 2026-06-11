#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
OUT_DIR="${1:-"$ROOT_DIR/dist/html-editor"}"

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

cp "$ROOT_DIR/index.html" "$OUT_DIR/index.html"
cp "$ROOT_DIR/privacy.html" "$OUT_DIR/privacy.html"

copy_dir() {
  source_dir="$1"
  target_dir="$2"
  mkdir -p "$target_dir"
  tar -C "$source_dir" \
    --exclude '.DS_Store' \
    --exclude '__MACOSX' \
    -cf - . | tar -C "$target_dir" -xf -
}

mkdir -p "$OUT_DIR/src"
copy_dir "$ROOT_DIR/src/editor" "$OUT_DIR/src/editor"
copy_dir "$ROOT_DIR/src/shared" "$OUT_DIR/src/shared"
copy_dir "$ROOT_DIR/src/web" "$OUT_DIR/src/web"

mkdir -p "$OUT_DIR/logo"
cp "$ROOT_DIR/logo/favicon.png" "$OUT_DIR/logo/favicon.png"
cp "$ROOT_DIR/logo/htmledit_wide_transparent.png" "$OUT_DIR/logo/htmledit_wide_transparent.png"
cp "$ROOT_DIR/logo/htmledit_wide_transparent.webp" "$OUT_DIR/logo/htmledit_wide_transparent.webp"

mkdir -p "$OUT_DIR/samples"
cp "$ROOT_DIR/samples/htmledit-demo.html" "$OUT_DIR/samples/htmledit-demo.html"
cp "$ROOT_DIR/samples/htmledit-demo-en.html" "$OUT_DIR/samples/htmledit-demo-en.html"

cp "$ROOT_DIR/privacy.css" "$OUT_DIR/privacy.css"
cp "$ROOT_DIR/robots.txt" "$OUT_DIR/robots.txt"
cp "$ROOT_DIR/sitemap.xml" "$OUT_DIR/sitemap.xml"

cat > "$OUT_DIR/BUILD_INFO.txt" <<EOF
htmledit.ai static build
Generated: $(date -u +"%Y-%m-%dT%H:%M:%SZ")
Source: $ROOT_DIR
EOF

require_file() {
  relative_path="$1"
  if [ ! -f "$OUT_DIR/$relative_path" ]; then
    printf 'Missing required build file: %s\n' "$relative_path" >&2
    exit 1
  fi
}

for required_file in \
  index.html \
  privacy.html \
  robots.txt \
  sitemap.xml \
  logo/favicon.png \
  logo/htmledit_wide_transparent.png \
  logo/htmledit_wide_transparent.webp \
  samples/htmledit-demo.html \
  samples/htmledit-demo-en.html \
  privacy.css \
  src/shared/messages.js \
  src/shared/constants.js \
  src/shared/url.js \
  src/shared/project-records.js \
  src/shared/project-store.js \
  src/web/web-runtime.js \
  src/web/web-import.js \
  src/web/web-app.js \
  src/web/web-app.css \
  src/editor/editor.html \
  src/editor/editor.css \
  src/editor/editor.js \
  src/editor/export.js \
  src/editor/standalone-session.js
do
  require_file "$required_file"
done

printf 'Static build written to %s\n' "$OUT_DIR"
