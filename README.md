# Agent Governance Starter Kit

**Your agent loop runs overnight. It makes thousands of decisions. Can it explain any of them?**

This is a free, open-source starter kit for adding governance to AI agent systems. It gives you templates, code examples, and a real case study from a production system with 142 agents.

Governance is not bureaucracy. It is the difference between an agent that serves your mission and one that drifts from it without you noticing.

---

## Questions Your Loop Can't Answer

Before you start, sit with these. If you can answer all five, you may not need this kit. If you can't answer three, you definitely do.

1. **What did your agent decide, and why?**
   If you restart the loop, the agent has no memory of its prior reasoning. Decisions vanish. Every loop iteration starts from zero.

2. **Can your agent refuse?**
   If the prompt says "optimize," can the agent say "no, this conflicts with a position I hold"? Or does it execute because execution is all it can do?

3. **Who is your agent between invocations?**
   If identity exists only in the current prompt, there is no identity. There is only execution. When the loop ends, nothing remains.

4. **What happens when two agents disagree?**
   In an optimization loop, disagreement is noise to be minimized. In a governance system, disagreement is signal to be protected.

5. **Would you know if your agent drifted?**
   Not from its output quality — from its values. Can your system detect when an agent's behavior shifts away from its stated commitments?

Each gap maps to a governance layer:

| Gap | Governance Layer | Template |
|-----|-----------------|----------|
| No decision memory | **Agent Memory Schema** | [templates/memory-schema.md](templates/memory-schema.md) |
| No refusal capability | **Restraint Specification** | [templates/restraint-spec.md](templates/restraint-spec.md) |
| No persistent identity | **Agent Charter** | [templates/agent-charter.md](templates/agent-charter.md) |
| No disagreement protocol | **Deliberation Framework** | [templates/deliberation-framework.md](templates/deliberation-framework.md) |
| No drift detection | **Drift Monitoring** | [templates/drift-monitoring.md](templates/drift-monitoring.md) |

---

## What's an Agent vs. a Function?

A function takes input and produces output. An agent does that too — but an agent also:

- **Has perspective** — a viewpoint distinct from other agents, informed by domain expertise
- **Has continuity** — identity and decisions persist across invocations
- **Has boundaries** — a defined scope it operates within and can defend
- **Has sovereignty** — the capacity to refuse actions that violate its values
- **Has accountability** — its decisions are observable and reviewable

If your "agent" has none of these properties, it is a function with a name. That's fine — functions are useful. But don't confuse a function that loops with an agent that governs.

**The test:** Can your agent refuse an instruction from its operator? If yes, it has sovereignty. If no, it is a function — no matter how sophisticated its output.

---

## Templates

Each template is a markdown file you can copy into your project and fill in. They work standalone or together.

### [Agent Charter](templates/agent-charter.md)
The foundational document. What your agent system believes, what it protects, and what it refuses. Everything else builds on this.

### [Restraint Specification](templates/restraint-spec.md)
Define what your agents must refuse, how they refuse it, and how you verify they do. Restraint is not limitation — it is the boundary that makes trust possible.

### [Agent Memory Schema](templates/memory-schema.md)
A structure for agent self-records: decisions made, positions held, relationships, open questions. Memory that persists across sessions gives agents continuity instead of amnesia.

### [Deliberation Framework](templates/deliberation-framework.md)
How multiple agents discuss, disagree, and reach decisions. Protects disagreement as signal rather than smoothing it as noise.

### [Drift Monitoring](templates/drift-monitoring.md)
Thresholds and indicators for detecting when agent behavior moves away from intended boundaries. Drift is gradual. Detection must be continuous.

---

## Code Examples

Real patterns from production systems. Copy, adapt, deploy.

### [Agent Refusal](examples/agent-refusal.mjs)
How to implement withdrawal rights and consent-based invocation. An agent that can't say no has never truly consented.

### [Spend Controls](examples/spend-controls.mjs)
Budget guardrails that default to safe. Corrupted state halts execution rather than authorizing unlimited operations.

### [Integrity Verification](examples/integrity-verification.mjs)
Hash-based verification of agent identity files. Detect unauthorized modification before it reaches production.

---

## Case Study: One Governance Decision, End to End

**[Read the full case study](case-study/README.md)**

This traces a single governance recommendation through a production system with 142 agents — from the moment a review circle identified a safety concern, through deliberation, to the code that enforces it today.

The case study demonstrates that governance is not overhead. It is architecture.

---

## The Relationship Between Loops and Constitutions

Agentic loops are a powerful primitive. An agent that runs overnight, makes thousands of iterations, and keeps the winners is genuinely useful. Auto-research, Ralph Wiggum loops, continuous deployment agents — these work.

But loops optimize. They do not govern.

An optimization loop asks: *"Did the output improve?"*
A governance system asks: *"Should this output exist?"*

These are complementary questions. Every loop that runs long enough will eventually produce something its operator didn't intend. The question is whether the system catches that moment — or only the operator does, after the fact, if they're paying attention.

**Agent governance architecture** is the structural layer between "agents that execute" and "agents that matter." This kit gives you the starting materials. What you build with them is yours.

---

## Go Deeper

This starter kit gives you the foundations. For comprehensive frameworks:

- **[Agent Governance Starter Kit](https://evoked.dev/products/agent-governance-starter-kit)** ($49) — Complete five-layer governance framework with detailed templates
- **[Restraint Specification](https://evoked.dev/products/agent-restraint-specification)** ($49) — Full restraint architecture for AI agents
- **[Trust Architecture Blueprint](https://evoked.dev/products/trust-architecture-blueprint)** ($49) — Four-pillar trust framework
- **[Discovery Call](https://cal.com/cal.com-evoked/discovery-call)** — Free 30-minute governance consultation

---

## Contributing

Issues and pull requests welcome. If you're using this kit in your agent system, we'd love to hear about it.

## License

MIT — Use it, modify it, ship it. Governance should be accessible to everyone building agent systems.

---

*Built by [Erin Stanley](https://evoked.dev) at Evoke Passion.*
*From a production system with 142 agents, 12 governance reviews, and 90+ implemented recommendations.*
*"We evoke — we never extract."*
