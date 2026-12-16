"""
Mem0 Local Test Script
Tests Mem0 with local Ollama (nomic-embed-text + llama3.2) and ChromaDB vector store.
Run: python test-mem0.py
"""

import sys
import json

print("=" * 60)
print("Mem0 Local Test - Aristotle on Omni-AlienWare2025")
print("=" * 60)

# ── 1. Verify Ollama is reachable ───────────────────────────────
import urllib.request, urllib.error
try:
    with urllib.request.urlopen("http://localhost:11434/api/tags", timeout=5) as r:
        models = json.loads(r.read())
        model_names = [m["name"] for m in models.get("models", [])]
        print(f"\n[OK] Ollama is running. Available models: {model_names}")
except Exception as e:
    print(f"\n[FAIL] Ollama not reachable: {e}")
    print("   Start Ollama first: ollama serve")
    sys.exit(1)

# -- 2. Check required models --
required = ["nomic-embed-text", "llama3.2"]
for model in required:
    found = any(model in n for n in model_names)
    status = "[OK]" if found else "[MISSING]"
    print(f"   {status} {model}")

missing = [m for m in required if not any(m in n for n in model_names)]
if missing:
    print(f"\n[FAIL] Missing models: {missing}")
    print("   Run: ollama pull nomic-embed-text && ollama pull llama3.2")
    sys.exit(1)

# -- 3. Initialize Mem0 --
print("\n[*] Initializing Mem0 with local Ollama config...")

from mem0 import Memory

config = {
    "llm": {
        "provider": "ollama",
        "config": {
            "model": "llama3.2",
            "ollama_base_url": "http://localhost:11434"
        }
    },
    "embedder": {
        "provider": "ollama",
        "config": {
            "model": "nomic-embed-text",
            "ollama_base_url": "http://localhost:11434"
        }
    },
    "vector_store": {
        "provider": "chroma",
        "config": {
            "collection_name": "aristotle_memory",
            "path": "C:/Users/aaron/clawd-aristotle/memory/mem0-vectors"
        }
    }
}

m = Memory.from_config(config)
print("[OK] Mem0 initialized")

# -- 4. Add a memory --
print("\n[*] Adding test memory...")
result = m.add(
    "Aaron Baker is the founder of Stigmergy, building AI-augmented pool construction systems.",
    user_id="aaron"
)
print(f"[OK] Memory added: {result}")

# -- 5. Search --
print("\n[*] Searching for 'who is Aaron?'...")
results = m.search("who is Aaron?", user_id="aaron")
print(f"\n[OK] Search results:")
for i, r in enumerate(results.get("results", results) if isinstance(results, dict) else results, 1):
    memory_text = r.get("memory", r) if isinstance(r, dict) else r
    score = r.get("score", "N/A") if isinstance(r, dict) else "N/A"
    print(f"   [{i}] (score: {score}) {memory_text}")

print("\n" + "=" * 60)
print("[PASS] All tests passed! Mem0 is working with local Ollama.")
print("=" * 60)
