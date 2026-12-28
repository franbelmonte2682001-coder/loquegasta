"""Reparte los resultados en CSV. Uso: python api/entregar.py CARPETA

No toca fiestas-comprobadas.csv, que ya se está publicando: lo nuevo va a fiestas-tanda-2.csv.
"""
import csv
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).parent
COLUMNAS = ["id", "municipio", "zona", "apariciones", "fecha", "texto", "url", "cita", "fuente", "fecha_2027", "url_fecha", "cita_prueba", "motivo"]
MESES = [("ener", "gener", "xaneir"), ("febrer",), ("marzo", "març"), ("abril",), ("mayo", "maig", "maio"), ("juni", "juny", "xuñ"), ("juli", "xull"), ("agost",), ("septiembre", "setiembre", "setembr"), ("octubre", "outubr"), ("noviembre", "novembr"), ("diciembre", "desembre", "decembr")]


def motivo(f):
    """Por qué no vale todavía; vacío si está comprobado."""
    if f.get("cita_vista") != "sí":
        return "cita: " + f.get("cita_vista", "sin mirar")
    if "[" in f["texto"] or "Nota:" in f["texto"]:
        return "el texto lleva una nota"
    if f["fecha_2027"] == "no coincide":
        return "la fecha de 2027 no coincide"
    return ""


def prueba(f):
    """Si la cita nombra el día y el mes, prueba la fecha; si no, solo de qué fiesta se habla."""
    mes, dia = map(int, f["fecha"].split("-"))
    cita = f["cita"].lower()
    return "fecha y fiesta" if re.search(rf"(?<!\d){dia}(?!\d)", cita) and any(m in cita for m in MESES[mes - 1]) else "solo fiesta"


def main(destino):
    destino = Path(destino)
    destino.mkdir(parents=True, exist_ok=True)
    resultados = json.loads((AQUI / "resultados.json").read_text("utf-8"))
    buenos, mirar, huecos = [], [], 0
    for m in json.loads((AQUI / "municipios.json").read_text("utf-8")):
        for f in resultados.get(m["id"], {}).get("fiestas", []):
            if not f["encontrada"]:
                huecos += 1
                continue
            fila = {**m, **f, "motivo": motivo(f), "cita_prueba": prueba(f)}
            (mirar if fila["motivo"] else buenos).append(fila)
    with open(destino / "fiestas-comprobadas.csv", encoding="utf-8", newline="") as h:
        ya = {(f["id"], f["fecha"]) for f in csv.DictReader(h)}
    nuevos = [f for f in buenos if (f["id"], f["fecha"]) not in ya]
    primera = [f for f in buenos if (f["id"], f["fecha"]) in ya]
    for nombre, filas in (("fiestas-tanda-2.csv", nuevos), ("tanda-1-que-prueba-la-cita.csv", primera), ("fiestas-por-mirar.csv", mirar)):
        with open(destino / nombre, "w", newline="", encoding="utf-8") as h:
            w = csv.DictWriter(h, COLUMNAS, extrasaction="ignore")
            w.writeheader()
            w.writerows(filas)
    print("nuevas:", len(nuevos), "comprobadas en total:", len(buenos), "en", len({f["id"] for f in buenos}), "municipios; por mirar:", len(mirar), "; huecos:", huecos)


if __name__ == "__main__":
    main(sys.argv[1])
