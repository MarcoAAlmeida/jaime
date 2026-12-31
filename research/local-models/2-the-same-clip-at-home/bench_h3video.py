"""Makes clip 3 of the Kurosawa film again on the laptop: same model files, prompt, two pictures, seed, sampler, steps and size as on RunPod.
Usage: python -X utf8 bench_h3video.py <name> [steps] [frames]   (20 steps and 124 frames unless given; frames go in 5 + 17k)
Writes out/h3video/<name>.avi, .mp4, -strip.png and .log, and adds a line to out/results-h3video.jsonl. Stops itself if free memory falls under 0.4 GB."""
import ctypes, glob, json, re, subprocess, sys, threading, time
from pathlib import Path
R = Path(__file__).resolve().parent; M, I = R/"models", R/"h3video"
name = sys.argv[1]; steps, frames = [int(x) for x in (sys.argv[2:4] + ["20", "124"][len(sys.argv[2:4]):])]
out = R/"out/h3video"/f"{name}.avi"; out.parent.mkdir(parents=True, exist_ok=True); log = out.with_suffix(".log")
if out.exists(): sys.exit("already there: " + name)
need = {"minimax_h3_fl2va_pruned_int8_convrot": "--diffusion-model", "qwen3vl_32b_minimax_h3_int8_convrot": "--llm", "minimax_h3_video_vae_fp16": "--vae", "minimax_h3_audio_vae_fp32": "--audio-vae"}
missing = [f for f in need if not (M/f"{f}.safetensors").exists()]
if missing: sys.exit("missing: " + ", ".join(missing))
class MEM(ctypes.Structure):
    _fields_ = [("n", ctypes.c_ulong), ("load", ctypes.c_ulong)] + [(k, ctypes.c_ulonglong) for k in ("total", "free", "tp", "ap", "tv", "av", "ae")]
def free_ram():
    m = MEM(); m.n = ctypes.sizeof(MEM); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)); return round(m.free / 2**30, 1)
cmd = [R/"app/sd-cli.exe", "-M", "vid_gen", *[x for f, o in need.items() for x in (o, M/f"{f}.safetensors")], "-i", I/"in/first.png", "--end-img", I/"in/last.png", "-p", (I/"prompt.txt").read_text("utf-8"),
       "--cfg-scale", 1, "--sampling-method", "res_multistep", "--scheduler", "simple", "--steps", steps, "-s", 20261232, "--rng", "cpu", "-W", 1344, "-H", 768, "--video-frames", frames, "--fps", 24,
       "--vae-tiling", "--attn-type", "flash", "--offload-to-cpu", "--max-ram", 2.5, "-v", "-o", out]
low, peak, stop, killed = 99, 0, threading.Event(), False
ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)   # no sleep while this script runs; ends with it
before = free_ram(); start = time.time()
with open(log, "wb") as f:
    run = subprocess.Popen([str(x) for x in cmd], stdout=f, stderr=subprocess.STDOUT)
    def watch():
        global low, peak, killed
        while not stop.wait(.5):
            low = min(low, free_ram())
            if low < .4 and not killed: killed = True; run.kill()
            if int(time.time()) % 5 == 0:
                try: peak = max(peak, int(subprocess.run(["nvidia-smi", "--query-gpu=memory.used", "--format=csv,noheader,nounits"], capture_output=True, text=True).stdout))
                except ValueError: pass
    t = threading.Thread(target=watch); t.start(); code = run.wait(); stop.set(); t.join()
text = log.read_text("utf-8", "replace")
row = {"job": name, "steps": steps, "frames": frames, "seconds": round(time.time() - start, 1), "peak_mib": peak, "ram_free_before": before, "ram_free_lowest": low, "stopped_for_memory": killed, "exit": code, "saved": out.exists(), "stages": re.findall(r"(\w+ completed in [\d.]+ m?s)", text)}
with open(R/"out/results-h3video.jsonl", "a", encoding="utf-8") as f: f.write(json.dumps(row) + "\n")
print(json.dumps(row))
if code or not out.exists(): print(text[-3000:]); sys.exit(1)
import film_out; film_out.convert(out)
