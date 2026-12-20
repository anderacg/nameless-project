"""Package the procedural workshop into one offline HTML. No third-party dependencies."""
from pathlib import Path
p = Path(__file__).resolve().parent
html = (p / 'index.html').read_text()
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + (p / 'style.css').read_text() + '</style>')
for name in ['portrait-engine.js', '../painted/painted-data.js', '../painted/painted-engine.js', '../painted/workshop-adapter.js', 'portrait-generation.js', 'workshop.js', 'studio.js']:
    source = (p / name).read_text()
    # (the painted atlases' PNGs as data too: the workshop is one offline file)
    if name == '../painted/painted-data.js':
        source += (p / '../painted/painted-sheets.js').read_text()
    source = source.replace('</script', '<\\/script')
    html = html.replace('<script src="' + name + '"></script>', '<script>' + source + '</script>')
(p / 'portrait-workshop-grayscale.html').write_text(html)
print('Built portrait-workshop-grayscale.html')
