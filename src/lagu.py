"""The phone's music: writes musik/lagu.json.

Six piano pieces come from public-domain (CC0) scores of the Mutopia Project, kept as MIDI in src/midi. A score
has no performer, so this file adds one: a voiced melody, a pedal, a tempo that breathes, dynamics per section.
Four lofi pieces are written here, bar by bar.

Run it only after changing a song:  pip install mido && python3 src/lagu.py
"""
import json, os, random
HERE = os.path.dirname(os.path.abspath(__file__))
PIANO, RHODES, BASS, KICK, SNARE, HAT, OPEN, VIBES = range(8)


def jalur(x, P):
    """Value at x of a line through the points P = [(x, value), ...]"""
    if x <= P[0][0]: return P[0][1]
    for (a, u), (b, v) in zip(P, P[1:]):
        if x < b: return u + (v - u) * (x - a) / (b - a)
    return P[-1][1]


# ---------------------------------------------------------------- the piano pieces
def baca(nama):
    """Notes as [on, off, pitch, hand, written velocity] in quarter notes, plus the tempo marks"""
    import mido
    m = mido.MidiFile(f'{HERE}/midi/{nama}.midi'); tpb = m.ticks_per_beat; N = []; T = []
    for hand, tr in enumerate(m.tracks[1:]):
        t = 0; buka = {}
        for e in tr:
            t += e.time
            if e.type == 'note_on' and e.velocity: buka.setdefault(e.note, []).append((t, e.velocity))
            elif e.type in ('note_on', 'note_off') and buka.get(e.note):
                a, v = buka[e.note].pop(0); N.append([a / tpb, t / tpb, e.note, hand, v])
    t = 0
    for e in m.tracks[0]:
        t += e.time
        if e.type == 'set_tempo': T.append((t / tpb, 60e6 / e.tempo))
    return sorted(N), T


def mainkan(N, bar, tempo, keras, frasa, kisi, seed, akhir=.5, mulai=0, pedal=True):
    """Turn written notes into played ones.
    bar: quarters per bar. tempo, keras: lines over bar numbers (from 0). frasa: bars per phrase.
    kisi: the pedal may change on this grid, when the harmony's bass moves."""
    R = random.Random(seed); ujung = max(n[1] for n in N); nb = ujung / bar
    def bpm(q):
        b = (q - mulai) / bar; f = (b % frasa) / frasa; v = jalur(b, tempo)
        v *= 1 + .035 * (1 - abs(2 * f - 1) * 2)                          # move through the middle of a phrase
        if f > 1 - .5 / frasa: v *= .9                                    # and breathe at its end
        sisa = nb - q / bar
        if sisa < 2: v *= akhir + (1 - akhir) * max(0, sisa) / 2          # the last two bars slow down
        return v
    # seconds at every 1/16 of a quarter
    K = 16; det = [0.0]
    for i in range(int(ujung * K) + 64): det.append(det[-1] + 60 / bpm(i / K) / K)
    dtk = lambda q: det[int(q * K)] + (det[int(q * K) + 1] - det[int(q * K)]) * (q * K % 1)
    # pedal: lifted at every bar line, and inside a bar when a new bass note arrives on the grid
    P = []; q = mulai; bas = None
    while q < ujung + kisi:
        kiri = [n[2] for n in N if n[3] == 1 and abs(n[0] - q) < .02]
        if abs((q - mulai) / bar - round((q - mulai) / bar)) < .01 or (kiri and min(kiri) < 52 and min(kiri) % 12 != bas): P.append(q)
        if kiri: bas = min(kiri) % 12
        q += kisi
    P.append(ujung + 2)
    atas = {}
    for n in N:
        if n[3] == 0: atas[round(n[0], 3)] = max(atas.get(round(n[0], 3), 0), n[2])
    akord = {}
    for n in N: akord.setdefault((round(n[0], 3), n[3]), []).append(n[2])
    E = []
    for a, b, p, h, v in N:
        k = round(a, 3); lagu = h == 0 and p == atas[k]; isi = sorted(akord[k, h])
        kuat = jalur((a - mulai) / bar, keras) + (v - 90) * .25
        kuat += 11 if lagu else (-11 if h == 0 else (-3 if p == isi[0] and p < 52 else -12))
        if abs((a - mulai) % bar) < .02: kuat += 3
        lepas = b
        if pedal: lepas = max(b, next(x for x in P if x > a + .02) - .04)
        t0 = dtk(a) + R.gauss(0, .006) + (.012 if h == 0 and not lagu else 0)
        if len(isi) > 2 and isi[-1] - isi[0] > 12: t0 += .024 * isi.index(p)  # wide chords are rolled
        E.append([max(0, t0), PIANO, p, max(.12, dtk(min(lepas, ujung + 1.9)) - t0), max(18, min(104, kuat + R.gauss(0, 2.2)))])
    return E


