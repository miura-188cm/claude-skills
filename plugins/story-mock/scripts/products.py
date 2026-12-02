#!/usr/bin/env python3
import argparse
import datetime
import json
import os
import re
import shutil
import sys
import tempfile
import zipfile

LEVELS = ('rough', 'standard', 'precise')
LABEL = {'rough': 'ラフ', 'standard': '標準', 'precise': '精密'}


def products_dir(data):
    d = os.path.join(data, 'products')
    os.makedirs(d, exist_ok=True)
    return d


def check_name(name):
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', name):
        sys.exit('名前は英小文字・数字・ハイフンで付けてください: ' + name)


def levels_of(base):
    return [l for l in LEVELS if os.path.exists(os.path.join(base, l, 'kit.md'))]


def cmd_list(args):
    root = products_dir(args.data)
    names = sorted(n for n in os.listdir(root) if os.path.isdir(os.path.join(root, n)))
    if not names:
        print('プロダクトの設定はまだありません (%s)' % root)
        return
    for n in names:
        base = os.path.join(root, n)
        meta = {}
        if os.path.exists(os.path.join(base, 'product.json')):
            with open(os.path.join(base, 'product.json'), encoding='utf-8') as f:
                meta = json.load(f)
        have = '・'.join(LABEL[l] for l in levels_of(base)) or 'なし'
        print('%s  %s  段階: %s  取得: %s' % (n, meta.get('title', n), have, meta.get('capturedAt', '-')))


def cmd_init(args):
    check_name(args.name)
    base = os.path.join(products_dir(args.data), args.name)
    for l in LEVELS:
        os.makedirs(os.path.join(base, l), exist_ok=True)
    meta_path = os.path.join(base, 'product.json')
    meta = {}
    if os.path.exists(meta_path):
        with open(meta_path, encoding='utf-8') as f:
            meta = json.load(f)
    meta.update({k: v for k, v in {
        'name': args.name, 'title': args.title or meta.get('title') or args.name,
        'source': {k: v for k, v in {'url': args.url, 'repo': args.repo, 'start': args.start}.items() if v} or meta.get('source', {}),
        'capturedAt': datetime.date.today().isoformat(),
    }.items()})
    with open(meta_path, 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    print(base)


def cmd_export(args):
    check_name(args.name)
    base = os.path.join(products_dir(args.data), args.name)
    if not os.path.isdir(base):
        sys.exit('プロダクトの設定がありません: ' + args.name)
    out = os.path.abspath(args.out or (args.name + '.zip'))
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for d, _, fs in os.walk(base):
            for f in sorted(fs):
                p = os.path.join(d, f)
                z.write(p, os.path.join(args.name, os.path.relpath(p, base)))
    print('%s (%d KB)' % (out, os.path.getsize(out) // 1024))


def cmd_import(args):
    src = os.path.abspath(args.zip)
    with zipfile.ZipFile(src) as z:
        names = z.namelist()
        tops = {n.split('/')[0] for n in names if n.strip('/')}
        if len(tops) != 1:
            sys.exit('zip の直下はプロダクトのフォルダ 1 つにしてください')
        name = tops.pop()
        check_name(name)
        for n in names:
            if n.startswith('/') or '..' in n.split('/'):
                sys.exit('zip の中に置き場の外を指すパスがあります: ' + n)
        if f'{name}/product.json' not in names:
            sys.exit('product.json が入っていません')
        dest = os.path.join(products_dir(args.data), name)
        tmp = tempfile.mkdtemp(dir=products_dir(args.data))
        z.extractall(tmp)
    if os.path.exists(dest):
        shutil.rmtree(dest)
    shutil.move(os.path.join(tmp, name), dest)
    shutil.rmtree(tmp)
    print('%s を取り込みました (段階: %s)' % (name, '・'.join(LABEL[l] for l in levels_of(dest)) or 'なし'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--data', default=os.environ.get('STORY_MOCK_DATA'), required=os.environ.get('STORY_MOCK_DATA') is None)
    sub = ap.add_subparsers(dest='cmd', required=True)
    sub.add_parser('list')
    p = sub.add_parser('init'); p.add_argument('name'); p.add_argument('--title'); p.add_argument('--url'); p.add_argument('--repo'); p.add_argument('--start')
    p = sub.add_parser('export'); p.add_argument('name'); p.add_argument('-o', '--out')
    p = sub.add_parser('import'); p.add_argument('zip')
    args = ap.parse_args()
    {'list': cmd_list, 'init': cmd_init, 'export': cmd_export, 'import': cmd_import}[args.cmd](args)


if __name__ == '__main__':
    main()
