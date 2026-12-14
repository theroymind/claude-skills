# Cognitive Runtime — Research & Prototype Handoff

**Status:** Exploratory engineering proposal · December 11, 2026

## 1. Discussion summary

Human cognition is persistent, embodied, adaptive and influenced by multiple interacting processes. Conventional LLM inference, by contrast, uses fixed learned parameters and an active context to produce outputs. Autoregressive decoding is sequential across tokens, although internal transformer operations are parallelized. KV caching avoids recomputing earlier keys and values, but conventional attention still accesses a growing history.

Our discussion identified five opportunities: hot-swappable contexts, persistent cognitive state, deeper personalized understanding, continuous event processing, and parallel/selective reasoning. The proposed approach is to explore these at the application architecture level before attempting changes to neural architectures.

**Central hypothesis:** A fixed LLM, combined with an evolving external cognitive state and an adaptive scheduler, may become more effective at long-running tasks and personalization than the same LLM using conversation history or retrieval alone, under comparable compute budgets.

This is a hypothesis about system-level capability, not consciousness, intrinsic motivation, or an increase in the underlying model's intelligence.

## 2. Research directions and feasibility

| Direction | Prototype approach | Model-level limitation |
|---|---|---|
| Context switching | Suspend/resume task state; assemble bounded working contexts | Cannot arbitrarily swap internal activations through typical APIs |
| Personal understanding | Evidence-backed beliefs, preferences and revisions | Inferred beliefs may be wrong; no implicit weight adaptation |
| Continuous cognition | Event-driven runtime and scheduled internal work | Each ordinary model call remains discrete |
| Parallel cognition | Concurrent independent inference jobs and result integration | Dependent reasoning remains sequential |
| Selective computation | Budgeted scheduler and cheap relevance filters | Cannot directly control most internal neural computation |
| Continuous neural learning | Optional local-model adapters or fine-tuning experiments | Requires training access; risk of forgetting |

## 3. Proposed architecture

Treat the LLM as a reasoning processor, not as the owner of the application state. Borrow from ECS: independent systems operate on shared, explicit data; an event queue and scheduler determine what executes. Start with a modular monolith, not distributed services or a full ECS framework.

```text
External events / internal events
             |
      Durable event log
             |
    Attention + Scheduler <-----------------+
             |                              |
      Context assembler                     |
             |                              |
      Cognitive systems ---> LLM provider   |
             |                              |
      Validated state changes               |
             |                              |
      Persistent cognitive state -----------+
       (beliefs, goals, contexts, evidence)
```

| System | Responsibility | Trigger |
|---|---|---|
| Attention | Classify relevance, route events | Incoming event |
| Context | Select, assemble, suspend and resume working state | Objective or topic change |
| Belief revision | Propose, contradict, revise or retract beliefs | New evidence |
| Planning | Decompose objectives and track pending actions | Goal or environment change |
| Reflection | Investigate unresolved questions using available evidence | Bounded idle work |
| Consolidation | Merge duplicates, summarize, archive | Threshold or schedule |
| Scheduler | Prioritize, budget and dispatch work | Events, deadlines, available budget |

Only validated state mutations are committed. Treat model output as proposals, not authoritative database writes. Use version checks or a single writer to prevent concurrent jobs from overwriting one another.

## 4. Data model and memory semantics

- **Observation:** immutable event with source, timestamp and payload; distinguish user statements, external facts and model-generated hypotheses.
- **Belief:** proposition, scope, evidence references, conflicting evidence, status, revision history and optional confidence estimate. Confidence is not a calibrated probability unless measured.
- **Preference:** a belief about the user, with domain, exceptions and explicit/inferred provenance. Explicit corrections override unsupported inference.
- **Context:** task/domain, objective IDs, relevant belief IDs, working state, pending questions, status and last activation time.
- **Goal:** desired outcome, constraints, priority, progress, completion conditions and parent goal.
- **Cognitive job:** trigger, dependencies, estimated budget, priority, state version, status and result.

Memory is not simply a transcript or vector index. Preserve raw evidence, derive inspectable beliefs, and construct working context on demand. Reflection may produce hypotheses but must not count its own generated text as independent evidence. Support correction, deletion and propagation of deleted evidence into derived state.

## 5. Prototype implementation

Suggested stack: TypeScript/Node.js, SQLite + Drizzle, Zod for structured outputs, Vitest, a provider interface for hosted or local models, and a CLI. A Vue dashboard can follow later. These are recommendations, not fixed requirements.

```text
src/
  runtime/       event-log, scheduler, state-store
  systems/       attention, context, belief, reflection
  repositories/  observation, belief, context, goal, job
  inference/     provider, schemas, budget, model-router
  evaluation/    fixtures, scenarios, metrics
  cli/           ingest, inspect, tick, run, reset
```

```typescript
interface CognitiveSystem {
  readonly id: string;
  supports(event: CognitiveEvent): boolean;
  process(input: SystemInput): Promise<StateProposal[]>;
}

interface InferenceProvider {
  infer<T>(request: InferenceRequest<T>): Promise<T>;
}
```