def klasik():
    O = {}
    N, _ = baca('gymnopedie')
    O['gymnopedie'] = mainkan(N, 3, [(0, 70), (20, 73), (39, 69), (59, 73), (78, 68)], [(0, 50), (4, 54), (21, 60), (32, 54), (39, 47), (60, 56), (78, 42)], 4, 3, 1, .6)
    N, _ = baca('clair')
    O['clair'] = mainkan(N, 4.5, [(0, 59), (13, 60), (14, 62), (18, 66), (24, 72), (25, 62), (26, 76), (36, 80), (41, 84), (42, 68), (50, 60), (65, 60), (72, 50)],
        [(0, 46), (8, 50), (14, 42), (18, 52), (23, 72), (25, 60), (26, 46), (32, 54), (36, 56), (40, 76), (42, 56), (50, 42), (58, 48), (65, 42), (72, 34)], 4, 1.5, 2, .55)
    N, _ = baca('raindrop')
    O['raindrop'] = mainkan(N, 4, [(0, 66), (19, 68), (27, 64), (28, 70), (43, 74), (59, 74), (75, 64), (89, 60)],
        [(0, 54), (8, 58), (19, 54), (27, 46), (28, 44), (35, 56), (40, 73), (43, 60), (44, 46), (51, 58), (56, 74), (59, 58), (68, 54), (75, 46), (80, 50), (89, 36)], 4, 2, 3, .55)
    N, T = baca('traumerei')
    # bars 1 to 8 are played twice; the upbeat of the repeat is already written at the end of bar 8
    ulang = [[a, b, *r] for a, b, *r in N if a < 33] + [[a + 32, b + 32, *r] for a, b, *r in N if 1 <= a < 33 or a >= 33]
    O['traumerei'] = mainkan(sorted(ulang), 4, [(0, 58), (7, 58), (7.9, 48), (8, 58), (15, 58), (15.9, 48), (16, 60), (23, 56), (23.9, 46), (24, 57), (29, 56), (30, 46), (32, 40)],
        [(0, 52), (5, 62), (8, 50), (13, 60), (16, 54), (21, 66), (24, 50), (30, 62), (32, 42)], 4, 1, 4, .6, mulai=1)
    N, _ = baca('prelude-c')
    O['prelude-c'] = mainkan(N, 4, [(0, 64), (10, 67), (22, 68), (31, 64), (35, 56)], [(0, 50), (7, 58), (11, 52), (20, 56), (22, 68), (27, 64), (30, 60), (35, 42)], 4, 4, 5, .45)
    N, _ = baca('arabesque')
    O['arabesque'] = mainkan(N, 4, [(0, 104), (6, 116), (16, 120), (38, 112), (39, 122), (62, 118), (71, 108), (77, 118), (99, 116), (106, 92)],
        [(0, 50), (5, 54), (16, 60), (24, 50), (38, 50), (54, 62), (62, 72), (70, 46), (76, 54), (88, 64), (99, 48), (106, 36)], 4, 2, 6, .5)
    return O


