import json
import subprocess
import wave
from pathlib import Path

import numpy as np
from scipy import signal

root = Path(__file__).resolve().parent.parent
ffmpeg = subprocess.check_output(
    ['node', '--input-type=module', '-e', "import ffmpeg from 'ffmpeg-static';process.stdout.write(ffmpeg)"],
    cwd=root, text=True,
).strip()
source = root / 'public/audio/soundtrack-v2.mp3'
timing = json.loads((root / 'src/timing.json').read_text())


def decode(rate, channels, start=None, duration=None):
    args = [ffmpeg, '-v', 'error', '-i', str(source)]
    if start is not None:
        args += ['-ss', str(start)]
    if duration is not None:
        args += ['-t', str(duration)]
    return np.frombuffer(subprocess.check_output(args + [
        '-ar', str(rate), '-ac', str(channels), '-f', 'f32le', 'pipe:1',
    ]), dtype='<f4')


analysis_rate = 12000
mono = decode(analysis_rate, 1)
frequencies, times, spectrum = signal.stft(mono, analysis_rate, nperseg=1024, noverlap=904, boundary=None)
bands = (frequencies > 60) & (frequencies < 6000)
flux = np.maximum(0, np.diff(np.log1p(np.abs(spectrum) * 100), axis=1))[bands].sum(axis=0)
flux = np.maximum(0, flux - signal.medfilt(flux, 101))
times = times[1:]
autocorrelation = signal.correlate(flux, flux, mode='full', method='fft')[len(flux) - 1:]
tempos = np.arange(110, 155, 0.01)
lags = 6000 / tempos
scores = sum(weight * np.interp(lags * multiple, np.arange(len(autocorrelation)), autocorrelation)
             for multiple, weight in [(1, 1), (2, 0.7), (4, 0.4)])
bpm = float(tempos[np.argmax(scores)])
peaks, _ = signal.find_peaks(flux, distance=18, prominence=3)

# This excerpt retains the second build and the recorded final cadence plus its decay.
trim_before = 3460
onsets = [{'frame': round((float(times[i]) - trim_before / 60) * 60),
           'strength': round(float(flux[i]), 3)} for i in peaks
          if 0 <= times[i] - trim_before / 60 < 60]


def accent(start, low, high):
    candidates = [p for p in onsets if low <= p['frame'] - start <= high]
    if not candidates:
        raise ValueError(f'No measured musical accent in {start}/{low}/{high}')
    return max(candidates, key=lambda p: p['strength'])['frame'] - start


scene_cues = {}
for cut in timing['cuts']['commercial']:
    start = cut['start'] * 60
    if cut['scene'] == 'close':
        scene_cues['close'] = {'transitionSettled': 12, 'deviceSettled': 27, 'headlineAt': 0}
        continue
    scene_cues[cut['scene']] = {
        'transitionSettled': accent(start, 12, 30),
        'deviceSettled': accent(start, 26 if cut['scene'] == 'ecosystem' else 12 if cut['scene'] == 'control' else 20,
                                28 if cut['scene'] == 'control' else 30),
        'headlineAt': max(0, accent(start, 32, 56) - 30),
    }
opening_logo = accent(0, 100, 150)
closing_logo = accent(56 * 60, 20, 35)
scene_cues['close']['transitionSettled'] = 12
cues = []
for cut in timing['cuts']['commercial']:
    start = cut['start'] * 60
    if cut['transition'] != 'none':
        cues.append({'frame': start, 'kind': 'air' if cut['scene'] in ['dashboard', 'close'] else
                     'swipe' if cut['transition'] in ['wipe', 'pull'] else 'whoosh',
                     'target': cut['scene'] + ' transition',
                     'peakFrame': start + scene_cues[cut['scene']]['transitionSettled']})
for event in timing['events']['commercial']:
    cut = next(c for c in timing['cuts']['commercial'] if c['scene'] == event['scene'])
    cues.append({**event, 'frame': cut['start'] * 60 + event['frame']})
