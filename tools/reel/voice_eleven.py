"""ElevenLabs voice for a reel: one request per segment, saves mp3 + character timings.

usage: python3 tools/reel/voice_eleven.py content/reels/<slug>
reads  <slug>/voice.json  {"segments": [{"say": "..."}], "model": "...", "settings": {...}}
writes <slug>/voice/seg00.mp3 + seg00.json (alignment) ...
env:   ELEVENLABS_API_KEY (secret), ELEVENLABS_VOICE_ID
"""
import base64, json, os, sys, urllib.error, urllib.request
from pathlib import Path

folder = Path(sys.argv[1]); spec = json.loads((folder / 'voice.json').read_text())
key, vid = os.environ['ELEVENLABS_API_KEY'], os.environ['ELEVENLABS_VOICE_ID']
out = folder / 'voice'; out.mkdir(exist_ok=True)
for i, s in enumerate(spec['segments']):
    body = json.dumps({'text': s['say'], 'model_id': spec.get('model', 'eleven_multilingual_v2'),
                       'voice_settings': spec.get('settings', {'stability': 0.5, 'similarity_boost': 0.8, 'style': 0.25, 'use_speaker_boost': True})}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128',
                                 data=body, headers={'xi-api-key': key, 'content-type': 'application/json'})
    try:
        r = json.loads(urllib.request.urlopen(req, timeout=120).read())
    except urllib.error.HTTPError as e:
        sys.exit(f'ElevenLabs {e.code}: {e.read().decode(errors="replace")[:600]}')
    (out / f'seg{i:02d}.mp3').write_bytes(base64.b64decode(r['audio_base64']))
    (out / f'seg{i:02d}.json').write_text(json.dumps(r.get('normalized_alignment') or r.get('alignment'), ensure_ascii=False))
    print('voiced', i, len(s['say']), 'chars')
