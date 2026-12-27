#!/bin/bash
# 全机最多 3 个重任务同时跑：tools/slot.sh cmd args...
D=/tmp/eot_slots; mkdir -p $D
while :; do for i in 1 2 3; do exec 9>$D/$i; if flock -n 9; then "$@"; exit $?; fi; exec 9>&-; done; sleep .7; done
