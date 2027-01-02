#!/usr/bin/env bash
# 시험 돌리기. 사이트를 8123번에 띄우고 고른 시험을 세 개씩 함께 돌립니다. 그림은 tools/test/out에 남습니다.
#   tools/test/run.sh            모두
#   tools/test/run.sh term step  고른 것만
#   tools/test/run.sh study+  이름 뒤에 +를 붙이면 4, 5, 6학년으로 돌립니다 (study talk sums dictsnd paper chk30 n30 fit30)
#   tools/test/run.sh kinds:0  kinds는 오래 걸려 아홉 조각(0부터 8)으로 나눠 돌립니다
# fam과 move는 기기 연결을 시험하므로 wrangler를 8787, 8788번에 따로 띄웁니다. playwright가 있어야 합니다.
export LC_ALL=C.UTF-8
here=$(cd "$(dirname "$0")" && pwd); root=$(cd "$here/../.." && pwd); mkdir -p "$here/out"; cd "$here/out" || exit 1
all=(glyph isle broken monkey pics pen seal paper safe mix term study hear dictsnd trace sums head talk step ag bs up chk30 n30 fit30 think prep cal dy diary older keep inst screens tab zoom long slow sites see clue kids one spell hanja:0 hanja:1 hanja:2 hanja:3 hanja:4 hanja:5 kinds:0 kinds:1 kinds:2 kinds:3 kinds:4 kinds:5 kinds:6 kinds:7 kinds:8 study+ talk+ sums+ dictsnd+ paper+ chk30+ n30+ fit30+ fam move)
[ $# -gt 0 ] && all=("$@")
pids=()
stop() { for p in "${pids[@]}"; do kill -- "-$p" 2>/dev/null || kill "$p" 2>/dev/null; done; }
trap stop EXIT
if ! curl -s -o /dev/null localhost:8123; then
  setsid python3 -c "
import functools,http.server as h
class H(h.SimpleHTTPRequestHandler):
  def log_message(self,*a): pass
  def copyfile(self,*a):
    try: super().copyfile(*a)
    except OSError: pass
class S(h.ThreadingHTTPServer): request_queue_size=128
S(('',8123),functools.partial(H,directory='$root/public')).serve_forever()" & pids+=($!)
  sleep 1
fi
# 소리 시험이 견줄 말 목록을 새로 적습니다
case " ${all[*]} " in *" study"*|*" talk"*|*" hear "*) node "$root/tools/voice/list.js" | grep -v "^$" | cut -c1-160;; esac
one() { local g=1,2,3; [ "${1%+}" != "$1" ] && g=4,5,6; local f=${1%+} part=; case $f in *:*) part=${f#*:}/9; f=${f%:*};; esac; G=$g PART=$part timeout 110 node "$here/$f.js" > "$1.txt" 2>&1; code=$?; if [ $code = 0 ] && ! grep -q '^FAIL\|^ERR\|CRASH' "$1.txt"; then echo "통과  $1"; else echo "실패  $1 (자세히: tools/test/out/$1.txt)"; grep -m 3 'FAIL\|ERR\|CRASH\|Error' "$1.txt" | cut -c1-200; fi; }
for t in "${all[@]}"; do
  case $t in fam|move) continue;; esac
  while [ "$(jobs -rp | wc -l)" -ge $((3 + ${#pids[@]})) ]; do sleep 0.3; done
  one "$t" &
done
for t in "${all[@]}"; do
  case $t in fam|move) ;; *) continue;; esac
  while [ "$(jobs -rp | wc -l)" -gt "${#pids[@]}" ]; do sleep 0.3; done
  box=$(mktemp -d); mine=()
  for k in 1 2; do setsid npx -y wrangler@4 dev -c "$root/wrangler.jsonc" --port 878$((k + 6)) --inspector-port 923$k --persist-to "$box/$k" > "ws$k.txt" 2>&1 < /dev/null & mine+=($!); done
  for i in $(seq 40); do curl -s -o /dev/null localhost:8787 && curl -s -o /dev/null localhost:8788 && break; sleep 1; done
  one "$t"
  for p in "${mine[@]}"; do kill -- "-$p" 2>/dev/null; done; sleep 1; rm -rf "$box"
done
while [ "$(jobs -rp | wc -l)" -gt "${#pids[@]}" ]; do sleep 0.3; done
