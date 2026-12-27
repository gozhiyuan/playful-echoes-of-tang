#!/bin/bash
# 全量构建：build.sh [ids] [exprs]
D=$(cd "$(dirname "$0")" && pwd); T=$(mktemp -d "${TMPDIR:-/tmp}/eot_portraits.XXXXXX")
node "$D/render.cjs" "${1:-all}" "${2:-all}" --out "$T" | tail -1; "${PY:-/home/user/venv/bin/python}" "$D/encode.py" "$T" "$D/../../public/assets/portraits"
