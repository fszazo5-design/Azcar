#!/usr/bin/env python3
"""Generates the illustrated card SVGs in public/art (tiles, story cards, generic frames)."""
import os, math, json
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'art')
os.makedirs(OUT + '/tiles', exist_ok=True); os.makedirs(OUT + '/stories', exist_ok=True)
G, GL, GD = '#d1a53d', '#fde68a', '#926a1e'

def star(x, y, r, fill=GL, op=1):
    pts = []
    for i in range(8):
        a = math.pi * i / 4 - math.pi / 2; rr = r if i % 2 == 0 else r * .3
        pts.append(f'{x+rr*math.cos(a):.1f},{y+rr*math.sin(a):.1f}')
    return f'<polygon points="{" ".join(pts)}" fill="{fill}" opacity="{op}"/>'
def sparkles(seed=1):
    import random; r = random.Random(seed); o = ''
    for _ in range(9):
        x, y = r.randint(24, 276), r.randint(22, 150)
        o += f'<circle cx="{x}" cy="{y}" r="{r.choice([1.2,1.6,2])}" fill="#f4e8c3" opacity=".75"/>'
    o += star(r.randint(40, 90), r.randint(30, 60), 7, op=.9) + star(r.randint(210, 262), r.randint(26, 50), 5, op=.8)
    return o
def sun(x, y, r, c=GL): return f'<circle cx="{x}" cy="{y}" r="{r*1.8}" fill="{c}" opacity=".18"/><circle cx="{x}" cy="{y}" r="{r*1.35}" fill="{c}" opacity=".3"/><circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def rays(x, y, r1, r2, n=14, c=GL, op=.5):
    o = ''
    for i in range(n):
        a = 2 * math.pi * i / n
        o += f'<line x1="{x+r1*math.cos(a):.1f}" y1="{y+r1*math.sin(a):.1f}" x2="{x+r2*math.cos(a):.1f}" y2="{y+r2*math.sin(a):.1f}" stroke="{c}" stroke-width="3" stroke-linecap="round" opacity="{op}"/>'
    return o
def crescent(x, y, r, c=GL):
    return f'<mask id="m{int(x)}{int(y)}"><rect x="{x-r*2}" y="{y-r*2}" width="{r*4}" height="{r*4}" fill="#fff"/><circle cx="{x+r*.4}" cy="{y-r*.2}" r="{r*.85}" fill="#000"/></mask><circle cx="{x}" cy="{y}" r="{r}" fill="{c}" mask="url(#m{int(x)}{int(y)})"/>'
def hills(c1, c2, y=170):
    return f'<path d="M0 {y+10} Q60 {y-34} 130 {y} T300 {y-6} V210 H0z" fill="{c1}"/><path d="M0 {y+30} Q90 {y-6} 170 {y+22} T300 {y+14} V210 H0z" fill="{c2}"/>'
def waves(y, c, n=3, op=.7):
    o = ''
    for i in range(n):
        yy = y + i * 16
        o += f'<path d="M-10 {yy} q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="{c}" stroke-width="3.5" stroke-linecap="round" opacity="{op - i*.15}"/>'
    return o
def palm(x, y, h=90, c='#0a3a2a', lc='#14805a'):
    o = f'<path d="M{x} {y} q{-4} {-h/2} {6} {-h}" fill="none" stroke="{c}" stroke-width="7" stroke-linecap="round"/>'
    tx, ty = x + 6, y - h
    for a in (-160, -125, -90, -55, -20):
        r = math.radians(a)
        ex, ey = tx + 42 * math.cos(r), ty + 34 * math.sin(r) + 10
        o += f'<path d="M{tx} {ty} Q{tx+20*math.cos(r)} {ty+30*math.sin(r)-14} {ex:.0f} {ey:.0f}" fill="none" stroke="{lc}" stroke-width="6" stroke-linecap="round"/>'
    return o
