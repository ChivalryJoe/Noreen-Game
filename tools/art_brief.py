"""美術派工:提示詞從 docs/art-spec.md 摘,流程見 docs/art-pipeline.md。

  python3.12 tools/art_brief.py prompt <清單.csv> [id...]   印提示詞
  python3.12 tools/art_brief.py manual <清單.csv> [id...]   出給使用者自己畫的清單
  python3.12 tools/art_brief.py run    <清單.csv> [id...]   Codex 畫→檢查→Antigravity 看→總圖(放背景跑)
  python3.12 tools/art_brief.py selftest
"""
import csv, json, re, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from PIL import Image, ImageDraw, ImageStat

for s in (sys.stdout, sys.stderr): s.reconfigure(encoding='utf-8')
REPO = Path(__file__).resolve().parents[1]
PAIR = REPO / 'tools/art_pair.mjs'
def outer():  # 公開倉庫外面那一層(交接工具、art_work);工作樹裡也找得到
    g = subprocess.run(['git', '-C', str(REPO), 'rev-parse', '--path-format=absolute', '--git-common-dir'], capture_output=True, encoding='utf-8').stdout.strip()
    return Path(g).parents[1]
DIRS = {'friend': 'friends', 'pest': 'pests', 'postcard': 'postcards'}
EELS = ['img/eels/eel_a_base.png', 'img/eels/eel_a_base_happy.png', 'img/eels/eel_b_base.png']
FEAT, AVOID = '辨識特徵（必畫）', '不要畫'

class Stop(Exception):
    """整批停下來回報"""

def load(path, ids=()):
    items = [{k.strip(): (v or '').strip() for k, v in r.items()} for r in csv.DictReader(open(path, encoding='utf-8-sig'))]
    if ids: items = [x for x in items if x['id'] in ids]
    if not items: sys.exit('清單裡沒有要做的項目')
    for x in items:
        if x['kind'] not in DIRS: sys.exit(f"{x['id']}:kind 要是 friend、pest 或 postcard")
        if x.get(FEAT, '') in ('', '待查證'): sys.exit(f"{x['id']}:辨識特徵還沒查證,不能派")
    return items

def blocks():
    return dict(re.findall(r'^```art:([\w-]+)\n(.*?)\n```', (REPO / 'docs/art-spec.md').read_text(encoding='utf-8'), re.M | re.S))

def prompt(x, stage):
    b, kind = blocks(), x['kind']
    tail = b[f'line-{kind}'] if stage == 'line' else b['color-postcard' if kind == 'postcard' else 'color-friend']
    text = f'{b[stage]} {tail}'.replace('[主體]', x.get('學名或地點') or x['名稱']).replace('[特徵]', x[FEAT])
    if x.get(AVOID) not in (None, '', '待查證'): text += f' Do not draw: {x[AVOID]}.'
    return text

def attach_note(x, first):  # 清單另外附的圖,從第 first 張起
    keys = [k for k in ('原圖', '照片') if x.get(k)]
    return ''.join(f' Image {first + n} is ' + ('the current picture: keep its composition and fix only what is wrong.' if k == '原圖' else 'a real reference photo: use it for facts only.')
                   for n, k in enumerate(keys))

# ---------- 派工 ----------
HEAD = ('Use the built-in image_gen tool exactly ONCE. Then copy the generated PNG to ./{out} (copy the file you just generated, nothing else) and stop. '
        'The generated file is the newest PNG under ~/.codex/generated_images/$CODEX_THREAD_ID/ (CODEX_THREAD_ID is an environment variable in your shell). '
        'No other commands, no CLI or API fallback. If the tool is unavailable, say so and stop. Final answer: one line.\n\n')

def codex_call(task, imgs, out):
    r = subprocess.run(['node', str(outer() / '交接工具/codex-smart.mjs'), '--tier', 'low', '--no-web', '--write', '--cwd', str(out.parent),
                        '--task', HEAD.format(out=out.name) + task, '--images', ','.join(map(str, imgs))], capture_output=True, encoding='utf-8')
    return r.returncode, (r.stdout or '') + (r.stderr or '')

def agy_call(task, files):
    r = subprocess.run(['node', str(outer() / '交接工具/agy-smart.mjs'), '--tier', 'low', '--task', task, '--files', ','.join(map(str, files))],
                       capture_output=True, encoding='utf-8')
    return r.returncode, r.stdout if r.returncode == 0 else r.stderr

