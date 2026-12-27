#!/bin/bash
# 全游戏巡片：tour.sh outdir "1 2 9" "3 4 9" ...（起章 止章 每N句一张）
cd "$(dirname "$0")/.."; O=$1; shift
one(){ set -- $1; TOUR=$3 OUT=$O/t$1.json timeout 240 node tools/bot.cjs ${SEED:-21} ch$1 $([ $2 = end ] && echo end || echo ch$2) all 220 > $O/t$1.txt 2>&1; /home/user/venv/bin/python tools/tour.py $O/t$1.json $O/t$1.png; }
export -f one; export O; printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 'one "{}"'
