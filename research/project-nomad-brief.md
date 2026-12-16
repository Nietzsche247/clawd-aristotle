# Project N.O.M.A.D. Research Brief
**Prepared for:** Aaron Baker — GoBag / Family Survival System Project  
**Date:** 2026-08-03  
**Source:** YouTube https://youtu.be/-bre49QaPBg + GitHub + community research

---

## What Is It?

**Project N.O.M.A.D.** = **Node for Offline Media, Archives, and Data**

Created by **Chris Sherwood** of [Crosstalk Solutions](https://www.crosstalksolutions.com/) (a professional networking/VoIP YouTube channel). Built over 1+ year as a free alternative to commercial "offline survival computers" that sell for $200–$700. Open-sourced March 2026, hit **#1 trending on GitHub** within days (11,500+ stars, 1,100+ forks, 51 releases).

**Core concept:** A Docker-orchestrated, offline-first knowledge and AI server. You install it once while online, download the content you want, then unplug forever. Everything runs locally, accessible from any device on your LAN via browser at port 8080. Zero telemetry, zero accounts, zero ongoing internet dependency.

**License:** Apache 2.0 — fully open source. GitHub: https://github.com/Crosstalk-Solutions/project-nomad  
**Website:** https://projectnomad.us

---

## What It Includes

| Module | Powered By | What You Get |
|--------|-----------|--------------|
| **Information Library** | Kiwix | Offline Wikipedia (full ~100GB or lite), medical references, survival guides, Project Gutenberg books |
| **AI Assistant** | Ollama + Qdrant | Local LLM chat (no internet), document RAG — upload your own PDFs and ask questions about them |
| **Education Platform** | Kolibri | Full Khan Academy course library, K-12 curriculum, multi-user progress tracking |
| **Offline Maps** | ProtoMaps (OpenStreetMap) | Downloadable regional maps, search, navigation — no cellular needed |
| **Data Tools** | CyberChef | Encryption, encoding, hashing, data analysis |
| **Notes** | FlatNotes | Local markdown note-taking (offline Google Keep) |
| **Supply Depot** | Built-in | One-click catalog: PDF tools, file browser, ebook library, password manager, custom Docker containers |

**RAG is a standout feature:** Upload medical manuals, equipment docs, survival PDFs — the AI indexes them and answers specific questions with source citations. Like a local NotebookLM that never phones home.

---

## How It Works

- **Architecture:** Docker Compose. Each service runs in its own container. Command Center (web UI on :8080) orchestrates everything.
- **Install:** Single curl command on Ubuntu/Debian. ~10 min system setup + content download time.
- **Content tiers:** Essential / Standard / Comprehensive — controls how much storage you use.
- **Easy Setup Wizard** guides first-time config including geographic regions for maps.
- **Updates:** Auto-update system (opt-in), major versions require manual approval.
- **No auth by default** — designed for local network access. Network-level controls recommended.

---

## Hardware Requirements

| Tier | Spec | Use Case |
|------|------|----------|
| **Minimum** | 2GHz dual-core, 4GB RAM, 5GB storage, Ubuntu/Debian | Basic Wikipedia + maps + education, no AI |
| **Recommended (AI)** | Core i7/Ryzen 7, 32GB RAM, NVIDIA RTX 3060+, 250GB+ SSD | Full AI with 7–30B parameter models |
| **Budget build** | ~$150 salvaged mini-PC or old laptop | Non-AI modules work great |
| **Sweet spot** | Mini PC (e.g. Minisforum) + NVIDIA GPU | 7–10B models at ChatGPT-comparable speed |

> **Key caveat:** GPU support currently NVIDIA only (CUDA). AMD/Apple Silicon = CPU-only inference (slower). Runs on Debian-based Linux only — Windows requires WSL2 (community-supported).

---

## Mesh Networking / Off-Grid Comms

**Current state:** NOMAD does NOT natively include mesh networking. It is purely a knowledge/AI server.

**What it does offer for comms:** None built-in — but it's a *platform* other tools can run alongside on the same hardware.

**Community roadmap discussion (Discussion #381):** Active proposal to evolve NOMAD into a "Sovereign P2P Node" with:
- **Reticulum/LXMF** integration for LoRa + packet radio + WiFi mesh comms
- **IPFS/Freenet** for decentralized content updates
- **Sneakernet sync** for offline Wikipedia/map transfers between NOMAD units

### Comparison to Dedicated Mesh Tools

| Tool | What It Is | Strength | Weakness |
|------|-----------|----------|----------|
| **Meshtastic** | LoRa mesh text messaging | Dead simple, cheap hardware (~$35), massive community | Text/GPS only, no knowledge base |
| **Reticulum** | Cryptographic network stack over LoRa/radio/WiFi | Encrypted, scalable to planetary mesh, NomadNet node software | More complex setup |
| **MeshCore** | LoRa mesh (Meshtastic competitor) | Better for larger networks | Less community than Meshtastic |
| **Project NOMAD** | Offline knowledge + AI server | Richest content, best AI, maps, education | No native radio comms (yet) |

**Bottom line on comms:** NOMAD fills the "knowledge server" role. For actual off-grid radio comms, pair it with Meshtastic (easy) or Reticulum (powerful). They're complementary, not competing.

---

## Relevance to Aaron's GoBag Project

### ✅ HIGHLY RELEVANT — Strong Include Recommendation

**What NOMAD does that the GoBag already needs:**
1. **Offline AI (Ollama)** — You're already planning offline AI. NOMAD's Command Center is a polished UI wrapper around exactly this stack.
2. **Medical references via Kiwix** — Offline Wikipedia + medical ZIM files = exactly what you're building the 1TB survival drive for.
3. **Survival guides** — Already a content category in the Kiwix library.
4. **Offline maps (ProtoMaps/OSM)** — Regional maps downloadable and searchable offline.
5. **Khan Academy offline (Kolibri)** — Family education content during extended grid-down.
6. **RAG on your own docs** — Upload your own survival PDFs, first aid manuals, firearms guides — AI can answer questions about them.

### Recommendation by Drive

| Drive | Action |
|-------|--------|
| **2TB GoBag Drive** | ✅ Include NOMAD installer + content ZIM files + model weights. It IS your GoBag offline AI bundle. |
| **1TB Survival Drive** | ✅ Include NOMAD installer + Essential/Standard content tier. Strip AI if space is tight. |

**What to bundle (offline-capable downloads):**
- NOMAD install script + Docker images (pre-pull for offline install)
- Wikipedia ZIM (lite ~40GB or full ~100GB) via Kiwix
- Medical reference ZIMs (Kiwix library)
- Survival guide ZIMs
- Ollama model weights (llama3.2:3b for low-spec, llama3.1:8b for mid, mistral for balance)
- ProtoMaps files for Southwest US region
- Kolibri Khan Academy content pack

---

## Software Downloads for Offline Use

All installable ahead of time:
- **NOMAD installer:** `curl -fsSL https://raw.githubusercontent.com/Crosstalk-Solutions/project-nomad/refs/heads/main/install/install_nomad.sh`
- **Docker images:** Pre-pull all containers while online
- **Kiwix ZIM files:** https://wiki.kiwix.org/wiki/Content_in_all_languages — Wikipedia, medical, survival
- **Ollama models:** `ollama pull llama3.2:3b` (2GB), `ollama pull llama3.1:8b` (5GB), etc.
- **ProtoMaps:** Select and download regional tiles from ProtoMaps website
- **Kolibri content:** Download Khan Academy channels from within Kolibri interface

---

## Cost & Availability

- **Software:** Free. Completely free. Apache 2.0.
- **Hardware:** $0 (old laptop) to $1,000+ (dedicated GPU rig). Sweet spot ~$300–500 mini PC.
- **For GoBag:** If running on a ruggedized laptop or mini PC already planned for the bag, NOMAD is just a software layer on top — **zero additional cost**.
- **Content storage:** ~50–500GB depending on selections. Fits comfortably on a 1–2TB NVMe.

---

## Summary Verdict

Project NOMAD is **not a mesh networking tool** — the video title is slightly misleading on that front. It is an **offline-first knowledge + AI platform**. But it is *exactly* what Aaron is building the GoBag drive for:

> Wikipedia + medical refs + survival guides + offline AI with RAG + offline maps + Khan Academy — all in one Docker stack, free, open source, runs on a mini PC or old laptop.

**Action items:**
1. ✅ Add NOMAD to the GoBag bundle (both drives)
2. ✅ Pre-download content tiers while online (Essential minimum, Comprehensive if space allows)
3. ✅ For actual mesh radio comms, pair with Meshtastic (hardware) + optionally Reticulum
4. ⏳ Watch the Reticulum/LXMF integration — when it lands, NOMAD becomes a full sovereign node

**The GoBag already IS Project NOMAD, essentially.** Formalizing it as the platform simplifies Aaron's build significantly.
