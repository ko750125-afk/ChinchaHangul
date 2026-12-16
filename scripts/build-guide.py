"""Render the pilot narration using pyopenjtalk-plus (Mei) and local Korean clips."""
import json
import subprocess
from pathlib import Path

import numpy as np
import pyopenjtalk

root = Path(__file__).resolve().parents[1]
feature = root / 'src/features/step01-hangul'
lines = json.loads((feature / 'intro-script.json').read_text(encoding='utf-8'))
# Never overwrite the reviewed master or its cues with draft voices.
output = root / 'output/draft-guide/lesson-01.mp3'
output.parent.mkdir(exist_ok=True, parents=True)
sample_rate = 24000
chunks = []
cues = []
length = 0

for row in lines:
    glyph, stage, line, *korean = row
    if korean:
        source = root / 'public/voice' / (korean[0]+'.mp3')
        raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(source), '-ac', '1', '-ar', str(sample_rate), '-f', 's16le', '-'])
        sound = np.frombuffer(raw, dtype='<i2').astype(float)
    else:
        sound, rate = pyopenjtalk.tts(line, speed=1.03, half_tone=-1, predict_nani=False)
        if rate != sample_rate:
            sound = np.interp(np.arange(0,len(sound),rate/sample_rate), np.arange(len(sound)),sound)
    peak = np.max(np.abs(sound))
    voiced = np.flatnonzero(np.abs(sound) > peak*.003)
    if not voiced.size:
        raise ValueError(line)
    sound = sound[max(0,voiced[0]-600):voiced[-1]+900]
    gain = min(27500/peak, 3550/np.sqrt(np.mean(sound.astype(float)**2)))
    sound = (sound*gain).astype('<i2')
    lead = 180 if not korean else 210
    gap = 390 if korean else (1030 if line.endswith('？') else 230)
    cues.append([round(length/24),round(length/24)+lead,round((length+len(sound))/24)+lead])
    chunks += [np.zeros(lead*24, dtype='<i2'), sound, np.zeros(gap*24, dtype='<i2')]
    length += len(sound)+(lead+gap)*24

subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sample_rate),'-ac','1','-i','pipe:0',
                '-b:a','48k',str(output)],input=np.concatenate(chunks).tobytes(),check=True)
(output.parent/'intro-timing.json').write_text(json.dumps({'duration':round(length/24),'cues':cues},indent=2)+'\n',encoding='utf-8')
print(len(lines),'cues,',round(length/sample_rate,1),'s,',output.stat().st_size,'bytes')
