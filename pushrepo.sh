#!/bin/sh
# usage: pushrepo.sh <dir> <message>
set -e
cd "$1"
TOK=$(tr -d '\r\n' < /home/sandbox/.vault/github-fullmark-deploy-111bdf/password)
AUTH="Authorization: Basic $(printf 'x-access-token:%s' "$TOK" | base64 -w0)"
git config user.email "agent@instinct.local"
git config user.name "Instinct Agent"
git add -A
git commit -q -m "$2" || echo "nothing to commit"
git -c http.extraheader="$AUTH" push origin HEAD:main 2>&1 | tail -3
echo PUSH_DONE
