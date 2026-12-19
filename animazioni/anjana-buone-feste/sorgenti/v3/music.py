# Original score "Il regalo che non si scarta" (piano, strings, celesta-like chimes, F major) + narrator. Output: mix.wav
import numpy as np, wave
exec(open('helpers.py').read().replace('DUR = 48.0', 'DUR = 19.2'))
VO = .6
def piano(m, dur=3.0, v=.2):
    tt = np.arange(int(dur * SR)) / SR; f = hz(m); s = np.zeros_like(tt)
    for k in range(1, 7):
        fk = f * k * (1 + .0004 * k * k); s += (1 / k ** 1.3) * np.sin(2 * np.pi * fk * tt) * np.exp(-tt * (1.1 + .9 * k) * (f / 400) ** .3)
    return s * np.minimum(1, tt * 900) * np.minimum(1, (dur - tt) / .2) * v
def strings(ms, dur, v=.05, att=1.2):
    tt = np.arange(int(dur * SR)) / SR; s = np.zeros_like(tt)
    for m in ms:
        for d in (-.18, 0, .18):
            ph = 2 * np.pi * hz(m) * (1 + d / 100) * tt + .004 * np.sin(2 * np.pi * 5.2 * tt + d)
            s += np.sin(ph) + .3 * np.sin(2 * ph) + .12 * np.sin(3 * ph)
    return s * np.minimum(1, tt / att) * np.minimum(1, (dur - tt) / 1.0) * v / (3 * len(ms))
F, Dm, Bb, C, Gm = [53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55], [43, 46, 50]
plan = [(0.0, F, .08, 0), (2.0, Dm, .08, .02), (4.0, Bb, .10, .04), (6.0, C, .10, .05), (8.0, Dm, .11, .05), (10.0, Bb, .11, .06), (12.0, C, .12, .07), (13.8, F, .14, .09)]
for i, (at, ch, pv, sv) in enumerate(plan):
    nxt = plan[i + 1][0] if i + 1 < len(plan) else 19.2; dur = nxt - at
    pat = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12, ch[1] + 12]; k = 0
    while k * .33 < dur - .05 and at + k * .33 < 17.6:
        add(piano(pat[k % 6], 2.6, pv * (1.15 if k == 0 else .75)), at + k * .33, pan=-.25 + .1 * (k % 3)); k += 1
    add(piano(ch[0], 4.0, pv * 1.2), at, pan=-.3)
    if sv: add(strings([m + 12 for m in ch] + [ch[0]], dur + 1.0, sv), at)
for at, m in [(13.9, 77), (14.5, 81), (15.1, 84), (15.9, 81), (16.7, 77)]: add(piano(m, 3.0, .12), at, pan=.2)
for i, m in enumerate([77, 81, 84, 89, 93, 96, 101]): add(chime(m, .035), VO + .3 + i * .36, pan=-.5 + i * .16)   # ribbon pulled: rising celesta
for i in range(14): add(chime(96 + (i * 5) % 12, .02, 1.5), VO + 2.6 + i * .06 + rng.random() * .03, pan=rng.uniform(-.7, .7))   # box -> gold dust
add(chime(84, .07), VO + 4.4)                                           # "Si riconosce" (brows)
add(pad([65, 69, 72, 77], 2.5, .05), VO + 5.6); add(chime(89, .06), VO + 5.9, pan=.3)   # mirror
add(chime(96, .08), VO + 8.0, pan=-.2)                                  # glint "sguardo"
add(chime(89, .10), VO + 9.9); add(chime(93, .06), VO + 10.05, pan=.3)   # star crest
add(chime(89, .08), VO + 13.2); add(chime(96, .05), VO + 13.4, pan=-.3)  # "buone feste"
w = wave.open('voce.wav'); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32767.0
save('mix.wav', voice=voice, vo_at=VO, vo_gain=1.0, music_gain=.32)
