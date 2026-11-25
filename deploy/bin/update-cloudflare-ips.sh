#!/usr/bin/env bash
set -euo pipefail
[[ $EUID == 0 ]] || { echo 'Jalankan dengan sudo.' >&2; exit 1; }
exec 9>/run/lock/insafi-cloudflare.lock
flock -n 9 || exit 1
target=/etc/nginx/insafi/cloudflare-ips.conf
tmp=$(mktemp -d /etc/nginx/insafi/.cf-update.XXXXXX)
had_old=false
installed=false
finish() {
  local status=$?
  if [[ $status != 0 && $installed == true ]]; then
    if [[ $had_old == true ]]; then mv -f "$tmp/old" "$target"; else rm -f "$target"; fi
    nginx -t && systemctl reload nginx || true
  fi
  rm -rf -- "$tmp"
  exit "$status"
}
trap finish EXIT
curl --fail --silent --show-error --proto '=https' --tlsv1.2 --max-time 30 https://www.cloudflare.com/ips-v4 -o "$tmp/v4"
curl --fail --silent --show-error --proto '=https' --tlsv1.2 --max-time 30 https://www.cloudflare.com/ips-v6 -o "$tmp/v6"
python3 - "$tmp" <<'PY'
import ipaddress, pathlib, sys
p=pathlib.Path(sys.argv[1]); nets=[]
for version in (4,6):
    lines=(p/f'v{version}').read_text().splitlines()
    if not 1 <= len(lines) <= 100: raise SystemExit('Invalid Cloudflare range count')
    for line in lines:
        n=ipaddress.ip_network(line, strict=True)
        if n.version != version or not n.is_global or n.prefixlen == 0: raise SystemExit('Invalid proxy range')
        nets.append(str(n))
if len(nets)!=len(set(nets)): raise SystemExit('Duplicate proxy range')
(p/'new').write_text(''.join(f'set_real_ip_from {n};\n' for n in nets))
PY
if [[ -f $target ]]; then cp -p "$target" "$tmp/old"; had_old=true; fi
chmod 0644 "$tmp/new"
mv -f "$tmp/new" "$target"
installed=true
nginx -t
systemctl reload nginx
printf '%s\n' 'Cloudflare ranges validated, installed and nginx reloaded.'