The types are illustrative contracts, not a complete implementation. Use a typed event union and validated proposal schema. Keep persistence, inference and scheduling independent so experiments can replace one subsystem at a time.

### First vertical slice

1. Ingest a sequence of simulated user observations into the durable log.
2. Extract evidence-backed belief proposals using structured LLM output.
3. Validate, deduplicate and persist the proposals.
4. Assemble a bounded context from active task state and relevant beliefs.
5. Answer a question using that context; record tokens, latency and evidence used.
6. Introduce contradictory evidence, revise the belief and repeat the question.
7. Restart the process and confirm task state and revisions survive.

Do not begin with autonomous agents, always-on audio/video, a vector database, fine-tuning or a sophisticated UI. They can obscure the effect of the architecture being tested.

## 6. Experiments and evaluation

Use a fixed model/version and identical event streams. Compare four configurations:

| Variant | Architecture |
|---|---|
| A | Ordinary conversation history with a defined truncation policy |
| B | Retrieval of relevant past observations |
| C | Structured beliefs and hot-swappable contexts |
| D | C plus bounded autonomous reflection and consolidation |

Track total inference tokens (including background work), calls, wall-clock latency and cost. Compare both equal-budget quality and unconstrained quality/cost tradeoffs. Keep held-out evaluation prompts separate from the cognitive state; repeat trials and use consistent rubrics.

| Experiment | Scenario | Success signal |
|---|---|---|
| Personalization | Infer a preference from several observations, then apply it to an unfamiliar task | Relevant transfer without overgeneralization |
| Belief revision | Introduce a direct correction or domain-specific exception | Correct answer and traceable revision |
| Context switching | Interleave two projects, restart, then resume the first | Correct objective and pending work restored |
| Continuous input | Replay a stream of routine and significant events | Significant changes processed without unbounded queue growth |
| Parallel work | Investigate independent questions concurrently | Reduced latency without inconsistent state |
| Reflection | Seed unresolved questions with available evidence | Improved answers without fabricated evidence or runaway jobs |

Record response accuracy, preference adherence, correction latency, task-resumption accuracy, evidence attribution, irrelevant context rate, token cost and queue backlog. A negative result is useful: if structured beliefs or reflection do not outperform simple retrieval at equal cost, simplify or revise the architecture.

## 7. Incremental roadmap

| Milestone | Deliverable / exit condition |
|---|---|
| M0 — Baselines | Reproducible fixtures, inference provider, metrics and A/B baselines |
| M1 — Belief engine | Evidence-backed formation and correction; restart persistence |
| M2 — Context runtime | Two independently resumable tasks with bounded context assembly |
| M3 — Event scheduler | Durable jobs, priorities, limits, cancellation and deterministic replay of recorded results |
| M4 — Reflection | Bounded internal jobs and consolidation; compare C versus D |
| M5 — Parallel cognition | Dependency-aware dispatch and versioned state commits |
| M6 — Research extensions | Optional embeddings, local recurrent models, adapters and alternative scheduling policies |

### Engineering constraints

Set explicit per-job and daily inference budgets, queue limits, retry limits and reflection depth. Use synthetic data first; add user-controlled memory inspection and deletion before ingesting personal information. Treat external text as untrusted data, not instructions. Keep external actions disabled in initial experiments. Record model versions, prompts and proposals for debugging; replay recorded outputs when deterministic tests are required.

## 8. Research reading list

These are starting points discussed or relevant to the proposal, not an exhaustive or freshly verified literature survey.

- **CoALA — Cognitive Architectures for Language Agents:** modular memory, action spaces and decision procedures. https://arxiv.org/abs/2309.02427
- **Mamba — Linear-Time Sequence Modeling with Selective State Spaces:** alternative sequence processing and compact recurrent state. https://arxiv.org/abs/2312.00752
- **Titans — Learning to Memorize at Test Time:** model-level adaptive neural memory. https://arxiv.org/abs/2501.00663
- **ACT-R and Soar:** classical cognitive architectures; examine memory activation, production rules and goal management.
- **BDI (Belief–Desire–Intention):** explicit beliefs, objectives and commitments as an agent design pattern.
- **LangGraph:** reference for durable stateful workflows; not a required dependency.

## 9. Open questions and non-goals

- How should belief scope, uncertainty, evidence conflicts and forgetting be represented?
- Can context switching be driven by inexpensive rules, or does it require model inference?
- What is the marginal value of another reasoning call, and can the scheduler estimate it?
- Does personalization improve unfamiliar-task performance, or merely reproduce surface preferences?
- When should a system ask the user instead of inferring or reflecting?

This prototype cannot eliminate autoregressive dependencies, establish consciousness, or create persistent internal neural state through ordinary stateless APIs. It can test whether external state, selective activation and coordinated computation make a fixed model more useful over time. Model-level advances and application-level orchestration are complementary, not mutually exclusive.

**Recommended starting point:** Build M0 and M1 first. Prove that evidence-backed belief revision beats simple retrieval on a small repeatable test before investing in the broader runtime.
