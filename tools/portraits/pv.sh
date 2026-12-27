#!/bin/bash
# 预览：pv.sh id expr [extra]
cd /home/user/echoes-of-tang; node tools/portraits/render.cjs "$1" "$2" --preview --out /tmp/claude-0/s/473412459574/scratchpad/portraits "${@:3}"
