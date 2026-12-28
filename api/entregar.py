"""Reparte los resultados: lo comprobado por un lado y lo que hay que mirar a mano por otro. Uso: python api/entregar.py CARPETA"""
import csv
import json
import sys
from pathlib import Path

AQUI = Path(__file__).parent
COLUMNAS = ["id", "municipio", "zona", "apariciones", "fecha", "texto", "url", "cita", "fuente", "fecha_2027", "url_fecha", "motivo"]


def motivo(f):
    """Por qué no vale todavía; vacío si está comprobado."""
    if f.get("cita_vista") != "sí":
        return "cita: " + f.get("cita_vista", "sin mirar")
    if "[" in f["texto"] or "Nota:" in f["texto"]:
        return "el texto lleva una nota"
    if f["fecha_2027"] == "no coincide":
        return "la fecha de 2027 no coincide"
    return ""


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
            fila = {**m, **f, "motivo": motivo(f)}
            (mirar if fila["motivo"] else buenos).append(fila)
    for nombre, filas in (("fiestas-comprobadas.csv", buenos), ("fiestas-por-mirar.csv", mirar)):
        with open(destino / nombre, "w", newline="", encoding="utf-8") as h:
            w = csv.DictWriter(h, COLUMNAS, extrasaction="ignore")
            w.writeheader()
            w.writerows(filas)
    print("comprobadas:", len(buenos), "en", len({f["id"] for f in buenos}), "municipios; por mirar:", len(mirar), "; huecos:", huecos)


if __name__ == "__main__":
    main(sys.argv[1])
