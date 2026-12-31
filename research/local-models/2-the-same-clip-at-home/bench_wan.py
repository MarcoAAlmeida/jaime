"""Turns a picture into a short clip with Wan 2.2 TI2V 5B Turbo on a 4 GB card.
Usage: python -X utf8 bench_wan.py <jobs.json> <job> ...   jobs.json: {"<job>": {"image": path, "text": "...", "w": 896, "h": 512, "frames": 49, "seed": 1}}
Writes out/wan/<job>.avi, .mp4 and .log, and adds a line to out/results-wan.jsonl."""
import ctypes, json, re, subprocess, sys, threading, time
from pathlib import Path
R = Path(__file__).resolve().parent; M = R/"models"; JOBS = json.loads(Path(sys.argv[1]).read_text("utf-8"))
class MEM(ctypes.Structure):
    _fields_ = [("n", ctypes.c_ulong), ("load", ctypes.c_ulong)] + [(k, ctypes.c_ulonglong) for k in ("total", "free", "tp", "ap", "tv", "av", "ae")]
def free_ram():
    m = MEM(); m.n = ctypes.sizeof(MEM); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)); return round(m.free / 2**30, 1)
for name in sys.argv[2:]:
    j = JOBS[name]; w, h, n = j.get("w", 896), j.get("h", 512), j.get("frames", 49)
    avi = R/"out/wan"/f"{name}.avi"; avi.parent.mkdir(parents=True, exist_ok=True); log = avi.with_suffix(".log")
    if avi.with_suffix(".mp4").exists(): print("already there:", name); continue
    cmd = [R/"app/sd-cli.exe", "-M", "vid_gen", "--diffusion-model", M/"Wan2_2-TI2V-5B-Turbo-Q5_K_S.gguf", "--vae", M/"wan2.2_vae.safetensors", "--t5xxl", M/"umt5-xxl-encoder-Q4_K_M.gguf",
           "-i", R/j["image"], "-p", j["text"], "--steps", 4, "--cfg-scale", 1, *j.get("sampler", ["--sampling-method", "lcm", "--sigmas", "1,0.9375,0.8333,0.625,0"]),
           "-W", w, "-H", h, "--video-frames", n, "--fps", 24, "-s", j.get("seed", 1), *(["--vae-tiling", "--vae-tile-size", "256x256"] if j.get("fullvae") else ["--taesd", M/"taew2_2.safetensors", *j.get("decode", [])]), "--attn-type", "flash", "--offload-to-cpu", "--max-ram", 5, "-v", "-o", avi]
    low, peak, stop, run = [99], [0], threading.Event(), [None]
    def watch():
        while not stop.wait(.5):
            low[0] = min(low[0], free_ram())
            if low[0] < .4 and run[0]: run[0].kill()   # stop before Windows runs out of memory
            try: peak[0] = max(peak[0], int(subprocess.run(["nvidia-smi", "--query-gpu=memory.used", "--format=csv,noheader,nounits"], capture_output=True, text=True).stdout))
            except ValueError: pass
    before = free_ram(); t = threading.Thread(target=watch); t.start(); start = time.time()
    with open(log, "wb") as f:
        run[0] = subprocess.Popen([str(x) for x in cmd], stdout=f, stderr=subprocess.STDOUT); code = run[0].wait()
    secs = round(time.time() - start, 1); stop.set(); t.join(); text = log.read_text("utf-8", "replace")
    row = {"job": name, "size": f"{w}x{h}", "frames": n, "seconds": secs, "peak_mib": peak[0], "ram_free_before": before, "ram_free_lowest": low[0], "exit": code, "saved": avi.exists(), "stages": re.findall(r"(\w+ completed in [\d.]+ m?s)", text)}
    with open(R/"out/results-wan.jsonl", "a", encoding="utf-8") as f: f.write(json.dumps(row) + "\n")
    print(json.dumps(row), flush=True)
    if code or not avi.exists(): print(text[-3000:]); sys.exit(1)
    import film_out; film_out.convert(avi)
