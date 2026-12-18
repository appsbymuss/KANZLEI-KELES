#!/usr/bin/env bash
set -euo pipefail

: "${SERVER:?Set SERVER to the SSH destination, for example deploy@example.de}"

REMOTE_BASE="/var/www/kanzlei"
RELEASE="$(date -u +%Y%m%d%H%M%S)"
REMOTE_RELEASE="${REMOTE_BASE}/releases/${RELEASE}"

npm ci
npm run lint
npm run typecheck
npm run build

ssh "$SERVER" "mkdir -p '${REMOTE_RELEASE}'"
rsync -az --delete ./out/ "${SERVER}:${REMOTE_RELEASE}/"

# Atomically switch the live symlink. Roll back by pointing current back to
# /var/www/kanzlei/releases/<previous-release> and atomically renaming the link.
ssh "$SERVER" "ln -sfn 'releases/${RELEASE}' '${REMOTE_BASE}/current.next' && mv -Tf '${REMOTE_BASE}/current.next' '${REMOTE_BASE}/current'"

# Keep only the five newest release directories.
ssh "$SERVER" 'bash -s' <<'REMOTE_CLEANUP'
set -euo pipefail
cd /var/www/kanzlei/releases
mapfile -t old_releases < <(find . -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' | sort -rn | awk 'NR > 5 { $1 = ""; sub(/^ /, ""); print }')
for release in "${old_releases[@]}"; do
  case "$release" in
    ./*) rm -rf -- "$release" ;;
    *) echo "Refusing unexpected release path: $release" >&2; exit 1 ;;
  esac
done
REMOTE_CLEANUP

printf 'Deployed release: %s\n' "$RELEASE"
