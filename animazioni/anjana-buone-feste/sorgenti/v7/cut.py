import numpy as np, wave, subprocess, json
w = wave.open('voce.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16)
P = [(1.215,1.585,.14),(2.478,3.010,.18),(5.734,6.085,.14),(7.536,8.016,.26),(9.803,10.217,.30),(10.949,11.411,.24)]
ENDA = 11.411; TEMPO = 1.07
keep = []; cur = 0.0
for s, e, tg in P:
    keep.append((cur, s + tg/2)); cur = e - tg/2
keep.append((cur, ENDA))
knots = []; nt = 0.0; segA = []
for a, b in keep:
    knots.append((a, nt / TEMPO)); nt += b - a; knots.append((b, nt / TEMPO))
    segA.append(x[int(a*sr):int(b*sr)])
A = np.concatenate(segA); B = x[int(ENDA*sr):]
def wr(p, d):
    o = wave.open(p, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(d.tobytes()); o.close()
wr('a.wav', A); wr('b.wav', B)
subprocess.run(['ffmpeg','-v','error','-y','-i','a.wav','-af',f'atempo={TEMPO}','a2.wav'], check=True)
a2 = wave.open('a2.wav'); A2 = np.frombuffer(a2.readframes(a2.getnframes()), np.int16)
newA = len(A2) / sr; old_total = len(x)/sr
knots.append((old_total, newA + old_total - ENDA))
wr('voce7.wav', np.concatenate([A2, B]))
json.dump(knots, open('knots.json','w'))
print('new len', (len(A2)+len(B))/sr, 'Angiana', np.interp(10.24, *zip(*knots)), knots)
