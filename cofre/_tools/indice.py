"""Genera cofre/datos/indice.json.
Uso: python3 cofre/_tools/indice.py <vehicles.csv> <carpeta con wikitexto>
  vehicles.csv: datos de fueleconomy.gov (EPA/DOE). Sirve el del paquete R «fueleconomy» (CC0) o el oficial
  (https://www.fueleconomy.gov/feg/epadata/vehicles.csv), que trae más columnas y años más nuevos.
  carpeta: un .txt por artículo de Wikipedia en inglés; primera línea «TITLE=<artículo>», luego el wikitexto.
Después: node cofre/_tools/construir.mjs y subir VERSION en sw.js."""
import csv, glob, html, json, os, re, sys
from collections import defaultdict
HOY = 2026
aqui = os.path.dirname(os.path.abspath(__file__))

# ---------- EPA ----------
TRAC = {'Front-Wheel Drive': 'Tracción delantera', 'Rear-Wheel Drive': 'Tracción trasera', '4-Wheel or All-Wheel Drive': '4x4 o integral', 'All-Wheel Drive': 'Tracción integral', '4-Wheel Drive': '4x4', '2-Wheel Drive': 'Dos ruedas motrices', 'Part-time 4-Wheel Drive': '4x4 conectable'}
COMB = {'Regular': 'Gasolina regular', 'Regular Gasoline': 'Gasolina regular', 'Premium': 'Gasolina premium', 'Premium Gasoline': 'Gasolina premium', 'Midgrade': 'Gasolina media', 'Midgrade Gasoline': 'Gasolina media', 'Diesel': 'Diésel', 'Electricity': 'Electricidad', 'Gasoline or E85': 'Gasolina o E85', 'Premium or E85': 'Gasolina premium o E85', 'CNG': 'Gas natural', 'Gasoline or natural gas': 'Gasolina o gas natural', 'Gasoline or propane': 'Gasolina o gas LP', 'Regular Gas and Electricity': 'Híbrido enchufable', 'Regular Gas or Electricity': 'Híbrido enchufable', 'Premium Gas or Electricity': 'Híbrido enchufable', 'Premium and Electricity': 'Híbrido enchufable', 'Hydrogen': 'Hidrógeno'}
def clase(c):
    for k, v in (('Subcompact', 'Subcompacto'), ('Minicompact', 'Minicompacto'), ('Compact', 'Compacto'), ('Small Station', 'Vagoneta chica'), ('Station', 'Vagoneta'), ('Midsize', 'Mediano'), ('Large', 'Grande'), ('Two Seat', 'Dos plazas'), ('Small Pickup', 'Pickup chica'), ('Pickup', 'Pickup'), ('Sport Utility', 'SUV'), ('Minivan', 'Minivan'), ('Van', 'Van')):
        if k in c: return v
    return ''
def trans(t):
    if not t: return ''
    n = re.search(r'(\d+)', t); n = n[1] if n else ''
    if t.startswith('Manual'): return f'manual de {n}' if n else 'manual'
    if 'variable' in t or 'AV' in t or '(A1)' in t: return 'CVT'
    if 'AM' in t: return f'automatizada de {n}'
    return f'automática de {n}' if n else 'automática'
class Lista(list):
    def i(s, x):
        if x not in s: s.append(x)
        return s.index(x)
L = dict(trans=Lista(), trac=Lista(), comb=Lista(), clase=Lista())
g = defaultdict(dict)
num = lambda x: float(x) if x not in ('', 'NA', None) else 0
for r in csv.DictReader(open(sys.argv[1], encoding='utf-8', errors='replace')):
    oficial = 'VClass' in r
    f = lambda a, b: r[b] if oficial else r[a]
    # «trans» existe en los dos archivos: en el oficial se llama «trany».
    fila = (round(num(f('displ', 'displ')) * 10), round(num(f('cyl', 'cylinders'))), L['trans'].i(trans(f('trans', 'trany'))), L['trac'].i(TRAC.get(f('drive', 'drive'), '')), L['comb'].i(COMB.get(f('fuel', 'fuelType'), f('fuel', 'fuelType'))), L['clase'].i(clase(f('class', 'VClass'))))
    y = int(float(r['year'])); mk = {'Rolls-Royce': 'Rolls-Royce', 'MINI': 'Mini', 'smart': 'Smart'}.get(r['make'], r['make'])
    g[(mk, r['model'].strip())].setdefault(fila, {}).setdefault(y, []).append((num(f('cty', 'city08')), num(f('hwy', 'highway08'))))
