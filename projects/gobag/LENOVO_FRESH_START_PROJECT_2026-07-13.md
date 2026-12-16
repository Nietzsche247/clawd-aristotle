# Project: LENOVO FRESH-START
**Date saved:** 2026-07-13
**Status:** PLANNED — waiting on Lenovo machine
**Mission:** Simulate post-Armageddon. Human has the GoBag drive, plugs it into a Lenovo, airplane mode on. Gets the AI agent system running from scratch with zero internet. Aristotle acts as the human trying to bring it all online.

---

## Concept

This is the real test of the GoBag. Not "does the file exist" — but "does it actually run."

Scenario: The grid is down. Internet is gone. Aaron has a relatively new Lenovo laptop, the GoBag drive, and nothing else. Can we get a functioning AI system running in minutes using only what's on the drive?

**Airplane mode = Armageddon simulator.**

---

## Offline Interface

With no internet, the communication interface is:

1. **Clawdbot local web dashboard** — open any browser, go to `http://localhost:18792`. That's the chat UI. Works 100% offline.
2. **Terminal/CLI** — `RUN_CLAWDBOT.bat` commands
3. **LM Studio GUI** — standalone AI interface, no internet needed

Google Chat, Signal, Telegram = all dead without internet. Dashboard is the interface.

---

## What "success" looks like

1. ✅ Drive plugs in, Windows recognizes it
2. ✅ Run `DEPLOY.bat` as Admin — Clawdbot installs
3. ✅ Run `OllamaSetup-v0.31.2.exe` — Ollama installs
4. ✅ Import one model: `ollama create phi3-mini -f D:\GoBag\01_AI_RUNTIME\Models\Phi\Modelfile-Mini`
5. ✅ Run `START_GATEWAY.bat` — gateway comes up on :18792
6. ✅ Open browser → `http://localhost:18792` → chat UI loads
7. ✅ Ask the AI a question → it responds
8. ✅ No internet needed for any of this

That's Armageddon mode: working.

---

## GoBag paths for this test

| Item | Path |
|---|---|
| Clawdbot deploy script | `D:\GoBag\09_SOFTWARE\Clawdbot\DEPLOY.bat` |
| Gateway start | `D:\GoBag\09_SOFTWARE\Clawdbot\START_GATEWAY.bat` |
| Ollama installer | `D:\GoBag\01_AI_RUNTIME\Tools\OllamaSetup-v0.31.2.exe` |
| Phi-3 Mini modelfile (smallest, ~2.2GB) | `D:\GoBag\01_AI_RUNTIME\Models\Phi\Modelfile-Mini` |
| Qwen 14B modelfile (if 12GB+ RAM) | `D:\GoBag\01_AI_RUNTIME\Models\Qwen\Modelfile-instruct` |
| Portable Node.js | `D:\GoBag\09_SOFTWARE\NodeJS\node-v22.21.0-win-x64\` |
| LM Studio (alt interface) | `D:\GoBag\09_SOFTWARE\Ollama\LM-Studio-0.3.27-4-x64.exe` |

---

## Model choice by RAM

| RAM | Model | File |
|---|---|---|
| 4GB | Phi-3 Mini (2.2GB) | `Modelfile-Mini` |
| 8GB | Llama 3.1-8B (4.6GB) | `Modelfile-8B` |
| 12-16GB | Qwen 2.5-14B (8.4GB) | `Modelfile-instruct` |
| 24GB+ | DeepSeek-R1-32B (18.5GB) | `Modelfile-deepseek` |
| 48GB+ | Qwen 72B or Llama 70B | `Modelfile-72B / Modelfile-70B` |

---

## Pre-test checklist (before plugging in)

- [x] Clawdbot deployment package on drive
- [x] Ollama v0.31.2 installer on drive
- [x] Node.js portable on drive
- [x] All GGUF models with Modelfiles
- [x] START_GATEWAY.bat validated
- [x] README.md explains setup clearly
- [ ] Verify Clawdbot config has local Ollama endpoint configured
- [ ] Verify DEPLOY.bat works without admin prompts (or document that admin needed)
- [ ] Write "STEP BY STEP FIRST 15 MINUTES" card
- [ ] Test on AlienWare offline first to shake out any issues

---

## "Step by Step — First 15 Minutes" (to be written)

A printed or saved card that a human could follow with no AI help to get the system running. Plain language, no assumptions.

---

## Next steps

1. Verify Clawdbot config has `provider: local` / Ollama endpoint set
2. Write the 15-minute quickstart card
3. Optional: test on AlienWare with internet disabled first before touching the Lenovo
4. When Lenovo arrives: plug in, airplane mode, execute
