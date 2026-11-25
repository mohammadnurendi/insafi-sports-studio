#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$(realpath "$0")")/bin/common.sh"
root_only
lock_release
[[ $# == 0 && -f /srv/insafi/previous ]] || fail 'Tidak ada rilis sebelumnya.'
target=$(release_path "$(cat /srv/insafi/previous)") || fail 'Rilis sebelumnya tidak sah.'
current=$(release_path /srv/insafi/current) || fail 'current tidak sah.'
nginx -t
switch_release "$target"
if ! systemctl restart insafi-backend insafi-web || ! healthy; then
  printf '%s\n' 'Rollback tidak sehat; memulihkan rilis awal. Database tidak diubah.' >&2
  switch_release "$current"
  systemctl restart insafi-backend insafi-web
  exit 1
fi
printf '%s\n' "$current" > /srv/insafi/previous
systemctl reload nginx
printf '%s\n' 'Rollback kode selesai; verifikasi kompatibilitas migrasi dan jalankan smoke.sh.'
