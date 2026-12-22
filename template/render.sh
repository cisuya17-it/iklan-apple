# bash render.sh [durasi_detik]   Render penuh 1080p dalam tiga bagian paralel, lalu audio, gabung, gate, lembar kontak. Hasil: iklan.mp4
cd "$(dirname "$0")"; D=${1:-70}; export CHROME_PATH="${CHROME_PATH:-C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe}" N=${N:-16} S=~/.claude/skills/motionmaxxing
A=$((D/3)); B=$((2*D/3))
(FROM=0 TO=$A node render.mjs video p1.mp4 >/dev/null 2>p1.txt) & (FROM=$A TO=$B node render.mjs video p2.mp4 >/dev/null 2>p2.txt) & (FROM=$B TO=$D node render.mjs video p3.mp4 >/dev/null 2>p3.txt) & wait
bash mix.sh; printf "file 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\n" > l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i l.txt -i audio/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart iklan.mp4; cp p1.mp4.events.json iklan.mp4.events.json
(PYTHONUTF8=1 python $S/scripts/look.py iklan.mp4 --out look --expect $D --expect-audio 2>&1 | grep -E "^duration|  G[0-9]|loudness|flags") & (node $S/scripts/lint.mjs index.html | tail -1) & ffmpeg -y -loglevel error -i iklan.mp4 -vf "fps=1,scale=320:-1,tile=9x8" -frames:v 1 -update 1 sheet.jpg & wait; node keys.mjs iklan.mp4; ls -la iklan.mp4
