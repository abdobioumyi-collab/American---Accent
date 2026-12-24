#!/usr/bin/env bash
# حارس قبل أي push: ممنوع نشحن manifest أو service worker فاضي أو بايظ
set -u
fail=0
chk(){ f=$1; min=$2; s=$(stat -c%s "$f" 2>/dev/null || echo 0); if [ "$s" -lt "$min" ]; then echo "FAIL $f size=$s (min $min)"; fail=1; else echo "ok   $f $s bytes"; fi; }
python3 tools/build-audio-manifest.py || fail=1
chk data/audio-manifest.json 1000
chk index.html 200000
chk js/voice.js 20000
chk sw.js 1000
chk manifest.json 300
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'));console.log('ok   manifest parses')" || fail=1
grep -q "const SHELL" sw.js || { echo "FAIL sw.js has no SHELL"; fail=1; }
grep -q "__accBuild" index.html || { echo "FAIL index.html has no __accBuild"; fail=1; }
node --check js/voice.js || fail=1
if [ $fail -eq 0 ]; then echo "PREDEPLOY OK"; else echo "PREDEPLOY FAILED - do not push"; exit 1; fi
