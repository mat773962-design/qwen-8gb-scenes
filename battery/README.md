# Basalt-Ada vs Strata, q4_0 vs k8v4, on an 8 GB GPU

Same model (Qwen4-35B-A3B UD-Q4_K_XL), same prompts, temperature 0, only the engine and the KV cache format change.

**Hardware:** RTX 4060 Ti 8 GB, Ryzen 5 5600G, 48 GB RAM, Windows 11.

**Engines:** [Basalt-Ada](https://github.com/KurrynDev13/Basalt-Ada) at commit `3005733a` (built for `sm_89`, DFlash2, `--spec 8`, vision dynamic) and Strata engine 0.1.77 (MTP, vision on CPU). 256K context in all cases.

## Quality

| Test | Strata q4_0 | Strata k8v4 | Basalt q4_0 | Basalt k8v4 |
|---|---|---|---|---|
| Math (20) | 20 | 20 | 20 | 20 |
| Logic puzzles (8) | 8 | 8 | 8 | 8 |
| Python coding, checked by tests (9) | 7 | 8 | 7 | 7 |
| Needle in a haystack, ~38K / ~131K / ~256K (36) | 36 | 36 | 35 | 36 |
| Balls stay inside the spinning hexagon (30 s) | yes | yes | yes | yes |

Effectively a tie. Strata q4_0 was run twice with the same scores, but different coding mistakes, so a one-point difference is noise.

## Speed (tok/s, from the engine logs)

| | Strata q4_0 | Strata k8v4 | Basalt q4_0 | Basalt k8v4 |
|---|---|---|---|---|
| Cold prefill, ~38K | 1,037 | 1,009 | **2,042** | 1,976 |
| Cold prefill, ~131K | 1,007 | 969 | **1,883** | 1,589 |
| Cold prefill, ~256K | 942 | 830 | **1,169** | 401 |
| Decode at ~256K | 59 | 57 | **64** | 56 |

On this 8 GB card, Basalt-Ada with q4_0 was the fastest. k8v4 costs little on Strata, but a lot of prefill speed on Basalt-Ada once the context is full.

**Heads up for Strata users:** with this model, `--kv k8v4` alone was silently ignored and the engine started with q4_0. I needed `--kv k8v4 --set kv=k8v4`. Check the "engine started" line in the engine log.

## Past 256K (300K context, q4_0)

A 293,493-token prompt with 5 keys hidden between 90% and 99% of the text (past the 262,144 mark) and 2 near the start, run with and without YaRN ([long_context.py](long_context.py), [raw results](results/300k/)).

| | Strata, YaRN | Strata, no YaRN | Basalt, YaRN | Basalt, no YaRN |
|---|---|---|---|---|
| Keys found (7) | 7 | 7 | 7 | 7 |
| Cold prefill, tok/s | 922 | 784 | 560 | 481 |
| Decode, tok/s (first answer) | 50 | 50 | 55 | 50 |

- This only shows retrieval. It says nothing about reasoning or coding quality at that length.
- One run per column, so don't read the speed differences as an effect of YaRN.
- 256K was my own cap. The GGUF metadata says `context_length = 1048576`, but Strata 0.1.77 warns that the model was trained to 262,144 and suggests YaRN above it.
- Extra flags: Strata `--context 307200`, plus `--set rope-scaling=yarn --set rope-scale=1.17` for YaRN. Basalt-Ada `--max-context 307200`, plus `--rope-scaling yarn --rope-scale 1.17 --yarn-orig-ctx 262144`.

## Launch flags used

```
basalt serve <model>.basalt --max-context 262144 --kv q4_0|k8v4 --vision dynamic --spec 8 \
  --reasoning-effort high --reasoning-budget-tokens 16000

strata launch --family qwen4-35b-a3b --model ud-q4_k_xl --context 256k --kv q4_0|k8v4 --set kv=q4_0|k8v4 \
  --vision cpu --parallel 1 --mtp on --drafting mtp --effort high --tune skip
```

(The first Strata q4_0 runs used `--kv q4_0` without `--set`; the engine log confirms q4_0.) Each request sets `reasoning_effort` to `low`, except the hexagon page (`high`).

## Reproduce

```
python battery.py --url http://127.0.0.1:8090/v1 --out results/my-run
```

The coding tests execute model-written code; read the note at the top of [battery.py](battery.py). Raw scores, failures and the generated hexagon pages are in [results/](results/).

## Caveats

- Small, self-written tests inspired by common community checks (grade-school math, HumanEval-style functions, [needle in a haystack](https://github.com/gkamradt/LLMTest_NeedleInAHaystack), bouncing balls). Not an official benchmark.
- Prompts are in Spanish.
- One run per cell (two for Strata q4_0).
- This is not the agentic galleon task; I have not run the galleon on Basalt-Ada.
- A cloud AI assistant helped write the test scripts and this page.
