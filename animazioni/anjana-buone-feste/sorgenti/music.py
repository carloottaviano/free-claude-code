# Original score "Il tratto delle feste" (piano + strings + chimes, F major) + ANJANA voice-over. Output: mix.wav
import numpy as np, wave
exec(open('helpers.py').read().replace('DUR = 48.0', 'DUR = 36.5'))
VO = 1.5
ANCH = [[0,0],[2.84,3.57],[5.16,6.12],[6.08,8.16],[8.56,10.64],[10.16,12.08],[13.2,15.16],[13.5,15.43],[19.4,20.4],[19.82,22.47],[20.64,23.56],[22.64,25.36],[24.24,26.8],[25.24,27.8],[26.56,29.12],[28.48,30.88]]
def rm(x): return float(np.interp(x, [a for a, b in ANCH], [b for a, b in ANCH]))
SC = 36.5 / 34
def piano(m, dur=3.0, v=.2):
    tt = np.arange(int(dur * SR)) / SR; f = hz(m); s = np.zeros_like(tt)
    for k in range(1, 7):
        fk = f * k * (1 + .0004 * k * k); s += (1 / k ** 1.3) * np.sin(2 * np.pi * fk * tt) * np.exp(-tt * (1.1 + .9 * k) * (f / 400) ** .3)
    return s * np.minimum(1, tt * 900) * np.minimum(1, (dur - tt) / .2) * v
def strings(ms, dur, v=.05, att=1.5):
    tt = np.arange(int(dur * SR)) / SR; s = np.zeros_like(tt)
    for m in ms:
        for d in (-.18, 0, .18):
            ph = 2 * np.pi * hz(m) * (1 + d / 100) * tt + .004 * np.sin(2 * np.pi * 5.2 * tt + d)
            s += np.sin(ph) + .3 * np.sin(2 * ph) + .12 * np.sin(3 * ph)
    return s * np.minimum(1, tt / att) * np.minimum(1, (dur - tt) / 1.2) * v / (3 * len(ms))
F, Dm, Bb, C, Am, Gm = [53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 48, 52], [43, 46, 50]
plan = [(0.3, F, .08, 0), (2.7, Dm, .08, 0), (5.1, Bb, .09, .02), (7.5, C, .09, .03), (9.9, F, .10, .03), (12.3, Am, .10, .04),
        (14.7, Bb, .10, .05), (17.1, Gm, .10, .05), (19.5, C, .11, .06), (21.6, F, .12, .07), (23.7, Dm, .11, .07), (25.8, Bb, .12, .08),
        (27.6, C, .12, .08), (29.4, F, .13, .09)]
plan = [(at * SC, ch, pv, sv) for at, ch, pv, sv in plan]
for i, (at, ch, pv, sv) in enumerate(plan):
    nxt = plan[i + 1][0] if i + 1 < len(plan) else 36.5; dur = nxt - at
    pat = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12, ch[1] + 12]
    step = .4; k = 0
    while k * step < dur - .05 and at + k * step < 34.8:
        add(piano(pat[k % 6], 2.8, pv * (1.15 if k == 0 else .75)), at + k * step, pan=-.25 + .1 * (k % 3)); k += 1
    add(piano(ch[0], 4.0, pv * 1.2), at, pan=-.3)
    if sv: add(strings([m + 12 for m in ch] + [ch[0]], dur + 1.0, sv), at)
for at, m in [(31.8, 77), (32.4, 81), (33.0, 84), (33.8, 81), (34.6, 77)]: add(piano(m, 3.0, .12), at, pan=.2)
add(chime(84, .07), VO + rm(6.1))                                    # "tratto"
add(chime(88, .06), VO + rm(12.3), pan=.3)                           # "riconosciuto"
add(pad([65, 69, 72, 77], 3.0, .05), VO + rm(13.8))                  # morph into the tree
add(chime(89, .10), VO + rm(20.6)); add(chime(96, .06), VO + rm(20.75), pan=.3)   # star on "festa"
for i in range(6): add(chime(84 + [0, 4, 7, 12, 7, 16][i], .035), VO + rm(20.9) + i * .18, pan=(-1) ** i * .4)   # baubles
add(chime(91, .06), VO + rm(24.3), pan=-.3)                          # "specchio"
add(chime(89, .08), VO + rm(26.6)); add(chime(93, .06), VO + rm(26.8), pan=.3)    # "Buone feste"
w = wave.open('voce.wav'); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32767.0
save('mix.wav', voice=voice, vo_at=VO, vo_gain=1.0, music_gain=.30)
