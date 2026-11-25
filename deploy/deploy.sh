#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$(realpath "$0")")/bin/common.sh"
root_only
lock_release
[[ $# -ge 1 && $# -le 2 && $1 =~ ^[a-fA-F0-9]{40}$ && ${2:-} =~ ^(--prepare)?$ ]] || fail 'Pemakaian: sudo bash deploy/deploy.sh <commit SHA penuh> [--prepare]'
prepare=${2:-}
[[ -f /etc/insafi/backend.env && -f /etc/insafi/web.env ]] || fail 'Siapkan env terlebih dahulu.'
[[ -d /srv/insafi/repo.git && ! -L /srv/insafi/repo.git ]] || fail 'Siapkan mirror Git root-owned.'
[[ $(stat -c %u /srv/insafi/repo.git) == 0 ]] || fail 'Mirror harus root-owned.'
git --git-dir=/srv/insafi/repo.git fetch --prune origin
commit=$(git --git-dir=/srv/insafi/repo.git rev-parse --verify "$1^{commit}")
release="/srv/insafi/releases/$(date -u +%Y%m%dT%H%M%SZ)-${commit:0:12}"
[[ ! -e $release ]] || fail 'Nama rilis sudah ada; tunggu satu detik.'
previous=''
if [[ -L /srv/insafi/current ]]; then previous=$(release_path /srv/insafi/current) || fail 'current tidak sah.'; fi
switched=false
on_failure() {
  local status=$?
  trap - EXIT
  if [[ $status != 0 && $switched == true ]]; then
    printf '%s\n' 'Pemeriksaan gagal. Mengembalikan kode; migrasi database TIDAK dibatalkan.' >&2
    if [[ -n $previous ]]; then
      switch_release "$previous"
      systemctl restart insafi-backend insafi-web || true
      healthy || printf '%s\n' 'KRITIS: rollback belum sehat; lihat journalctl.' >&2
    else
      systemctl stop insafi-web insafi-backend || true
      printf '%s\n' 'Rilis pertama gagal; layanan dihentikan. Selesaikan seed/config lalu coba lagi.' >&2
    fi
  fi
  exit "$status"
}
trap on_failure EXIT
install -d -o insafi -g insafi -m 0755 "$release"
# Export immutable commit, without Git hooks or linked worktree metadata.
git --git-dir=/srv/insafi/repo.git archive "$commit" | runuser -u insafi -- tar -x -C "$release"
printf '%s\n' "$commit" > "$release/.insafi-release"
chown root:root "$release/.insafi-release"
for component in backend . admin; do
  printf 'Install/build: %s\n' "$component"
  (
    cd "$release/$component"
    # npm lockfiles are authoritative for this deployment. Never execute arbitrary install hooks as root.
    runuser -u insafi -- env npm_config_cache=/var/cache/insafi-npm npm ci --ignore-scripts --no-fund --no-audit
    runuser -u insafi -- env NEXT_PUBLIC_SITE_ORIGIN=https://insafisports.com npm run build
  )
done
[[ -f $release/admin/out/index.html && -d $release/admin/out/_next/static ]] || fail 'Pemetaan static export admin tidak cocok.'
[[ -f $release/.output/server/index.mjs && -f $release/backend/dist/server.js ]] || fail 'Build tidak lengkap.'
# Make executable code immutable to the runtime user, including native packages.
chown -R root:root "$release"
chmod -R go-w "$release"
nginx -t
printf '%s\n' 'Migrasi akan dijalankan. Snapshot + backup sebelum deploy wajib dibuat pemilik.'
/usr/local/sbin/insafi-cli --release "$release" migrate
if [[ $prepare == --prepare ]]; then
  printf '%s\n' "$release" > /srv/insafi/prepared
  chmod 0600 /srv/insafi/prepared
  printf 'Build + migrasi siap, belum diaktifkan: %s\n' "$release"
  exit 0
fi
switched=true
switch_release "$release"
if [[ -n $previous ]]; then printf '%s\n' "$previous" > /srv/insafi/previous; chmod 0600 /srv/insafi/previous; fi
systemctl restart insafi-backend insafi-web
healthy || fail 'Health check gagal (situs kosong perlu seed sebelum aktivasi pertama; lihat runbook).'
nginx -t
systemctl reload nginx
printf 'Rilis sehat: %s\n' "$release"
# Keep five newest plus current/previous if outside that set. Validate ownership before every deletion.
mapfile -t releases < <(find /srv/insafi/releases -mindepth 1 -maxdepth 1 -type d -name '20*T*Z-*' | sort -r)
for ((i=5; i<${#releases[@]}; i++)); do
  candidate=$(release_path "${releases[$i]}") || fail 'Menolak membersihkan path rilis tidak sah.'
  [[ $candidate == "$release" || $candidate == "$previous" ]] && continue
  rm -rf --one-file-system -- "$candidate"
done