modelos = defaultdict(list)
for k, filas in g.items():
    for fila, ys in filas.items():
        tr = []
        for y in sorted(ys):  # años seguidos con la misma mecánica se juntan en un renglón
            if tr and tr[-1][-1] == y - 1: tr[-1].append(y)
            else: tr.append([y])
        for t in tr:
            m = [p for y in t for p in ys[y]]
            modelos[k].append([t[0], t[-1], *fila[:5], round(sum(a for a, _ in m) / len(m)), round(sum(b for _, b in m) / len(m)), fila[5]])

# ---------- Wikipedia: fichas por generación ----------
def bloques(t, ini):
    for m in re.finditer(ini, t, re.I):
        n, i = 0, m.start()
        while i < len(t):
            if t.startswith('{{', i): n += 1; i += 2; continue
            if t.startswith('}}', i):
                n -= 1; i += 2
                if not n: yield t[m.start() + 2:i - 2]; break
                continue
            i += 1
def campos(b):
    r, prof, ult, i = [], 0, 0, 0
    while i < len(b):
        if b[i:i + 2] in ('{{', '[['): prof += 1; i += 2; continue
        if b[i:i + 2] in ('}}', ']]'): prof -= 1; i += 2; continue
        if b[i] == '|' and prof == 0: r.append(b[ult:i]); ult = i + 1
        i += 1
    r.append(b[ult:]); d = {}
    for x in r[1:]:
        if '=' in x: a, c = x.split('=', 1); d.setdefault(a.strip().lower().replace(' ', '_'), c.strip())
    return d
def limpia(s):
    s = re.sub(r'<!--.*?-->|<ref[^>/]*/>|<ref.*?</ref>', '', s, flags=re.S)
    s = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', s).replace('&nbsp;', ' ').replace("'''", '').replace("''", '')
    return html.unescape(re.sub(r'<[^>]+>', ' ', s))
MARCAS = ['Alfa Romeo', 'Land Rover', 'Mercedes-Benz', 'Mercedes-AMG', 'GWM', 'Haval', 'Great Wall']
def nombre(t):
    base = re.sub(r'\s*\((?!.*Tourer).*?\)$', '', t); mk = next((m for m in MARCAS if base.startswith(m)), base.split()[0])
    pegado = re.fullmatch(r'(Mazda|MG)(\d)', mk)  # el artículo escribe «Mazda3» y «MG5» sin espacio
    if pegado: return pegado[1], pegado[2] if pegado[1] == 'Mazda' else base  # la EPA lista Mazda «3»
    mo = base[len(mk):].strip(); mk = {'SEAT': 'Seat', 'Škoda': 'Skoda'}.get(mk, mk)
    mo = re.sub(r'\s+Mk\s?\d$', '', mo); mo = re.sub(r'^(\d) Series', r'Serie \1', mo); mo = re.sub(r'^([A-Z])-Class$', r'Clase \1', mo)
    return mk, mo
# Nombre con el que se conoce en México, sin perder el del artículo.
MX = {('Nissan', 'Micra'): 'March (Micra)', ('Nissan', 'Caravan'): 'Urvan (Caravan)', ('Nissan', 'Navara'): 'NP300 Frontier (Navara)', ('Nissan', 'Almera'): 'Versa (Almera)', ('Hyundai', 'Accent'): 'Accent (Dodge Attitude)', ('Mitsubishi', 'Mirage'): 'Mirage (Dodge Attitude)', ('Mitsubishi', 'Triton'): 'L200 (Triton)', ('Volkswagen', 'Polo Sedan'): 'Vento (Polo Sedan)'}
ORD = 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split()
def gen(d, titulo):
    s = limpia(d.get('name', '') + ' ' + d.get('aka', '')[:0]); o = next((i + 1 for i, w in enumerate(ORD) if re.search(w + r'[\s-]+gen', s, re.I)), None)
    cod = re.search(r'\(([A-Z0-9][A-Z0-9/ -]{1,14})\)', s) or re.search(r'\(([A-Z]+\d+)\)$', titulo) or re.search(r'\b(Mk\s?\d)\b', s + ' ' + titulo)
    return ', '.join([x for x in (f'{o}.ª generación' if o else '', cod[1].strip() if cod else '') if x]) or 'Ficha general'
