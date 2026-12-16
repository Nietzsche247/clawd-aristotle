# Deep Dive: LangGraph & CrewAI Patterns

*Research for Layer 1 Sandbox — Capturing lessons so we don't repeat their journey*

---

## Executive Summary

| Aspect | LangGraph | CrewAI |
|--------|-----------|--------|
| **Philosophy** | Low-level graph orchestration | Role-based agent collaboration |
| **State** | Explicit TypedDict state, graph-based | Crews (autonomous) + Flows (controlled) |
| **Persistence** | Checkpointers (Memory, SQLite, Postgres) | `@persist` decorator, SQLite default |
| **Memory** | Short-term + Long-term, configurable | Unified Memory with hierarchical scopes |
| **Human-in-loop** | `interrupt()` function + `Command(resume=)` | Built into hierarchical process |
| **Failure handling** | Durable execution with replay | Testing CLI, task callbacks |

---

## LangGraph: Key Patterns

### 1. Durable Execution (Their Biggest Innovation)

**The Problem They Solved:**
Agents fail mid-task. LLM times out. Process crashes. Without durable execution, you lose all progress.

**Their Solution:**
```python
# Checkpointer saves state after each node
checkpointer = InMemorySaver()  # or PostgresSaver, SqliteSaver
graph = builder.compile(checkpointer=checkpointer)

# Thread ID tracks execution history
config = {"configurable": {"thread_id": "unique-id"}}
graph.invoke(input, config)

# Resume from last checkpoint after failure
graph.invoke(None, config)  # None = resume, don't restart
```

**Key Insight:** When resuming, code doesn't continue from the same line — it **replays from the last checkpoint**. This means:
- Non-deterministic operations (random, API calls) must be wrapped in `@task`
- Side effects must be idempotent
- State transitions, not line-by-line execution

**Durability Modes:**
- `"exit"` — Only save when graph exits (fastest, least durable)
- `"async"` — Save asynchronously (good balance)
- `"sync"` — Save before each step (slowest, most durable)

### 2. Interrupts (Human-in-the-Loop)

**The Problem They Solved:**
Agents need human approval at critical points. Can't just run autonomously.

**Their Solution:**
```python
from langgraph.types import interrupt, Command

def approval_node(state):
    # Pause here, surface value to caller
    approved = interrupt({"question": "Approve?", "details": state["action"]})
    
    if approved:
        return Command(goto="proceed")
    else:
        return Command(goto="cancel")

# Caller sees interrupt in result["__interrupt__"]
result = graph.invoke(input, config)
# result["__interrupt__"] = [Interrupt(value={"question": ...})]

# Resume with human response
graph.invoke(Command(resume=True), config)
```

**Key Insight:** Interrupts are **dynamic**, not static breakpoints. You can put them anywhere, make them conditional.

### 3. State Management

**Their Pattern:**
```python
from typing import TypedDict, NotRequired

class State(TypedDict):
    input: str
    result: NotRequired[str]  # Optional fields

# Nodes return partial state updates (merged automatically)
def my_node(state: State):
    return {"result": "computed"}  # Only update what changed
```

**Key Insight:** Explicit state schema + partial updates = predictable, debuggable.

---

## CrewAI: Key Patterns

### 1. Crews + Flows (Their Biggest Innovation)

**The Problem They Solved:**
Sometimes you want agents to be autonomous (figure it out). Sometimes you need precise control (do exactly this).

**Their Solution: Two Modes**

**Crews (Autonomous):**
```python
crew = Crew(
    agents=[researcher, writer],
    tasks=[research_task, writing_task],
    process=Process.sequential,  # or hierarchical
    memory=True
)
crew.kickoff()
```
- Agents collaborate autonomously
- Tasks delegated based on capabilities
- Good for exploration, research, creative work

**Flows (Controlled):**
```python
class MyFlow(Flow):
    @start()
    def step_one(self):
        self.state["data"] = "result"
        return "done"
    
    @listen(step_one)
    def step_two(self, prev_result):
        # Triggered when step_one completes
        return self.state["data"]
```
- Event-driven, explicit control flow
- State managed declaratively
- Good for production, deterministic pipelines

**Key Insight:** Don't force one paradigm. Autonomous when exploring, controlled when executing.

### 2. Hierarchical Memory (Scopes)

**The Problem They Solved:**
Flat memory doesn't scale. Agent memories collide. Context gets polluted.

**Their Solution:**
```python
memory = Memory()

# LLM automatically infers scope from content
memory.remember("We chose PostgreSQL")  # -> /project/decisions

# Or specify explicitly
memory.remember("Sprint velocity is 42", scope="/team/metrics")

# Query within scope
memory.recall("database choice", scope="/project")

# Agent-specific views
agent_memory = memory.scope("/agent/researcher")  # Can only see this branch
```

**Scope Tree:**
```
/
  /project
    /project/alpha
    /project/beta
  /agent
    /agent/researcher
    /agent/writer
  /company
    /company/knowledge
```

**Key Insight:** Let the LLM organize memory. Don't design schemas upfront. But provide isolation when needed.

### 3. Processes (Sequential vs Hierarchical)

**Sequential:** Tasks execute in order, output of one → context for next.

**Hierarchical:** Manager agent delegates tasks, validates outputs.
```python
crew = Crew(
    agents=[...],
    tasks=[...],
    process=Process.hierarchical,
    manager_llm="gpt-4o"  # Required for hierarchical
)
```

