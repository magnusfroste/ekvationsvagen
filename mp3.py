#!/usr/bin/env python3
"""mp3.py – röstfiler till Ekvationsvågen. Röst: omni (Shipholm). Kör: python3 mp3.py"""
import hashlib, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, "/opt/data/projects/skolappar-next/notkollen")
from omni import speak

HERE = os.path.dirname(os.path.abspath(__file__))
LJUD = os.path.join(HERE, "public", "ljud")
os.makedirs(LJUD, exist_ok=True)

D = json.loads(subprocess.check_output(["node", "-e",
    "require('./public/data.js');process.stdout.write(JSON.stringify(globalThis.LF))"],
    cwd=HERE).decode())

STEG = json.loads(subprocess.check_output(["node", "-e", r"""
const D = require('./public/data.js');
const ut = [];
for (const n of D.nivaer) for (const u of n.uppgifter) {
  let s = JSON.parse(JSON.stringify(u.st));
  for (let vakt = 0; vakt < 8 && !D.klart(s); vakt++) {
    ut.push(D.mening(s));
    s = D.ny(s, D.ratt(s));
  }
}
process.stdout.write(JSON.stringify(ut));
"""], cwd=HERE).decode())

lines = list(D["FRASER"].values())
for n in D["nivaer"]:
    lines += [n["intro"], n["fel1"]]
    for u in n["uppgifter"]:
        lines.append(u["bra"])
lines += STEG
lines = list(dict.fromkeys([l for l in lines if l]))

def synth(text):
    fid = hashlib.sha1(("omni|" + text).encode("utf-8")).hexdigest()[:10]
    path = os.path.join(LJUD, fid + ".mp3")
    if os.path.exists(path) and os.path.getsize(path) > 400:
        return text, fid
    return (text, fid) if speak(text, path) else (text, None)

with ThreadPoolExecutor(max_workers=4) as ex:
    res = list(ex.map(synth, lines))

mapp = {t: f for t, f in res if f}
saknas = [t for t, f in res if not f]
open(os.path.join(LJUD, "lines.js"), "w", encoding="utf-8").write(
    "window.__ROST = " + json.dumps(mapp, ensure_ascii=False, indent=1) + ";\n")
json.dump(lines, open(os.path.join(HERE, "stemmer.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)
print(f"{len(mapp)}/{len(lines)} repliker med mp3, {len(saknas)} saknas")
for t in saknas:
    print("  SAKNAS:", t)
