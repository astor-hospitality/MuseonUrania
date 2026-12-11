#!/usr/bin/env bash
set -euo pipefail

export PATH=/usr/bin:/bin
request=${SSH_ORIGINAL_COMMAND:-}
if [[ ! "$request" =~ ^deploy-vedal-site\ ([0-9a-f]{40})$ ]]; then
  echo "Only deploy-vedal-site <main SHA> is permitted" >&2
  exit 2
fi
revision=${BASH_REMATCH[1]}

cd /opt/vedal-portal
git fetch -q origin +refs/heads/main:refs/remotes/origin/main
if [[ $(git rev-parse --verify refs/remotes/origin/main) != "$revision" ]]; then
  echo "Requested revision is not the current main HEAD; start a fresh run" >&2
  exit 3
fi

checkout=$(mktemp -d)
trap 'git worktree remove "$checkout" || rmdir "$checkout"' EXIT
git worktree add -q --detach "$checkout" "$revision"
bash "$checkout/scripts/deploy-site-cloudru.sh"
