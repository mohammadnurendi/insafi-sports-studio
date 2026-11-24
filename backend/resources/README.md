# resources/

Static data files read by the backend at start. Never executed.

## common-passwords.txt

Breached passwords rejected by `passwordProblem()` in `src/security.ts`.

- Source: SecLists (MIT license), pinned to commit `fcde9140df969b1e4d7bb056122646dace4ed4cc`:
  `https://raw.githubusercontent.com/danielmiessler/SecLists/fcde9140df969b1e4d7bb056122646dace4ed4cc/Passwords/Common-Credentials/Pwdb_top-1000000.txt`
- SHA-256 of the downloaded file (8,755,171 bytes, 1,000,000 lines):
  `e9a88f67aafe65496682dc374559ee714e978bee50314767494c3e37a18c9fc8`
- Kept: entries of 12 to 256 characters (JavaScript `length`, same as the password rule), lowercased, duplicates and
  control characters removed, frequency order preserved. Result: 29,951 entries, 426,874 bytes,
  SHA-256 `cd4705431f7773dd84ee55d76d9d673be03c425ac4e5df5ba3b6b026f738d605`.
- To refresh: download a newer pinned commit into an empty folder, apply the same filter, update this file and the hashes.
