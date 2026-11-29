from pathlib import Path
root = Path(__file__).resolve().parents[1]
source = (root / 'CarBook_REV006.html').read_text()
needle = 'function backup(){'
assert source.count(needle) == 1
source = source.replace(needle, needle + "if(window.CarBookAndroid){CarBookAndroid.exportBackup(JSON.stringify(state,null,2));return;}")
assets = root / 'android/app/src/main/assets'
assets.mkdir(parents=True, exist_ok=True)
(assets / 'index.html').write_text(source)