# ---------------------------------------------------------------- the lofi pieces
class Pita:
    """One lofi track. Time is in beats; off-beat sixteenths swing."""
    def __init__(s, bpm, ketuk, ayun, seed): s.q = 60 / bpm; s.k = ketuk; s.ayun = ayun; s.R = random.Random(seed); s.E = []; s.b = 0
    def main(s, ins, ketuk, nada, lama, kuat, geser=0):
        f = ketuk % .5; t = ketuk + (s.ayun if .2 < f < .3 else 0)
        s.E.append([max(0, (s.b * s.k + t) * s.q + geser + s.R.gauss(0, .005)), ins, nada, lama * s.q, max(8, min(120, kuat + s.R.gauss(0, 3)))])
    def akor(s, ins, ketuk, suara, lama, kuat):
        for i, n in enumerate(suara): s.main(ins, ketuk, n, lama, kuat - (4 if 0 < i < len(suara) - 1 else 0), .011 * i)
    def lagu(s, ins, M, kuat, naik=0):
        for i, (a, n, d) in enumerate(M): s.main(ins, a, n + naik, d, kuat + (5 if n == max(x[1] for x in M) else 0), s.R.uniform(.004, .022))
    def drum(s, gaya, isi=False):
        K, S, H = gaya
        for a, v in K: s.main(KICK, a, 0, .4, v)
        for a, v in S: s.main(SNARE, a, 0, .3, v, .014)
        for a, v in H: s.main(HAT, a, 0, .1, v, .004)
        if isi:
            for a, v in ((3.25, 34), (3.5, 46), (3.75, 58)): s.main(SNARE, a, 0, .2, v, .01)
    def bas(s, ketuk, n, lama, kuat=78): s.main(BASS, ketuk, n, lama, kuat)


HH = [(0, 50), (.5, 30), (1, 44), (1.5, 30), (2, 48), (2.5, 32), (3, 44), (3.5, 30)]
DRUM = {'a': ([(0, 92), (2.5, 80)], [(1, 74), (3, 78)], HH + [(1.75, 20), (3.75, 24)]),
        'b': ([(0, 90), (.75, 56), (2.5, 84)], [(1, 74), (3, 78), (3.75, 24)], HH + [(2.25, 20)]),
        'c': ([(0, 90), (1.75, 62), (2.25, 76)], [(1, 72), (3, 78)], HH + [(.75, 18), (3.25, 20)]),
        'pelan': ([(0, 74)], [(3, 46)], [(0, 34), (1, 30), (2, 34), (3, 30)])}


def iringan(p, akor, i, drum, bas=True, rapat=True):
    """One bar of electric piano, bass and drums under a chord list [(beat, root, voicing)]"""
    for j, (a, akar, suara) in enumerate(akor):
        habis = akor[j + 1][0] if j + 1 < len(akor) else p.k
        p.akor(RHODES, a, suara, habis - a - .1, 62)
        if rapat and habis - a > 2: p.akor(RHODES, a + (1.75 if i % 2 else 2.5), suara[1:], .5, 42)
        if bas:
            p.bas(a, akar, min(1.5, habis - a - .2), 84)
            if habis - a > 2:
                lima = 7 if akar < 38 else -5; p.bas(a + 1.75, akar + (12 if any((akar + 7 - n) % 12 in (1, 11) for n in suara) else lima), .5, 60); p.bas(a + 2.5, akar, .9, 74)
                if i % 4 == 3: p.bas(3.5, akar + 2, .4, 58)
    if drum: p.drum(DRUM[drum], i % 8 == 7)


