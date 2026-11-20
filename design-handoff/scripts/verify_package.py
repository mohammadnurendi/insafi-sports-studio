"""Verify the handoff archive contents; does not claim website/browser QA."""
from pathlib import Path
import json, hashlib, sys, re
root=Path(__file__).resolve().parents[1]
issues=[]
manifest=json.loads((root/'references/MANIFEST.json').read_text(encoding='utf-8'))
expected={'/','/katalog','/material','/size-chart','/how-to-order','/portofolio','/about-us','/contact'}
if len(manifest['pages'])!=8 or {p['route'] for p in manifest['pages']}!=expected:
    issues.append('Expected exactly eight final routes')
for page in manifest['pages']:
    path=root/page['path']
    if not path.is_file(): issues.append('Missing '+page['path']); continue
    if hashlib.sha256(path.read_bytes()).hexdigest()!=page['sha256']: issues.append('Reference hash mismatch '+page['path'])
for path in root.rglob('*.json'):
    try: json.loads(path.read_text(encoding='utf-8'))
    except Exception as err: issues.append(str(path.relative_to(root))+': '+str(err))
for relative in ['AGENTS.md','README-MULAI-DI-SINI.md','prompts/00-MASTER-PROMPT.txt','review.html','data/ASSET-INVENTORY.csv','qa/ACCEPTANCE.md']:
    if not (root/relative).is_file(): issues.append('Missing '+relative)
if len(list((root/'docs/pages').glob('*.md')))!=8: issues.append('Expected 8 page specs')
chart=json.loads((root/'data/size-chart.reference-only.json').read_text(encoding='utf-8'))
if chart.get('approvedForProduction') is not False: issues.append('Reference-only size chart must stay unapproved')
config=json.loads((root/'data/site.config.json').read_text(encoding='utf-8'))
if config['whatsapp']['value']!='6289654269940': issues.append('Unexpected WhatsApp configuration')
if not all(config['removed'].values()): issues.append('Removed sections changed')
provided=root/'data/provided-assets.json'
if provided.exists():
    for asset in json.loads(provided.read_text(encoding='utf-8'))['assets']:
        file=root/asset['path']
        if not file.is_file() or hashlib.sha256(file.read_bytes()).hexdigest()!=asset['sha256']:
            issues.append('Provided asset hash mismatch '+asset['path'])
hashfile=root/'PACKAGE-SHA256.txt'
if hashfile.exists():
    for line in hashfile.read_text(encoding='utf-8').splitlines():
        digest,relative=line.split('  ',1); path=root/relative
        if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest()!=digest: issues.append('Package hash mismatch '+relative)
if issues:
    print('\n'.join(issues)); sys.exit(1)
print('PASS: 8 references, route map, hashes, JSON, specs, data flags and package files.')
print('Website visual/browser/build QA remains the implementing Codex task.')

