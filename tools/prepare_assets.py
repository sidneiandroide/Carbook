from pathlib import Path
root = Path(__file__).resolve().parents[1]
source = (root / 'CarBook_REV006.html').read_text()
source = source.replace('REV006', 'REV011')
source = source.replace("const money=x=>Number(x).toLocaleString", "const money=x=>(Math.abs(Number(x))<0.005?0:Number(x)).toLocaleString")
needle = 'function backup(){'
assert source.count(needle) == 1
source = source.replace(needle, needle + "if(window.CarBookAndroid){CarBookAndroid.exportBackup(JSON.stringify(state,null,2));return;}")
old_load = "JSON.parse(localStorage.getItem('motorlife001'))"
new_load = "JSON.parse(window.CarBookAndroid ? (CarBookAndroid.loadState() || localStorage.getItem('motorlife001')) : localStorage.getItem('motorlife001'))"
assert source.count(old_load) == 1
source = source.replace(old_load, new_load)
old_save = "function save(){try{localStorage.setItem('motorlife001',JSON.stringify(state))}catch{alert('Armazenamento local indisponível. Exporte um backup.')}}"
new_save = "function save(){let data=JSON.stringify(state);if(window.CarBookAndroid){if(!CarBookAndroid.saveState(data)){alert('Não foi possível salvar. Exporte um backup.');return;}try{localStorage.setItem('motorlife001',data)}catch{}return;}try{localStorage.setItem('motorlife001',data)}catch{alert('Armazenamento local indisponível. Exporte um backup.')}}"
assert source.count(old_save) == 1
source = source.replace(old_save, new_save)
assets = root / 'android/app/src/main/assets' 
assets.mkdir(parents=True, exist_ok=True)
# Additive REV008 UI, bundled with no network dependency.
source = source.replace('</style>', (root / 'web/rev008.css').read_text() + (root / 'web/rev009.css').read_text() + (root / 'web/rev010.css').read_text() + '</style>')
addon = (root / 'web/maintenance.js').read_text() + '\n' + (root / 'web/rev008.js').read_text()
addon += '\n' + (root / 'web/fipe-history.js').read_text() + '\n' + (root / 'web/rev009.js').read_text() + '\n' + (root / 'web/rev010.js').read_text() + '\n' + (root / 'web/fuel-history.js').read_text() + '\n' + (root / 'web/rev011.js').read_text()
import os, json, base64
profile_path = os.environ.get('CARBOOK_PRIVATE_PROFILE')
profile = json.loads(Path(profile_path).read_text()) if profile_path else {}
addon = 'const PERSONAL_PRESET=' + json.dumps(profile, ensure_ascii=True).replace('<', '\\u003c') + ';\n' + addon
photo_path = os.environ.get('CARBOOK_GARAGE_PHOTO')
addon = 'const HAS_NEW_GARAGE9=' + str(bool(photo_path)).lower() + ';\n' + addon
if photo_path:
    photo = base64.b64encode(Path(photo_path).read_bytes()).decode()
    addon = 'const NEW_GARAGE9=' + json.dumps('data:image/png;base64,' + photo) + ';\n' + addon
    source = source.replace('state.photo||car', "state.photo||'data:image/png;base64," + photo + "'")
if not photo_path:
    addon = 'const NEW_GARAGE9=null;\n' + addon
assert source.count('render();</script>') == 1
source = source.replace('render();</script>', addon + '\nrender();</script>')
(assets / 'index.html').write_text(source)
