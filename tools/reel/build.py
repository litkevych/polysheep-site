"""Build a vertical reel (1080x1920, RU female voice, karaoke captions) from a spec.json.

usage: python3 tools/reel/build.py content/reels/<slug>/spec.json out.mp4
env:   TTS=auto|eleven|edge|piper (default auto: ElevenLabs if ELEVENLABS_API_KEY works, else Edge neural voice)
       ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID   - ElevenLabs (library voice needs a paid plan; falls back to premade Sarah)
       EDGE_VOICE (default ru-RU-SvetlanaNeural), EDGE_RATE (default +8%) - free Microsoft neural voice
       PIPER_MODEL - offline fallback (tools/reel/voice/ru-irinia-medium.onnx)
Spoken text: voice.json next to spec.json ("segments":[{"say":...}]) if present, else segment "say"/"text".

Pipeline: TTS per segment -> timeline -> tools/reel/template.html frames (Playwright) ->
ffmpeg (voice + generated music bed).
"""
import asyncio, json, os, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
FPS, LEAD, GAP, TAIL = 30, 0.25, 0.10, 1.0
SR_OUT = 44100


_eleven_ok = None


def to_wav(src, out):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', str(SR_OUT), out], check=True)


# premade ElevenLabs voices work on the free plan too (library voices need a paid plan); Sarah — calm female
ELEVEN_PREMADE = os.environ.get('ELEVENLABS_FALLBACK_VOICE', 'EXAVITQu4vr4xnSDxMaL')
_eleven_voice = None


def tts_eleven(text, out, vid):
    import urllib.request
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128',
        data=json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2',
                         'voice_settings': {'stability': .45, 'similarity_boost': .8, 'style': .2}}).encode(),
        headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'})
    mp3 = out + '.mp3'
    with urllib.request.urlopen(req, timeout=120) as r: Path(mp3).write_bytes(r.read())
    to_wav(mp3, out)


