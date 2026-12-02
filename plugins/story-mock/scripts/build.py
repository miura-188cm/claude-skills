#!/usr/bin/env python3
import argparse
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, 'assets')
LEVELS = ('rough', 'standard', 'precise')


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def files(folder, ext):
    if not os.path.isdir(folder):
        return []
    return [os.path.join(folder, n) for n in sorted(os.listdir(folder)) if n.endswith(ext)]


def kit_dirs(conf, data):
    level = conf.get('level', 'standard')
    if level not in LEVELS:
        sys.exit('level は rough / standard / precise のどれかです: ' + level)
    product = conf.get('product')
    wire = os.path.join(ASSETS, 'kits')
    if not product:
        if level != 'rough':
            sys.exit('product が無いときはラフ (level: rough) だけ作れます')
        return [(wire, 'wire')]
    if not data:
        sys.exit('product を使うときは --data にデータ置き場を渡してください')
    base = os.path.join(data, 'products', product)
    if not os.path.isdir(base):
        sys.exit('プロダクトの設定がありません: ' + base)
    need = {'rough': ['rough'], 'standard': ['standard'], 'precise': ['standard', 'precise']}[level]
    dirs = [(wire, 'wire')] if level == 'rough' else []
    for name in need:
        d = os.path.join(base, name)
        if not os.path.exists(os.path.join(d, 'kit.js')) and not os.path.exists(os.path.join(d, 'kit.css')):
            sys.exit('%s の %s がありません。/story-mock:setup で取ってください' % (product, name))
        dirs.append((d, 'kit'))
    return dirs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project')
    ap.add_argument('--data', default=os.environ.get('STORY_MOCK_DATA'))
    ap.add_argument('-o', '--out')
    args = ap.parse_args()
    project = os.path.abspath(args.project)
    conf = json.loads(read(os.path.join(project, 'mock.json')))
    if 'kits' in conf and 'level' not in conf:
        conf['level'] = 'rough'
    dirs = kit_dirs(conf, args.data)

    def kit_file(d, stem, ext):
        p = os.path.join(d, stem + ext)
        return read(p) if os.path.exists(p) else ''

    css = [read(os.path.join(ASSETS, 'shell', 'shell.css'))]
    css += [kit_file(d, stem, '.css') for d, stem in dirs]
    css += [read(p) for p in files(os.path.join(project, 'cases'), '.css')]

    templates = []
    for p in files(os.path.join(project, 'embeds'), '.html'):
        name = os.path.splitext(os.path.basename(p))[0]
        templates.append('<script type="text/template" id="%s-src">%s</script>' % (name, read(p).replace('</script>', '<\\/script>')))

    cases = files(os.path.join(project, 'cases'), '.js')
    if not cases:
        sys.exit('cases/*.js がありません')
    js = [read(os.path.join(ASSETS, 'shell', 'core.js'))]
    js += [b for b in (kit_file(d, stem, '.js') for d, stem in dirs) if b]
    js += [read(p) for p in cases]
    js.append(read(os.path.join(ASSETS, 'shell', 'shell.js')))
    for body in js:
        if '</script>' in body:
            sys.exit('JS の中に </script> があります。文字列を分けてください')

    html = read(os.path.join(ASSETS, 'shell', 'shell.html'))
    html = html.replace('{{TITLE}}', conf['title']).replace('{{LABEL}}', conf.get('label', conf['title']))
    html = html.replace('{{CSS}}', '\n'.join(c for c in css if c))
    html = html.replace('{{TEMPLATES}}', '\n'.join(templates))
    html = html.replace('{{SCRIPTS}}', '\n'.join('<script>\n%s\n</script>' % b for b in js))

    out = os.path.abspath(args.out) if args.out else project.rstrip('/') + '.html'
    with open(out, 'w', encoding='utf-8') as f:
        f.write(html)
    n = sum('defineCase(' in read(c) for c in cases)
    print('%s (%d KB, ケース %d 件, %s / %s)' % (out, len(html.encode('utf-8')) // 1024, n, conf.get('product', '設定なし'), conf['level']))


if __name__ == '__main__':
    main()
