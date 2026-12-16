#!/usr/bin/env node
/**
 * generate-canvas.js
 * Generates an Obsidian Canvas (.canvas) file from vault wikilink connections.
 *
 * Usage:
 *   node generate-canvas.js [options]
 *
 * Options:
 *   --vault-path  <path>   Root vault directory to scan (default: C:\bravo-team\shared)
 *   --output-file <path>   Output .canvas file path    (default: <vault>/diagrams/vault-map.canvas)
 *   --focus-dir   <path>   Optional subdirectory to restrict scan
 *   --help                 Show this help
 *
 * Example:
 *   node generate-canvas.js --vault-path /my-vault --output-file /my-vault/map.canvas
 */

"use strict";

const fs   = require("fs");
const path = require("path");

// ── CLI args ────────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const args = { vaultPath: null, outputFile: null, focusDir: null };
  for (let i = 2; i < argv.length; i++) {
    switch (argv[i]) {
      case "--vault-path":  args.vaultPath  = argv[++i]; break;
      case "--output-file": args.outputFile = argv[++i]; break;
      case "--focus-dir":   args.focusDir   = argv[++i]; break;
      case "--help":
        console.log(fs.readFileSync(__filename, "utf8").match(/\/\*\*([\s\S]*?)\*\//)[0]);
        process.exit(0);
    }
  }
  args.vaultPath  = args.vaultPath  || "C:\\bravo-team\\shared";
  args.outputFile = args.outputFile || path.join(args.vaultPath, "diagrams", "vault-map.canvas");
  return args;
}

// ── filesystem helpers ───────────────────────────────────────────────────────

function walkMd(dir, exclude = [".obsidian"]) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (exclude.some(x => entry.name === x)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMd(full, exclude));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      results.push(full);
    }
  }
  return results.sort();
}

// ── id helpers ───────────────────────────────────────────────────────────────

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function makeNodeId(idx) {
  return `n${String(idx).padStart(4, "0")}-${hashStr(String(idx))}`;
}

// ── layout ───────────────────────────────────────────────────────────────────

function gridLayout(count, nodeWidth = 400, nodeHeight = 200, padX = 60, padY = 60) {
  const cols  = Math.max(1, Math.ceil(Math.sqrt(count)));
  const stepX = nodeWidth  + padX;
  const stepY = nodeHeight + padY;
  return Array.from({ length: count }, (_, i) => ({
    x: (i % cols) * stepX,
    y: Math.floor(i / cols) * stepY,
  }));
}

// ── wikilink parser ──────────────────────────────────────────────────────────

const WIKILINK_RX = /\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/g;

function parseWikilinks(content) {
  const links = new Set();
  let m;
  WIKILINK_RX.lastIndex = 0;
  while ((m = WIKILINK_RX.exec(content)) !== null) {
    const target = m[1].split("#")[0].trim().toLowerCase();
    if (target) links.add(target);
  }
  return links;
}

// ── main ─────────────────────────────────────────────────────────────────────

function main() {
  const { vaultPath, outputFile, focusDir } = parseArgs(process.argv);

  const scanRoot = focusDir ? path.join(vaultPath, focusDir) : vaultPath;

  if (!fs.existsSync(vaultPath)) {
    console.error(`❌ VaultPath not found: ${vaultPath}`);
    process.exit(1);
  }
  if (!fs.existsSync(scanRoot)) {
    console.error(`❌ FocusDir not found: ${scanRoot}`);
    process.exit(1);
  }

  console.log(`🔍 Scanning: ${scanRoot}`);

  // Collect .md files
  const allFiles = walkMd(scanRoot);
  console.log(`   Found ${allFiles.length} markdown files`);

  if (allFiles.length === 0) {
    console.warn("⚠️  No .md files found. Nothing to generate.");
    process.exit(0);
  }

  // Build stem → id/relPath lookup
  const stemToId      = new Map();   // lowercase stem → node id
  const stemToRelPath = new Map();   // lowercase stem → relative path

  allFiles.forEach((fp, idx) => {
    const stem    = path.basename(fp, ".md").toLowerCase();
    const relPath = fp.substring(vaultPath.length).replace(/^[\\/]/, "").replace(/\\/g, "/");
    const id      = makeNodeId(idx);
    if (!stemToId.has(stem)) {
      stemToId.set(stem, id);
      stemToRelPath.set(stem, relPath);
    }
  });

  // Parse wikilinks → edges
  const edgeSet  = new Set();
  const edges    = [];

  allFiles.forEach((fp) => {
    const content  = fs.readFileSync(fp, "utf8");
    const fromStem = path.basename(fp, ".md").toLowerCase();
    const fromId   = stemToId.get(fromStem);
    if (!fromId) return;

    parseWikilinks(content).forEach((targetStem) => {
      if (targetStem === fromStem) return;
      const toId = stemToId.get(targetStem);
      if (!toId) return;                         // dangling link — skip
      const key = `${fromId}->${toId}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push({ id: `e${edges.length + 1}`, fromNode: fromId, toNode: toId });
      }
    });
  });

  // Build nodes with grid layout
  const positions = gridLayout(allFiles.length);

  const nodes = allFiles.map((fp, idx) => {
    const stem = path.basename(fp, ".md").toLowerCase();
    const id   = stemToId.get(stem);
    const rel  = stemToRelPath.get(stem);
    const pos  = positions[idx];
    return { id, type: "file", file: rel, x: pos.x, y: pos.y, width: 400, height: 200 };
  });

  // Ensure output dir exists
  const outDir = path.dirname(outputFile);
  fs.mkdirSync(outDir, { recursive: true });

  // Write canvas JSON
  const canvas = { nodes, edges };
  fs.writeFileSync(outputFile, JSON.stringify(canvas, null, 2), "utf8");

  console.log("");
  console.log("✅ Canvas generated!");
  console.log(`   📄 Output : ${outputFile}`);
  console.log(`   🔵 Nodes  : ${nodes.length}`);
  console.log(`   🔗 Edges  : ${edges.length}`);
  console.log("");

  // Return result object for programmatic use
  return { outputFile, nodeCount: nodes.length, edgeCount: edges.length };
}

module.exports = { main, walkMd, parseWikilinks, gridLayout };

if (require.main === module) {
  main();
}