def second_cup():
    p = Pita(76, 4, .05, 11)
    G, Fs, Bm, E9, Em, A, D, D7 = (43, [59, 62, 66, 69]), (42, [57, 61, 64, 71]), (35, [57, 62, 66, 69]), (40, [56, 59, 62, 66]), (40, [55, 59, 62, 64]), (33, [55, 59, 61, 66]), (38, [54, 57, 61, 64]), (38, [54, 60, 63, 71])
    Gm, As = (43, [58, 62, 65, 67]), (33, [55, 59, 62, 64])
    AA = [G, Fs, Bm, E9, Em, A, D, D7]; BB = [Em, Fs, G, As, Em, Fs, Gm, A]
    MA = [[(.5, 78, .5), (1, 81, 1.25), (2.5, 78, .5), (3, 76, .5), (3.5, 74, .5)], [(0, 73, 1.5), (2.5, 71, .5), (3, 69, 1)], [(.5, 78, .5), (1, 76, .5), (1.5, 74, 1), (3, 73, .5), (3.5, 74, .5)], [(0, 71, 2), (2.5, 74, .5), (3, 76, 1)],
          [(.5, 78, .5), (1, 79, 1), (2, 78, .5), (2.5, 76, .5), (3, 74, 1)], [(0, 73, 1.5), (2, 76, .5), (2.5, 78, 1.25)], [(0, 76, 1), (1.5, 73, .5), (2, 69, 2)], [(1, 71, .5), (1.5, 74, .5), (2, 75, .75), (3, 78, 1)]]
    MA2 = [[(0, 81, 1.5), (1.75, 83, .25), (2, 81, .5), (2.5, 78, 1.25)], [(.5, 76, .5), (1, 73, 1), (2.5, 69, 1.25)], [(0, 74, .75), (.75, 76, .25), (1, 78, 1.5), (3, 81, 1)], [(0, 80, 1), (1.5, 78, .5), (2, 76, 2)],
           MA[4], MA[5], [(0, 78, .5), (.5, 76, .5), (1, 73, 1), (2.5, 69, 1.5)], MA[7]]
    MB = [[(0, 83, 1.5), (2, 79, 1)], [(0, 81, 1.5), (2.5, 76, 1)], [(0, 78, 1), (1, 81, .5), (1.5, 83, 1.5)], [(0, 79, 1), (1.5, 76, .5), (2, 74, 2)], [(0, 83, 1.5), (2, 79, 1)], [(0, 81, 1.5), (2.5, 76, 1)], [(0, 82, 1), (1, 81, .5), (1.5, 77, 1.5)], [(0, 78, 1), (1, 76, 1), (2, 73, 2)]]
    for i, c in enumerate(AA[4:]): iringan(p, [(0, *c)], i, '', bas=False, rapat=False); p.b += 1
    for M, C, ins, kuat in ((MA, AA, PIANO, 62), (MA2, AA, PIANO, 66), (MB, BB, VIBES, 52), (MA2, AA, PIANO, 66)):
        for i, c in enumerate(C): iringan(p, [(0, *c)], i, 'ab'[i % 2] if i % 8 < 6 else 'c'); p.lagu(ins, M[i], kuat); p.b += 1
    for i, c in enumerate([Em, A, D]): iringan(p, [(0, *c)], i, '', rapat=False); p.b += 1
    p.akor(RHODES, 0, [54, 57, 61, 64, 69], 3.6, 46); p.bas(0, 38, 3, 64); p.b += 1
    return p


