from pathlib import Path
import sys,zipfile
root=Path(__file__).resolve().parents[1]
name=sys.argv[1] if len(sys.argv)>1 else 'Mellow-Muffin-Updated'
output=(Path(sys.argv[2]) if len(sys.argv)>2 else root.parent)/(name+'.zip')
folders=['src','public','dist','scripts','supabase','tests','data']
paths=[]
for folder in folders:
    paths.extend(p for p in (root/folder).rglob('*') if p.is_file() and not p.is_symlink() and '__pycache__' not in p.parts)
paths.extend(p for p in root.iterdir() if p.is_file() and (p.suffix in ['.md','.json','.html','.mjs','.js'] or p.name in ['.env.example','.gitignore']))
with zipfile.ZipFile(output,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as archive:
    for p in sorted(set(paths)):
        archive.write(p,'mellow-muffin/'+p.relative_to(root).as_posix())
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
    for required in ['src/pages/Home.jsx','src/styles/mellow-home.css','src/config/giftsCatalog.json','data/mellow-products-manifest.json','dist/index.html','README.md','VALIDATION.md']:
        assert 'mellow-muffin/'+required in archive.namelist(),required
    assert not any(name.endswith('/.env') or '/node_modules/' in name for name in archive.namelist())
print(f'ZIP verified: {output} ({output.stat().st_size} bytes)')