def tree(x, y, s=1, c='#16a06c'):
    return f'<g transform="translate({x} {y}) scale({s})"><rect x="-4" y="-34" width="8" height="38" fill="#5b3a1e"/><circle cy="-52" r="26" fill="{c}"/><circle cx="-16" cy="-40" r="18" fill="{c}"/><circle cx="16" cy="-40" r="18" fill="{c}"/></g>'
def mountain(x, y, w, h, c='#0b3b2c', snow=True):
    o = f'<path d="M{x-w/2} {y} L{x} {y-h} L{x+w/2} {y}z" fill="{c}"/>'
    if snow: o += f'<path d="M{x-w*.12} {y-h*.76} L{x} {y-h} L{x+w*.12} {y-h*.76} L{x} {y-h*.68}z" fill="#f4e8c3" opacity=".9"/>'
    return o
def flame(x, y, s=1, c1='#f59e0b', c2='#fde68a'):
    return f'<g transform="translate({x} {y}) scale({s})"><path d="M0 0 C-30 -10 -28 -45 -6 -70 C-6 -50 6 -48 8 -62 C26 -42 30 -12 0 0z" fill="{c1}"/><path d="M0 0 C-14 -4 -12 -24 0 -36 C2 -26 10 -22 8 -12 C10 -6 6 -2 0 0z" fill="{c2}"/></g>'
def cloud(x, y, s=1, c='#cbd5e1'):
    return f'<g transform="translate({x} {y}) scale({s})" fill="{c}"><circle r="22"/><circle cx="26" cy="6" r="18"/><circle cx="-26" cy="8" r="16"/><rect x="-40" y="6" width="80" height="18" rx="9"/></g>'
def bolt(x, y, s=1): return f'<path transform="translate({x} {y}) scale({s})" d="M6 0 L-14 36 H0 L-8 70 L20 26 H5z" fill="{GL}" stroke="{G}" stroke-width="2"/>'
def book(x, y, s=1, cover='#0b4a35'):
    return f'<g transform="translate({x} {y}) scale({s})"><path d="M0 -30 Q-34 -44 -66 -30 V32 Q-34 18 0 32z" fill="#fffaf0" stroke="{G}" stroke-width="3"/><path d="M0 -30 Q34 -44 66 -30 V32 Q34 18 0 32z" fill="#f4ead2" stroke="{G}" stroke-width="3"/><g stroke="{G}" stroke-width="2" opacity=".6"><path d="M-56 -18 Q-34 -26 -10 -18"/><path d="M-56 -6 Q-34 -14 -10 -6"/><path d="M-56 6 Q-34 -2 -10 6"/><path d="M10 -18 Q34 -26 56 -18"/><path d="M10 -6 Q34 -14 56 -6"/><path d="M10 6 Q34 -2 56 6"/></g><path d="M-70 36 Q-34 22 0 36 Q34 22 70 36" fill="none" stroke="{cover}" stroke-width="6" stroke-linecap="round"/></g>'
def gem(x, y, s=1, c='#38bdf8'):
    return f'<g transform="translate({x} {y}) scale({s})"><path d="M-18 -8 L-9 -22 H9 L18 -8 L0 20z" fill="{c}" stroke="#fff" stroke-width="2"/><path d="M-18 -8 H18 M-9 -22 L-5 -8 L0 20 L5 -8 L9 -22" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/></g>'
def crown(x, y, s=1):
    return f'<g transform="translate({x} {y}) scale({s})"><path d="M-44 20 L-52 -28 L-24 -6 L0 -40 L24 -6 L52 -28 L44 20z" fill="url(#gold)" stroke="{GD}" stroke-width="3"/><rect x="-44" y="20" width="88" height="12" rx="4" fill="{G}" stroke="{GD}" stroke-width="3"/><circle cx="-52" cy="-30" r="6" fill="#fff"/><circle cy="-44" r="6" fill="#fff"/><circle cx="52" cy="-30" r="6" fill="#fff"/><circle cx="-20" cy="8" r="5" fill="#ef4444"/><circle cx="20" cy="8" r="5" fill="#38bdf8"/></g>'
