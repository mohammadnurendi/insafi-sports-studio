#!/usr/bin/env bash
# Sourced only by root-owned deployment scripts. No environment secrets are sourced as shell code.
set -euo pipefail
fail() { printf '%s\n' "$*" >&2; exit 1; }
root_only() { [[ $EUID == 0 ]] || fail 'Jalankan dengan sudo.'; }
lock_release() { exec 9>/run/lock/insafi-deploy.lock; flock -n 9 || fail 'Deploy/rollback lain sedang berjalan.'; }
release_path() {
  local resolved
  resolved=$(realpath -e -- "$1") || return 1
  [[ $resolved =~ ^/srv/insafi/releases/[0-9]{8}T[0-9]{6}Z-[a-f0-9]{12}$ ]] || return 1
  [[ -f $resolved/.insafi-release && ! -L $resolved/.insafi-release ]] || return 1
  [[ $(stat -c %u "$resolved") == 0 && $(stat -c %u "$resolved/.insafi-release") == 0 ]] || return 1
  printf '%s\n' "$resolved"
}
switch_release() {
  local target
  target=$(release_path "$1") || fail 'Rilis tidak sah.'
  [[ ! -e /srv/insafi/current.next ]] || fail 'current.next sudah ada; periksa manual.'
  ln -s -- "$target" /srv/insafi/current.next
  mv -Tf -- /srv/insafi/current.next /srv/insafi/current
}
healthy() {
  local i
  for i in {1..30}; do
    if curl --fail --silent --max-time 3 http://127.0.0.1:3200/health >/dev/null &&
       curl --fail --silent --max-time 3 http://127.0.0.1:3000/ >/dev/null; then return 0; fi
    sleep 2
  done
  return 1
}
