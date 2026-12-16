#!/usr/bin/env bash
# Fresh mock backend + production build + browser test. Run from the project root.
set -e
pkill -f mock-backend.mjs 2>/dev/null || true; pkill -f "next start" 2>/dev/null || true; pkill -f next-server 2>/dev/null || true; fuser -k 3111/tcp 2>/dev/null || true; sleep 1
. tests/e2e/env.sh
node tests/e2e/mock-backend.mjs > /tmp/mock.log 2>&1 &
for i in $(seq 1 40); do curl -sf localhost:3112/__ready >/dev/null && break; sleep 1; done
rm -rf .next && npx next build > /tmp/build.log 2>&1 || { tail -30 /tmp/build.log; exit 1; }
npx next start -p 3111 > /tmp/next.log 2>&1 &
for i in $(seq 1 30); do curl -sf -o /dev/null localhost:3111/admin/login && break; sleep 1; done
node tests/e2e/cms.e2e.cjs