def late_bus():
    p = Pita(70, 4, .06, 12)
    Db, C7, Fm, Ebm, Ab = (37, [53, 56, 60, 63]), (36, [52, 58, 60, 68]), (41, [56, 60, 63, 67]), (39, [54, 58, 61, 65]), (32, [54, 60, 65])
    Bb, Eb, AbM, Cb = (34, [56, 61, 65, 68]), (39, [55, 61, 65, 70]), (32, [55, 58, 60, 63]), (36, [52, 58, 61, 67])
    A = [[(0, *Db)], [(0, *C7)], [(0, *Fm)], [(0, *Ebm), (2, *Ab)]]; B = [[(0, *Bb)], [(0, *Eb)], [(0, *AbM)], [(0, *Cb)]]
    M1 = [[(.5, 72, .5), (1, 75, .75), (2, 80, 1), (3.25, 79, .5)], [(0, 76, 1), (1.5, 75, .5), (2, 72, 1), (3.5, 70, .5)], [(0, 67, 1.5), (2, 72, .5), (2.5, 75, .5), (3, 79, 1)], [(0, 77, 1), (1, 73, 1), (2, 72, 1.5)]]
    M2 = [[(0, 84, 1), (1.5, 82, .5), (2, 80, 2)], [(.5, 80, .5), (1, 75, 1), (2.5, 76, 1.25)], [(0, 77, 1), (1, 75, .5), (1.5, 72, 1.5)], [(0, 73, 1), (1, 77, 1), (2, 80, .5), (2.5, 77, .5), (3, 72, 1)]]
    M3 = [[(0, 77, 1.5), (2, 80, 1), (3, 77, 1)], [(0, 79, 2), (2.5, 77, .5), (3, 73, 1)], [(0, 75, 1.5), (2, 72, .5), (2.5, 70, .5), (3, 67, 1)], [(0, 70, 1), (1, 73, 1), (2, 76, 1), (3, 79, 1)]]
    M4 = [[(.5, 73, .5), (1, 77, 1), (2.5, 80, .5), (3, 84, 1)], [(0, 82, 1), (1, 79, 1), (2.5, 77, 1.5)], [(0, 79, .5), (.5, 75, 1.5), (2.5, 72, 1.5)], [(0, 73, 1), (1, 70, 1), (2, 67, 2)]]
    for i, c in enumerate(A): iringan(p, c, i, '', bas=i > 1, rapat=False); p.b += 1
    n = 0
    for C, M, ins, kuat in ((A, M1, VIBES, 54), (A, M2, VIBES, 56), (B, M3, PIANO, 62), (B, M4, PIANO, 66), (A, M1, PIANO, 62), (A, M2, VIBES, 56), (B, M3, PIANO, 62), (A, M2, PIANO, 60)):
        for i, c in enumerate(C): iringan(p, c, n, 'cbab'[n % 4]); p.lagu(ins, M[i], kuat); p.b += 1; n += 1
    for i, c in enumerate(A[:2]): iringan(p, c, i, '', rapat=False); p.b += 1
    p.akor(RHODES, 0, [56, 60, 63, 67, 72], 3.8, 46); p.bas(0, 41, 3, 62); p.b += 1
    return p


def margin_notes():
    p = Pita(84, 4, .055, 13)
    F, Em, A7, Dm, G, C = (41, [57, 60, 64, 67]), (40, [55, 59, 62, 67]), (33, [55, 58, 61, 64]), (38, [53, 57, 60, 62]), (43, [53, 57, 59, 64]), (36, [52, 55, 59, 62])
    Am, D9, Fm = (33, [55, 60, 64, 67]), (38, [54, 57, 60, 64]), (41, [56, 60, 62, 65])
    A = [[(0, *F)], [(0, *Em), (2, *A7)], [(0, *Dm)], [(0, *G)], [(0, *F)], [(0, *Em)], [(0, *Dm), (2, *G)], [(0, *C)]]; B = [[(0, *Am)], [(0, *D9)], [(0, *Fm)], [(0, *C)]] * 2
    M = [[(0, 76, .5), (.5, 79, .5), (1, 81, 1), (2.5, 79, .5), (3, 76, 1)], [(0, 74, 1), (1, 71, .5), (2, 73, 1), (3, 76, 1)], [(0, 77, 1.5), (2, 76, .5), (2.5, 74, .5), (3, 72, 1)], [(0, 71, 1.5), (2, 74, .5), (2.5, 76, 1.5)],
         [(.5, 84, .5), (1, 83, .5), (1.5, 79, 1), (3, 81, 1)], [(0, 79, 1.5), (2, 74, 1), (3, 71, 1)], [(0, 72, 1), (1, 76, 1), (2, 76, .5), (2.5, 74, .5), (3, 71, 1)], [(0, 74, 1), (1, 71, 1), (2, 67, 2)]]
    M2 = [[(.5, 72, .5), (1, 76, .5), (1.5, 79, .5), (2, 84, 1.5)], [(0, 83, .5), (.5, 79, 1), (2, 76, .5), (2.5, 73, 1.25)], [(0, 74, .5), (.5, 77, .5), (1, 81, 1.5), (3, 79, 1)], [(0, 76, 1.5), (2, 71, .5), (2.5, 74, 1.25)],
          [(0, 72, 1), (1, 79, 1), (2.5, 76, 1.25)], [(.5, 74, .5), (1, 79, 1), (2.5, 78, .5), (3, 74, 1)], [(0, 76, .5), (.5, 74, .5), (1, 72, 1), (2, 71, 1), (3, 69, 1)], [(0, 71, 1.5), (2, 76, .5), (2.5, 79, 1.5)]]
    V = [[(0, 84, 1.5), (2, 83, 1), (3, 79, 1)], [(0, 78, 2), (2.5, 81, 1.5)], [(0, 80, 2), (2.5, 79, .5), (3, 77, 1)], [(0, 76, 1), (1, 79, 1), (2, 74, 2)], [(0, 83, 1), (1, 84, 1), (2, 88, 2)], [(0, 86, 1), (1, 81, 1), (2, 78, 2)], [(0, 80, 1), (1, 84, 1), (2, 79, 2)], [(0, 79, 1), (1, 76, 1), (2, 71, 2)]]
    for i, c in enumerate(A[4:]): iringan(p, c, i, '', bas=False, rapat=False); p.b += 1
    for C_, M_, ins, kuat in ((A, M, PIANO, 62), (B, V, VIBES, 52), (A, M2, PIANO, 66), (B, V, VIBES, 54), (A, M, PIANO, 64)):
        for i, c in enumerate(C_): iringan(p, c, i, 'baca'[i % 4]); p.lagu(ins, M_[i], kuat); p.b += 1
    for i, c in enumerate(A[6:]): iringan(p, c, i, '', rapat=False); p.b += 1
    p.akor(RHODES, 0, [52, 55, 59, 62, 67], 3.8, 46); p.bas(0, 36, 3, 62); p.b += 1
    return p


