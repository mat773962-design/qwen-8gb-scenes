"""Small capability battery for comparing inference engines / KV cache formats with the same model.

Math, logic, Python coding (checked by running tests), needle-in-a-haystack (~38K, ~131K, ~256K tokens)
and a "balls in a spinning hexagon" page. Prompts are in Spanish. Temperature 0.

Usage (server already running, any OpenAI-compatible endpoint):
  python battery.py --url http://127.0.0.1:8090/v1 --out results/my-run
  python battery.py --url ... --out ... --only math,logic

The coding tests EXECUTE code written by the model (with a timeout and a small import allow-list,
which is not a sandbox). Run it only if you are fine with that.
"""
import argparse, json, random, re, subprocess, sys, time, urllib.request
from datetime import date, timedelta
from pathlib import Path

URL = MODELO = None


def pedir(contenido, maximo=8000, esfuerzo="low"):
    cuerpo = {"model": MODELO, "messages": [{"role": "user", "content": contenido}], "max_tokens": maximo,
              "temperature": 0, "reasoning_effort": esfuerzo}
    req = urllib.request.Request(URL + "/chat/completions", json.dumps(cuerpo).encode(), {"Content-Type": "application/json"})
    t = time.time()
    try:
        r = json.load(urllib.request.urlopen(req, timeout=900))
    except Exception as ex:
        return f"ERROR {ex}", {}, time.time() - t
    return r["choices"][0]["message"].get("content") or "", r.get("usage") or {}, time.time() - t


