// ============================================================
// INFRANODUS INTEGRATION — GraphRAG + LLM Workflow Engine
// ============================================================

const INFRANODUS_TOKEN = process.env.INFRANODUS_API_KEY || '16009:172938d17c73b2e6a530260c322bbb7f6f00527a36c3dba579c23815937396a7';
const INFRANODUS_BASE = 'https://infranodus.com/api/v1';

// In-memory cache for analysis results (contextName -> result)
const infranodusCache = new Map();

// ---- Core API helper ----
async function infranodusRequest(endpoint, body, queryParams = '') {
    const url = `${INFRANODUS_BASE}/${endpoint}${queryParams ? '?' + queryParams : ''}`;
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${INFRANODUS_TOKEN}`
        },
        body: JSON.stringify(body)
    });
    if (!response.ok) {
        const err = await response.text();
        throw new Error(`InfraNodus ${endpoint} error ${response.status}: ${err.substring(0, 300)}`);
    }
    return await response.json();
}

// ---- Parse graphAndStatements response into clean structure ----
function parseGraphResponse(data, contextName, text) {
    const graphData = data.entriesAndGraphOfContext?.graph?.graphologyGraph;
    if (!graphData) throw new Error('Unexpected InfraNodus response structure');

    const attrs = graphData.attributes || {};
    const nodes = graphData.nodes || [];
    const edges = graphData.edges || [];

    const clusterColors = ['#58a6ff','#3fb950','#f0883e','#b392f0','#ff7b72','#39d353','#ffa657','#79c0ff','#56d364'];
    const nodeClusterMap = {};
    (attrs.top_clusters || []).forEach((cluster, idx) => {
        cluster.nodes.forEach(n => {
            nodeClusterMap[n.nodeName] = { community: cluster.community, colorIdx: idx };
        });
    });

    const enrichedNodes = nodes.map(n => ({
        id: n.key, label: n.key,
        influence: parseFloat((n.attributes?.bc || 0).toFixed(4)),
        community: nodeClusterMap[n.key]?.community || '0',
        color: clusterColors[nodeClusterMap[n.key]?.colorIdx || 0] || '#58a6ff',
        size: Math.max(8, Math.min(32, 8 + (n.attributes?.bc || 0) * 80))
    }));

    const enrichedEdges = edges.map((e, idx) => ({
        id: `e${idx}`, source: e.source, target: e.target, weight: e.attributes?.weight || 1
    }));

    const gaps = attrs.gaps ? (Array.isArray(attrs.gaps) ? attrs.gaps : [attrs.gaps]) : [];
    const parsedGaps = gaps.map(g => {
        const fc = g.from?.community; const tc = g.to?.community;
        const fromCluster = attrs.top_clusters?.find(c => c.community === fc);
        const toCluster = attrs.top_clusters?.find(c => c.community === tc);
        return {
            from_community: fc, to_community: tc,
            from_top_node: fromCluster?.nodes?.[0]?.nodeName || `cluster-${fc}`,
            to_top_node: toCluster?.nodes?.[0]?.nodeName || `cluster-${tc}`,
            from_nodes: (fromCluster?.nodes || []).slice(0,3).map(n => n.nodeName),
            to_nodes: (toCluster?.nodes || []).slice(0,3).map(n => n.nodeName),
            description: `Gap between "${fromCluster?.nodes?.[0]?.nodeName || 'cluster '+fc}" and "${toCluster?.nodes?.[0]?.nodeName || 'cluster '+tc}" — these concept clusters are discussed but not connected.`
        };
    });

    return {
        contextName: contextName || 'analysis',
        timestamp: new Date().toISOString(),
        textLength: text ? text.length : 0,
        wordCount: text ? text.split(/\s+/).filter(Boolean).length : 0,
        modularity: attrs.modularity || 0,
        diversityScore: attrs.diversity_stats?.diversity_score || 'unknown',
        diversityStats: attrs.diversity_stats || {},
        nodes: enrichedNodes,
        edges: enrichedEdges,
        topClusters: (attrs.top_clusters || []).map((c, idx) => ({
            community: c.community,
            color: clusterColors[idx] || '#58a6ff',
            bcRatio: c.bcRatio,
            topNodes: c.nodes.slice(0, 6).map(n => ({ name: n.nodeName, influence: parseFloat(n.bc.toFixed(4)) }))
        })),
        gaps: parsedGaps,
        topInfluential: (attrs.top_influential_nodes || []).slice(0, 12).map(n => ({
            concept: n.node, influence: parseFloat((n.bc || 0).toFixed(4)), degree: n.degree || 0
        })),
        graphSummary: data.graphSummary || null
    };
}

// ============================================================
// ENDPOINT 1: POST /api/infranodus/analyze
// Submit text → graph + gaps + clusters + influence scores
// ============================================================
app.post('/api/infranodus/analyze', express.json({ limit: '5mb' }), async (req, res) => {
    try {
        const { text, contextName, save, aiTopics, includeGraphSummary, modifyAnalyzedText } = req.body;
        if (!text || text.trim().length < 10) {
            return res.status(400).json({ error: 'Text too short. Minimum 10 characters.' });
        }
        const name = (contextName || 'analysis').replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
        const doNotSave = !save;
        const params = `doNotSave=${doNotSave}&addStats=true&includeStatements=false&compactGraph=true` +
            (includeGraphSummary ? '&includeGraphSummary=true&extendedGraphSummary=true' : '');

        console.log(`[infranodus] Analyzing ${text.length} chars as "${name}"...`);
        const raw = await infranodusRequest('graphAndStatements', {
            name, text, aiTopics: aiTopics !== false,
            ...(modifyAnalyzedText ? { modifyAnalyzedText } : {})
        }, params);

        const result = parseGraphResponse(raw, name, text);
        infranodusCache.set(name, result);
        io.emit('infranodus-analysis', { type: 'analysis', ...result });
        console.log(`[infranodus] Done: ${result.nodes.length} nodes, ${result.edges.length} edges, ${result.gaps.length} gaps`);
        res.json(result);
    } catch (err) {
        console.error('[infranodus] analyze error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// ENDPOINT 2: POST /api/infranodus/advice
// GraphRAG AI advice — questions, ideas, reprompts, summaries
// ============================================================
app.post('/api/infranodus/advice', express.json({ limit: '5mb' }), async (req, res) => {
    try {
        const {
            text, contextName,
            requestMode = 'question',    // question|idea|fact|summary|reprompt|challenge|continue|response|graph summary
            optimize = 'gaps',            // develop|reinforce|gaps|latent
            prompt,                       // user's original question (for reprompt mode)
            gapDepth = 0,
            extendedAdvice = false,
            aiTopics = true,
            pinnedNodes = [],
            systemPrompt
        } = req.body;

        const name = (contextName || 'advice').replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
        const params = `doNotSave=true&addStats=true&optimize=${optimize}&gapDepth=${gapDepth}` +
            `&extendedAdvice=${extendedAdvice}&includeGraph=false&includeStatements=false`;

        const bodyObj = {
            name, text, requestMode, aiTopics,
            ...(prompt ? { prompt } : {}),
            ...(pinnedNodes.length ? { pinnedNodes } : {}),
            ...(systemPrompt ? { systemPrompt } : {})
        };

        console.log(`[infranodus] advice: mode=${requestMode}, optimize=${optimize}, context="${name}"`);
        const raw = await infranodusRequest('graphAndAdvice', bodyObj, params);

        const advice = raw.aiAdvice || [];
        const result = {
            contextName: name,
            requestMode, optimize,
            timestamp: new Date().toISOString(),
            advice: advice.map(a => ({ text: a.text, finish_reason: a.finish_reason })),
            primaryAdvice: advice[0]?.text || '',
            usage: raw.usage || 0
        };

        io.emit('infranodus-analysis', { type: 'advice', ...result });
        res.json(result);
    } catch (err) {
        console.error('[infranodus] advice error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// ENDPOINT 3: POST /api/infranodus/graphsummary
// Get compact DOT graph + graphSummary string for LLM injection
// ============================================================
app.post('/api/infranodus/graphsummary', express.json({ limit: '5mb' }), async (req, res) => {
    try {
        const { text, contextName, aiTopics = true, optimize = 'auto' } = req.body;
        if (!text && !contextName) return res.status(400).json({ error: 'text or contextName required' });

        const name = (contextName || 'summary').replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
        const params = `includeGraphSummary=true&extendedGraphSummary=true&optimize=${optimize}`;

        const bodyObj = { name, aiTopics, ...(text ? { text } : {}) };
        const raw = await infranodusRequest('dotGraphFromText', bodyObj, params);

        const result = {
            contextName: name,
            timestamp: new Date().toISOString(),
            graphSummary: raw.graphSummary || '',
            extendedGraphSummary: raw.extendedGraphSummary || '',
            clusterKeywords: raw.clusterKeywords || '',
            allClusters: (raw.allClusters || []).map(c => ({
                id: c.id, community: c.community, text: c.text,
                aiName: c.aiName || `Cluster ${c.community}`,
                dotGraph: c.dotGraph || []
            })),
            graphKeywords: raw.graphKeywords || '',
            bigrams: raw.bigrams || []
        };

        // Cache it for later use
        if (contextName) infranodusCache.set(name + ':summary', result);
        io.emit('infranodus-analysis', { type: 'summary', ...result });
        res.json(result);
    } catch (err) {
        console.error('[infranodus] graphsummary error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// ENDPOINT 4: POST /api/infranodus/compare
// Compare multiple texts/contexts — merge|overlap|difference
// ============================================================
app.post('/api/infranodus/compare', express.json({ limit: '10mb' }), async (req, res) => {
    try {
        const { contexts, mode = 'difference', aiTopics = true } = req.body;
        if (!contexts || contexts.length < 2) {
            return res.status(400).json({ error: 'Provide at least 2 contexts to compare.' });
        }
        const params = `doNotSave=true&addStats=true&mode=${mode}&compactGraph=true`;
        console.log(`[infranodus] compare: ${contexts.length} contexts, mode=${mode}`);
        const raw = await infranodusRequest('compareGraphs', { contexts, aiTopics }, params);
        const result = parseGraphResponse(raw, `compare-${mode}`, null);
        result.compareMode = mode;
        result.contextCount = contexts.length;
        io.emit('infranodus-analysis', { type: 'compare', ...result });
        res.json(result);
    } catch (err) {
        console.error('[infranodus] compare error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// ENDPOINT 5: POST /api/infranodus/query
// GraphRAG query: submit a question → get graph-augmented answer
// This is the core LLM workflow integration point
// ============================================================
app.post('/api/infranodus/query', express.json({ limit: '5mb' }), async (req, res) => {
    try {
        const {
            query,                    // The user's question
            contextName,              // Which cached context to query against
            text,                     // Or provide text directly
            mode = 'reprompt',        // reprompt|question|idea|challenge|summary
            optimize = 'gaps'
        } = req.body;

        if (!query) return res.status(400).json({ error: 'query is required' });

        const name = (contextName || 'query').replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
        const params = `doNotSave=true&addStats=true&optimize=${optimize}&includeGraph=false`;

        // Use cached context text if available and no text provided
        const bodyObj = {
            name,
            requestMode: mode,
            prompt: query,
            aiTopics: true,
            ...(text ? { text } : {})
        };

        console.log(`[infranodus] query: "${query.substring(0, 60)}..." mode=${mode} context="${name}"`);
        const raw = await infranodusRequest('graphAndAdvice', bodyObj, params);
        const advice = raw.aiAdvice || [];

        const result = {
            query,
            contextName: name,
            mode,
            timestamp: new Date().toISOString(),
            answer: advice[0]?.text || '',
            allAdvice: advice.map(a => a.text),
            usage: raw.usage || 0
        };

        io.emit('infranodus-analysis', { type: 'query', ...result });
        res.json(result);
    } catch (err) {
        console.error('[infranodus] query error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// ENDPOINT 6: GET /api/infranodus/contexts
// List cached analyses
// ============================================================
app.get('/api/infranodus/contexts', (req, res) => {
    const contexts = Array.from(infranodusCache.entries())
        .filter(([k]) => !k.endsWith(':summary'))
        .map(([name, data]) => ({
            name,
            timestamp: data.timestamp,
            nodeCount: data.nodes?.length || 0,
            edgeCount: data.edges?.length || 0,
            gapCount: data.gaps?.length || 0,
            topConcepts: (data.topInfluential || []).slice(0, 3).map(n => n.concept),
            hasGraphSummary: infranodusCache.has(name + ':summary')
        }));
    res.json(contexts);
});

// ============================================================
// ENDPOINT 7: GET /api/infranodus/analysis/:contextName
// Get full cached analysis
// ============================================================
app.get('/api/infranodus/analysis/:contextName', (req, res) => {
    const cached = infranodusCache.get(req.params.contextName);
    if (!cached) return res.status(404).json({ error: 'No cached analysis. Run /analyze first.' });
    res.json(cached);
});

// ============================================================
// ENDPOINT 8: GET /api/infranodus/gaps/:contextName
// Get structural gaps + influence for a context
// ============================================================
app.get('/api/infranodus/gaps/:contextName', (req, res) => {
    const cached = infranodusCache.get(req.params.contextName);
    if (!cached) return res.status(404).json({ error: 'No cached analysis.' });
    res.json({
        contextName: req.params.contextName,
        timestamp: cached.timestamp,
        gaps: cached.gaps,
        topInfluential: cached.topInfluential,
        topClusters: cached.topClusters
    });
});

// ============================================================
// ENDPOINT 9: GET /api/infranodus/summary/:contextName
// Get cached graph summary for LLM injection
// ============================================================
app.get('/api/infranodus/summary/:contextName', (req, res) => {
    const cached = infranodusCache.get(req.params.contextName + ':summary');
    if (!cached) return res.status(404).json({ error: 'No cached summary. Run /graphsummary first.' });
    res.json(cached);
});

// ============================================================
// ENDPOINT 10: POST /api/infranodus/vault
// Analyze entire Obsidian vault
// ============================================================
app.post('/api/infranodus/vault', express.json(), async (req, res) => {
    try {
        const vaultPath = req.body.path || 'C:\\bravo-team\\shared';
        const contextName = req.body.contextName || 'obsidian-vault';
        const includeGraphSummary = req.body.includeGraphSummary !== false;

        function collectMd(dir, texts = []) {
            if (!fs.existsSync(dir)) return texts;
            for (const f of fs.readdirSync(dir)) {
                const fp = path.join(dir, f);
                if (fs.statSync(fp).isDirectory() && !f.startsWith('.')) collectMd(fp, texts);
                else if (f.endsWith('.md')) texts.push({ file: f, content: fs.readFileSync(fp, 'utf8') });
            }
            return texts;
        }

        const files = collectMd(vaultPath);
        if (files.length === 0) return res.status(404).json({ error: 'No markdown files found.' });
        const combined = files.map(f => f.content).join('\n\n');
        const params = `doNotSave=true&addStats=true&includeStatements=false&compactGraph=true` +
            (includeGraphSummary ? '&includeGraphSummary=true&extendedGraphSummary=true' : '');

        console.log(`[infranodus] vault: ${files.length} files, ${combined.length} chars`);
        const raw = await infranodusRequest('graphAndStatements', {
            name: contextName, text: combined, aiTopics: true
        }, params);

        const result = parseGraphResponse(raw, contextName, combined);
        result.vaultFiles = files.length;
        result.vaultPath = vaultPath;
        result.fileList = files.map(f => f.file);
        if (raw.graphSummary) result.graphSummary = raw.graphSummary;

        infranodusCache.set(contextName, result);
        io.emit('infranodus-analysis', { type: 'vault', ...result });
        res.json(result);
    } catch (err) {
        console.error('[infranodus] vault error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// ENDPOINT 11: GET /api/infranodus/projects
// List pre-configured project contexts
// ============================================================
const INFRA_PROJECT_CONTEXTS = {
    'pool-engineering': { seed: 'permit engineering compliance structural gaps pool construction drainage', desc: 'Pool engineering & permitting' },
    'blm-mines': { seed: 'mining claims land bureau management mineral rights exploration lode placer', desc: 'BLM mining claims analysis' },
    'mental-health': { seed: 'mental health symptoms treatment therapy wellness recovery diagnosis', desc: 'Mental health concept mapping' },
    'options-trading': { seed: 'financial markets options trading derivatives risk volatility premium strike', desc: 'Options trading strategy gaps' },
    'family-ops': { seed: 'family operations coordination systems communication planning goals', desc: 'Family operating system' },
    'ai-agents': { seed: 'artificial intelligence agents coordination automation multi-agent systems', desc: 'AI agent system design' },
    'infrastructure': { seed: 'infrastructure systems servers networking deployment automation monitoring', desc: 'Infrastructure & DevOps' },
    'research': { seed: 'research analysis discovery insights knowledge learning methodology', desc: 'Research methodology gaps' }
};

app.get('/api/infranodus/projects', (req, res) => {
    res.json(Object.entries(INFRA_PROJECT_CONTEXTS).map(([name, info]) => ({
        name, seed: info.seed, desc: info.desc, hasAnalysis: infranodusCache.has(name)
    })));
});

// ============================================================
// ENDPOINT 12: POST /api/infranodus/search
// Search across statements and build a graph
// ============================================================
app.post('/api/infranodus/search', express.json(), async (req, res) => {
    try {
        const { query, contextNames = '', maxNodes = 150 } = req.body;
        if (!query) return res.status(400).json({ error: 'query is required' });
        console.log(`[infranodus] search: "${query}"`);
        const raw = await infranodusRequest('search', { query, contextNames, maxNodes });
        res.json(raw);
    } catch (err) {
        console.error('[infranodus] search error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

