"""Abre cada página citada y mira si la cita está de verdad. Sin clave y sin IA."""
import html
import io
import ipaddress
import json
import re
import socket
import unicodedata
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from pypdf import PdfReader

AQUI = Path(__file__).parent
NO_VALEN = ("wikipedia.org", "facebook.com", "instagram.com", "calendarioslaborales.com", "festivospuentes.com")


def llano(t):
    t = unicodedata.normalize("NFD", html.unescape(t))
    t = "".join(c for c in t if not unicodedata.combining(c)).lower()
    return " ".join(re.findall(r"[a-z0-9]+", t))


def publica(url):
    p = urllib.parse.urlsplit(url)
    if p.scheme not in ("http", "https") or not p.hostname:
        return False
    try:
        return all(ipaddress.ip_address(d[4][0]).is_global for d in socket.getaddrinfo(p.hostname, None))
    except (OSError, ValueError):
        return False


class Prudente(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, code, msg, headers, newurl) if publica(newurl) else None


ABRIR = urllib.request.build_opener(Prudente)


def texto(url):
    if not publica(url):
        return None
    try:
        url = urllib.parse.quote(url, safe=":/?#[]@!$&'()*+,;=%")
        r = ABRIR.open(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; comprobador de citas)"}), timeout=25)
        tipo = r.headers.get("Content-Type", "")
        if "pdf" in tipo or urllib.parse.urlsplit(url).path.lower().endswith(".pdf"):
            return llano(" ".join(p.extract_text() or "" for p in PdfReader(io.BytesIO(r.read(15_000_000))).pages[:60]))
        if "html" not in tipo:
            return None
        cuerpo = r.read(4_000_000).decode(r.headers.get_content_charset() or "utf-8", "replace")
    except Exception:
        return None
    cuerpo = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", cuerpo)
    return llano(re.sub(r"<[^>]+>", " ", cuerpo))


def mirar(url, cita):
    if any(urllib.parse.urlsplit(url).hostname in (d, "www." + d, "es." + d, "ca." + d) for d in NO_VALEN):
        return "fuente no válida"
    pagina = texto(url)
    if pagina is None:
        return "no se pudo abrir"
    c = llano(cita)
    return "sí" if len(c.split()) >= 4 and c in pagina else "no aparece"


def modelo_en(pagina, modelo):
    junto = llano(modelo).replace(" ", "")
    return bool(junto) and junto in pagina.replace(" ", "")


def mirar_modelo(m):
    pagina = texto(m["url"])
    if pagina is None:
        return "no se pudo abrir", "no se pudo abrir"
    c = llano(m["cita"])
    return "sí" if len(c.split()) >= 3 and c in pagina else "no aparece", "sí" if modelo_en(pagina, m["modelo"]) else "no aparece"


def fiestas(datos):
    tareas = []
    for m in datos.values():
        for f in m["fiestas"]:
            if f["encontrada"] and "cita_vista" not in f:
                tareas.append((f, "cita_vista", f["url"], f["cita"]))
            if f["fecha_2027"] != "sin dato" and "fecha_vista" not in f:
                tareas.append((f, "fecha_vista", f["url_fecha"], f["cita_fecha"]))
    with ThreadPoolExecutor(8) as grupo:
        for (f, campo, _, _), r in zip(tareas, grupo.map(lambda t: mirar(t[2], t[3]), tareas)):
            f[campo] = r
    return len(tareas)


def modelos(datos):
    tareas = [m for a in datos.values() for m in a["modelos"] if "cita_vista" not in m]
    with ThreadPoolExecutor(8) as grupo:
        for m, (cita, nombre) in zip(tareas, grupo.map(mirar_modelo, tareas)):
            m["cita_vista"], m["modelo_visto"] = cita, nombre
    return len(tareas)


def main():
    for nombre, repasar in (("resultados.json", fiestas), ("modelos.json", modelos)):
        ruta = AQUI / nombre
        if ruta.exists():
            datos = json.loads(ruta.read_text("utf-8"))
            print(nombre, "citas miradas:", repasar(datos))
            ruta.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", "utf-8")


if __name__ == "__main__":
    main()