def reset_seconds(msg):
    """Codex 訊息裡「try again in 2 hours 5 minutes」的秒數;看不懂或要等超過一天回 None"""
    m = re.search(r'(?:try again|resets?) in ([^.\n]+)', msg, re.I)
    if not m or re.search(r'day|week', m[1], re.I): return None
    unit = {'h': 3600, 'm': 60, 's': 1}
    total = sum(int(n) * unit[u.lower()] for n, u in re.findall(r'(\d+)\s*([hms])', m[1], re.I))
    return total or None

def generate(call, task, imgs, out, sleep=time.sleep):
    if out.exists(): return True
    while True:
        code, msg = call(task, imgs, out)
        if out.exists(): return True
        if '另一個派工' in msg: sleep(60)
        elif code == 3:
            wait = reset_seconds(msg) if 'Codex 官方額度用完' in msg else None
            if wait is None: raise Stop('Codex 額度用完(週額度、本機上限,或看不出多久重置):' + msg[-400:])
            print(f'  Codex 額度用完,{wait // 60} 分鐘後重試', flush=True); sleep(wait + 60)
        else:
            print('  Codex 失敗', code, msg[-400:], flush=True); return False

# ---------- 圖 ----------
def pair(*a):
    r = subprocess.run(['node', str(PAIR), *map(str, a)], capture_output=True, encoding='utf-8')
    return r.returncode == 0, ((r.stdout or '') + (r.stderr or '')).strip()

def flat(path, size=None):
    im = Image.open(path).convert('RGBA'); bg = Image.new('RGBA', im.size, 'white'); bg.alpha_composite(im)
    return bg.convert('RGB').resize(size or im.size, Image.LANCZOS)

def align(line, paint):  # 上色圖常偏一點:找讓線稿黑線底下最暗的位移和縮放
    mask = flat(line).convert('L').point(lambda v: 255 if v < 128 else 0); gray = paint.convert('L')
    def fit(im, dx, dy, z):
        cx, cy = im.width / 2, im.height / 2
        return im.transform(im.size, Image.AFFINE, (1 / z, 0, cx - cx / z - dx, 0, 1 / z, cy - cy / z - dy), Image.BICUBIC, fillcolor='white')
    score = lambda a: ImageStat.Stat(fit(gray, *a), mask).mean[0]
    best = (0, 0, 1.0); val = score(best)
    for st, sz in ((3, .004), (1, .002), (.5, .001)):
        moved = True
        while moved:
            moved = False
            for d in ((st, 0, 0), (-st, 0, 0), (0, st, 0), (0, -st, 0), (0, 0, sz), (0, 0, -sz)):
                c = tuple(a + b for a, b in zip(best, d)); v = score(c)
                if v < val - .01: best, val, moved = c, v, True
    return fit(paint, *best)