# ---------- calculo y logica ----------
def calculo():
    r = random.Random(7)
    p = []
    for _ in range(4):
        a, b = r.randint(1200, 9800), r.randint(120, 980)
        p.append((f"Cuanto es {a} x {b}?", a * b))
    for _ in range(3):
        a, b, c = r.randint(10000, 99999), r.randint(13, 97), r.randint(100, 999)
        p.append((f"Cuanto es ({a} - {c}) x {b} + {c}?", (a - c) * b + c))
    p += [
        ("Un jardinero cobra S/ 2,360 con IGV del 18% incluido. Cuanto es el IGV en soles?", 360),
        ("Se plantan 48 arbustos por fila en 37 filas y se mueren 1 de cada 12. Cuantos quedan vivos?", 48 * 37 - 48 * 37 // 12),
        ("Una bomba llena un tanque en 6 horas y otra en 3 horas. Juntas, en cuantos minutos lo llenan?", 120),
        ("Un precio sube 25% y luego baja 20%. Si al final es 480, cual era el precio inicial?", 480),
        ("Cuantos dias hay entre el 3 de marzo de 2027 y el 19 de noviembre de 2027 (sin contar el primero)?", (date(2027, 11, 19) - date(2027, 3, 3)).days),
        ("Suma de todos los numeros del 1 al 1000 que son multiplos de 7 pero no de 5.", sum(x for x in range(1, 1001) if x % 7 == 0 and x % 5)),
        ("Un tren de 180 m cruza un puente de 540 m a 72 km/h. Cuantos segundos tarda en cruzarlo por completo?", 36),
        ("Cuantos numeros primos hay entre 200 y 300?", sum(all(x % d for d in range(2, int(x ** .5) + 1)) for x in range(200, 301))),
        ("En una granja hay gallinas y conejos: 74 cabezas y 214 patas. Cuantos conejos hay?", 33),
        ("Capital 5000 al 8% anual compuesto por 3 anos. Monto final redondeado al entero.", round(5000 * 1.08 ** 3)),
        ("Cuantas veces aparece el digito 7 al escribir todos los numeros del 1 al 500?", sum(str(x).count("7") for x in range(1, 501))),
        ("Resto de dividir 7 elevado a 2027 entre 100.", pow(7, 2027, 100)),
        ("Un rectangulo tiene perimetro 94 y area 546. Cuanto mide el lado mayor?", 26),
    ]
    logica = [
        ("Alicia tiene 4 hermanos y 2 hermanas. Cuantas hermanas tiene un hermano de Alicia?", 3),
        ("Cuantas letras r tiene la palabra 'ferrocarrilero'?", "ferrocarrilero".count("r")),
        ("Que numero es mayor: 9.11 o 9.9? Responde con el numero.", 9.9),
        ("Si hoy es martes, que dia sera dentro de 100 dias? Responde 1=lunes ... 7=domingo.", (1 + 100) % 7 + 1),
        ("Un caracol sube 3 m de dia y baja 2 m de noche en un pozo de 30 m. En que dia sale?", 28),
        ("En una carrera adelantas al que va segundo. En que posicion quedas? Responde con el numero.", 2),
        ("5 maquinas hacen 5 piezas en 5 minutos. Cuantos minutos tardan 100 maquinas en hacer 100 piezas?", 5),
        ("Ana, Beto y Carla: solo uno dice la verdad. Ana dice 'Beto miente'. Beto dice 'Carla miente'. Carla dice 'Ana y Beto mienten'. Quien dice la verdad? 1=Ana, 2=Beto, 3=Carla.", 2),
    ]
    return p, logica


def numero(texto):
    m = re.findall(r"RESPUESTA:\s*\**\s*S?/?\.?\s*(-?[\d][\d.,]*)", texto, re.I)
    if not m:
        return None
    s = m[-1].rstrip(".,")
    if re.fullmatch(r"-?\d{1,3}(,\d{3})+(\.\d+)?", s):
        s = s.replace(",", "")
    try:
        return float(s.replace(",", "."))
    except ValueError:
        return None


def preguntas(lista):
    ok, fallos = 0, []
    for enunciado, esperado in lista:
        txt, _, _ = pedir(enunciado + "\nTermina con una linea 'RESPUESTA: <numero>' sin separadores de miles.")
        v = numero(txt)
        if v is not None and abs(v - float(esperado)) < 0.01:
            ok += 1
        else:
            fallos.append({"pregunta": enunciado[:60], "esperado": esperado, "dio": v})
    return {"aciertos": ok, "de": len(lista), "fallos": fallos}


# ---------- aguja en pajar ----------
def pajar(caracteres, semilla):
    r = random.Random(semilla)
    cosas = ["el vivero", "la cuadrilla", "el almacen", "la camioneta", "el parque", "la oficina", "el sistema de riego", "la podadora"]
    hechos = ["reviso el inventario", "cambio de turno sin novedad", "recibio abono organico", "quedo pendiente de limpieza",
              "paso la inspeccion mensual", "se movio al sector norte", "anoto lluvias ligeras", "pidio guantes nuevos"]
    lineas, largo = [], 0
    while largo < caracteres:
        s = f"Registro {len(lineas) + 1}: {r.choice(cosas)} {r.choice(hechos)} a las {r.randint(6, 19)}:{r.randint(0, 59):02d}."
        lineas.append(s)
        largo += len(s) + 1
    nombres = ["Quispe", "Huaman", "Rojas", "Paredes", "Salcedo", "Villar", "Ccori", "Medina", "Zegarra", "Ibarra"]
    claves = {}
    for i, nom in enumerate(nombres):
        pos = int(len(lineas) * (0.03 + 0.1 * i))
        claves[nom] = r.randint(100000, 999999)
        lineas[pos] = f"Nota importante: la clave del candado de {nom} es {claves[nom]}."
        lineas[(pos + len(lineas) // 20) % len(lineas)] = f"Nota: la clave ANTIGUA del candado de {nom} era {r.randint(100000, 999999)}, ya no sirve."
    qs = [(f"Cual es la clave vigente del candado de {nom}?", claves[nom]) for nom in nombres]
    qs.append(("Suma las claves vigentes de los candados de Quispe e Ibarra.", claves["Quispe"] + claves["Ibarra"]))
    qs.append(("Resta la clave vigente de Rojas menos la clave vigente de Zegarra.", claves["Rojas"] - claves["Zegarra"]))
    return "\n".join(lineas), qs


def agujas(caracteres, semilla):
    texto, qs = pajar(caracteres, semilla)
    ok, fallos, tokens, seg = 0, [], 0, []
    for q, esperado in qs:
        txt, uso, s = pedir(f"{texto}\n\n---\nPregunta sobre los registros de arriba: {q}\nTermina con 'RESPUESTA: <numero>'.", 4000)
        tokens = max(tokens, uso.get("prompt_tokens", 0))
        seg.append(round(s, 1))
        v = numero(txt)
        if v == esperado:
            ok += 1
        else:
            fallos.append({"pregunta": q, "esperado": esperado, "dio": v, "texto": txt[:120] if v is None else ""})
    return {"aciertos": ok, "de": len(qs), "tokens": tokens, "primera_s": seg[0], "fallos": fallos}


# ---------- codigo ----------
LETRAS_REF = None


def letras(x):
    u = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince",
         "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco",
         "veintiséis", "veintisiete", "veintiocho", "veintinueve"]
    d = {3: "treinta", 4: "cuarenta", 5: "cincuenta", 6: "sesenta", 7: "setenta", 8: "ochenta", 9: "noventa"}
    c = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"]
    if x < 30:
        return u[x]
    if x < 100:
        return d[x // 10] + (" y " + u[x % 10] if x % 10 else "")
    if x == 100:
        return "cien"
    if x < 1000:
        return c[x // 100] + (" " + letras(x % 100) if x % 100 else "")
    miles, resto = divmod(x, 1000)
    pre = "mil" if miles == 1 else letras(miles).replace("veintiuno", "veintiún").replace(" y uno", " y un").replace("ciento uno", "ciento un") + " mil"
    return pre + (" " + letras(resto) if resto else "")


def habil(inicio, feriados):
    x = date.fromisoformat(inicio) + timedelta(days=1)
    while x.weekday() >= 5 or x.isoformat() in feriados:
        x += timedelta(days=1)
    return x.isoformat()


TAREAS = [
    ("romano", "def romano(n: int) -> str: convierte 1..3999 a numero romano.",
     [("romano(1994)", "MCMXCIV"), ("romano(3999)", "MMMCMXCIX"), ("romano(4)", "IV"), ("romano(2027)", "MMXXVII")]),
    ("letras", "def letras(n: int) -> str: escribe en español, en minusculas y con tildes, un entero de 0 a 999999. Ejemplo: 21001 -> 'veintiún mil uno'.",
     [(f"letras({x})", letras(x)) for x in (0, 16, 21, 100, 101, 515, 1000, 1001, 21000, 100100, 731045, 999999)]),
    ("intervalos", "def intervalos(lista): une intervalos [a,b] que se solapan o se tocan y los devuelve ordenados como listas.",
     [("intervalos([[8,10],[1,3],[2,6],[15,18],[10,11]])", [[1, 6], [8, 11], [15, 18]]), ("intervalos([])", []), ("intervalos([[1,10],[2,3]])", [[1, 10]])]),
    ("calcular", "def calcular(expr: str) -> float: evalua + - * / con parentesis, espacios y numeros negativos, SIN usar eval ni exec.",
     [("calcular('2+3*4')", 14), ("calcular('(2+3)*4-10/4')", 17.5), ("calcular('-3*(4-9)')", 15), ("calcular(' 100 / (2*(3+2)) ')", 10), ("calcular('2*-3')", -6)]),
    ("palindromo", "def palindromo(s: str) -> str: devuelve la subcadena palindroma mas larga; si empatan, la primera.",
     [("palindromo('forgeeksskeegfor')", "geeksskeeg"), ("palindromo('abacdfgdcaba')", "aba"), ("palindromo('a')", "a"), ("palindromo('')", "")]),
    ("camino", "def camino(g, k): g es una rejilla de 0 libre y 1 muro; devuelve los pasos minimos de arriba-izquierda a abajo-derecha pudiendo romper como mucho k muros, o -1.",
     [("camino([[0,0,0],[1,1,0],[0,0,0],[0,1,1],[0,0,0]],1)", 6), ("camino([[0,1,1],[1,1,1],[1,0,0]],1)", -1), ("camino([[0]],0)", 0), ("camino([[0,1],[1,0]],1)", 2)]),
    ("orden", "def orden(n, deps): n tareas 0..n-1, deps es lista de (a,b) 'a antes que b'; devuelve el orden valido lexicograficamente menor como lista, o [] si hay ciclo.",
     [("orden(4,[(3,1),(2,1)])", [0, 2, 3, 1]), ("orden(3,[(0,1),(1,2),(2,0)])", []), ("orden(3,[])", [0, 1, 2])]),
    ("igv", "def igv(total: str) -> tuple: total con IGV 18% incluido como texto; devuelve (base, igv) como textos con 2 decimales, base redondeada medio hacia arriba e igv = total - base.",
     [("igv('118.00')", ("100.00", "18.00")), ("igv('1000.00')", ("847.46", "152.54")), ("igv('0.59')", ("0.50", "0.09")), ("igv('2360.00')", ("2000.00", "360.00"))]),
    ("habil", "def habil(fecha: str, feriados: list) -> str: devuelve el siguiente dia habil (lunes a viernes, no feriado) despues de la fecha ISO.",
     [(f"habil('{f}', ['2027-01-01','2027-07-28','2027-07-29'])", habil(f, ['2027-01-01', '2027-07-28', '2027-07-29'])) for f in ("2026-12-31", "2027-07-27", "2027-03-05", "2027-02-26")]),
]
PERMITIDOS = {"math", "collections", "itertools", "heapq", "re", "functools", "bisect", "string", "datetime", "decimal", "typing"}


def codigo(carpeta):
    ok, fallos = 0, []
    for nombre, enunciado, casos in TAREAS:
        txt, _, _ = pedir(f"Escribe en Python solo esta funcion (con lo que necesite), en un unico bloque ```python, sin ejemplos de uso: {enunciado}", 12000)
        bloques = re.findall(r"```(?:python)?\s*\n(.*?)```", txt, re.S)
        if not bloques:
            fallos.append({"tarea": nombre, "motivo": "sin codigo"})
            continue
        fuente = bloques[-1]
        raros = {m.split(".")[0] for m in re.findall(r"^\s*(?:from|import)\s+([\w.]+)", fuente, re.M)} - PERMITIDOS
        if raros or re.search(r"\b(open|__import__|exec|eval)\s*\(", fuente):
            fallos.append({"tarea": nombre, "motivo": f"codigo rechazado {raros}"})
            continue
        pruebas = "\n".join(f"assert {llamada} == {valor!r}, ({llamada!r}, {llamada})" for llamada, valor in casos)
        archivo = carpeta / f"{nombre}.py"
        archivo.write_text(fuente + "\n\n" + pruebas + "\n", encoding="utf-8")
        try:
            p = subprocess.run([sys.executable, "-I", "-X", "utf8", str(archivo)], capture_output=True, text=True, timeout=20, cwd=carpeta, errors="replace")
            if p.returncode == 0:
                ok += 1
            else:
                fallos.append({"tarea": nombre, "motivo": p.stderr.strip().splitlines()[-1][:200]})
        except subprocess.TimeoutExpired:
            fallos.append({"tarea": nombre, "motivo": "se colgo"})
    return {"aciertos": ok, "de": len(TAREAS), "fallos": fallos}


HEXAGONO = ("Escribe un unico archivo HTML con canvas (sin librerias) con 10 pelotas de colores y radios distintos rebotando dentro de un hexagono "
            "que gira, con gravedad, friccion, choques entre pelotas y rebote correcto contra las paredes en movimiento. Las pelotas nunca deben salirse. "
            "Define window.__estado() que devuelva {pelotas:[{x,y,r}], hex:[[x,y],...6 vertices]} en coordenadas del canvas. Responde solo con un bloque ```html.")


def main():
    global URL, MODELO
    p = argparse.ArgumentParser()
    p.add_argument("--url", required=True, help="OpenAI-compatible base URL, ending in /v1")
    p.add_argument("--out", required=True)
    p.add_argument("--only", default="math,logic,code,needle,hexagon")
    a = p.parse_args()
    URL, solo = a.url.rstrip("/"), a.only.split(",")
    MODELO = json.load(urllib.request.urlopen(URL + "/models", timeout=10))["data"][0]["id"]
    carpeta = Path(a.out).resolve()
    carpeta.mkdir(parents=True, exist_ok=True)
    res, t0 = {}, time.time()

    def paso(clave, valor):
        res[clave] = valor
        print(f"{clave}: {valor['aciertos']}/{valor['de']} ({(time.time() - t0) / 60:.1f} min)", flush=True)
        (carpeta / "resultado.json").write_text(json.dumps(res, ensure_ascii=False, indent=1, default=str), encoding="utf-8")

    mates, logica = calculo()
    if "math" in solo:
        paso("calculo", preguntas(mates))
    if "logic" in solo:
        paso("logica", preguntas(logica))
    if "code" in solo:
        paso("codigo", codigo(carpeta))
    if "needle" in solo:
        for clave, car, sem in (("pajar_30k", 100_000, 11), ("pajar_100k", 340_000, 12), ("pajar_200k", 660_000, 13)):
            paso(clave, agujas(car, sem))
    if "hexagon" in solo:
        txt, _, seg = pedir(HEXAGONO, 20000, "high")
        m = re.findall(r"```html\s*\n(.*?)```", txt, re.S)
        (carpeta / "hexagono.html").write_text(m[-1] if m else txt, encoding="utf-8")
        print(f"hexagon written in {seg:.0f} s (open it and check that no ball leaves the hexagon)", flush=True)


if __name__ == "__main__":
    main()
