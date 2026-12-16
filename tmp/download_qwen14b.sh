#!/bin/bash
cd /opt/data/models/originals
pip install -q huggingface_hub 2>/dev/null
python3 << 'EOF'
from huggingface_hub import hf_hub_download
import os
print('[DOWNLOAD] Starting Qwen2.5-14B-Instruct Q4_K_M from bartowski/Qwen2.5-14B-Instruct-GGUF...')
f = hf_hub_download(
    repo_id='bartowski/Qwen2.5-14B-Instruct-GGUF',
    filename='Qwen2.5-14B-Instruct-Q4_K_M.gguf',
    local_dir='/opt/data/models/originals',
    local_dir_use_symlinks=False
)
print(f'[DONE] {f}')
EOF
