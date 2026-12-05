# 用微軟 Edge 的神經網路語音(edge-tts)把遊戲裡的句子做成 mp3,放在 ../audio/
# 用法:python gen_voice.py            (只做還沒有的,可以中斷後再執行)
# 每個角色用不同的聲音、語速、音調。key 的算法要和 voice.js 的 vkey() 一樣。
import asyncio, json, pathlib, subprocess, sys
import edge_tts
root = pathlib.Path(__file__).resolve().parent
out = root.parent / 'audio'; out.mkdir(exist_ok=True)

TW_C, TW_Y, TW_J = 'zh-TW-HsiaoChenNeural', 'zh-TW-HsiaoYuNeural', 'zh-TW-YunJheNeural'
XY, XX, YX, YXA, YY, YJ = 'zh-CN-XiaoyiNeural', 'zh-CN-XiaoxiaoNeural', 'zh-CN-YunxiNeural', 'zh-CN-YunxiaNeural', 'zh-CN-YunyangNeural', 'zh-CN-YunjianNeural'
LN, SX = 'zh-CN-liaoning-XiaobeiNeural', 'zh-CN-shaanxi-XiaoniNeural'
# 角色 → (聲音, 語速, 音調)
V = {
  'guide': (TW_C, '-5%', '+0Hz'), 'eelA': (XY, '+0%', '+10Hz'), 'eelB': (TW_Y, '-10%', '-3Hz'),
  'bad': (YJ, '-10%', '-20Hz'), 'captain': (YY, '-5%', '-15Hz'),
  'mochi': (XY, '+15%', '+50Hz'), 'biscuit': (TW_Y, '-15%', '+20Hz'), 'dot': (XX, '+8%', '+25Hz'),
  'tide': (YX, '+0%', '-5Hz'), 'pen': (YY, '-20%', '-30Hz'), 'mud': (YXA, '+20%', '+10Hz'),
  'lanque': (TW_Y, '+10%', '+45Hz'), 'bulbul': (XY, '+12%', '+35Hz'), 'swallow': (XX, '+20%', '+50Hz'),
  'cabbage': (TW_J, '-15%', '-15Hz'), 'bat': (YXA, '+25%', '+60Hz'), 'barbet': (TW_C, '+5%', '+30Hz'),
  'panda': (YXA, '-20%', '-10Hz'), 'civet': (TW_J, '-5%', '+10Hz'), 'cow': (LN, '-25%', '-30Hz'),
  'heron': (TW_J, '-10%', '-5Hz'), 'egret': (TW_C, '-10%', '-5Hz'), 'firefly': (XX, '-5%', '+35Hz'),
  'hermit': (SX, '+10%', '+25Hz'), 'muntjac': (TW_Y, '-5%', '+25Hz'), 'kingfisher': (XY, '+25%', '+40Hz'),
  'owl': (YY, '-25%', '-20Hz'), 'butterfly': (TW_C, '-5%', '+40Hz'), 'turtle': (YX, '-25%', '-22Hz'),
  'cat': (XX, '+0%', '+30Hz'), 'duck': (YX, '+10%', '+20Hz'), 'gull': (YJ, '+5%', '+10Hz'),
}
# 第二批朋友(貓、狗、蝴蝶、台灣特有種…)的聲音:依性別、音調、語速從聲音庫挑
fvj = root / 'friend_voice.json'
if fvj.exists():
    FVF, FVM = [XY, XX, TW_C, TW_Y, YXA], [YX, YY, TW_J, YJ, LN]
    for i, (fid, (g, p, r, grp)) in enumerate(json.loads(fvj.read_text(encoding='utf-8')).items()):
        pool = FVF if g == 'f' else FVM
        V[fid] = (pool[(i * 3 + len(fid)) % len(pool)], '%+d%%' % round((r - 1) * 100), '%+dHz' % round((p - 1) * 55))
def h32(s, seed):
    h = seed
    u = s.encode('utf-16-le')
    for i in range(0, len(u), 2):
        h ^= u[i] | (u[i + 1] << 8); h = (h * 16777619) & 0xffffffff
    return h
def vkey(who, t):
    s = who + '|' + t
    return '%08x%08x' % (h32(s, 0x811c9dc5), h32(s, 0x1234567))

try:
    import imageio_ffmpeg; FF = imageio_ffmpeg.get_ffmpeg_exe()
except Exception: FF = None

async def one(sem, who, text, key):
    f = out / (key + '.mp3')
    if f.exists(): return
    v, rate, pitch = V.get(who, V['guide'])
    async with sem:
        for attempt in range(4):
            try:
                tmp = out / (key + '.tmp.mp3')
                await edge_tts.Communicate(text, v, rate=rate, pitch=pitch).save(str(tmp))
                if FF:   # 縮小檔案:單聲道、24kbps(人聲夠用)
                    subprocess.run([FF, '-y', '-loglevel', 'error', '-i', str(tmp), '-ac', '1', '-ar', '22050', '-b:a', '24k', str(f)], check=True); tmp.unlink()
                else: tmp.replace(f)
                return
            except Exception as e:
                await asyncio.sleep(1.5 * (attempt + 1))
        print('失敗', who, text, file=sys.stderr)

async def main():
    items = json.loads((root / 'say_list.json').read_text(encoding='utf-8'))
    ex = root / 'extra_say.json'    # 睡覺故事、笑話、朋友聊天等後來新增的句子
    if ex.exists(): items += json.loads(ex.read_text(encoding='utf-8'))
    sem = asyncio.Semaphore(8)
    await asyncio.gather(*[one(sem, w, t, vkey(w, t)) for w, t in items])
    keys = sorted(vkey(w, t) for w, t in items if (out / (vkey(w, t) + '.mp3')).exists())
    (out / 'index.json').write_text(json.dumps(keys), encoding='utf-8')
    print('完成', len(keys), '/', len(items), '檔,共 %.1f MB' % (sum(p.stat().st_size for p in out.glob('*.mp3')) / 1e6))
asyncio.run(main())
