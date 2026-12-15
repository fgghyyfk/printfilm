"""Run from frontend with uv run --with edge-tts python scripts/classroom-audio.py.
Only built-in examples are submitted for synthesis. Local edits stay in the browser.
"""
import asyncio
import json
import subprocess
import sys
from pathlib import Path

import edge_tts

folder = Path('public/classroom-audio')
folder.mkdir(parents=True, exist_ok=True)
proof = '--proof' in sys.argv
manifest = Path('src/pages/studio/math/classroom') / ('proofVoices.json' if proof else 'voices.json')
records = json.loads(manifest.read_text()) if manifest.exists() else {}
scripts = json.loads(subprocess.check_output(['node', '--experimental-strip-types', '--input-type=module', '-e', """
import { lessons } from './src/pages/studio/math/classroom/curriculum.ts'
import { narration, scriptKey } from './src/pages/studio/math/classroom/narration.ts'
import { proofExample } from './src/pages/studio/math/classroom/pythagoras.ts'
const rows=process.argv[1]==='proof'?[2,3,4,5,6].map(a=>({
  ...lessons[45], id:'proof46-'+a, initial:a, example:proofExample
})):lessons
console.log(JSON.stringify(rows.map(l => {
  const {model, steps} = l.example(l.initial)
  const lines = narration(l, steps, model.labels)
  return [l.id, scriptKey(lines), lines]
})))
""", 'proof' if proof else 'lessons']))

async def synthesize(text, voice):
    data, starts = bytearray(), []
    speech = edge_tts.Communicate(text, voice=voice, rate='-6%')
    async for part in speech.stream():
        if part['type'] == 'audio':
            data.extend(part['data'])
        elif part['type'] == 'SentenceBoundary':
            starts.append(round(part['offset'] / 1e7, 3))
    if not data:
        raise ValueError('empty audio')
    return data, starts

async def record(key, digest, lines):
    path = folder / f'{key}-{digest}.mp3'
    if path.exists() and records.get(key, [None])[0] == digest:
        return
    clips = {}
    for attempt in range(3):
        try:
            if all('\n' in line for line in lines):
                # Both voices return 48 kbps CBR MP3. Join complete streams at frame boundaries.
                data, starts = bytearray(), []
                for line in lines:
                    starts.append(round(len(data) / 6000, 3))
                    english, explanation = line.split('\n', 1)
                    for text, voice in [(english, 'en-US-JennyNeural'), (explanation, 'zh-CN-XiaoxiaoNeural')]:
                        if (voice, text) not in clips:
                            clips[voice, text], _ = await synthesize(text, voice)
                        data.extend(clips[voice, text])
            else:
                data, starts = await synthesize(''.join(lines), 'zh-CN-XiaoxiaoNeural')
            if len(starts) != 3 or not 0 < starts[1] < starts[2] < len(data) / 6000:
                raise ValueError(f'unexpected sentence boundaries {starts}')
            path.write_bytes(data)
            records[key] = [digest, *starts[1:]]
            return
        except Exception as exc:
            if attempt == 2:
                print(key, str(exc)[:120], flush=True)
            else:
                await asyncio.sleep(2 ** attempt)

async def main():
    for i in range(0, len(scripts), 4):
        await asyncio.gather(*(record(*row) for row in scripts[i:i+4]))
        if i % 20 == 0:
            print(len(records), 'recorded', flush=True)
    output = {k: records[k] for k, digest, _ in scripts if records.get(k, [None])[0] == digest}
    manifest.write_text(json.dumps(output, indent=None).replace('], ', '],\n') + '\n')
    print('Total',len(output))
    if len(output) != len(scripts):
        raise SystemExit('Some lessons need browser narration')

asyncio.run(main())