def sword(x, y, rot, s=1):
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="M-5 -70 L5 -70 L7 20 H-7z" fill="#e5e7eb" stroke="#94a3b8" stroke-width="2"/><rect x="-22" y="20" width="44" height="8" rx="3" fill="{G}"/><rect x="-4" y="28" width="8" height="26" fill="#7c4a1d"/><circle cy="58" r="6" fill="{G}"/></g>'
def lamp(x, y, s=1):
    return f'<g transform="translate({x} {y}) scale({s})"><path d="M-22 10 H22 L14 38 H-14z" fill="{G}"/><path d="M-26 10 Q0 -44 26 10z" fill="{GL}" stroke="{G}" stroke-width="3"/><circle cy="-16" r="30" fill="{GL}" opacity=".25"/></g>'

# scene -> (top color, bottom color, drawing)
S = {}
S['quran'] = ('#0f7a57', '#052a1f', rays(150, 100, 60, 110, 18) + sparkles(2) + book(150, 112, 1.35) + star(150, 40, 12))
S['morning'] = ('#f59e0b', '#0b5a41', sun(150, 112, 34) + rays(150, 112, 50, 82, 16, '#fff7d6', .6) + hills('#0e7a55', '#064531', 142) + palm(240, 164, 60) + sparkles(3))
S['evening'] = ('#7c3aed', '#1d1b4b', crescent(210, 62, 26) + star(64, 52, 6) + sun(120, 128, 22, '#fb923c') + hills('#3b1d6e', '#150f3a', 150) + palm(60, 170, 70, '#0c0a24', '#2a2169') + sparkles(4))
S['prayer'] = ('#38bdf8', '#0c2a5c', ''.join(f'<circle cx="{150+62*math.cos(2*math.pi*i/14):.1f}" cy="{104+62*math.sin(2*math.pi*i/14):.1f}" r="9" fill="{GL}" stroke="{G}" stroke-width="2"/>' for i in range(14)) + f'<path d="M150 166 v26" stroke="{G}" stroke-width="3"/><circle cx="150" cy="198" r="10" fill="{GL}" stroke="{G}" stroke-width="2"/>' + star(150, 104, 24) + sparkles(5))
S['stories'] = ('#10b981', '#063b2c', f'<rect x="64" y="52" width="172" height="118" rx="10" fill="#fffaf0" stroke="{G}" stroke-width="3"/><ellipse cx="64" cy="111" rx="14" ry="59" fill="#e8d9ae" stroke="{G}" stroke-width="3"/><ellipse cx="236" cy="111" rx="14" ry="59" fill="#e8d9ae" stroke="{G}" stroke-width="3"/>' + mountain(120, 150, 80, 50, '#7ba88f', False) + tree(190, 156, .6) + sun(190, 80, 12) + ''.join(f'<line x1="{x}" y1="{y}" x2="{x+60}" y2="{y}" stroke="{G}" stroke-width="2.5" opacity=".7"/>' for x, y in ((90, 62),)) + sparkles(6))
S['reciters'] = ('#c026d3', '#3b0764', f'<rect x="126" y="52" width="48" height="76" rx="24" fill="url(#gold)" stroke="{GD}" stroke-width="3"/><g stroke="{GD}" stroke-width="2" opacity=".6"><path d="M126 76h48M126 92h48M126 108h48"/></g><path d="M104 104 q0 50 46 50 t46 -50" fill="none" stroke="{GL}" stroke-width="6" stroke-linecap="round"/><path d="M150 154 v28 M120 184 h60" stroke="{GL}" stroke-width="6" stroke-linecap="round"/>' + ''.join(f'<path d="M{150-r} 90 q{-14} 14 0 28" fill="none" stroke="{GL}" stroke-width="3" stroke-linecap="round" opacity="{o}"/><path d="M{150+r} 90 q14 14 0 28" fill="none" stroke="{GL}" stroke-width="3" stroke-linecap="round" opacity="{o}"/>' for r, o in ((50, .7), (74, .45), (98, .25))) + sparkles(7))
S['duas'] = ('#f43f5e', '#4c0519', sun(150, 72, 18) + rays(150, 72, 34, 70, 14, GL, .45) + ''.join(f'<path d="M{150+s*6} 190 C{150+s*30} 170 {150+s*70} 150 {150+s*66} 96 C{150+s*64} 80 {150+s*50} 82 {150+s*48} 98 C{150+s*40} 130 {150+s*14} 140 {150+s*6} 150z" fill="#fde7c9" stroke="{G}" stroke-width="3"/>' for s in (-1, 1)) + star(150, 40, 8) + sparkles(8))
S['library'] = ('#f59e0b', '#451a03', f'<rect x="52" y="48" width="196" height="136" rx="10" fill="#5b3a1e" stroke="{G}" stroke-width="3"/><rect x="62" y="58" width="176" height="52" fill="#3a2410"/><rect x="62" y="122" width="176" height="52" fill="#3a2410"/>' + ''.join(f'<rect x="{66+i*20}" y="{66 if i%2 else 70}" width="14" height="{44 if i%2 else 40}" rx="2" fill="{c}"/>' for i, c in enumerate(['#ef4444', '#16a34a', '#38bdf8', G, '#a855f7', '#f97316', '#14b8a6', '#ec4899', '#eab308'])) + ''.join(f'<rect x="{66+i*22}" y="{132 if i%2 else 130}" width="15" height="{40 if i%2 else 42}" rx="2" fill="{c}"/>' for i, c in enumerate(['#14b8a6', '#eab308', '#ef4444', '#38bdf8', '#16a34a', '#a855f7', G, '#f97316'])) + lamp(150, 22, .5) + sparkles(9))
S['settings'] = ('#64748b', '#0f172a', ''.join(f'<rect x="-9" y="-70" width="18" height="24" rx="4" fill="{G}" transform="translate(150 106) rotate({a})"/>' for a in range(0, 360, 45)) + f'<circle cx="150" cy="106" r="54" fill="url(#gold)" stroke="{GD}" stroke-width="3"/><circle cx="150" cy="106" r="26" fill="#1e293b" stroke="{GD}" stroke-width="3"/>' + star(150, 106, 18, GL) + sparkles(10))
# stories
S['adam'] = ('#34d399', '#064e3b', sun(220, 56, 18) + hills('#10b981', '#065f46', 150) + tree(130, 168, 1.5, '#22c55e') + ''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="#ef4444"/>' for x, y in ((112, 96), (140, 88), (152, 110), (120, 116))) + sparkles(11))
S['nuh'] = ('#0ea5e9', '#082f49', cloud(70, 56, 1, '#94a3b8') + ''.join(f'<line x1="{x}" y1="76" x2="{x-8}" y2="100" stroke="#bae6fd" stroke-width="2.5" opacity=".7"/>' for x in range(50, 260, 22)) + f'<path d="M60 128 H240 L216 168 H84z" fill="#7c4a1d" stroke="{GD}" stroke-width="3"/><rect x="104" y="96" width="92" height="32" rx="4" fill="#a16207" stroke="{GD}" stroke-width="3"/><path d="M96 98 L150 72 L204 98z" fill="#7c4a1d" stroke="{GD}" stroke-width="3"/>' + waves(172, '#e0f2fe', 3) + star(150, 60, 6))
S['hud-salih'] = ('#f59e0b', '#7c2d12', sun(230, 52, 16, '#fff7d6') + f'<path d="M0 170 Q70 120 150 160 T300 140 V210 H0z" fill="#b45309"/><path d="M0 190 Q90 150 170 180 T300 170 V210 H0z" fill="#92400e"/>' + ''.join(f'<path d="M{40+i*10} {64+i*20} q{60} {-26} {120} 0 t{50} {-4}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="{.8-i*.15}"/>' for i in range(4)) + mountain(230, 150, 90, 70, '#7c2d12', False))
S['ibrahim'] = ('#ea580c', '#431407', flame(150, 180, 1.9) + flame(96, 184, 1.1, '#fb923c') + flame(206, 184, 1.1, '#fb923c') + star(150, 40, 11) + sparkles(13))
S['lut'] = ('#475569', '#0f172a', cloud(100, 58, 1.4, '#64748b') + cloud(200, 78, 1.1, '#94a3b8') + bolt(150, 96, 1.5) + bolt(88, 120, .9) + bolt(214, 124, .8) + f'<path d="M0 190 H300 V210 H0z" fill="#1e293b"/>')
S['shuaib'] = ('#14b8a6', '#042f2e', f'<rect x="144" y="46" width="12" height="130" fill="url(#gold)"/><rect x="60" y="58" width="180" height="8" rx="4" fill="url(#gold)"/><path d="M70 66 L48 118 H92z M230 66 L208 118 H252z" fill="none" stroke="{GL}" stroke-width="2.5"/><path d="M44 118 H96 Q70 142 44 118z M204 118 H256 Q230 142 204 118z" fill="{G}"/><rect x="118" y="176" width="64" height="12" rx="6" fill="{G}"/>' + star(150, 40, 9) + sparkles(14))
S['yusuf'] = ('#6366f1', '#1e1b4b', crescent(150, 52, 24) + ''.join(star(150 + 94 * math.cos(math.radians(a)), 96 + 52 * math.sin(math.radians(a)) - 30, 6 + (i % 2) * 2) for i, a in enumerate(range(-170, 10, 18))) + f'<ellipse cx="150" cy="168" rx="52" ry="14" fill="#44403c" stroke="{G}" stroke-width="3"/><ellipse cx="150" cy="168" rx="40" ry="8" fill="#0c0a09"/><rect x="98" y="146" width="104" height="22" fill="#57534e"/><ellipse cx="150" cy="146" rx="52" ry="12" fill="#78716c" stroke="{G}" stroke-width="3"/><ellipse cx="150" cy="146" rx="38" ry="7" fill="#0c0a09"/>')
S['musa'] = ('#0284c7', '#082f49', f'<path d="M0 60 Q70 70 96 190 H0z" fill="#0369a1"/><path d="M300 60 Q230 70 204 190 H300z" fill="#0369a1"/>' + waves(80, '#bae6fd', 3, .8).replace('M-10', 'M0') + f'<path d="M96 190 Q130 150 150 100 Q170 150 204 190z" fill="#92400e" opacity=".9"/><path d="M150 40 V172" stroke="{GL}" stroke-width="7" stroke-linecap="round"/><path d="M150 44 q22 -4 22 14" fill="none" stroke="{GL}" stroke-width="7" stroke-linecap="round"/>' + sun(150, 30, 8) + sparkles(15))
S['musa-khidr'] = ('#0d9488', '#042f2e', f'<circle cx="150" cy="104" r="68" fill="#042f2e" stroke="{G}" stroke-width="5"/><circle cx="150" cy="104" r="56" fill="none" stroke="{GL}" stroke-width="1.5" opacity=".6"/>' + ''.join(f'<line x1="{150+56*math.cos(math.radians(a)):.1f}" y1="{104+56*math.sin(math.radians(a)):.1f}" x2="{150+(48 if a%90 else 44)*math.cos(math.radians(a)):.1f}" y2="{104+(48 if a%90 else 44)*math.sin(math.radians(a)):.1f}" stroke="{GL}" stroke-width="2"/>' for a in range(0, 360, 30)) + f'<path d="M150 104 L136 104 L150 52 L164 104z" fill="#ef4444"/><path d="M150 104 L136 104 L150 156 L164 104z" fill="#e5e7eb"/><circle cx="150" cy="104" r="6" fill="{G}"/>' + sparkles(16))
S['kahf'] = ('#78350f', '#1c1917', crescent(226, 54, 20) + star(60, 50, 6) + f'<path d="M30 200 Q40 90 150 70 Q260 90 270 200z" fill="#44403c"/><path d="M80 200 Q86 124 150 112 Q214 124 220 200z" fill="#0c0a09"/>' + ''.join(f'<circle cx="{x}" cy="190" r="{r}" fill="#a8a29e"/>' for x, r in ((120, 8), (150, 11), (180, 8))) + f'<circle cx="150" cy="150" r="30" fill="{GL}" opacity=".2"/>' + sparkles(17))
S['dhulqarnayn'] = ('#a16207', '#1c1917', mountain(50, 200, 130, 130, '#57534e') + mountain(250, 200, 130, 130, '#57534e') + ''.join(f'<rect x="{110+i*16}" y="{70+((i*37)%3)*2}" width="14" height="130" fill="#78716c" stroke="{GD}" stroke-width="2"/>' for i in range(7)) + ''.join(f'<rect x="{110+i*16}" y="66" width="14" height="10" fill="{G}"/>' for i in range(7)) + sun(150, 40, 14))
S['dawud-sulayman'] = ('#7c3aed', '#2e1065', crown(150, 96, 1.4) + sparkles(19) + star(60, 140, 7) + star(240, 140, 7) + rays(150, 96, 70, 96, 20, GL, .3))
S['maryam'] = ('#fb7185', '#4c0519', palm(130, 190, 110, '#7c4a1d', '#16a34a') + ''.join(f'<circle cx="{130+x}" cy="{70+y}" r="6" fill="#f59e0b"/>' for x, y in ((6, 20), (-8, 22), (16, 26))) + ''.join(f'<g transform="translate({x} {y})"><circle r="10" fill="#fff"/>' + ''.join(f'<circle cx="{14*math.cos(a*1.2566):.1f}" cy="{14*math.sin(a*1.2566):.1f}" r="8" fill="#fbcfe8"/>' for a in range(5)) + f'<circle r="6" fill="{G}"/></g>' for x, y in ((210, 150), (240, 130), (190, 172))) + sparkles(20))
S['qarun'] = ('#ca8a04', '#422006', f'<path d="M40 190 Q150 100 260 190z" fill="url(#gold)" stroke="{GD}" stroke-width="3"/>' + gem(110, 120, 1.6, '#38bdf8') + gem(190, 110, 1.4, '#ef4444') + gem(150, 90, 1.8, '#22c55e') + ''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="{G}" stroke="{GD}" stroke-width="2"/>' for x, y in ((70, 176), (230, 176), (100, 160), (200, 158))) + sparkles(21))
S['talut'] = ('#b91c1c', '#450a0a', sword(110, 120, -28, 1.4) + sword(190, 120, 28, 1.4) + f'<path d="M150 150 L180 168 V196 Q150 214 120 196 V168z" fill="#1e293b" stroke="{G}" stroke-width="4"/>' + star(150, 180, 12) + sparkles(22))
S['habil-qabil'] = ('#16a34a', '#052e16', hills('#15803d', '#14532d', 150) + ''.join(f'<g transform="translate({x} 168)"><circle cy="-48" r="11" fill="#fcd9b6"/><path d="M-14 0 V-32 Q0 -42 14 -32 V0z" fill="{c}"/></g>' for x, c in ((100, '#38bdf8'), (200, '#f59e0b'))) + f'<path d="M150 60 q-18 -10 -34 4 q18 -4 34 22 q16 -26 34 -22 q-16 -14 -34 -4z" fill="#fff"/>' + sun(240, 50, 12) + sparkles(23))
S['ukhdud'] = ('#7f1d1d', '#1c0a0a', f'<path d="M40 210 L70 130 H230 L260 210z" fill="#1c1917" stroke="{G}" stroke-width="3"/>' + flame(100, 170, 1.2) + flame(150, 176, 1.6) + flame(200, 170, 1.2) + star(150, 62, 14) + rays(150, 62, 22, 44, 12, GL, .4) + sparkles(24))
S['fil'] = ('#b45309', '#27150a', f'<g fill="#94a3b8" stroke="#475569" stroke-width="3"><ellipse cx="136" cy="130" rx="62" ry="40"/><circle cx="196" cy="100" r="30"/><rect x="92" y="150" width="20" height="38" rx="7"/><rect x="124" y="156" width="20" height="32" rx="7"/><rect x="152" y="156" width="20" height="32" rx="7"/><rect x="176" y="150" width="20" height="38" rx="7"/><path d="M216 112 q26 8 22 44 q-2 18 -16 14" fill="none" stroke-width="14" stroke-linecap="round"/><ellipse cx="172" cy="100" rx="14" ry="22"/></g><circle cx="206" cy="92" r="3.5" fill="#0f172a"/><path d="M216 110 l16 6" stroke="#f4e8c3" stroke-width="7" stroke-linecap="round"/>' + hills('#78350f', '#451a03', 178) + star(60, 52, 8) + sparkles(25))
S['jannatayn'] = ('#22c55e', '#052e16', sun(150, 50, 14) + hills('#16a34a', '#15803d', 150) + tree(88, 176, 1.4) + tree(212, 176, 1.4, '#4ade80') + f'<path d="M0 190 Q150 170 300 190 V210 H0z" fill="#0ea5e9"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="#f97316"/>' for x, y in ((74, 128), (96, 120), (200, 126), (224, 118))) + sparkles(26))
S['luqman'] = ('#eab308', '#422006', lamp(150, 112, 2.1) + rays(150, 92, 60, 96, 16, GL, .5) + sparkles(27) + star(150, 36, 9))
S['hud-salih'] = S['hud-salih']

def card(name, top, bot, art, w, h, outdir):
    rx = 34; ph = h - 20
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset=".62" stop-color="{bot}"/><stop offset="1" stop-color="#03150f"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4e8c3"/><stop offset="1" stop-color="{G}"/></linearGradient>
<linearGradient id="band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#021510" stop-opacity="0"/><stop offset="1" stop-color="#021510" stop-opacity=".78"/></linearGradient>
<filter id="sh" x="-15%" y="-15%" width="130%" height="140%"><feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#083d2c" flood-opacity=".42"/></filter>
<clipPath id="c"><rect x="10" y="6" width="{w-20}" height="{h-26}" rx="{rx}"/></clipPath></defs>
<g filter="url(#sh)"><rect x="10" y="6" width="{w-20}" height="{h-26}" rx="{rx}" fill="url(#bg)"/></g>
<g clip-path="url(#c)"><g transform="translate(0 4)">{art}</g><rect x="10" y="{h*.52:.0f}" width="{w-20}" height="{h*.48:.0f}" fill="url(#band)"/></g>
<rect x="11" y="7" width="{w-22}" height="{h-28}" rx="{rx-1}" fill="none" stroke="{G}" stroke-opacity=".7" stroke-width="2"/>
<rect x="17" y="13" width="{w-34}" height="{h-40}" rx="{rx-7}" fill="none" stroke="{G}" stroke-opacity=".25"/></svg>'''
    open(f'{OUT}/{outdir}/{name}.svg', 'w').write(svg)

tiles = ['quran', 'morning', 'evening', 'prayer', 'stories', 'reciters', 'duas', 'library', 'settings']
for k in tiles: card(k, *S[k], 300, 330, 'tiles')
idx = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'src/data/stories-index.json')))
for it in idx: card(it['id'], *S[it['id']], 300, 290, 'stories')

# generic 9-slice frames (variable-height cards): light and dark
def frame(fill, name):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" width="144" height="144"><defs><filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#083d2c" flood-opacity=".38"/></filter></defs>
<g filter="url(#sh)"><rect x="10" y="6" width="124" height="118" rx="30" fill="{fill}"/></g>
<rect x="10.5" y="6.5" width="123" height="117" rx="29.5" fill="none" stroke="{G}" stroke-opacity=".8" stroke-width="1.6"/>
<rect x="16" y="12" width="112" height="106" rx="24" fill="none" stroke="{G}" stroke-opacity=".3"/>
<g fill="{G}"><path d="M30 12 l4 -4 l4 4 l-4 4z"/><path d="M106 12 l4 -4 l4 4 l-4 4z"/><path d="M30 118 l4 -4 l4 4 l-4 4z"/><path d="M106 118 l4 -4 l4 4 l-4 4z"/></g></svg>'''
    open(f'{OUT}/{name}.svg', 'w').write(svg)
frame('#fffdf6', 'frame-light'); frame('#0f241d', 'frame-dark')
print('ok')
