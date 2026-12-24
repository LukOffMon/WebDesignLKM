"""QR de Doña Chayo: mesas (?m=N&c=clave), mostrador, bolsa y redes. El mensaje dice de cuál llegó el cliente.
Uso: python3 entrega/src/qr.py [mesas=8]   (requiere: pip install qrcode). La clave se lee de data.js."""
import re, sys
from pathlib import Path
import qrcode
R = Path(__file__).resolve().parents[2]; BASE = "https://lukoffmon.github.io/WebDesignLKM/dona-chayo/"
clave = re.search(r'clave:\s*"(\w+)"', (R/"data.js").read_text()).group(1); n = int(sys.argv[1]) if len(sys.argv) > 1 else 8
QRS = {f"mesa-{i}": f"aqui/?m={i}&c={clave}&o=mesa" for i in range(1, n+1)} | {"mesa-sin-numero": f"aqui/?c={clave}&o=mesa", "mostrador": "?o=mostrador", "bolsa": "?o=bolsa", "redes": "?o=redes"}
OUT = R/"entrega/qr"; OUT.mkdir(exist_ok=True)
for k, u in QRS.items():
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=4); q.add_data(BASE+u); q.make(fit=True); m = q.get_matrix()
    d = "".join(f"M{x} {y}h1v1h-1z" for y, r in enumerate(m) for x, v in enumerate(r) if v)
    (OUT/f"{k}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {len(m)} {len(m)}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#14283A" d="{d}"/></svg>\n'); print(k, BASE+u)
