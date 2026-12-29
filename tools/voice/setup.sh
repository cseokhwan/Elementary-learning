#!/usr/bin/env bash
# 녹음에 쓰는 프로그램과 모델을 work에 받습니다. 약 2GB, 저장소에는 올라가지 않습니다. ffmpeg가 있어야 합니다.
set -e
cd "$(dirname "$0")"; mkdir -p work/m; cd work
python3 -m venv v; v/bin/pip -q install sherpa-onnx==2.0.4 soundfile numpy
base=https://github.com/k2-fsa/sherpa-onnx/releases/download
get() { [ -d "m/$1" ] || { mkdir "m/$1"; curl -fL "$base/$2" | tar xj -C "m/$1" --strip-components=1; }; }
get st tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
get sv asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.tar.bz2
get zf asr-models/sherpa-onnx-zipformer-korean-2024-06-24.tar.bz2
get wt asr-models/sherpa-onnx-whisper-turbo.tar.bz2
