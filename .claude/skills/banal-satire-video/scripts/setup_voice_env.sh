#!/usr/bin/env bash
# One-time: a CPU venv for the Voicebox Qwen3-TTS backend. Usage: setup_voice_env.sh <venv-dir>
set -euo pipefail
VENV="${1:?venv dir}"
python3 -m venv "$VENV"
"$VENV/bin/pip" install -q --upgrade pip
"$VENV/bin/pip" install -q torch torchaudio --index-url https://download.pytorch.org/whl/cpu
"$VENV/bin/pip" install -q "qwen-tts>=0.1.1" soundfile numpy
"$VENV/bin/python" -c "import torch, qwen_tts; print('voice env ok', torch.__version__)"