**Key Insight:** Hierarchical = built-in review layer. Manager validates before proceeding. (This is what Steel Man does for us.)

### 4. Planning Feature

**The Problem They Solved:**
Agents jump into tasks without thinking through the approach.

**Their Solution:**
```python
crew = Crew(
    agents=[...],
    tasks=[...],
    planning=True,  # Enable planning
    planning_llm="gpt-4o"  # Optional: specify planner model
)
```

Before each iteration, an AgentPlanner creates step-by-step plan, injected into task descriptions.

**Key Insight:** Explicit planning phase before execution improves outcomes.

---

## Lessons Learned (Pain They Went Through)

### From LangGraph:

1. **Replay semantics are tricky** — Code doesn't resume from the same line. You must think in terms of checkpointed state, not procedural execution.

2. **Non-determinism breaks durability** — Random numbers, timestamps, API responses must be captured in state or wrapped in tasks.

3. **Idempotency matters** — If a task starts but fails to complete, it will retry. Side effects must handle re-execution gracefully.

4. **Thread ID is your cursor** — Same thread ID = resume. New thread ID = fresh start. Mismanage this and you lose state.

### From CrewAI:

1. **Autonomy without guardrails is chaos** — Crews need the hierarchical process or explicit constraints, otherwise agents go off-script.

2. **Memory scope matters for multi-agent** — Without isolation, agents pollute each other's context. Scopes solve this.

3. **YAML config vs code is a real choice** — YAML is cleaner for large projects but harder to debug. Code is verbose but explicit.

4. **Testing is afterthought** — Their `crewai test` CLI is simple (run N iterations, score results). Not sophisticated mocking or simulation.

---

## What We Should Adopt for Layer 1

### From LangGraph:
- **Checkpointing with durability modes** — Essential for long-running tasks
- **Interrupt/Resume pattern** — For human-in-the-loop and Steel Man reviews
- **Explicit state schemas** — TypedDict for predictable state management
- **Task wrapping for side effects** — Ensures replay works correctly

### From CrewAI:
- **Crews + Flows paradigm** — Autonomy when exploring, control when executing
- **Hierarchical memory scopes** — Agent isolation with shared knowledge access
- **Planning phase** — Explicit step-by-step planning before execution
- **Manager/hierarchical process** — Built-in review layer (our Aristotle pattern)

### What Neither Has (Our Opportunity):
- **Real-time observation layer** — Both log, but don't provide live introspection
- **Relationship visualization** — No causal chain analysis
- **Self-healing loop** — Detect → Fix → Validate cycle (Steel Man identified this need)
- **Cross-agent coordination bus** — Both handle handoffs, but not complex multi-agent message passing

---

## Proposed Layer 1 Architecture (Synthesis)

```python
# Combine best of both worlds

class SandboxState(TypedDict):
    """Explicit state schema (LangGraph pattern)"""
    task_id: str
    current_agent: str
    context: dict
    checkpoints: list[str]
    
class Sandbox:
    """Layer 1 Core"""
    
    def __init__(self):
        self.checkpointer = DurableCheckpointer()  # LangGraph pattern
        self.memory = Memory()  # CrewAI pattern
        self.event_bus = EventBus()  # Our addition
        
    def spawn_agent(self, agent_id: str, task: Task):
        """Spawn with isolated memory scope"""
        agent_memory = self.memory.scope(f"/agent/{agent_id}")
        # ...
        
    def checkpoint(self, state: SandboxState, mode: str = "sync"):
        """Save state with configurable durability"""
        self.checkpointer.save(state, mode=mode)
        self.event_bus.emit("checkpoint", state)  # For Layer 2
        
    def interrupt(self, payload: dict) -> Any:
        """Pause for human/Steel Man review"""
        self.event_bus.emit("interrupt", payload)
        return wait_for_resume()
        
    def detect_and_fix(self, state: SandboxState):
        """Self-healing loop (our innovation)"""
        issues = self.detect_issues(state)
        for issue in issues:
            fix = self.generate_fix(issue)
            self.apply_fix(fix)
            self.event_bus.emit("fix_applied", {"issue": issue, "fix": fix})
```

---

## Event Contract (Layer 1 → Layer 2)

Based on both frameworks' patterns, Layer 1 must emit:

| Event | Data | Purpose |
|-------|------|---------|
| `agent_spawned` | agent_id, parent_id, task | Track agent hierarchy |
| `state_changed` | state_diff, timestamp | Track state evolution |
| `checkpoint_saved` | checkpoint_id, state | Track durability points |
| `memory_accessed` | agent_id, scope, operation | Track memory patterns |
| `interrupt_triggered` | payload, location | Track pause points |
| `interrupt_resumed` | response, duration | Track human latency |
| `error_occurred` | error, context | Track failures |
| `fix_applied` | issue, fix, result | Track self-healing |

This event stream is what Layer 2 consumes to build relationship graphs.

---

## Summary: Don't Repeat Their Pain

| Pain Point | Framework | How We Avoid It |
|------------|-----------|-----------------|
| Non-deterministic replay | LangGraph | Wrap all side effects in tasks |
| Memory collision | CrewAI | Hierarchical scopes from day 1 |
| Agents going off-script | CrewAI | Hierarchical process + Steel Man |
| Lost progress on crash | LangGraph | Durable checkpointing always on |
| No visibility into execution | Both | Event bus for Layer 2 |
| Testing as afterthought | CrewAI | Build test harness into sandbox |