def rain_until_six():
    p = Pita(88, 3, 0, 14)
    Am, F, CE, G6, Dm, E7, Bo = (45, [55, 60, 64, 67]), (41, [57, 60, 64, 67]), (40, [55, 60, 62, 67]), (43, [59, 62, 64, 69]), (38, [53, 57, 60, 64]), (40, [56, 59, 62, 65]), (47, [57, 62, 65, 69])
    Em, G13, C = (40, [55, 59, 62, 67]), (43, [53, 57, 59, 64]), (36, [52, 55, 59, 62])
    A = [Am, F, CE, G6, Dm, Am, F, E7]; A2 = [Am, F, CE, G6, Dm, Am, Bo, E7]; B = [F, G6, Em, Am, Dm, G13, C, E7]
    M = [[(0, 76, 2), (2, 79, 1)], [(0, 81, 1.5), (1.5, 79, .5), (2, 76, 1)], [(0, 79, 2), (2, 74, 1)], [(0, 76, 1), (1, 74, 1), (2, 71, 1)], [(0, 77, 1.5), (1.5, 76, .5), (2, 72, 1)], [(0, 72, 1), (1, 71, 1), (2, 69, 1)], [(0, 71, 2), (2, 72, 1)], [(0, 71, 1), (1, 74, 1), (2, 80, 1)]]
    M2 = [[(0, 84, 2), (2, 83, 1)], [(0, 81, 1), (1, 84, 1), (2, 79, 1)], [(0, 79, 1.5), (1.5, 76, .5), (2, 74, 1)], [(0, 76, 2), (2, 74, 1)], [(0, 72, 1), (1, 77, 1), (2, 81, 1)], [(0, 79, 1), (1, 76, 1), (2, 72, 1)], [(0, 74, 1.5), (1.5, 77, .5), (2, 74, 1)], [(0, 71, 1.5), (1.5, 68, .5), (2, 71, 1)]]
    MB = [[(0, 84, 2), (2, 81, 1)], [(0, 83, 1.5), (1.5, 79, .5), (2, 74, 1)], [(0, 79, 2), (2, 83, 1)], [(0, 81, 2), (2, 76, 1)], [(0, 77, 1), (1, 81, 1), (2, 84, 1)], [(0, 83, 2), (2, 81, 1)], [(0, 79, 2), (2, 76, 1)], [(0, 80, 1.5), (1.5, 77, .5), (2, 74, 1)]]
    def bar(c, M, ins, kuat, drum):
        akar, s = c; p.bas(0, akar - 12 if akar > 40 else akar, 2.6, 66); p.main(PIANO, 0, akar, 2.9, 50)
        for a, n, v in zip((.5, 1, 1.5, 2, 2.5), (s[0], s[1], s[2], s[3], s[1]), (36, 42, 38, 44, 34)): p.main(PIANO, a, n, 2.9 - a, v)
        if M: p.lagu(ins, M, kuat)
        if drum:
            p.main(KICK, 0, 0, .4, 66); p.main(SNARE, 2, 0, .2, 34, .012)
            for a, v in ((0, 26), (1, 30), (1.5, 18), (2, 30)): p.main(HAT, a, 0, .1, v)
        p.b += 1
    for c in A: bar(c, None, 0, 0, False)
    for C_, M_, ins, kuat, d in ((A, M, VIBES, 52, False), (A2, M2, VIBES, 54, True), (B, MB, PIANO, 66, True), (B, MB, PIANO, 68, True), (A, M, VIBES, 54, True), (A2, M2, VIBES, 52, True)):
        for i, c in enumerate(C_): bar(c, M_[i], ins, kuat, d)
    for c in A[:3]: bar(c, None, 0, 0, False)
    p.akor(PIANO, 0, [45, 52, 59, 60, 64, 71], 5, 44); p.b += 1
    return p


