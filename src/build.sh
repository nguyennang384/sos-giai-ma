#!/usr/bin/env bash
# Build: ghép src/ thành 2 bản phát hành.
#  ../index.html              bản Artifact (claude.ai tự bọc doctype/head/body khi publish)
#  ../github-pages/index.html bản tài liệu đầy đủ cho GitHub Pages / hosting tĩnh
set -euo pipefail; cd "$(dirname "$0")"
node -e "require('./lib.js')" >/dev/null   # kiểm tra cú pháp lib
node -e "new Function(require('fs').readFileSync('app.js','utf8'))"   # kiểm tra cú pháp app
SCRIPTS() { echo '<script id="lib">'; cat lib.js; echo '</script><script>'; cat app.js; echo '</script>'; }
{ cat head.html; cat body.html; SCRIPTS; } > ../index.html
mkdir -p ../github-pages
{ echo '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#FAF9F6">'; cat head.html; echo '</head><body>'; cat body.html; SCRIPTS; echo '</body></html>'; } > ../github-pages/index.html
[ -d ../.git ] && cp ../github-pages/index.html ../index.html
echo "Build OK: $(wc -c < ../index.html) bytes"
