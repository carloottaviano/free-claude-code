# Stereo mixing helpers for the kit's numpy music (rebuilt: the zip's music2.py expected this file).
import numpy as np, wave
SR = 44100
DUR = 48.0
rng = np.random.default_rng(7)
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
BUF = None
def _buf():
    global BUF
    if BUF is None: BUF = np.zeros((2, int(DUR * SR) + SR * 8))
    return BUF
def add(s, at, pan=0.0, g=1.0):
    b = _buf(); i = int(at * SR); n = min(len(s), b.shape[1] - i)
    if n <= 0: return
    l, r = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    b[0, i:i + n] += s[:n] * l * g * 1.414; b[1, i:i + n] += s[:n] * r * g * 1.414
def chime(m, v=.1, dur=3.5):
    tt = np.arange(int(dur * SR)) / SR; f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * k * tt) * np.exp(-tt * d) for k, a, d in ((1, 1, 1.6), (2.76, .35, 3.5), (5.4, .15, 6)))
    return s * np.minimum(1, tt * 2000) * v
def pad(ms, dur, v=.05, att=1.5):
    tt = np.arange(int(dur * SR)) / SR; s = np.zeros_like(tt)
    for m in ms:
        for d in (-.12, 0, .12): s += np.sin(2 * np.pi * hz(m) * (1 + d / 100) * tt)
    return s * np.minimum(1, tt / att) * np.minimum(1, (dur - tt) / 1.2) * v / (3 * len(ms))
def thump(v=.1):
    tt = np.arange(int(.6 * SR)) / SR
    return np.sin(2 * np.pi * 60 * tt * (1 - tt)) * np.exp(-tt * 9) * v
def crackle(dur, v=.05):
    n = int(dur * SR); s = np.zeros(n); k = rng.random(n) < .002; s[k] = rng.standard_normal(k.sum())
    return np.convolve(s, np.exp(-np.arange(80) / 12), 'same') * v
def reverb(x, wet=.25):
    out = x.copy()
    for d, a in ((.031, .5), (.047, .42), (.071, .35), (.109, .28), (.163, .2), (.241, .14)):
        k = int(d * SR); out[:, k:] += wet * a * x[:, :-k]
    return out
def save(path, voice=None, vo_at=0.0, vo_gain=1.0, music_gain=1.0):
    b = reverb(_buf()) * music_gain
    if voice is not None:
        i = int(vo_at * SR); n = min(len(voice), b.shape[1] - i); b[:, i:i + n] += voice[:n] * vo_gain
    b = b[:, :int(DUR * SR)]
    fade = int(1.5 * SR); b[:, -fade:] *= np.linspace(1, 0, fade)
    b = b / max(1e-9, np.abs(b).max()) * .89
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((b.T * 32767).astype(np.int16).tobytes())