# ---------------------------------------------------------------- out
NAMA = [('klasik', 'gymnopedie', 'Gymnopédie No. 1', 'Erik Satie'), ('klasik', 'clair', 'Clair de lune', 'Claude Debussy'), ('klasik', 'raindrop', 'Raindrop Prelude', 'Frédéric Chopin'),
        ('klasik', 'traumerei', 'Träumerei', 'Robert Schumann'), ('klasik', 'prelude-c', 'Prelude in C', 'J. S. Bach'), ('klasik', 'arabesque', 'Arabesque No. 1', 'Claude Debussy'),
        ('lofi', 'second-cup', 'Second Cup', 'D major, 76 bpm'), ('lofi', 'late-bus', 'Late Bus Home', 'F minor, 70 bpm'), ('lofi', 'margin-notes', 'Margin Notes', 'C major, 84 bpm'), ('lofi', 'rain', 'Rain Until Six', 'A minor, 88 bpm')]

# Gain in dB that brings every song to the same loudness (about -18 LUFS)
RATA = {'gymnopedie': 2.4, 'clair': -.2, 'raindrop': -.4, 'traumerei': .5, 'prelude-c': -2.6, 'arabesque': -2.4, 'second-cup': -2.5, 'late-bus': -2.2, 'margin-notes': -2.8, 'rain': 0}


def semua():
    O = klasik()
    for k, f in (('second-cup', second_cup), ('late-bus', late_bus), ('margin-notes', margin_notes), ('rain', rain_until_six)): O[k] = f().E
    return O


if __name__ == '__main__':
    O = semua(); S = []
    for jenis, k, judul, oleh in NAMA:
        E = sorted([round(t * 1000), i, round(n), round(d * 1000), round(v)] for t, i, n, d, v in O[k]); mula = E[0][0]; rata = []; lalu = mula
        # each event: wait in ms, instrument * 128 + pitch, length in ms, strength
        for t, i, n, d, v in E: rata += [t - lalu, i * 128 + n, d, v]; lalu = t
        lama = round(max(t + min(d, 4000) for t, _, _, d, _ in E) / 1000 + 2.5 - mula / 1000)
        S.append({'id': k, 'k': jenis, 'b': judul, 'a': oleh, 'd': lama, 'g': round(10 ** (RATA[k] / 20), 2), 'e': rata}); print(f'{k:13} {lama // 60}:{lama % 60:02}  {len(E):5} notes  strength {min(e[4] for e in E)}-{max(e[4] for e in E)}')
    with open(os.path.join(os.path.dirname(HERE), 'musik', 'lagu.json'), 'w', encoding='utf8') as f:
        f.write('[\n' + ',\n'.join(json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in S) + '\n]\n')
