# "Lo sguardo delle feste": warm F major score (piano, strings, celesta, sleigh bells) + narrator. Output: mix.wav
import numpy as np, wave
exec(open('helpers.py').read().replace('DUR = 48.0', 'DUR = 27.2'))
VO = .4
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
def jingle(v=.05):
    n = int(.5 * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for j in range(3):
        o = int(rng.random() * .03 * SR); f0 = 5200 + rng.random() * 2600; e = np.exp(-tt * (28 + 10 * j))
        for r, a in ((1, 1), (1.53, .6), (2.31, .4), (3.07, .25)): s[o:] += a * np.sin(2 * np.pi * f0 * r * tt[:n - o] + rng.random() * 6) * e[:n - o]
    s += rng.standard_normal(n) * np.exp(-tt * 60) * .4
    return s * v
def celesta(mi, v=.07): return chime(mi, v, 2.5) + np.pad(chime(mi + 12, v * .3, 1.2), (0, int(1.3 * SR)))[:int(2.5 * SR)]

F, Dm, Bb, C, Am, Gm = [53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 48, 52], [43, 46, 50]
plan = [(0.15, F, .08, .03, .5), (3.4, Am, .08, .03, .45), (5.8, Bb, .09, .04, .42), (8.1, C, .10, .05, .4), (9.75, Dm, .10, .05, .36),
        (12.0, Bb, .10, .05, .4), (15.0, C, .11, .06, .4), (17.5, Dm, .11, .06, .4), (18.85, F, .13, .08, .42), (22.5, Bb, .09, .06, .5), (23.7, F, .08, .06, .6)]
for i, (at, ch, pv, sv, step) in enumerate(plan):
    nxt = plan[i + 1][0] if i + 1 < len(plan) else 27.2; dur = nxt - at
    pat = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12, ch[1] + 12]; k = 0
    while k * step < dur - .05 and at + k * step < 25.7:
        add(piano(pat[k % 6], 2.8, pv * (1.15 if k == 0 else .75)), at + k * step, pan=-.25 + .1 * (k % 3)); k += 1
    add(piano(ch[0], 4.0, pv * 1.2), at, pan=-.3)
    if sv: add(strings([m + 12 for m in ch] + [ch[0]], dur + 1.0, sv), at)
for k in range(10): add(jingle(.018 * (1 - k / 12)), .15 + k * .3 + .03 * (k % 2), pan=-.4 + .08 * k)
add(chime(93, .03), .3); add(chime(86, .07), 2.7)                                    # kohl drawn
def swish(at, v=.035):                                                                # page turn: soft paper swish
    n = int(.45 * SR); x = rng.standard_normal(n); x = np.convolve(x, np.ones(24) / 24, 'same')
    add(x * np.sin(np.linspace(0, np.pi, n)) ** 2 * v, at)
for at in (3.4, 5.8, 8.1, 9.75, 15.0, 18.85): swish(at - .05)
add(chime(89, .05), 3.75, pan=-.3); add(chime(93, .04), 4.3, pan=.3)                 # mirror, eye opens
add(chime(98, .05), 6.1); add(rng.standard_normal(int(.05 * SR)) * np.exp(-np.arange(int(.05 * SR)) / 300) * .05, 6.08)   # photo + shutter
for i, mi in enumerate([84, 89, 93]): add(chime(mi, .04, 2.0), 8.4 + i * .3, pan=-.2 + .2 * i)   # into the lit window
for i in range(40): add(chime(98 + (i % 3) * 2, .007, .6), 9.95 + i * 1.05 / 40, pan=.3 if i < 20 else -.3)   # every hair
add(chime(91, .05), 11.05, pan=.3); add(chime(86, .05), 12.0, pan=-.3)               # glint, lips
for i, at in enumerate((15.15, 15.7, 16.25)): add(chime(84 + 3 * i, .04), at, pan=-.3 + .3 * i)   # triptych
add(chime(89, .08), 17.55); add(chime(93, .05), 17.7, pan=.3)                         # riconoscerti
for i in range(14): add(chime(100 - i, .03, 1.5), 18.4 + i * .05, pan=.5 - i * .07)  # star
motif = [(0, 81), (.42, 84), (.84, 89), (1.26, 88), (1.68, 84), (2.32, 86), (2.74, 84), (3.16, 81), (3.8, 77)]
for dt, mi in motif: add(celesta(mi, .075), 19.0 + dt, pan=.15)
for k in range(int(4.0 / .25)): add(jingle(.03 if k % 2 == 0 else .018), 19.0 + k * .25, pan=.35 if k % 4 < 2 else -.35)
add(chime(96, .05), 20.85, pan=.2)                                                    # bow tied
add(pad([53, 57, 60, 65], 5.0, .05), 22.3)
for i, mi in enumerate([77, 81, 84]): add(celesta(mi, .05), 22.6 + i * .14, pan=-.2 + .2 * i)
add(chime(89, .04), 23.7, pan=.25)
w = wave.open('voce.wav'); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32767.0
save('mix.wav', voice=voice, vo_at=VO, vo_gain=1.0, music_gain=.32)
