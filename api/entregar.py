"""Reparte los resultados en CSV. Uso: python api/entregar.py CARPETA_FIESTAS CARPETA_MODELOS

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


COLUMNAS_MODELOS = ["aparato", "marca", "modelo", "tamano", "clase", "consumo", "seer", "scop", "potencia_w", "url", "cita", "consultado", "nota", "motivo"]
AVISO = re.compile(r"\s*[(\[]([^()\[\]]*(?:página|ficha no|dato literal|comprobada|texto leído)[^()\[\]]*)[)\]]")
FAMILIA = [("Secadora con", "Secadora con bomba de calor"), ("Secadora sin", "Secadora sin bomba de calor"), ("Nevera", "Nevera"), ("Congelador", "Congelador"), ("Aire acondicionado de pared", "Aire acondicionado de pared"), ("Termo", "Termo eléctrico"), ("Deshumidificador", "Deshumidificador")]


def modelos(destino):
    destino = Path(destino)
    destino.mkdir(parents=True, exist_ok=True)
    buenos, mirar, vistos = [], [], set()
    # Primero la segunda vuelta, marca por marca: los repetidos salen de ahí.
    for a in reversed(json.loads((AQUI / "modelos.json").read_text("utf-8")).values()):
        for m in a["modelos"]:
            quien = (m["marca"].lower(), re.sub(r"\W", "", m["modelo"].lower()))
            if quien in vistos:
                continue
            vistos.add(quien)
            fila, notas = {**m, "consultado": a["consultado"]}, []
            fila["aparato"] = next((n for p, n in FAMILIA if a["aparato"].startswith(p)), a["aparato"])
            for c in ("modelo", "tamano", "clase", "consumo", "seer", "scop"):
                notas += [f"{c}: {n}" for n in AVISO.findall(fila[c])]
                fila[c] = AVISO.sub("", fila[c]).strip()
            fila["nota"] = "; ".join(notas)
            fila["motivo"] = "" if m["cita_vista"] == "sí" == m["modelo_visto"] else f'cita: {m["cita_vista"]}; modelo: {m["modelo_visto"]}'
            if not fila["motivo"] and "no cuadra" in fila["nota"]:
                fila["motivo"] = "un dato no cuadra con otro"
            (mirar if fila["motivo"] else buenos).append(fila)
    for nombre, filas in (("modelos-comprobados.csv", buenos), ("modelos-por-mirar.csv", mirar)):
        with open(destino / nombre, "w", newline="", encoding="utf-8") as h:
            w = csv.DictWriter(h, COLUMNAS_MODELOS, extrasaction="ignore")
            w.writeheader()
            w.writerows(sorted(filas, key=lambda f: (f["aparato"], f["marca"])))
    print("modelos comprobados:", len(buenos), "; por mirar:", len(mirar))


if __name__ == "__main__":
    main(sys.argv[1])
    modelos(sys.argv[2])
