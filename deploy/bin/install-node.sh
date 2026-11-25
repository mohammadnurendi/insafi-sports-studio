#!/usr/bin/env bash
set -euo pipefail
[[ $EUID == 0 && $# == 2 && $1 =~ ^v24\.[0-9]+\.[0-9]+$ ]] || { echo 'sudo install-node.sh v24.X.Y <reviewed-node-keyring.kbx>' >&2; exit 1; }
version=$1
keyring=$(realpath -e -- "$2")
case $(uname -m) in x86_64) arch=x64;; aarch64) arch=arm64;; *) exit 1;; esac
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
base="https://nodejs.org/dist/$version"
archive="node-$version-linux-$arch.tar.xz"
curl --fail --silent --show-error --proto '=https' --max-time 300 "$base/$archive" -o "$work/$archive"
curl --fail --silent --show-error --proto '=https' --max-time 30 "$base/SHASUMS256.txt.asc" -o "$work/SHASUMS256.txt.asc"
gpgv --keyring "$keyring" --output "$work/SHASUMS256.txt" "$work/SHASUMS256.txt.asc"
(cd "$work"; grep "  $archive\$" SHASUMS256.txt | sha256sum --check --strict -)
target="/opt/node-$version-linux-$arch"
[[ ! -e $target ]] || { echo 'Versi ini sudah ada; periksa manual sebelum mengganti.' >&2; exit 1; }
tar --extract --xz --file "$work/$archive" --directory /opt --no-same-owner
for bin in node npm npx; do ln -sfn "$target/bin/$bin" "/usr/local/bin/$bin"; done
/usr/local/bin/node --version
/usr/local/bin/npm --version
