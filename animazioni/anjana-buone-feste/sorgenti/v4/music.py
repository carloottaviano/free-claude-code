# Original score "Il nome del gesto" (piano, strings, chimes, D minor -> F major) + narrator. Output: mix.wav
import numpy as np, wave
exec(open('helpers.py').read().replace('DUR = 48.0', 'DUR = 28.6'))
VO = .6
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
    nxt = plan[i + 1][0] if i + 1 < len(plan) else 28.6; dur = nxt - at
    pat = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12, ch[1] + 12]; k = 0
    while k * step < dur - .05 and at + k * step < 27.0:
        add(piano(pat[k % 6], 2.8, pv * (1.15 if k == 0 else .75)), at + k * step, pan=-.25 + .1 * (k % 3)); k += 1
    add(piano(ch[0], 4.0, pv * 1.2), at, pan=-.3)
    if sv: add(strings([m + 12 for m in ch] + [ch[0]], dur + 1.0, sv), at)
for at, m in [(22.5, 77), (23.1, 81), (23.7, 84), (24.5, 81), (25.3, 77)]: add(piano(m, 3.0, .12), at, pan=.2)
add(pad([50, 57, 62], 4.0, .05), .2)                                         # low drone for "molto tempo fa"
add(chime(86, .07), VO + 7.0)                                                # eye opens
for i, m in enumerate([74, 77, 81, 86]): add(chime(m, .05), VO + 10.24 + i * .16, pan=-.3 + i * .2)   # "Añjana"
add(chime(89, .06), VO + 12.84, pan=.3)                                      # "firma"
add(chime(81, .06), VO + 16.3); add(chime(84, .06), VO + 17.2, pan=.3); add(chime(89, .07), VO + 18.0, pan=-.3)   # misura / disegno / tratto
for i in range(46): add(chime(98 + (i % 3) * 2, .008, .6), VO + 17.96 + i * 3.04 / 46, pan=.3 if i < 23 else -.3)   # tiny ticks: each hair
add(chime(89, .09), VO + 20.9); add(chime(93, .06), VO + 21.05, pan=.3)      # "riconoscersi"
add(chime(89, .08), VO + 21.9); add(chime(96, .05), VO + 22.1, pan=-.3)      # "buone feste"
w = wave.open('voce.wav'); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32767.0
save('mix.wav', voice=voice, vo_at=VO, vo_gain=1.0, music_gain=.32)
