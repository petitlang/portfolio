#!/usr/bin/env bash
# Nightly: dumps the database and uploads it to R2 under postgres/.
# Dumps are kept 14 days by an R2 lifecycle rule on that prefix (set in Cloudflare).
set -euo pipefail
cd "$(dirname "$0")"

env_value() {
  { grep -E "^$1=" .env 2> /dev/null || true; } | tail -1 | cut -d= -f2-
}

for key in POSTGRES_USER POSTGRES_DB R2_ACCOUNT_ID BACKUP_R2_BUCKET BACKUP_R2_ACCESS_KEY_ID BACKUP_R2_SECRET_ACCESS_KEY; do
  if [ -z "$(env_value "$key")" ]; then
    echo "backup: ${key} is missing from .env" >&2
    exit 2
  fi
done

account="$(env_value R2_ACCOUNT_ID)"
bucket="$(env_value BACKUP_R2_BUCKET)"
file="portfolio-$(date -u +%Y%m%dT%H%M%SZ).dump"
trap 'rm -f "$file"' EXIT

docker compose exec -T postgres pg_dump -U "$(env_value POSTGRES_USER)" -d "$(env_value POSTGRES_DB)" -Fc > "$file"

# Credentials go through the environment, never on the command line.
export AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY
AWS_ACCESS_KEY_ID="$(env_value BACKUP_R2_ACCESS_KEY_ID)"
AWS_SECRET_ACCESS_KEY="$(env_value BACKUP_R2_SECRET_ACCESS_KEY)"
docker run --rm \
  -v "$PWD:/backup:ro" \
  -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY \
  -e AWS_DEFAULT_REGION=auto \
  -e AWS_REQUEST_CHECKSUM_CALCULATION=when_required \
  amazon/aws-cli:2.43.7 \
  s3 cp "/backup/${file}" "s3://${bucket}/postgres/${file}" \
  --endpoint-url "https://${account}.r2.cloudflarestorage.com"

echo "uploaded postgres/${file}"
