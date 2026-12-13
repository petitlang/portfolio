#!/usr/bin/env bash
# Deploys one API image tag and rolls back to the previous one if it never becomes ready.
#   ./deploy.sh <tag>     e.g. ./deploy.sh 3f2c1ab (images are tagged with the git sha)
set -euo pipefail
cd "$(dirname "$0")"

if [ "$#" -ne 1 ] || [ -z "$1" ]; then
  echo "usage: deploy.sh <image tag, e.g. the git sha>" >&2
  exit 2
fi
new="$1"
previous=""
[ -f .deployed-tag ] && previous="$(cat .deployed-tag)"
# Read only API_PORT: .env is not a shell script and may hold any characters.
port="$( { grep -E '^API_PORT=' .env 2> /dev/null || true; } | tail -1 | cut -d= -f2-)"
if [ -z "$port" ]; then
  echo "API_PORT is missing from .env" >&2
  exit 2
fi
tries="${DEPLOY_POLL_TIMES:-30}"
pause="${DEPLOY_POLL_SECONDS:-3}"

run_tag() {
  API_IMAGE_TAG="$1" docker compose pull api && API_IMAGE_TAG="$1" docker compose up -d api
}

ready() {
  for _ in $(seq 1 "$tries"); do
    if curl -fsS "http://127.0.0.1:${port}/readyz" > /dev/null 2>&1; then
      return 0
    fi
    sleep "$pause"
  done
  return 1
}

echo "deploying ${new}"
if run_tag "$new" && ready; then
  echo "$new" > .deployed-tag
  echo "deployed ${new}"
  exit 0
fi

if [ -z "$previous" ]; then
  echo "${new} did not become ready and there is no previous version to go back to" >&2
  exit 1
fi
echo "${new} did not become ready; rolling back to ${previous}" >&2
if run_tag "$previous" && ready; then
  echo "rolled back to ${previous}" >&2
else
  echo "rolled back to ${previous}, but it is not ready either: check docker compose logs api" >&2
fi
exit 1
