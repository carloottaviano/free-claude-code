# Original score "Il nome del gesto" (piano, strings, chimes, D minor -> F major) + narrator. Output: mix.wav
import numpy as np, wave
exec(open('helpers.py').read().replace('DUR = 48.0', 'DUR = 29.5'))
import json
VO = .35
_K = json.load(open('knots.json')); _a, _b = [k[0] for k in _K], [k[1] for k in _K]
def mp(x): return float(np.interp(x, _a, _b)) if x <= _a[-1] else x - _a[-1] + _b[-1]
def V(x): return mp(x) + VO
def VV(at): return max(0.0, V(at - .6))
def piano(m, dur=3.0, v=.2):
    tt = np.arange(int(dur * SR)) / SR; f = hz(m); s = np.zeros_like(tt)
    for k in range(1, 7):
        fk = f * k * (1 + .0004 * k * k); s += (1 / k ** 1.3) * np.sin(2 * np.pi * fk * tt) * np.exp(-tt * (1.1 + .9 * k) * (f / 400) ** .3)
    return s * np.minimum(1, tt * 900) * np.minimum(1, (dur - tt) / .2) * v
def strings(ms, dur, v=.05, att=1.4):
    tt = np.arange(int(dur * SR)) / SR; s = np.zeros_like(tt)
    for m in ms:
        for d in (-.18, 0, .18):
            ph = 2 * np.pi * hz(m) * (1 + d / 100) * tt + .004 * np.sin(2 * np.pi * 5.2 * tt + d)
            s += np.sin(ph) + .3 * np.sin(2 * ph) + .12 * np.sin(3 * ph)
    return s * np.minimum(1, tt / att) * np.minimum(1, (dur - tt) / 1.0) * v / (3 * len(ms))
F, Dm, Bb, C, Am, Gm = [53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 48, 52], [43, 46, 50]
# ancient, sparse opening (D minor), warming into F major when the face is built
plan = [(0.2, Dm, .07, .02, .8), (3.6, Am, .07, .03, .8), (7.0, Bb, .08, .03, .6), (9.4, Dm, .09, .04, .5), (12.0, Bb, .10, .04, .4),
        (14.2, C, .10, .05, .4), (16.8, F, .11, .05, .33), (18.6, Dm, .11, .06, .33), (20.4, Bb, .12, .07, .33), (22.4, F, .14, .09, .4)]
for i, (at, ch, pv, sv, step) in enumerate(plan):
    at0 = at; at = VV(at); nxt = VV(plan[i + 1][0]) if i + 1 < len(plan) else 26.4; dur = nxt - at
    pat = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12, ch[1] + 12]; k = 0
    while k * step < dur - .05 and at + k * step < 25.0:
        add(piano(pat[k % 6], 2.8, pv * (1.15 if k == 0 else .75)), at + k * step, pan=-.25 + .1 * (k % 3)); k += 1
    add(piano(ch[0], 4.0, pv * 1.2), at, pan=-.3)
    if sv: add(strings([m + 12 for m in ch] + [ch[0]], dur + 1.0, sv), at)

add(pad([50, 57, 62], 4.0, .05), .2)                                         # low drone for "molto tempo fa"
add(chime(86, .07), 2.3); add(chime(93, .03), .3); add(chime(91, .03), 4.2, pan=.3)                                                # eye opens
for i, m in enumerate([74, 77, 81, 86]): add(chime(m, .05), V(10.24) + i * .16, pan=-.3 + i * .2)   # "Añjana"
add(chime(89, .06), V(12.84), pan=.3)                                      # "firma"
add(chime(81, .06), V(16.3)); add(chime(84, .06), V(17.2), pan=.3); add(chime(89, .07), V(18.0), pan=-.3)   # misura / disegno / tratto
for i in range(46): add(chime(98 + (i % 3) * 2, .008, .6), V(17.96 + i * 3.04 / 46), pan=.3 if i < 23 else -.3)   # tiny ticks: each hair
add(chime(89, .09), V(20.9)); add(chime(93, .06), V(21.05), pan=.3)      # "riconoscersi"
add(chime(89, .08), V(21.9)); add(chime(96, .05), V(22.1), pan=-.3)      # "buone feste"

# --- Christmas colour: sleigh bells, celesta carol motif (original), bell-tree on the shooting star
def jingle(v=.05):
    n = int(.5 * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for j in range(3):
        o = int(rng.random() * .03 * SR); f0 = 5200 + rng.random() * 2600; e = np.exp(-tt * (28 + 10 * j))
        for r, a in ((1, 1), (1.53, .6), (2.31, .4), (3.07, .25)): s[o:] += a * np.sin(2 * np.pi * f0 * r * tt[:n - o] + rng.random() * 6) * e[:n - o]
    s += rng.standard_normal(n) * np.exp(-tt * 60) * .4
    return s * v
def celesta(mi, v=.07): return chime(mi, v, 2.5) + np.pad(chime(mi + 12, v * .3, 1.2), (0, int(1.3 * SR)))[:int(2.5 * SR)]
for k in range(10): add(jingle(.018 * (1 - k / 12)), .15 + k * .3 + .03 * (k % 2), pan=-.4 + .08 * k)              # soft bells under the hook
t0 = V(21.25)
for i in range(14): add(chime(100 - i, .03, 1.5), t0 + i * .05, pan=.5 - i * .07)                                 # bell-tree: shooting star
motif = [(0, 81), (.42, 84), (.84, 89), (1.26, 88), (1.68, 84), (2.32, 86), (2.74, 84), (3.16, 81), (3.8, 77)]
for dt, mi in motif: add(celesta(mi, .075), V(21.9) + dt, pan=.15)
add(celesta(89, .06), V(21.9) + 4.4, pan=-.2)
for k in range(int(4.6 / .25)):
    tk = V(21.9) + k * .25; add(jingle(.03 if k % 2 == 0 else .018), tk, pan=.35 if k % 4 < 2 else -.35)
add(pad([53, 57, 60, 65], 5.0, .05), 24.6)
for i, mi in enumerate([77, 81, 84]): add(celesta(mi, .05), 25.45 + i * .14, pan=-.2 + .2 * i)
add(chime(89, .04), 26.3, pan=.25)
w = wave.open('voce7.wav'); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32767.0
save('mix.wav', voice=voice, vo_at=VO, vo_gain=1.0, music_gain=.32)
