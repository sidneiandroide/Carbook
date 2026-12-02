from pathlib import Path
root = Path(__file__).resolve().parents[1]
source = (root / 'CarBook_REV006.html').read_text()
source = source.replace('REV006', 'REV008')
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
(assets / 'index.html').write_text(source)

# Additive REV008 UI, bundled with no network dependency.
source = source.replace('</style>', (root / 'web/rev008.css').read_text() + '</style>')
addon = (root / 'web/maintenance.js').read_text() + '\n' + (root / 'web/rev008.js').read_text()
assert source.count('render();</script>') == 1
source = source.replace('render();</script>', addon + '\nrender();</script>')
(assets / 'index.html').write_text(source)
