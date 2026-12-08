"""Retrieval past the 262,144-token mark: ~293K-token prompt (Spanish log lines), 5 keys hidden at 90-99%
of the text and 2 near the start. The server must allow at least 300K tokens of context.

  python long_context.py --url http://127.0.0.1:8090/v1 --out results/my-run-300k
"""
import argparse, json, urllib.request
from pathlib import Path

import battery as b


def haystack():
    text, qs = b.pajar(755_000, 14)
    lines = text.split("\n")
    far = []
    for name, frac, key in (("Flores", 0.905, 481327), ("Torres", 0.925, 739164), ("Mamani", 0.945, 215893),
                            ("Cardenas", 0.965, 864051), ("Soto", 0.990, 357702)):
        lines[int(len(lines) * frac)] = f"Nota importante: la clave del candado de {name} es {key}."
        far.append((f"Cual es la clave vigente del candado de {name}?", key, f"far {frac:.1%}"))
    return "\n".join(lines), far + [(q, e, "control near start") for q, e in qs[:2]]


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--url", required=True, help="OpenAI-compatible base URL, ending in /v1")
    p.add_argument("--out", required=True)
    a = p.parse_args()
    b.URL = a.url.rstrip("/")
    b.MODELO = json.load(urllib.request.urlopen(b.URL + "/models", timeout=10))["data"][0]["id"]
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    text, qs = haystack()
    res = []
    for q, expected, where in qs:
        answer, usage, secs = b.pedir(f"{text}\n\n---\nPregunta sobre los registros de arriba: {q}\nTermina con 'RESPUESTA: <numero>'.", 3000)
        got = b.numero(answer)
        res.append({"where": where, "ok": got == expected, "expected": expected, "got": got,
                    "prompt_tokens": usage.get("prompt_tokens"), "seconds": round(secs, 1)})
        print(res[-1], flush=True)
        (out / "long_context.json").write_text(json.dumps(res, indent=1), encoding="utf-8")
    print(f"TOTAL {sum(r['ok'] for r in res)}/{len(res)}")


if __name__ == "__main__":
    main()