cues += [
    {'frame': opening_logo - 24, 'kind': 'riser', 'target': 'opening anticipation', 'peakFrame': opening_logo},
    {'frame': opening_logo, 'kind': 'impact', 'target': 'opening logo'},
    {'frame': 17 * 60 + 126, 'kind': 'pulse', 'target': 'tracking accepted'},
    {'frame': 50 * 60 + scene_cues['ecosystem']['deviceSettled'], 'kind': 'impact', 'target': 'ecosystem reveal'},
    {'frame': 56 * 60 + closing_logo, 'kind': 'confirm', 'target': 'closing logo'},
]
cues.sort(key=lambda c: c['frame'])
rate = 48000
rng = np.random.default_rng(617)
samples = np.zeros((60 * rate, 2), dtype=np.float64)
for index, cue in enumerate(cues):
    kind = cue['kind']
    length = {'click': .055, 'tap': .075, 'confirm': .65, 'pulse': .18,
              'impact': .45, 'riser': .42, 'swipe': .42, 'air': .5, 'whoosh': .58}[kind]
    if 'peakFrame' in cue:
        length = max(length, (cue['peakFrame'] - cue['frame']) / 60 + .12)
    t = np.arange(round(length * rate)) / rate
    noise = signal.sosfilt(signal.butter(2, [650, 6500], btype='bandpass', fs=rate, output='sos'), rng.normal(0, .3, len(t)))
    attack = 1 - np.exp(-t * 1200)
    release = np.minimum(1, (length - t) / .015)
    variation = 1 + (index % 5 - 2) * .018
    if kind == 'click':
        value = (.22 * np.sin(2 * np.pi * 1450 * variation * t) + noise * .12) * np.exp(-t * 115) * attack
    elif kind == 'tap':
        value = (.24 * np.sin(2 * np.pi * 640 * variation * t) + noise * .035) * np.exp(-t * 70) * attack
    elif kind == 'confirm':
        value = (.14 * np.sin(2 * np.pi * 554.365 * t) * np.exp(-t * 11) +
                 .09 * np.sin(2 * np.pi * 830.609 * t) * np.exp(-t * 8)) * attack
    elif kind == 'pulse':
        value = .12 * np.sin(2 * np.pi * 415.305 * t) * np.exp(-t * 28) * attack
    elif kind == 'impact':
        value = (.16 * np.sin(2 * np.pi * (103.826 * t + .25 * (1 - np.exp(-t * 24)))) +
                 .07 * np.sin(2 * np.pi * 207.652 * t) + noise * .04) * np.exp(-t * 15) * attack
    else:
        peak = max(.1, (cue.get('peakFrame', cue['frame'] + 12) - cue['frame']) / 60)
        envelope = np.where(t <= peak, np.sin(np.minimum(t / peak, 1) * np.pi / 2) ** 2,
                            np.cos(np.minimum((t - peak) / max(.01, length - peak), 1) * np.pi / 2) ** 2)
        gain = {'air': .13, 'whoosh': .24, 'swipe': .19, 'riser': .14}[kind]
        value = noise * envelope * gain
    value *= release
    pan = 0 if kind in ['impact', 'confirm', 'pulse'] else .10 * (-1 if index % 2 else 1)
    offset = cue['frame'] * (rate // 60)
    count = min(len(value), len(samples) - offset)
    samples[offset:offset + count, 0] += value[:count] * np.sqrt(1 - pan)
    samples[offset:offset + count, 1] += value[:count] * np.sqrt(1 + pan)
peak = np.max(np.abs(samples))
samples *= min(1, .28 / peak)
sfx_source = 'audio/sfx-commercial-v2.wav'
with wave.open(str(root / 'public' / sfx_source), 'wb') as output:
    output.setparams((2, 2, rate, 0, 'NONE', 'not compressed'))
    output.writeframes(np.round(samples * 32767).astype('<i2').tobytes())
metadata = {
    'source': 'audio/soundtrack-v2.mp3', 'sfxSource': sfx_source,
    'trimBefore': trim_before, 'trimAfter': trim_before + 3600,
    'detectedBpm': round(bpm, 2), 'analysis': '10 ms multiband log spectral flux; autocorrelation with metrical harmonics',
    'beats': [p['frame'] / 60 for p in onsets], 'accents': onsets,
    'sceneCues': scene_cues, 'openingLogo': opening_logo, 'closingLogo': closing_logo,
    'musicGain': .5, 'fadeIn': 36, 'fadeOut': 90,
    'ducks': [{'frame': c['frame'], 'depth': .22 if c['kind'] == 'confirm' else .16}
              for c in cues if c['kind'] in ['tap', 'click', 'confirm', 'impact']],
    'cues': cues,
}
(root / 'src/audio-commercial.json').write_text(json.dumps(metadata, indent=2) + '\n')
print(f'Commercial: {bpm:.2f} BPM; {len(onsets)} measured accents; {len(cues)} frame-aligned cues; SFX peak {20*np.log10(np.max(np.abs(samples))):.2f} dBFS')
