#!/bin/bash
# Downloads the four MiniMax H3 video files used on RunPod (about 54 GB) and checks size and SHA-256.
cd "$(dirname "$0")"; mkdir -p models h3video; B=https://huggingface.co/Comfy-Org/MiniMax-H3/resolve/main
get(){ o=models/$(basename $1); h=$(curl -sIL "$B/$1" | tr -d '\r'); sha=$(awk 'tolower($1)=="x-linked-etag:"{print $2}' <<<"$h" | tr -d '"' | head -1); n=$(awk 'tolower($1)=="x-linked-size:"{print $2}' <<<"$h" | head -1)
 for i in 1 2 3 4 5 6 7 8; do [ "$(stat -c %s "$o" 2>/dev/null)" = "$n" ] && break; curl -fsSL -C - --retry 5 -o "$o" "$B/$1"; done
 [ -n "$sha" ] && [ "$(sha256sum "$o" | cut -d' ' -f1)" = "$sha" ] && echo "OK $1 $n" || { echo "BAD $1"; touch h3video/bad; }; }
rm -f h3video/bad
for f in diffusion_models/minimax_h3_fl2va_pruned_int8_convrot.safetensors text_encoders/qwen3vl_32b_minimax_h3_int8_convrot.safetensors vae/minimax_h3_video_vae_fp16.safetensors vae/minimax_h3_audio_vae_fp32.safetensors; do get $f & done; wait
[ -f h3video/bad ] && { echo INCOMPLETE; exit 1; }; echo "all done"
