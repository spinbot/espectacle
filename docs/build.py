# Builds index.html (for GitHub Pages) from site.html, the page content shared with the preview.
import pathlib
here = pathlib.Path(__file__).parent
body = (here / 'site.html').read_text()
# Visit counts (GoatCounter: no cookies). Only on the published page, not in previews of site.html. Page
# views are counted on load, and clicks on anything with data-goatcounter-click as named events.
ANALYTICS = ('<script data-goatcounter="https://spinbot.goatcounter.com/count"\n'
             '        async src="https://gc.zgo.at/count.js"></script>\n')
head_end = body.index('</style>') + len('</style>')
page = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        + body[:head_end] + '\n' + ANALYTICS + '</head>\n<body>\n' + body[head_end:].lstrip() + '</body>\n</html>\n')
(here / 'index.html').write_text(page)
print('wrote index.html', len(page))
