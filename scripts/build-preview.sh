#!/usr/bin/env bash
# Gera uma prévia ESTÁTICA da loja (sem servidor, sem banco, pagamento simulado no navegador)
# em ./out-preview. Serve pra mostrar a loja sem deploy. Uso: bash scripts/build-preview.sh
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
TMP=$(mktemp -d)
cp -r "$ROOT"/{src,public,package.json,tsconfig.json,postcss.config.mjs,next-env.d.ts} "$TMP"/ 2>/dev/null || true
ln -s "$ROOT/node_modules" "$TMP/node_modules"
cd "$TMP"
rm -rf src/app/api src/app/admin src/middleware.ts "src/app/(compra)/pedido"
mkdir -p "src/app/(compra)/pedido-preview" && cp "$ROOT/preview/pedido-preview/page.tsx" "src/app/(compra)/pedido-preview/"
cat > next.config.ts <<'CFG'
const config = { output: "export", trailingSlash: true, images: { unoptimized: true } };
export default config;
CFG
NEXT_PUBLIC_PREVIEW=1 npx next build
rm -rf "$ROOT/out-preview" && cp -r out "$ROOT/out-preview"
node "$ROOT/scripts/postprocess-preview.mjs" "$ROOT/out-preview"
echo "Prévia em $ROOT/out-preview"
