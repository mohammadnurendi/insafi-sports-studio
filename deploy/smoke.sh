#!/usr/bin/env bash
set -euo pipefail
domain=${1:-insafisports.com}
[[ $domain =~ ^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$ ]] || { echo 'Domain tidak sah.' >&2; exit 1; }
origin_ip=${ORIGIN_IP:-76.13.192.117}
[[ $origin_ip =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]] || exit 1
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
opts=(--silent --show-error --max-time 20 --path-as-is)
if [[ -n ${RESOLVE_IP:-} ]]; then
  opts+=(--resolve "$domain:443:$RESOLVE_IP" --resolve "admin.$domain:443:$RESOLVE_IP" --resolve "$domain:80:$RESOLVE_IP")
fi
request() {
  code=$(curl "${opts[@]}" -D "$work/headers" -o "$work/body" -w '%{http_code}' "$1")
}
expect() { [[ $code == "$1" ]] || { echo "FAIL: $2 (HTTP $code)" >&2; exit 1; }; }
header() { grep -Eiq -- "$1" "$work/headers" || { echo "FAIL header: $1" >&2; exit 1; }; }
no_cookie() { if grep -Eiq '^set-cookie:' "$work/headers"; then echo 'FAIL: public Set-Cookie' >&2; exit 1; fi; }
request "http://$domain/"; expect 308 'HTTP redirect'; header '^location: https://'
request "https://$domain/"; expect 200 'website'; header '^strict-transport-security:'; no_cookie
request "https://$domain/kalkulator/"; expect 200 'calculator'; header '^x-robots-tag:.*noindex'; no_cookie
request "https://$domain/api/admin/me"; expect 404 'public admin blocked'; no_cookie
request "https://$domain/admininsafiid/"; expect 404 'public admin UI blocked'
request "https://$domain/api/public/content/preview"; expect 404 'preview internet blocked'
request "https://admin.$domain/"; expect 302 'admin redirect'; header '^x-robots-tag:.*noindex'; header '^strict-transport-security:'
request "https://admin.$domain/admininsafiid"; expect 308 'basePath slash'
request "https://admin.$domain/admininsafiid/"; expect 200 'admin static'; header '^content-security-policy:'; header '^cache-control:.*no-cache'
asset=$(grep -oE '/admininsafiid/_next/static/[^" ]+\.js' "$work/body" | head -1 || true)
[[ -n $asset ]] || { echo 'FAIL: no Next asset' >&2; exit 1; }
request "https://admin.$domain$asset"; expect 200 'Next static asset'; header '^cache-control:.*immutable'; header '^x-robots-tag:.*noindex'
request "https://admin.$domain/api/admin/me"; expect 401 'anonymous admin API'; header '^x-robots-tag:.*noindex'
request "https://admin.$domain/api/public/content/preview"; expect 404 'admin preview internet blocked'
for host in "$domain" "admin.$domain"; do
  request "https://$host/media/"; expect 404 'no directory listing'
  for path in '/media/..%2fprivate/test' '/media//originals/test' '/media/originals/test' '/media/private/test'; do
    request "https://$host$path"
    [[ $code == 400 || $code == 404 ]] || { echo "FAIL traversal: $code" >&2; exit 1; }
  done
  request "https://$host/not-a-real-insafi-route"
  expect 404 'unknown route'
  if grep -Eiq 'nginx/[0-9]|/srv/insafi|stack trace|node_modules' "$work/body"; then echo 'FAIL: internal error details' >&2; exit 1; fi
done
if [[ -n ${MEDIA_PATH:-} ]]; then
  [[ $MEDIA_PATH =~ ^/media/[a-f0-9]{16}/[0-9]{2,4}\.(webp|avif)$ ]] || exit 1
  request "https://$domain$MEDIA_PATH"; expect 200 'public media'; header '^cache-control:.*immutable'; no_cookie
else echo 'SKIP: set MEDIA_PATH to a real responsive image to test immutable media.'; fi
if curl --silent --max-time 5 "http://$origin_ip/" -o /dev/null; then echo 'FAIL: direct IP HTTP accepted' >&2; exit 1; fi
if curl --silent --max-time 5 --insecure "https://$origin_ip/" -o /dev/null; then echo 'FAIL: direct IP HTTPS accepted' >&2; exit 1; fi
# Explicit opt-in: this checks limits with a small burst, never a load test, and can temporarily use your IP allowance.
if [[ ${CHECK_RATE_LIMIT:-0} == 1 ]]; then
  found=false
  for i in {1..12}; do
    code=$(curl "${opts[@]}" -o /dev/null -w '%{http_code}' -H "Origin: https://admin.$domain" -H 'Content-Type: application/json' --data '{"username":"smoke.nonexistent","password":"invalid-smoke-password"}' "https://admin.$domain/api/admin/auth/login")
    if [[ $code == 429 ]]; then found=true; break; fi
  done
  [[ $found == true ]] || { echo 'FAIL: no rate limit observed' >&2; exit 1; }
else echo 'SKIP: CHECK_RATE_LIMIT=1 enables a bounded login-rate check.'; fi
echo 'Smoke checks completed. 503 recovery is a separate controlled maintenance check in runbook.'