def mm(s):
    m = re.search(r'\{\{\s*(?:convert|cvt)\s*\|\s*([\d.,]+)(?:\s*[-–|]\s*(?:to\s*\|)?\s*[\d.,]+)?\s*\|\s*(mm|in)\b', s, re.I)
    if not m: return None
    v = float(m[1].replace(',', '')) * (25.4 if m[2].lower() == 'in' else 1); return round(v) if 1500 < v < 8000 else None
def litros(s):
    s2 = re.sub(r'\{\{\s*(?:convert|cvt)\s*\|\s*([\d.,]+)\s*\|\s*(cc|l)\b[^}]*\}\}', r' \1 \2 ', s, flags=re.I); s2 = limpia(s2); r = set()
    for a in re.findall(r'(?<![\d.])(\d\.\d)(?:\s*-?\s*(?:L\b|lit|T?F?SI\b|TDI\b)|(?=\s*[-–/]\s*\d\.\d\s*L))', s2, re.I): r.add(float(a))
    for a in re.findall(r'(?<![\d.])(\d[\d,]{2,5})\s*cc\b', s2, re.I): r.add(round(int(a.replace(',', '')) / 1000, 1))
    return sorted(x for x in r if .5 <= x <= 8.5)
def anios(d):
    for k in ('model_years', 'production'):
        s = limpia(d.get(k, '')); ys = [int(y) for y in re.findall(r'\b(19[4-9]\d|20[0-3]\d)\b', s)]
        if ys: return min(ys), min(HOY + 1, HOY if re.search('present', s, re.I) else max(ys))
fichas, vistos, sin = 0, set(), []
for ruta in sorted(glob.glob(os.path.join(sys.argv[2], '*.txt'))):
    t = open(ruta, encoding='utf-8').read(); titulo, t = t.split('\n', 1); titulo = titulo[6:].split('#')[0].strip().replace('_', ' ')
    if titulo in vistos: continue
    vistos.add(titulo); bs = [campos(b) for b in bloques(t, r'\{\{\s*Infobox (?:automobile|car)\b(?! engine)')]
    con = [b for b in bs if anios(b) and (b.get('engine') or b.get('motor') or b.get('powertrain') or b.get('wheelbase'))]
    if len(con) > 1 and con[0] is bs[0] and re.search('present', con[0].get('production', '')) and not re.search('gen', con[0].get('name', '')): con = con[1:]
    if not con: sin.append(titulo); continue
    mk, mo = nombre(titulo); mo = MX.get((mk, mo), mo)
    for b in con:
        y0, y1 = anios(b); e = b.get('engine', '') + ' ' + b.get('powertrain', ''); l = litros(e); tr = limpia(re.sub(r'[{}|]', ' ', b.get('transmission', '')))
        if y1 - y0 > 40: continue
        elec = not l and ((not re.search(r'\w', limpia(e)) and (b.get('motor') or b.get('electric_motor') or b.get('battery'))) or (re.search('electric', e, re.I) and not re.search('petrol|gasoline|diesel', e, re.I))); o = {'src': titulo}
        if l: o['motor'] = ('Motor' if len(l) == 1 else 'Motores') + ' de ' + ', '.join(map(str, l)) + ' L' + (' (gasolina y diésel)' if re.search('diesel', e, re.I) and re.search('petrol|gasoline', e, re.I) else '')
        elif elec: o['motor'] = 'Eléctrico'; o['comb'] = 'electrico'
        ts = [n for p, n in (('manual', 'manual'), (r'(?<!clutch )automatic(?!ed)', 'automática'), ('CVT|continuously', 'CVT'), ('dual.?clutch|DCT|DSG|S.tronic', 'doble embrague')) if re.search(p, tr, re.I)]
        if y0 > HOY: continue
        if ts and not elec: o['trans'] = 'Transmisión ' + ', '.join(ts)
        for k, c in (('dist', 'wheelbase'), ('largo', 'length')):
            v = mm(b.get(c, ''))
            if v: o[k] = v
        # Medidas imposibles (el artículo mezcla versiones o unidades): mejor sin dato.
        if o.get('largo', 9999) < 2600 or o.get('dist', 0) > .8 * o.get('largo', 9999): o.pop('largo', None); o.pop('dist', None)
        if not l and not elec and 'largo' not in o and 'dist' not in o: sin.append(f'{titulo} vacía'); continue
        if titulo == 'BYD Shark 6': o['comb'] = 'hibrido'
        if y0 == y1 < 2024: sin.append(f'{titulo} {y0}'); continue
        modelos[(mk, mo)].append([y0, y1, gen(b, titulo), o]); fichas += 1

