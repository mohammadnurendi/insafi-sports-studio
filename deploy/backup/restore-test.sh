#!/usr/bin/env bash
set -euo pipefail
umask 077
# Run on owner's isolated Linux recovery machine, NOT on production. Private age key stays off the VPS.
[[ $# == 3 ]] || { echo 'Pemakaian: restore-test.sh <backup.tar.age> <age-private-key> <restore-admin.cnf>' >&2; exit 1; }
archive=$(realpath -e -- "$1")
key=$(realpath -e -- "$2")
cnf=$(realpath -e -- "$3")
work=$(mktemp -d "${TMPDIR:-/tmp}/insafi-restore.XXXXXX")
db="insafi_restore_test_$(date -u +%Y%m%d%H%M%S)_${RANDOM}"
created=false
finish() {
  local status=$?
  if [[ $created == true ]]; then mariadb --defaults-extra-file="$cnf" -e "DROP DATABASE \`$db\`" || status=1; fi
  rm -rf -- "$work"
  exit "$status"
}
trap finish EXIT
age -d -i "$key" -o "$work/payload.tar" "$archive"
# Reject absolute paths, traversal and links before extracting even an encrypted archive.
python3 - "$work" <<'PY'
import pathlib, sys, tarfile
p=pathlib.Path(sys.argv[1])
with tarfile.open(p/'payload.tar') as t:
    for m in t.getmembers():
        path=pathlib.PurePosixPath(m.name)
        if path.is_absolute() or '..' in path.parts or not (m.isfile() or m.isdir()): raise SystemExit('Unsafe archive member')
        if path.parts[0] not in ('database.sql','counts.tsv','media.sha256','data'): raise SystemExit('Unexpected archive member')
    t.extractall(p, filter='data')
PY
mariadb --defaults-extra-file="$cnf" -e "CREATE DATABASE \`$db\` CHARACTER SET utf8mb4"
created=true
# No --databases in the dump: restore into this explicitly temporary schema only.
mariadb --defaults-extra-file="$cnf" "$db" < "$work/database.sql"
while IFS=$'\t' read -r table expected; do
  [[ $table =~ ^(users|orders|payments|attachments|content_items)$ && $expected =~ ^[0-9]+$ ]] || exit 1
  actual=$(mariadb --defaults-extra-file="$cnf" --batch --skip-column-names "$db" -e "SELECT COUNT(*) FROM $table")
  [[ $actual == "$expected" ]] || { echo "Jumlah baris $table berbeda." >&2; exit 1; }
done < "$work/counts.tsv"
if grep -qx 'NO_MEDIA' "$work/media.sha256"; then
  echo 'Backup ini kosong media: uji hash belum terbukti. Ulangi dengan media sebelum go-live.' >&2
  exit 1
fi
(cd "$work/data"; sha256sum --check "$work/media.sha256")
printf '%s\n' 'Restore sementara lulus: jumlah baris dan hash media cocok. Database/folder sementara dibersihkan.'