def tts_edge(text, out):
    # the free Edge endpoint sometimes drops connections from cloud IPs -> retry with backoff
    import time
    mp3 = out + '.mp3'
    for attempt in range(8):
        r = subprocess.run(['edge-tts', '--voice', os.environ.get('EDGE_VOICE', 'ru-RU-SvetlanaNeural'),
                            f"--rate={os.environ.get('EDGE_RATE', '+8%')}", '--text', text, '--write-media', mp3],
                           stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
        if r.returncode == 0 and Path(mp3).exists() and Path(mp3).stat().st_size > 1000:
            to_wav(mp3, out); time.sleep(1.5); return
        print(f'edge-tts attempt {attempt + 1} failed: {r.stderr.strip().splitlines()[-1:]}', file=sys.stderr)
        time.sleep(5 * (attempt + 1))
    raise RuntimeError('edge-tts failed 8 times')


def tts(text, out, model, length_scale):
    global _eleven_ok, _eleven_voice
    mode = os.environ.get('TTS', 'auto')
    if mode in ('auto', 'eleven') and os.environ.get('ELEVENLABS_API_KEY') and _eleven_ok is not False:
        cands = [_eleven_voice] if _eleven_voice else [v for v in (os.environ.get('ELEVENLABS_VOICE_ID'), ELEVEN_PREMADE) if v]
        for vid in cands:
            try:
                tts_eleven(text, out, vid); _eleven_ok, _eleven_voice = True, vid; return
            except Exception as e:
                body = getattr(e, 'read', lambda: b'')()[:300]
                print(f'ElevenLabs voice {vid} failed: {e} {body}', file=sys.stderr)
        if mode == 'eleven': raise RuntimeError('ElevenLabs failed')
        _eleven_ok = False; print('ElevenLabs unavailable; using Edge voice', file=sys.stderr)
    if mode in ('auto', 'edge', 'eleven'):
        tts_edge(text, out); return
    subprocess.run(['piper', '-m', model, '-f', out, '--length_scale', str(length_scale), '--sentence_silence', '0.05'],
                   input=text.encode(), check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def read_wav(p):
    with wave.open(p) as w:  # 16-bit PCM
        sr, n = w.getframerate(), w.getnframes()
        a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    return a, sr


def trim(a, sr, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    if not len(idx): return a
    s, e = max(0, idx[0] - int(.02 * sr)), min(len(a), idx[-1] + int(.06 * sr))
    return a[s:e]


def resample(a, sr):
    if sr == SR_OUT: return a
    x = np.linspace(0, len(a) / sr, int(len(a) * SR_OUT / sr), endpoint=False)
    return np.interp(x, np.arange(len(a)) / sr, a)


def music(dur):
    t = np.arange(int(SR_OUT * dur)) / SR_OUT
    n = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]]
    bar, out = 2.0, np.zeros_like(t)
    for i in range(int(dur / bar) + 1):
        c = chords[i % 4]; s = int(i * bar * SR_OUT); e = min(len(t), int((i + 1) * bar * SR_OUT) + SR_OUT)
        tt = t[s:e] - i * bar; env = np.minimum(1, tt / .5) * np.exp(-np.maximum(0, tt - bar) * 4)
        for m in c: out[s:e] += .05 * env * np.sin(2 * np.pi * n(m - 12) * tt)
        for k in range(8):  # 16th-ish plucks, 120 bpm feel
            st = int((i * bar + k * bar / 8) * SR_OUT)
            if st >= len(t): break
            L = min(len(t) - st, int(.35 * SR_OUT)); tp = np.arange(L) / SR_OUT
            out[st:st + L] += .03 * np.exp(-tp * 9) * np.sin(2 * np.pi * n(c[k % 4] + 12) * tp)
        kick = int(i * bar * SR_OUT)
        for b in range(4):
            st = kick + int(b * bar / 4 * SR_OUT)
            if st >= len(t): break
            L = min(len(t) - st, int(.18 * SR_OUT)); tp = np.arange(L) / SR_OUT
            out[st:st + L] += .12 * np.exp(-tp * 22) * np.sin(2 * np.pi * (55 + 60 * np.exp(-tp * 30)) * tp)
    fade = np.minimum(1, np.minimum(t / 1.0, (dur - t) / 1.5))
    return out / (np.max(np.abs(out)) + 1e-9) * fade


async def frames(timeline, outdir, total, only=None):
    from playwright.async_api import async_playwright
    html = (HERE / 'template.html').read_text().replace('window.__TIMELINE__', json.dumps(timeline, ensure_ascii=False))
    page_path = HERE / '_render.html'; page_path.write_text(html)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--allow-file-access-from-files'])
            pg = await b.new_page(viewport={'width': 540, 'height': 960}, device_scale_factor=2)
            await pg.goto(page_path.as_uri()); await pg.wait_for_function('window.__ready === true'); await pg.wait_for_timeout(400)
            for i, tt in enumerate(only or [j / FPS for j in range(int(total * FPS))]):
                await pg.evaluate(f'__t({tt})')
                await pg.screenshot(path=f'{outdir}/f{i:05d}.jpg', type='jpeg', quality=92)
            await b.close()
    finally:
        page_path.unlink(missing_ok=True)


def main(spec_path, out_mp4):
    spec = json.loads(Path(spec_path).read_text())
    model = os.environ.get('PIPER_MODEL', str(HERE / 'voice' / 'ru-irinia-medium.onnx'))
    ls = spec.get('voice', {}).get('length_scale', 0.9)
    vj = Path(spec_path).with_name('voice.json')
    says = [x.get('say') for x in json.loads(vj.read_text())['segments']] if vj.exists() else []
    tmp = Path(tempfile.mkdtemp())
    voice, segs, t = [np.zeros(int(LEAD * SR_OUT))], [], LEAD
    for i, s in enumerate(spec['segments']):
        p = str(tmp / f'v{i}.wav'); tts((says[i] if i < len(says) and says[i] else s.get('say', s['text'])), p, model, ls)
        a, sr = read_wav(p); a = resample(trim(a, sr), sr); d = len(a) / SR_OUT
        sc = dict(s['scene'])
        if sc.get('img'):  # screenshots live next to spec.json
            ip = (Path(spec_path).parent / sc['img']).resolve(); sc['img'] = ip.as_uri()
            try:
                from PIL import Image
                sc['w'], sc['h'] = Image.open(ip).size
            except Exception: pass
        segs.append({'text': s['text'], 'start': round(t, 3), 'dur': round(d, 3), 'scene': sc})
        voice += [a, np.zeros(int(GAP * SR_OUT))]; t += d + GAP
    total = t + TAIL
    v = np.concatenate(voice); v = np.pad(v, (0, int(total * SR_OUT) - len(v)))
    v = v / (np.max(np.abs(v)) + 1e-9) * .92
    mix = v + music(total) * .16
    mix = np.clip(mix / max(1, np.max(np.abs(mix)) / .97), -1, 1)
    wav = tmp / 'mix.wav'
    with wave.open(str(wav), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR_OUT); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    fdir = tmp / 'frames'; fdir.mkdir()
    timeline = {'hook': spec.get('hook'), 'segments': segs, 'total': total}
    prev = os.environ.get('PREVIEW')  # "1.5,6,12" -> only stills <out>_<t>.jpg, no video
    if prev:
        asyncio.run(frames(timeline, fdir, total, [float(x) for x in prev.split(',')]))
        for f in sorted(fdir.glob('*.jpg')): f.rename(Path(out_mp4).with_name(f'{Path(out_mp4).stem}_{f.stem}.jpg'))
        print('preview stills written'); return
    asyncio.run(frames(timeline, fdir, total))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{fdir}/f%05d.jpg', '-i', str(wav),
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k',
                    '-shortest', '-movflags', '+faststart', out_mp4], check=True)
    Path(out_mp4).with_suffix('.timeline.json').write_text(json.dumps(timeline, ensure_ascii=False, indent=1))
    print(f'{out_mp4}: {total:.1f}s, {len(segs)} segments')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