# ---------- Verificados a mano con su fuente ----------
F20 = 'BMW 1 Series (F20)'
for mo, a, b, m, cil, kw, nm in (('114i', 2012, 2015, 'N13 1.6 L turbo', 4, 75, 180), ('116i', 2012, 2015, 'N13 1.6 L turbo', 4, 100, 220), ('116i', 2015, 2019, 'B38 1.5 L turbo', 3, 80, 180), ('118i', 2012, 2015, 'N13 1.6 L turbo', 4, 125, 250), ('118i', 2015, 2019, 'B38 1.5 L turbo', 3, 100, 220), ('120i', 2015, 2016, 'N13 1.6 L turbo', 4, 130, 250), ('120i', 2016, 2019, 'B48 2.0 L turbo', 4, 135, 290), ('125i', 2012, 2015, 'N20 2.0 L turbo', 4, 160, 310), ('125i', 2016, 2019, 'B48 2.0 L turbo', 4, 165, 310), ('M135i', 2012, 2015, 'N55 3.0 L turbo', 6, 235, 450), ('M140i', 2016, 2019, 'B58 3.0 L turbo', 6, 250, 500)):
    s = f'{m}, {cil} cilindros'
    modelos[('BMW', mo)].append([a, b, f'Serie 1 F20/F21, {s}', {'corto': s, 'pot': f'{round(kw * 1.35962)} CV ({kw} kW) y {nm} Nm', 'dist': 2690, 'src': F20}])
extra = os.path.join(aqui, 'extra.json')
if os.path.exists(extra):
    for mk, mo, a, b, tx, o in json.load(open(extra, encoding='utf-8')): modelos[(mk, mo)].append([a, b, tx, o])

marcas = sorted({k[0] for k in modelos}, key=str.lower)
sal = [[marcas.index(mk), mo, sorted(v, key=lambda f: (-f[1], -f[0], str(f[2])))] for (mk, mo), v in sorted(modelos.items(), key=lambda x: (x[0][0].lower(), x[0][1].lower()))]
ymax = max(f[1] for v in g.values() for f in [[0, max(max(y) for y in v.values())]])
ymin = min(min(y) for v in g.values() for y in v.values())
nota = f'Fuentes: consumo, motor y transmisión de la EPA de Estados Unidos ({ymin} a {ymax}), dominio público; {fichas} fichas por generación armadas con datos de <a href="https://en.wikipedia.org/">Wikipedia</a> (CC BY-SA 4.0), con enlace a cada artículo. Las versiones vendidas en México pueden cambiar. El índice no trae capacidad de aceite: esa va en tu manual.'
json.dump({'nota': nota, 'marcas': marcas, **L, 'modelos': sal}, open(os.path.join(aqui, '../datos/indice.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(sal), 'modelos', sum(len(m[2]) for m in sal), 'filas', fichas, 'fichas;', len(marcas), 'marcas; sin ficha:', sin)