def contact(files, out):
    if not files: return
    cols, w = 4, 360
    sheet = Image.new('RGB', (cols * w, -(-len(files) // cols) * (w + 24)), 'white'); d = ImageDraw.Draw(sheet)
    for i, (label, f) in enumerate(files):
        im = flat(f); im.thumbnail((w, w)); x, y = i % cols * w, i // cols * (w + 24)
        sheet.paste(im, (x, y)); d.text((x + 6, y + w + 6), f'{i + 1}. {label}', fill='black')
    sheet.save(out, quality=90)

def review(agy, x, color, line):
    task = (f"審一張兒童繪本圖(第 1 個檔是全彩版,第 2 個是著色線稿)。主題:{x['名稱']}({x.get('學名或地點', '')})。必畫特徵:{x[FEAT]}。不要畫:{x.get(AVOID) or '無'}。"
            + ('明信片:實景上的字要逐字正確,主要地標不在右上角。' if x['kind'] == 'postcard' else '只能有單一個體,沒有人手、背景物件、文字。')
            + '也檢查可見的浮水印。回覆第一行只寫 OK 或 NG,第二行寫原因。')
    code, msg = agy(task, [color, line])
    if code == 3: raise Stop('Antigravity 額度不夠,請通知使用者:' + msg[-300:])
    if code != 0: return None, 'Antigravity 沒有回覆:' + msg[-300:]
    first, _, rest = msg.strip().partition('\n')
    return first.strip().upper().startswith('OK'), ' '.join(rest.split())

def one(x, out, codex, agy, sleep):
    """畫一項。回傳 (是否通過, 說明)"""
    kind, i = x['kind'], x['id']; tag = f"{kind[0]}_{i.replace('~', '_')}"; wide = kind == 'postcard'
    size = (1536, 1024) if wide else (1024, 1024)
    work = out / 'work'; work.mkdir(parents=True, exist_ok=True)
    final = {v: out / f'img/{DIRS[kind]}_{v}/{i}.png' for v in ('line', 'color')}
    for f in final.values(): f.parent.mkdir(parents=True, exist_ok=True)
    refs = [REPO / p for p in EELS + (['img/home/bedroom/room_day.jpg'] if wide else [])]
    extra = [Path(x[k]) for k in ('原圖', '照片') if x.get(k)]
    note = attach_note(x, len(refs) + 1)
    why = ''
    for attempt in range(3):  # 第一次 + NG 重畫 2 次
        t = f'{tag}_{attempt}'; line = work / f'{t}_line.png'; msg = ''
        for n in range(3):
            raw = work / f'{t}_line_raw{n}.png'
            fix = (f' A previous attempt was rejected: {why or msg}' if why or msg else '')
            if not generate(codex, prompt(x, 'line') + note + fix, refs + extra, raw, sleep): return False, '線稿沒畫出來'
            flat(raw, size).save(work / f'{t}_big.png')
            ok, msg = pair('line', work / f'{t}_big.png', line)
            if ok: break
            msg = msg[-300:]
        else: return False, '線稿過不了工具檢查:' + msg
        flat(line).save(work / f'{t}_lineflat.png')
        raw = work / f'{t}_color_raw.png'
        if not generate(codex, 'Image 1 is the line drawing to colour.\n' + prompt(x, 'color'), [work / f'{t}_lineflat.png'] + refs, raw, sleep): return False, '上色沒畫出來'
        align(line, flat(raw, size)).save(work / f'{t}_paint.png')
        shutil.copy(line, final['line'])
        ok, msg = pair('compose', line, work / f'{t}_paint.png', final['color'])
        if ok:
            one_csv = work / 'one.csv'
            with open(one_csv, 'w', encoding='utf-8-sig', newline='') as f:
                w = csv.DictWriter(f, fieldnames=list(x)); w.writeheader(); w.writerow(x)
            ok, msg = pair('check', one_csv, '--root', out)
        if not ok: why = msg[-300:]; continue
        passed, why = review(agy, x, final['color'], final['line'])
        if passed is None: return False, why
        if passed: return True, why
        print('  NG:', why, flush=True)
    return False, 'NG:' + why

def run(items, out, codex=codex_call, agy=agy_call, sleep=time.sleep):
    out.mkdir(parents=True, exist_ok=True)
    state = out / 'result.json'
    done = json.loads(state.read_text(encoding='utf-8')) if state.exists() else {}
    streak, stopped = 0, ''
    for n, x in enumerate(items):
        key = f"{x['kind']}/{x['id']}"
        if done.get(key, [False])[0]: continue
        print(f'{n + 1}/{len(items)} {key}', flush=True)
        try: ok, why = one(x, out, codex, agy, sleep)
        except Stop as e: stopped = str(e); break
        except Exception as e: ok, why = False, f'{type(e).__name__}: {e}'
        done[key] = [ok, why]; state.write_text(json.dumps(done, ensure_ascii=False, indent=1), encoding='utf-8')
        streak = 0 if ok else streak + 1
        if streak >= 3: stopped = '連續 3 項失敗'; break
    good = [x for x in items if done.get(f"{x['kind']}/{x['id']}", [False])[0]]
    contact([(x['id'], out / f"img/{DIRS[x['kind']]}_color/{x['id']}.png") for x in good], out / 'sheet.jpg')
    bad = [f'- {k}:{v[1]}' for k, v in done.items() if not v[0]]
    report = '\n'.join([f'通過 {len(good)}/{len(items)}', f'停下原因:{stopped}' if stopped else '跑完整份清單', *bad])
    (out / 'result.md').write_text(report + '\n', encoding='utf-8'); print(report)
    return stopped

def manual(items, out):
    out.mkdir(parents=True, exist_ok=True)
    text = ['# 手動畫圖清單', '一次畫一張。先畫線稿交回,清好的線稿拿到後再上色。短邊不足 1024 像素會退件。', '畫風參考圖(每次附上):' + '、'.join(EELS) + '(明信片另加 img/home/bedroom/room_day.jpg)']
    for n, x in enumerate(items, 1):
        i = x['id']
        text += [f"## {n}. {x['名稱']}({x.get('學名或地點', '')})",
                 f"- 要確認:{x[FEAT]};不要畫:{x.get(AVOID) or '無'}",
                 '- 規格:' + ('橫式 3:2(1536×1024)' if x['kind'] == 'postcard' else '正方形 1024×1024,白底'),
                 *[f'- 另外附上{k}:`{x[k]}`' for k in ('原圖', '照片') if x.get(k)],
                 f'- 線稿存成 `{n:02d}_{i}_line.png`', '```', prompt(x, 'line') + attach_note(x, len(EELS) + 1 + (x['kind'] == 'postcard')), '```',
                 f'- 上色(附清好的線稿)存成 `{n:02d}_{i}_paint.png`', '```', prompt(x, 'color'), '```']
    (out / '清單.md').write_text('\n'.join(text) + '\n', encoding='utf-8'); print(out / '清單.md')

def selftest():
    tmp = Path(tempfile.mkdtemp(prefix='art_brief_'))
    item = lambda i, kind='friend': {'id': i, 'kind': kind, '名稱': '測試', '學名或地點': 'test', FEAT: '四格', AVOID: ''}
    for kind in DIRS:
        for stage in ('line', 'color'):
            p = prompt(item('a', kind), stage); assert '[' not in p and 'test' in p, (kind, stage, p)
    print('  ok 各類別提示詞組得出來')
    assert reset_seconds('usage limit, try again in 2 hours 5 minutes.') == 7500 and reset_seconds('try again in 3 days 1 hour') is None and reset_seconds('quota') is None
    slept, calls = [], []
    def limited(task, imgs, out):
        calls.append(1)
        if len(calls) == 1: return 3, 'try again in 1 s\nCodex 官方額度用完。'
        out.write_bytes(b'x'); return 0, ''
    def nap(s): slept.append(s); time.sleep(.05)
    assert generate(limited, 't', [], tmp / 'q.png', nap) and len(slept) == 1
    try: generate(lambda *a: (3, '今天的 tokens 額度用完'), 't', [], tmp / 'w.png', nap); raise AssertionError('本機上限要停')
    except Stop: pass
    print('  ok 5 小時額度睡眠重試、本機上限停下')
    def fake(task, imgs, out):
        if 'line_raw' in out.name:
            im = Image.new('RGB', (1024, 1024), 'white'); d = ImageDraw.Draw(im)
            for a in (160, 508, 856): d.rectangle([a, 160, a + 8, 864], 'black'); d.rectangle([160, a, 864, a + 8], 'black')
        else: im = Image.new('RGB', (1024, 1024), (200, 180, 150))
        im.save(out); return 0, ''
    answers = iter(['NG\n少一格', 'OK\n好'])
    seen = []
    def agy(task, files): seen.append(1); return 0, next(answers, 'OK\n好')
    assert run([item('a')], tmp / 'r1', fake, agy, nap) == '' and len(seen) == 2 and (tmp / 'r1/sheet.jpg').exists(), (tmp / 'r1/result.md').read_text(encoding='utf-8')
    run([item('a')], tmp / 'r1', fake, agy, nap); assert len(seen) == 2
    print('  ok NG 重畫後通過、做完的跳過')
    assert run([item(c) for c in 'abcd'], tmp / 'r2', lambda *a: (1, 'boom'), agy, nap) == '連續 3 項失敗'
    assert 'friend/d' not in (tmp / 'r2/result.md').read_text(encoding='utf-8')
    assert '請通知使用者' in run([item('a')], tmp / 'r3', fake, lambda *a: (3, '只剩 5%'), nap)
    print('  ok 連續失敗停下、Antigravity 額度不夠停下')
    manual([item('a')], tmp / 'm')
    shutil.rmtree(tmp, ignore_errors=True)
    print('自我測試全部通過')

if __name__ == '__main__':
    cmd, *rest = sys.argv[1:] or ['']
    if cmd == 'selftest': selftest()
    elif cmd in ('prompt', 'manual', 'run') and rest:
        items = load(rest[0], rest[1:]); out = outer() / 'art_work' / Path(rest[0]).stem
        if cmd == 'prompt':
            for x in items: print(f"== {x['id']} 線稿\n{prompt(x, 'line')}\n== {x['id']} 上色\n{prompt(x, 'color')}\n")
        elif cmd == 'manual': manual(items, out)
        else: run(items, out)
    else: print(__doc__); sys.exit(2)
