#!/usr/bin/env bash
set -euo pipefail

if [[ $# -gt 1 || ( $# -eq 1 && $1 != --check ) ]]; then
  echo "Usage: $0 [--check]" >&2
  exit 2
fi

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
env_file=${VEDAL_ENV_FILE:-/opt/vedal-portal/backend/.env}
state_dir=${VEDAL_VAR:-/opt/vedal-portal/var}
project=${VEDAL_COMPOSE_PROJECT:-backend}
domain=${VEDAL_SITE_DOMAIN:-vedal-med.ru}

cd "$root"
revision=$(git rev-parse --verify HEAD)
[[ -z $(git status --porcelain --untracked-files=normal) ]] || {
  echo "Deploy from a clean checkout" >&2
  exit 1
}
mkdir -p "$state_dir"
exec 9>"$state_dir/deploy.lock"
flock -n 9 || exit 75

compose=(docker compose --env-file "$env_file" -p "$project"
  -f "$root/backend/compose.yaml"
  -f "$root/backend/compose.prod.yaml"
  -f "$root/backend/compose.cloudru.yaml" --profile app)
source="vedal/site-source:$revision"
release="vedal/site-release:$revision"
previous_id=$(docker inspect -f '{{.Image}}' vedal-site)
previous="vedal/site-rollback:${previous_id#sha256:}"
active_project=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' vedal-site)
[[ "$active_project" == "$project" ]] || { echo "Wrong Compose project" >&2; exit 1; }
docker tag "$previous_id" "$previous"

tmp=$(mktemp -d)
builder="vedal-site-build-$$"
candidate="vedal-site-preview-$$"
cleanup() {
  docker rm -f "$builder" "$candidate" >/dev/null 2>&1 || true
  rm -rf "$tmp"
}
trap cleanup EXIT

smoke() {
  local container=$1 attempt
  for ((attempt=0; attempt<30; attempt++)); do
    if docker exec "$container" curl -fsS --max-time 5 http://localhost:3000/ >/dev/null 2>&1; then
      break
    fi
    sleep 2
  done
  local path
  for path in / /products/ /news/ /robots.txt /admin/; do
    docker exec "$container" curl -fsS --max-time 10 "http://localhost:3000$path" >/dev/null || return 1
  done
}

# Build with the production public settings and the internal portal reachable.
VEDAL_SITE_IMAGE="$source" "${compose[@]}" build site
VEDAL_SITE_IMAGE="$source" "${compose[@]}" run --no-deps --name "$builder" site npm run build
docker cp "$builder:/app/.next" "$tmp/.next"
docker build --build-arg "SOURCE_IMAGE=$source" --build-arg "REVISION=$revision" \
  -f frontend/Dockerfile.release -t "$release" "$tmp"

VEDAL_SITE_IMAGE="$release" "${compose[@]}" run -d --no-deps --name "$candidate" site
smoke "$candidate"

if [[ ${1:-} == --check ]]; then
  echo "Candidate passed: $release"
  exit 0
fi

switch_site() {
  VEDAL_SITE_IMAGE="$1" "${compose[@]}" up -d --no-deps --no-build --pull never site
}

if switch_site "$release" && smoke vedal-site &&
   curl -fsS --retry 4 --retry-all-errors --max-time 10 \
     --resolve "$domain:443:127.0.0.1" "https://$domain/" >/dev/null; then
  echo "Deployed: $release; previous: $previous"
else
  echo "Production smoke failed; restoring $previous" >&2
  switch_site "$previous"
  smoke vedal-site
  exit 1
fi
