# Internal calculator integration

The user-provided Insafi-Kalkulator-Invoice.zip is served as a standalone static app at /kalkulator. No menu/footer/sitemap link is added. Vercel rewrites both path forms to its index; an explicit base keeps relative assets correct. HTML and HTTP noindex/nofollow/noarchive directives exclude indexing. This is an unlisted URL, not authentication.

Calculator prices, merchant settings and orders remain local to the visitor browser. The public website pricing/data is unchanged. Runtime assets and bundled PDF/font licenses are retained; upload instructions and example PDF are not published.

Verification: production build; browser calculation (12×87,000 and24×87,000), reload persistence, invoice preview, actual PDF download, four viewport widths and no JavaScript errors. Production path/header/assets and public navigation will be checked after deployment.

Embedded contact/address/bank defaults are blank in the published bundle. Owner enters those in browser-local Settings. Automatic approval review rejected uploading the embedded personal business/payment defaults; no such defaults are published.
