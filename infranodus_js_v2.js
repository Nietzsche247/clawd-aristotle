// ============================================================
// INFRANODUS — GraphRAG + Knowledge Graph Engine
// Modes: Analyze | GraphRAG Query | Compare | Vault
// ============================================================
(function() {
    'use strict';

    // ── State ──────────────────────────────────────────────
    const S = {
        nodes: [], edges: [], clusters: [], gaps: [], influential: [],
        contextName: null,
        zoom: 1, panX: 0, panY: 0,
        dragging: false, lastMouse: { x: 0, y: 0 },
        hoveredNode: null,
        simulation: null, animFrame: null,
        initialized: false,
        showGapLines: true,
        currentMode: 'analyze'
    };

    // ── Cluster palette ────────────────────────────────────
    const COLORS = ['#58a6ff','#3fb950','#f0883e','#b392f0','#ff7b72','#39d353',
                    '#ffa657','#79c0ff','#56d364','#ffa198','#d2a8ff','#ffb77c'];

    // ── Canvas helpers ─────────────────────────────────────
    const canvas = () => document.getElementById('infra-canvas');
    const ctx = () => { const c = canvas(); return c ? c.getContext('2d') : null; };

    function resizeCanvas() {
        const c = canvas(); if (!c) return;
        const parent = c.parentElement; if (!parent) return;
        const r = parent.getBoundingClientRect();
        c.width = r.width; c.height = Math.max(r.height - 34, 200);
        if (S.nodes.length) renderGraph();
    }

    // ── Force-directed layout ──────────────────────────────
    function initSimulation(nodes, edges) {
        const c = canvas();
        const W = c ? c.width : 700, H = c ? c.height : 450;
        const cx = W / 2, cy = H / 2;
        nodes.forEach(n => {
            const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 120;
            n.x = cx + Math.cos(a) * r; n.y = cy + Math.sin(a) * r;
            n.vx = 0; n.vy = 0;
        });
        return { nodes, edges, cx, cy, alpha: 1.0 };
    }

    function tickSim(sim) {
        const { nodes, edges, cx, cy } = sim;
        sim.alpha *= 0.979; const a = sim.alpha;
        if (a < 0.001) return false;
        const nodeMap = {};
        nodes.forEach(n => { nodeMap[n.id] = n; });

        // Repulsion
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const ni = nodes[i], nj = nodes[j];
                const dx = nj.x - ni.x, dy = nj.y - ni.y;
                const d = Math.sqrt(dx*dx + dy*dy) || 1;
                const f = (2800 / (d*d)) * a;
                const fx = (dx/d)*f, fy = (dy/d)*f;
                ni.vx -= fx; ni.vy -= fy; nj.vx += fx; nj.vy += fy;
            }
        }
        // Attraction along edges
        edges.forEach(e => {
            const s = nodeMap[e.source], t = nodeMap[e.target]; if (!s || !t) return;
            const dx = t.x - s.x, dy = t.y - s.y;
            const d = Math.sqrt(dx*dx + dy*dy) || 1;
            const f = ((d - 90) / d) * 0.1 * a * (e.weight || 1);
            s.vx += dx*f; s.vy += dy*f; t.vx -= dx*f; t.vy -= dy*f;
        });
        // Centering
        nodes.forEach(n => { n.vx += (cx - n.x) * 0.007 * a; n.vy += (cy - n.y) * 0.007 * a; });
        // Cluster cohesion
        const cc = {};
        nodes.forEach(n => {
            if (!cc[n.community]) cc[n.community] = { x:0, y:0, count:0 };
            cc[n.community].x += n.x; cc[n.community].y += n.y; cc[n.community].count++;
        });
        Object.values(cc).forEach(v => { v.x /= v.count; v.y /= v.count; });
        nodes.forEach(n => {
            const c2 = cc[n.community]; if (!c2) return;
            n.vx += (c2.x - n.x) * 0.035 * a; n.vy += (c2.y - n.y) * 0.035 * a;
        });
        nodes.forEach(n => { n.vx *= 0.72; n.vy *= 0.72; n.x += n.vx; n.y += n.vy; });
        return true;
    }

    // ── Graph rendering ────────────────────────────────────
    function renderGraph() {
        const c = canvas(), g = ctx(); if (!c || !g) return;
        const W = c.width, H = c.height;
        g.clearRect(0, 0, W, H);
        if (!S.nodes.length) return;
        g.save();
        g.translate(S.panX, S.panY);
        g.scale(S.zoom, S.zoom);
        const nodeMap = {};
        S.nodes.forEach(n => { nodeMap[n.id] = n; });

        // Edges
        S.edges.forEach(e => {
            const s = nodeMap[e.source], t = nodeMap[e.target]; if (!s || !t) return;
            const al = Math.min(0.55, 0.12 + (e.weight||1) * 0.11);
            g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(t.x, t.y);
            g.strokeStyle = `rgba(180,180,200,${al})`;
            g.lineWidth = Math.min(3, 0.4 + (e.weight||1) * 0.25);
            g.stroke();
        });

        // Gap lines between cluster centroids
        if (S.showGapLines && S.gaps.length && S.clusters.length > 1) {
            const centroids = {};
            S.clusters.forEach(cl => {
                const clNodes = S.nodes.filter(n => n.community === cl.community);
                if (clNodes.length) {
                    centroids[cl.community] = {
                        x: clNodes.reduce((s2,n) => s2+n.x, 0) / clNodes.length,
                        y: clNodes.reduce((s2,n) => s2+n.y, 0) / clNodes.length
                    };
                }
            });
            S.gaps.forEach((gap, gi) => {
                const from = centroids[gap.from_community], to = centroids[gap.to_community];
                if (!from || !to) return;
                // Animated dash offset
                const offset = (Date.now() / 60 + gi * 12) % 20;
                g.save();
                g.setLineDash([7, 5]);
                g.lineDashOffset = -offset;
                g.beginPath(); g.moveTo(from.x, from.y); g.lineTo(to.x, to.y);
                g.strokeStyle = 'rgba(255,123,114,0.55)';
                g.lineWidth = 1.8; g.stroke();
                g.setLineDash([]); g.restore();
                // Midpoint label
                const mx = (from.x+to.x)/2, my = (from.y+to.y)/2;
                g.fillStyle = 'rgba(255,123,114,0.8)';
                g.font = '10px JetBrains Mono, monospace';
                g.textAlign = 'center';
                g.fillText('⚡', mx, my - 4);
            });
        }

        // Nodes
        S.nodes.forEach(n => {
            const hov = S.hoveredNode === n.id;
            const r = (n.size||10) * (hov ? 1.35 : 1);
            const col = n.color || '#58a6ff';
            if (n.influence > 0.12 || hov) {
                g.beginPath(); g.arc(n.x, n.y, r+6, 0, Math.PI*2);
                g.fillStyle = col + '22'; g.fill();
            }
            g.beginPath(); g.arc(n.x, n.y, r, 0, Math.PI*2);
            g.fillStyle = hov ? col : col + 'cc'; g.fill();
            g.strokeStyle = hov ? '#ffffff' : col; g.lineWidth = hov ? 2 : 1; g.stroke();
            const fs = Math.max(9, Math.min(14, 9 + n.influence * 22));
            g.font = `${hov ? 600 : 400} ${fs}px JetBrains Mono, monospace`;
            g.fillStyle = hov ? '#ffffff' : 'rgba(201,209,217,0.9)';
            g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText(n.label, n.x, n.y + r + 11);
        });

        g.restore();
    }

    // ── Animation loop ─────────────────────────────────────
    function startAnim() {
        if (!S.simulation) return;
        if (S.animFrame) cancelAnimationFrame(S.animFrame);
        function tick() {
            const running = tickSim(S.simulation);
            renderGraph();
            // Keep animating for gap dash animation even after physics settle
            if (running || S.showGapLines && S.gaps.length) {
                S.animFrame = requestAnimationFrame(tick);
            } else {
                S.animFrame = null;
            }
        }
        tick();
    }

    // ── Load analysis result → update everything ───────────
    window.infraLoadResult = function(result) {
        S.nodes = result.nodes || [];
        S.edges = result.edges || [];
        S.clusters = result.topClusters || [];
        S.gaps = result.gaps || [];
        S.influential = result.topInfluential || [];
        S.contextName = result.contextName;
        S.zoom = 1; S.panX = 0; S.panY = 0;

        S.simulation = initSimulation(S.nodes, S.edges);

        // Stats bar
        el('istat-context').textContent = result.contextName || '—';
        el('istat-nodes').textContent = S.nodes.length;
        el('istat-edges').textContent = S.edges.length;
        el('istat-clusters').textContent = S.clusters.length;
        el('istat-gaps').textContent = S.gaps.length;
        el('istat-mod').textContent = (result.modularity||0).toFixed(3);
        el('infra-active-context').textContent = result.contextName || '—';
        el('infra-graph-title').textContent = result.contextName || 'analysis';
        const badge = el('infra-mode-badge');
        if (badge) { badge.textContent = 'ANALYSIS'; badge.className = 'infra-mode-badge analysis'; }

        const ov = el('infra-empty-overlay'); if (ov) ov.style.display = 'none';
        renderResultsPanel(result);
        startAnim();

        const words = result.wordCount ? ` · ${result.wordCount} words` : '';
        setStatus(`✓ "${result.contextName}" — ${S.nodes.length} concepts, ${S.gaps.length} gaps${words}`, 'ok');
    };

    // ── Results panel rendering ────────────────────────────
    function renderResultsPanel(result) {
        const body = el('infra-results-body'); if (!body) return;
        let html = '';

        // GAPS — top priority
        html += `<div class="infra-section">
            <div class="infra-section-hdr" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display==='none'?'block':'none'">
                🚨 Structural Gaps
                <span style="color:var(--infra-gap);margin-left:auto;font-size:0.7rem;">${result.gaps.length}</span>
            </div>
            <div class="infra-section-content">`;
        if (!result.gaps.length) {
            html += `<div class="infra-empty">No gaps detected — well-connected text!</div>`;
        } else {
            result.gaps.forEach((g, i) => {
                html += `<div class="infra-gap-card">
                    <div class="infra-gap-title">⚡ Gap ${i+1}: concept bridge opportunity</div>
                    <div class="infra-gap-desc">${g.description}</div>
                    <div class="infra-gap-bridge">
                        <span class="infra-gap-node">${g.from_nodes?.join(', ') || g.from_top_node}</span>
                        <span class="infra-gap-arrow">⇢ bridge ⇢</span>
                        <span class="infra-gap-node">${g.to_nodes?.join(', ') || g.to_top_node}</span>
                    </div>
                </div>`;
            });
        }
        html += `</div></div>`;

        // GRAPHRAG quick actions
        html += `<div class="infra-section">
            <div class="infra-section-hdr">⚡ GraphRAG Quick Actions</div>
            <div class="infra-section-content">
                <div style="display:flex;flex-direction:column;gap:0.3rem;">
                    <button class="infra-btn-secondary" style="text-align:left;" onclick="infraQuickAdvice('question','gaps')">💬 Generate gap-bridging question</button>
                    <button class="infra-btn-secondary" style="text-align:left;" onclick="infraQuickAdvice('idea','gaps')">💡 Generate innovative idea</button>
                    <button class="infra-btn-secondary" style="text-align:left;" onclick="infraQuickAdvice('summary','develop')">📋 Summarize key themes</button>
                    <button class="infra-btn-secondary" style="text-align:left;" onclick="infraQuickAdvice('graph summary','develop')">🔵 Cluster-by-cluster summary</button>
                    <button class="infra-btn-secondary" style="text-align:left;" onclick="infraGetGraphSummary()">📤 Get LLM context string</button>
                </div>
            </div>
        </div>`;

        // TOP INFLUENTIAL
        html += `<div class="infra-section">
            <div class="infra-section-hdr">⭐ Top Concepts by Influence</div>
            <div class="infra-section-content">`;
        const maxInf = result.topInfluential[0]?.influence || 1;
        result.topInfluential.forEach(n => {
            const pct = maxInf > 0 ? (n.influence / maxInf) * 100 : 0;
            const nodeData = result.nodes.find(nd => nd.id === n.concept);
            const col = nodeData?.color || '#58a6ff';
            html += `<div class="infra-influence-row">
                <span class="infra-influence-label" title="${n.concept}" onclick="infraHighlightNode('${n.concept}')" style="cursor:pointer;">${n.concept}</span>
                <div class="infra-influence-bar-wrap">
                    <div class="infra-influence-bar" style="width:${pct}%;background:${col};"></div>
                </div>
                <span class="infra-influence-val">${(n.influence * 100).toFixed(1)}%</span>
            </div>`;
        });
        html += `</div></div>`;

        // CLUSTERS
        html += `<div class="infra-section">
            <div class="infra-section-hdr">🔵 Concept Clusters</div>
            <div class="infra-section-content">`;
        result.topClusters.forEach((c, i) => {
            const topName = c.topNodes[0]?.name || `Cluster ${i+1}`;
            html += `<div class="infra-cluster">
                <div class="infra-cluster-header">
                    <div class="infra-cluster-dot" style="background:${c.color};box-shadow:0 0 6px ${c.color}55;"></div>
                    <span class="infra-cluster-name">${topName}</span>
                    <span class="infra-cluster-pct">${((c.bcRatio||0)*100).toFixed(0)}%</span>
                </div>
                <div class="infra-cluster-nodes">
                    ${c.topNodes.map(n => `<span class="infra-node-chip" style="background:${c.color}20;border:1px solid ${c.color}50;color:${c.color};" onclick="infraHighlightNode('${n.name}')">${n.name}</span>`).join('')}
                </div>
            </div>`;
        });
        html += `</div></div>`;

        // Graph summary if present
        if (result.graphSummary) {
            html += `<div class="infra-section">
                <div class="infra-section-hdr" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display==='none'?'block':'none'">📄 Graph Summary (LLM Context)</div>
                <div class="infra-section-content" style="display:none;">
                    <pre style="font-size:0.55rem;line-height:1.4;color:var(--text-dim);white-space:pre-wrap;word-break:break-word;max-height:200px;overflow-y:auto;">${result.graphSummary}</pre>
                </div>
            </div>`;
        }

        // Metadata
        html += `<div class="infra-section">
            <div class="infra-section-hdr">📋 Analysis Info</div>
            <div class="infra-section-content" style="font-size:0.6rem;color:var(--text-muted);">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.25rem;">
                    <div><span style="color:var(--text-primary);">Words:</span> ${result.wordCount||'—'}</div>
                    <div><span style="color:var(--text-primary);">Chars:</span> ${result.textLength||'—'}</div>
                    <div><span style="color:var(--text-primary);">Diversity:</span> ${result.diversityScore||'—'}</div>
                    <div><span style="color:var(--text-primary);">Time:</span> ${result.timestamp ? new Date(result.timestamp).toLocaleTimeString() : '—'}</div>
                </div>
            </div>
        </div>`;

        body.innerHTML = html;
    }

    // ── Quick advice from current context ──────────────────
    window.infraQuickAdvice = async function(requestMode, optimize) {
        if (!S.contextName) { setStatus('Run an analysis first', 'err'); return; }
        setStatus(`Generating ${requestMode}...`, 'working');
        try {
            const res = await fetch('/api/infranodus/advice', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contextName: S.contextName, requestMode, optimize, aiTopics: true })
            });
            if (!res.ok) throw new Error((await res.json()).error);
            const result = await res.json();
            showAnswer(result.primaryAdvice, `${requestMode} · ${S.contextName}`, requestMode);
            setStatus(`✓ ${requestMode} generated`, 'ok');
        } catch (err) {
            setStatus(`✗ ${err.message}`, 'err');
        }
    };

    // ── Get graph summary string for LLM ──────────────────
    window.infraGetGraphSummary = async function() {
        const textVal = el('infra-text-input')?.value?.trim();
        if (!textVal && !S.contextName) { setStatus('Need text or analysis first', 'err'); return; }
        setStatus('Building LLM context string...', 'working');
        try {
            const res = await fetch('/api/infranodus/graphsummary', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text: textVal || undefined,
                    contextName: S.contextName || 'summary',
                    aiTopics: true
                })
            });
            if (!res.ok) throw new Error((await res.json()).error);
            const result = await res.json();
            showAnswer(
                `## Graph Summary for LLM Injection\n\n${result.graphSummary}\n\n## Cluster Keywords\n${result.clusterKeywords}\n\n## Clusters\n${result.allClusters.map(c => `**${c.aiName||c.id}:** ${c.text}`).join('\n')}`,
                `LLM Context: ${S.contextName || 'summary'}`,
                'graph-summary'
            );
            setStatus('✓ LLM context string ready — click Copy', 'ok');
        } catch (err) {
            setStatus(`✗ ${err.message}`, 'err');
        }
    };

    // ── ANALYZE ────────────────────────────────────────────
    window.infraAnalyze = async function() {
        const text = el('infra-text-input')?.value?.trim();
        const contextName = el('infra-context-name')?.value?.trim() || 'analysis';
        const aiTopics = el('infra-opt-aiTopics')?.checked !== false;
        const includeGraphSummary = el('infra-opt-graphSummary')?.checked;
        const entities = el('infra-opt-entities')?.checked;
        if (!text || text.length < 20) { setStatus('⚠ Enter at least 20 characters', 'err'); return; }
        setStatus('Analyzing...', 'working'); setLoading(true, 'Building knowledge graph...');
        try {
            const res = await fetch('/api/infranodus/analyze', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, contextName, aiTopics, includeGraphSummary,
                    ...(entities ? { modifyAnalyzedText: 'detectEntities' } : {}) })
            });
            if (!res.ok) throw new Error((await res.json()).error || `HTTP ${res.status}`);
            const result = await res.json();
            infraLoadResult(result);
            loadContexts(); updateQueryContextSelect();
        } catch (err) { setStatus(`✗ ${err.message}`, 'err'); }
        finally { setLoading(false); }
    };

    // ── GRAPHRAG QUERY ─────────────────────────────────────
    window.infraQuery = async function() {
        const query = el('infra-query-input')?.value?.trim();
        const contextName = el('infra-query-context')?.value;
        const text = el('infra-query-text')?.value?.trim();
        const mode = document.querySelector('input[name="infraQueryMode"]:checked')?.value || 'reprompt';
        const optimize = el('infra-query-optimize')?.value || 'gaps';
        if (!query) { setStatus('⚠ Enter a query', 'err'); return; }
        if (!contextName && !text) { setStatus('⚠ Select a context or paste text', 'err'); return; }
        setStatus(`Running GraphRAG ${mode}...`, 'working'); setLoading(true, 'Querying knowledge graph...');
        el('infra-answer-panel').style.display = 'none';
        try {
            const res = await fetch('/api/infranodus/query', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query, contextName: contextName || undefined, text: text || undefined, mode, optimize })
            });
            if (!res.ok) throw new Error((await res.json()).error || `HTTP ${res.status}`);
            const result = await res.json();
            const modeLabel = {
                reprompt: 'GraphRAG Reprompt',
                question: 'AI Research Question',
                idea: 'AI Idea',
                summary: 'Summary',
                challenge: 'Challenge Statement',
                'graph summary': 'Cluster Summaries'
            }[mode] || mode;
            showAnswer(result.answer, `${modeLabel} · ${result.contextName}`, mode);
            const badge = el('infra-mode-badge');
            if (badge) { badge.textContent = 'GRAPHRAG'; badge.className = 'infra-mode-badge query'; }
            setStatus(`✓ GraphRAG ${mode} complete`, 'ok');
        } catch (err) { setStatus(`✗ ${err.message}`, 'err'); }
        finally { setLoading(false); }
    };

    // ── COMPARE ────────────────────────────────────────────
    window.infraCompare = async function() {
        const textA = el('infra-compare-a')?.value?.trim();
        const textB = el('infra-compare-b')?.value?.trim();
        const mode = document.querySelector('input[name="infraCompareMode"]:checked')?.value || 'difference';
        if (!textA || !textB) { setStatus('⚠ Enter both texts', 'err'); return; }
        setStatus(`Comparing (${mode})...`, 'working'); setLoading(true, `Comparing texts (${mode})...`);
        try {
            const res = await fetch('/api/infranodus/compare', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contexts: [{ text: textA }, { text: textB }], mode, aiTopics: true })
            });
            if (!res.ok) throw new Error((await res.json()).error);
            const result = await res.json();
            result.contextName = `compare-${mode}`;
            infraLoadResult(result);
            const badge = el('infra-mode-badge');
            if (badge) { badge.textContent = 'COMPARE'; badge.className = 'infra-mode-badge compare'; }
        } catch (err) { setStatus(`✗ ${err.message}`, 'err'); }
        finally { setLoading(false); }
    };

    // ── VAULT ──────────────────────────────────────────────
    window.infraAnalyzeVault = async function() {
        const vaultPath = el('infra-vault-path')?.value || 'C:\\bravo-team\\shared';
        const contextName = el('infra-vault-context')?.value || 'obsidian-vault';
        setStatus('Analyzing Obsidian vault...', 'working');
        setLoading(true, 'Reading vault files...');
        try {
            const res = await fetch('/api/infranodus/vault', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: vaultPath, contextName, includeGraphSummary: true })
            });
            if (!res.ok) throw new Error((await res.json()).error);
            const result = await res.json();
            if (result.fileList) {
                const flist = el('infra-vault-file-list');
                if (flist) {
                    flist.style.display = 'block';
                    flist.innerHTML = `<span style="color:var(--green);">${result.vaultFiles} files analyzed:</span> ${result.fileList.join(', ')}`;
                }
            }
            infraLoadResult(result);
            loadContexts(); updateQueryContextSelect();
            const badge = el('infra-mode-badge');
            if (badge) { badge.textContent = 'VAULT'; badge.className = 'infra-mode-badge vault'; }
        } catch (err) { setStatus(`✗ ${err.message}`, 'err'); }
        finally { setLoading(false); }
    };

    window.infraVaultAdvice = async function() {
        const contextName = el('infra-vault-context')?.value || 'obsidian-vault';
        if (!infranodusContextCache.has(contextName)) {
            setStatus('⚠ Analyze vault first', 'err'); return;
        }
        setStatus('Generating research questions from vault...', 'working');
        try {
            const res = await fetch('/api/infranodus/advice', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contextName, requestMode: 'question', optimize: 'gaps', extendedAdvice: true, aiTopics: true })
            });
            if (!res.ok) throw new Error((await res.json()).error);
            const result = await res.json();
            showAnswer(result.allAdvice.join('\n\n---\n\n'), `Research Questions · ${contextName}`, 'question');
            setStatus('✓ Vault research questions generated', 'ok');
        } catch (err) { setStatus(`✗ ${err.message}`, 'err'); }
    };

    // ── Answer panel ───────────────────────────────────────
    let lastAnswer = '';
    function showAnswer(text, label, mode) {
        lastAnswer = text;
        const panel = el('infra-answer-panel');
        const body = el('infra-answer-body');
        const modeLabel = el('infra-answer-mode-label');
        const ctxLabel = el('infra-answer-context-label');
        if (!panel || !body) return;
        modeLabel.textContent = label.split('·')[0].trim();
        ctxLabel.textContent = label.includes('·') ? '· ' + label.split('·').slice(1).join('·').trim() : '';
        body.innerHTML = `<div class="infra-answer-text">${text.replace(/\n/g, '<br>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/^## (.+)/gm,'<h3>$1</h3>').replace(/^# (.+)/gm,'<h2>$1</h2>')}</div>`;
        panel.style.display = 'block';
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    window.infraCopyAnswer = function() {
        navigator.clipboard.writeText(lastAnswer).then(() => setStatus('✓ Copied to clipboard', 'ok'));
    };

    window.infraCopyContext = function() {
        const body = el('infra-results-body');
        if (!body) return;
        // Build a structured context string
        const gaps = S.gaps.map((g, i) => `Gap ${i+1}: ${g.description}\n  Bridge: ${g.from_top_node} ↔ ${g.to_top_node}`).join('\n');
        const concepts = S.influential.map(n => `${n.concept} (${(n.influence*100).toFixed(1)}%)`).join(', ');
        const clusters = S.clusters.map(c => `Cluster: ${c.topNodes.map(n=>n.name).join(', ')}`).join('\n');
        const out = `# Knowledge Graph: ${S.contextName}\n\n## Top Influential Concepts\n${concepts}\n\n## Structural Gaps\n${gaps}\n\n## Clusters\n${clusters}`;
        navigator.clipboard.writeText(out).then(() => setStatus('✓ LLM context copied', 'ok'));
    };

    // ── Mode switching ─────────────────────────────────────
    window.infraSwitchMode = function(mode) {
        S.currentMode = mode;
        ['analyze','query','compare','vault'].forEach(m => {
            const panel = el('infra-panel-' + m); const tab = el('itab-' + m);
            if (panel) panel.style.display = m === mode ? 'flex' : 'none';
            if (tab) tab.classList.toggle('active', m === mode);
        });
    };

    // ── Context list ───────────────────────────────────────
    const infranodusContextCache = new Set();
    async function loadContexts() {
        try {
            const res = await fetch('/api/infranodus/contexts');
            const contexts = await res.json();
            const list = el('infra-contexts-list'); if (!list) return;
            infranodusContextCache.clear();
            contexts.forEach(c => infranodusContextCache.add(c.name));
            if (!contexts.length) {
                list.innerHTML = '<div class="infra-empty" style="padding:0.4rem;font-size:0.6rem;">No analyses yet</div>';
                return;
            }
            list.innerHTML = contexts.map(c => `
                <div class="infra-context-item" onclick="infraLoadContext('${c.name}')">
                    <div class="infra-context-name">${c.name}</div>
                    <div class="infra-context-meta">${c.nodeCount} nodes · ${c.gapCount} gaps${c.hasGraphSummary ? ' · 📄' : ''} · ${c.topConcepts.join(', ')}</div>
                </div>`).join('');
        } catch (e) { /* ignore */ }
    }

    async function loadProjects() {
        try {
            const res = await fetch('/api/infranodus/projects');
            const projects = await res.json();
            const list = el('infra-projects-list'); if (!list) return;
            list.innerHTML = projects.map(p => `
                <span class="infra-project-chip ${p.hasAnalysis ? 'has-data' : ''}"
                      title="${p.desc}"
                      onclick="document.getElementById('infra-context-name').value='${p.name}'">${p.name}</span>`).join('');
        } catch (e) { /* ignore */ }
    }

    function updateQueryContextSelect() {
        const sel = el('infra-query-context'); if (!sel) return;
        fetch('/api/infranodus/contexts').then(r => r.json()).then(contexts => {
            sel.innerHTML = '<option value="">— select context —</option>' +
                contexts.map(c => `<option value="${c.name}" ${c.name===S.contextName?'selected':''}>${c.name} (${c.nodeCount} nodes)</option>`).join('');
        }).catch(() => {});
    }

    window.infraLoadContext = async function(name) {
        try {
            const res = await fetch(`/api/infranodus/analysis/${name}`);
            if (!res.ok) return;
            const result = await res.json();
            if (el('infra-context-name')) el('infra-context-name').value = name;
            infraLoadResult(result);
        } catch (e) { /* ignore */ }
    };

    // ── Canvas events ──────────────────────────────────────
    function setupCanvasEvents() {
        const c = canvas(); if (!c) return;
        c.addEventListener('mousedown', e => { S.dragging = true; S.lastMouse = { x: e.clientX, y: e.clientY }; });
        c.addEventListener('mousemove', e => {
            const rect = c.getBoundingClientRect();
            const mx = (e.clientX - rect.left - S.panX) / S.zoom;
            const my = (e.clientY - rect.top - S.panY) / S.zoom;
            if (S.dragging) {
                S.panX += e.clientX - S.lastMouse.x; S.panY += e.clientY - S.lastMouse.y;
                S.lastMouse = { x: e.clientX, y: e.clientY }; renderGraph(); return;
            }
            let hov = null;
            for (const n of S.nodes) {
                const dx = n.x - mx, dy = n.y - my;
                if (Math.sqrt(dx*dx + dy*dy) < (n.size||10) + 4) { hov = n.id; break; }
            }
            if (hov !== S.hoveredNode) {
                S.hoveredNode = hov; renderGraph();
                const tt = el('infra-tooltip');
                if (tt) {
                    if (hov) {
                        const n = S.nodes.find(nd => nd.id === hov);
                        const cl = S.clusters.find(c2 => c2.community === n?.community);
                        tt.style.display = 'block';
                        tt.style.left = (e.clientX - rect.left + 14) + 'px';
                        tt.style.top = (e.clientY - rect.top - 14) + 'px';
                        tt.innerHTML = `<div class="infra-tooltip-name">${n?.label||hov}</div>
                            <div>Influence: ${((n?.influence||0)*100).toFixed(1)}%</div>
                            <div>Cluster: ${cl?.topNodes[0]?.name || n?.community || '?'}</div>
                            <div>Degree: ${n ? S.edges.filter(e2 => e2.source===n.id||e2.target===n.id).length : '?'}</div>`;
                    } else { tt.style.display = 'none'; }
                }
            }
        });
        c.addEventListener('mouseup', () => { S.dragging = false; });
        c.addEventListener('mouseleave', () => {
            S.dragging = false; S.hoveredNode = null;
            const tt = el('infra-tooltip'); if (tt) tt.style.display = 'none';
            renderGraph();
        });
        c.addEventListener('wheel', e => {
            e.preventDefault();
            S.zoom = Math.max(0.15, Math.min(5, S.zoom * (e.deltaY > 0 ? 0.9 : 1.1)));
            renderGraph();
        }, { passive: false });
    }

    // ── Exposed controls ───────────────────────────────────
    window.infraZoom = z => { S.zoom = Math.max(0.15, Math.min(5, S.zoom * z)); renderGraph(); };
    window.infraResetView = () => { S.zoom = 1; S.panX = 0; S.panY = 0; renderGraph(); };
    window.infraToggleGapLines = () => {
        S.showGapLines = !S.showGapLines;
        const btn = el('infra-gap-toggle');
        if (btn) btn.style.color = S.showGapLines ? 'var(--infra-gap)' : 'var(--text-muted)';
        if (S.showGapLines) startAnim(); else renderGraph();
    };
    window.infraHighlightNode = nodeId => {
        S.hoveredNode = nodeId; renderGraph();
        setTimeout(() => { S.hoveredNode = null; renderGraph(); }, 2500);
    };

    // ── Helpers ────────────────────────────────────────────
    function el(id) { return document.getElementById(id); }
    function setStatus(msg, type) {
        const el2 = el('infra-status-text'); const te = el('infra-status-time');
        if (el2) { el2.textContent = msg; el2.className = type === 'ok' ? 'infra-status-ok' : type === 'err' ? 'infra-status-err' : 'infra-status-working'; }
        if (te) te.textContent = new Date().toLocaleTimeString();
    }
    function setLoading(active, msg) {
        const ring = el('infra-loading');
        const msgEl = el('infra-loading-msg');
        const btn = el('infra-analyze-btn');
        const qbtn = el('infra-query-btn');
        if (ring) ring.classList.toggle('active', active);
        if (msgEl && msg) msgEl.textContent = msg;
        if (btn) btn.disabled = active;
        if (qbtn) qbtn.disabled = active;
        if (active) { const ov = el('infra-empty-overlay'); if (ov) ov.style.display = 'none'; }
    }

    // ── Init ───────────────────────────────────────────────
    window.infraInit = function() {
        if (S.initialized) { resizeCanvas(); renderGraph(); updateQueryContextSelect(); return; }
        S.initialized = true;
        resizeCanvas();
        setupCanvasEvents();
        loadProjects();
        loadContexts();
        updateQueryContextSelect();
        infraSwitchMode('analyze');

        const resObs = new ResizeObserver(() => resizeCanvas());
        const gp = document.querySelector('.infra-graph-panel');
        if (gp) resObs.observe(gp);

        if (typeof socket !== 'undefined') {
            socket.on('infranodus-analysis', d => {
                loadContexts(); updateQueryContextSelect();
                if (d.type === 'analysis' && d.nodes && (!S.contextName || S.contextName === d.contextName)) {
                    infraLoadResult(d);
                } else if (d.type === 'query' || d.type === 'advice') {
                    showAnswer(d.answer || d.primaryAdvice || '', d.contextName || 'result', d.mode || d.requestMode || '');
                }
            });
        }

        setStatus('Ready — choose a mode and submit text', '');
    };

    // Patch switchView
    const _orig = window.switchView;
    if (typeof _orig === 'function') {
        window.switchView = function(v) { _orig(v); if (v === 'infranodus') setTimeout(window.infraInit, 50); };
    }

})();
