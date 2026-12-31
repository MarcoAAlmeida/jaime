"""Turns an .avi of sd-cli into an mp4 (H.264, with its sound) and a sheet of six frames, with PyAV. Usage: python film_out.py <file.avi>"""
import sys
from fractions import Fraction
from pathlib import Path
import av
from PIL import Image
def convert(p):
    p = Path(p)
    with av.open(str(p)) as i:
        frames = [f.to_image() for f in i.decode(video=0)]; fps = i.streams.video[0].average_rate
    with av.open(str(p)) as i: sound = list(i.decode(audio=0)) if i.streams.audio else []
    with av.open(str(p.with_suffix(".mp4")), "w", options={"movflags": "+faststart"}) as o:
        v = o.add_stream("libx264", rate=fps or 24, options={"crf": "16"}); v.width, v.height, v.pix_fmt = *frames[0].size, "yuv420p"
        a = o.add_stream("aac", rate=sound[0].sample_rate) if sound else None
        for f in frames: o.mux(v.encode(av.VideoFrame.from_image(f)))
        o.mux(v.encode())
        if a:
            r = av.AudioResampler("fltp", sound[0].layout.name, sound[0].sample_rate)
            for s in sound:
                s.pts = None
                for x in r.resample(s): o.mux(a.encode(x))
            for x in r.resample(None): o.mux(a.encode(x))
            o.mux(a.encode())
    w = 700; h = round(frames[0].height * w / frames[0].width); sheet = Image.new("RGB", (w * 2, h * 3))
    for k in range(6): sheet.paste(frames[round(k * (len(frames) - 1) / 5)].resize((w, h)), (k % 2 * w, k // 2 * h))
    sheet.save(p.with_name(p.stem + "-strip.png")); print(p.stem, len(frames), "frames,", fps, "fps, sound:", bool(sound))
if __name__ == "__main__": convert(sys.argv[1])
