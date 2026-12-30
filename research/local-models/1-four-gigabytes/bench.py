"""Draws the same scenes with SDXL + Pulp Cover Art and with Z-Image Turbo on this laptop, and times them.
Usage: python -X utf8 bench.py <model>|smoke-<model> ...   (one picture at a time: sharing the GPU would spoil the timings)
Writes out/<model>/<scene>/<seed>.png, a log beside each, and adds a line to out/results.jsonl. Pictures already there are skipped."""
import json, re, subprocess, sys, threading, time
from pathlib import Path
R = Path(__file__).resolve().parent
SAFE = "a tasteful, fully clothed, family-friendly illustration, "
STYLE = ("pulp cover art, 1950s pulp magazine cover painting, gouache and oil paint, visible brushstrokes, realistic proportions, "
         "dramatic chiaroscuro lighting, saturated warm colors against deep shadows, film noir, foggy night in an American-style harbor city, ")
NEG = ("nsfw, nudity, naked, cleavage, large breasts, lingerie, suggestive, gore, blood, anime, manga, cartoon, cel shading, chibi, 3d render, "
       "photograph, text, watermark, signature, logo, blurry, deformed, bad hands, border, frame, canvas edge")
SCENES = {
 "cab": "a woman taxi driver aged 35 at the wheel of a yellow 1950s taxi cab at night, jet-black hair in 1950s waves, yellow flat-topped chauffeur cap with a short glossy black visor, fitted yellow uniform jacket with brass buttons, white collar, dark trousers, driving gloves, red lipstick, a sharp sideways glance, rain on the windscreen",
 "street": "wide view of a 1950s harbor city street at night, a yellow taxi waiting at the curb outside a jazz club, neon signs, wet pavement reflecting the lights, art deco buildings, ships' masts in the fog at the end of the street, a few people in hats and overcoats",
 "newsroom": "a 1950s newspaper office at night, a blonde woman reporter aged 45 in a petrol-blue high-collared dress typing on a typewriter under a desk lamp, star-shaped earrings, a cold stare, smoke in the lamplight, a clock on the wall, city lights behind the window blinds",
}
M = R / "models"
MODELS = {
 "sdxl-pulp": ["-m", M/"sd_xl_base_1.0.safetensors", "--vae", M/"sdxl_vae.safetensors", "--lora-model-dir", M, "-n", NEG,
               "--cfg-scale", "7", "--steps", "30", "--sampling-method", "dpm++2m", "--scheduler", "karras"],
 "zimage": ["--diffusion-model", M/"z_image_turbo-Q4_0.gguf", "--llm", M/"Qwen3-4B-Instruct-2507-Q4_K_M.gguf", "--vae", M/"ae.safetensors",
            "--cfg-scale", "1", "--steps", "8", "--sampling-method", "euler"],
}

def draw(model, scene, seed, w=1216, h=832, extra=()):
    folder = R / "out" / model / scene; folder.mkdir(parents=True, exist_ok=True)
    png = folder / f"{seed}.png"
    if png.exists(): return
    prompt = SAFE + STYLE + SCENES[scene] + ("<lora:Pulp_Cover_Art:0.8>" if model.startswith("sdxl") else "")
    cmd = [R/"app/sd-cli.exe", *MODELS[model], "-p", prompt, "-W", w, "-H", h, "-s", seed, "--offload-to-cpu", "--attn-type", "flash", "--vae-tiling", "-v", "-o", png, *extra]
    peak, stop = [0], threading.Event()
    def watch():
        while not stop.wait(1):
            try: peak[0] = max(peak[0], int(subprocess.run(["nvidia-smi", "--query-gpu=memory.used", "--format=csv,noheader,nounits"], capture_output=True, text=True).stdout))
            except ValueError: pass
    t = threading.Thread(target=watch); t.start(); start = time.time()
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, encoding="utf-8", errors="replace")
    secs = round(time.time() - start, 1); stop.set(); t.join()
    log = p.stdout + p.stderr; png.with_suffix(".log").write_text(log, "utf-8")
    row = {"model": model, "scene": scene, "seed": seed, "size": f"{w}x{h}", "seconds": secs, "peak_mib": peak[0], "exit": p.returncode, "saved": png.exists(), "extra": list(extra),
           "parts": re.findall(r"((?:sampling|computing|decode_first_stage|decoding|get_learned_condition|loading)[^\n]*?(?:taking|completed)[^\n]*)", log)[-8:]}
    with open(R/"out/results.jsonl", "a", encoding="utf-8") as f: f.write(json.dumps(row) + "\n")
    print(json.dumps(row, indent=1), flush=True)
    if p.returncode or not png.exists(): print(log[-2500:]); sys.exit(1)

for a in sys.argv[1:]:
    if a.startswith("smoke-"): draw(a[6:], "street", 1, 608, 416, ("--steps", "4"))
    else:
        for seed in (20261230, 20261231):
            for s in SCENES: draw(a, s, seed)
