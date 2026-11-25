#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ $EUID == 0 ]] || { echo 'Jalankan dengan sudo.' >&2; exit 1; }
exec 9>/run/lock/insafi-deploy.lock
flock -n 9 || { echo 'Deploy/backup lain berjalan.' >&2; exit 1; }
# Parse a restricted key=value format without executing it or printing values.
while IFS='=' read -r name value; do
  case $name in AGE_RECIPIENT|RCLONE_REMOTE|RCLONE_SECRETS_REMOTE|RCLONE_CONFIG|HEALTHCHECK_URL) export "$name=$value";; ''|'#'*) ;; *) echo 'Kunci backup.env tidak dikenal.' >&2; exit 1;; esac
done < /etc/insafi/backup.env
: "${AGE_RECIPIENT:?}" "${RCLONE_REMOTE:?}" "${RCLONE_SECRETS_REMOTE:?}" "${RCLONE_CONFIG:?}"
[[ $AGE_RECIPIENT =~ ^age1[a-z0-9]+$ && $RCLONE_REMOTE == *:* && $RCLONE_SECRETS_REMOTE == *:* && $RCLONE_REMOTE != "$RCLONE_SECRETS_REMOTE" ]] || exit 1
[[ ${HEALTHCHECK_URL:-} == '' || $HEALTHCHECK_URL == https://hc-ping.com/* ]] || exit 1
install -d -m 0700 /var/lib/insafi-backup
work=$(mktemp -d /var/lib/insafi-backup/work.XXXXXX)
stopped=false
notify() {
  [[ -n ${HEALTHCHECK_URL:-} ]] || return 0
  # curl config through stdin avoids exposing the secret ping URL in process arguments/logs.
  printf 'url = "%s%s"\n' "$HEALTHCHECK_URL" "$1" | curl --config - --fail --silent --max-time 15 --output /dev/null || true
}
finish() {
  local status=$?
  if [[ $stopped == true ]]; then systemctl start insafi-backend || status=1; fi
  if [[ $status == 0 ]]; then notify ''; else notify '/fail'; fi
  rm -rf -- "$work"
  exit "$status"
}
trap finish EXIT
notify '/start'
systemctl is-active --quiet insafi-backend || { echo 'Backend harus aktif sebelum backup.' >&2; exit 1; }
# Bound consistency window: no app writes between row counts, dump, and filesystem capture.
stopped=true
systemctl stop insafi-backend
for table in users orders payments attachments content_items; do
  count=$(mariadb --defaults-extra-file=/etc/insafi/backup.cnf --batch --skip-column-names insafi -e "SELECT COUNT(*) FROM $table")
  printf '%s\t%s\n' "$table" "$count" >> "$work/counts.tsv"
done
mariadb-dump --defaults-extra-file=/etc/insafi/backup.cnf --single-transaction --quick --skip-lock-tables --hex-blob insafi > "$work/database.sql"
# Include a media hash when there is at least one file. The list is NUL-safe.
media=''
while IFS= read -r -d '' item; do media=$item; break; done < <(find /var/lib/insafi/data/media -type f -print0)
if [[ -n $media ]]; then
  relative=${media#/var/lib/insafi/data/}
  (cd /var/lib/insafi/data; sha256sum -- "$relative") > "$work/media.sha256"
else printf '%s\n' 'NO_MEDIA' > "$work/media.sha256"; fi
stamp=$(date -u +%Y%m%dT%H%M%SZ)
tar -C "$work" -cf - database.sql counts.tsv media.sha256 -C /var/lib/insafi data |
  age -r "$AGE_RECIPIENT" -o "$work/insafi-data-$stamp.tar.age"
systemctl start insafi-backend
stopped=false
systemctl is-active --quiet insafi-backend
# Key material is never in the database/data archive.
age -r "$AGE_RECIPIENT" -o "$work/insafi-secrets-$stamp.env.age" /etc/insafi/backend.env
rclone --config "$RCLONE_CONFIG" copy "$work/insafi-data-$stamp.tar.age" "$RCLONE_REMOTE" --drive-use-trash
rclone --config "$RCLONE_CONFIG" copy "$work/insafi-secrets-$stamp.env.age" "$RCLONE_SECRETS_REMOTE" --drive-use-trash
# Dedicated directories only. Never purge a remote or empty Drive trash.
rclone --config "$RCLONE_CONFIG" delete "$RCLONE_REMOTE" --min-age 30d --include 'insafi-data-*.tar.age' --drive-use-trash
rclone --config "$RCLONE_CONFIG" delete "$RCLONE_SECRETS_REMOTE" --min-age 30d --include 'insafi-secrets-*.env.age' --drive-use-trash
printf '%s\n' 'Backup data dan rahasia terenkripsi terkirim; retensi 30 hari diterapkan.'
