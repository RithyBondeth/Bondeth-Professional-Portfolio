#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../../../tmp/studio
python3 score.py
bash produce.sh
bash finish.sh
bash preview.sh
python3 verify.py
