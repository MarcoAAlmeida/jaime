#!/bin/bash
# Downloads the program and models for the local image test; checks every SHA-256.
cd "$(dirname "$0")"; mkdir -p zips models
H=https://huggingface.co; G=https://github.com/leejet/stable-diffusion.cpp/releases/download/master-1352-400a530
get(){ for i in 1 2 3 4; do curl -fsSL -C - --retry 5 -o "$1" "$2" && break; sleep 3; done
 s=$(sha256sum "$1" | cut -d' ' -f1); [ "$s" = "$3" ] && echo "OK $1" || echo "BAD $1 $s"; }
get zips/sd.zip $G/sd-master-400a530-bin-win-cuda12-x64.zip 5418d1f04722f90dcbe6355371769899b677ada42e02af088ad62c6f86093b54
get zips/cudart.zip $G/cudart-sd-bin-win-cu12-x64.zip fe20366827d357c00797eebb58244dddab7fd9a348d70090c3871004c320f38d
get models/Pulp_Cover_Art.safetensors "https://civitai.com/api/download/models/277353" c78dd2f6134b159e1239f8b4c3d5414ee01778f086f3d001314f68dd863a902a
get models/sdxl_vae.safetensors $H/madebyollin/sdxl-vae-fp16-fix/resolve/main/sdxl_vae.safetensors 235745af8d86bf4a4c1b5b4f529868b37019a10f7c0b2e79ad0abca3a22bc6e1
get models/ae.safetensors $H/Comfy-Org/z_image_turbo/resolve/main/split_files/vae/ae.safetensors afc8e28272cd15db3919bacdb6918ce9c1ed22e96cb12c4d5ed0fba823529e38
get models/Qwen3-4B-Instruct-2507-Q4_K_M.gguf $H/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf 3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597
get models/z_image_turbo-Q4_0.gguf $H/leejet/Z-Image-Turbo-GGUF/resolve/main/z_image_turbo-Q4_0.gguf 2bc57986874c84f7ec6d02d9d7070a53b0029954a0e38a6e1342eb91095572f5
get models/sd_xl_base_1.0.safetensors $H/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.safetensors 31e35c80fc4829d14f90153f4c74cd59c90b779f6afe05a74cd6120b893f7e5b
echo DONE
