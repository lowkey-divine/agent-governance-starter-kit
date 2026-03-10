/**
 * Agent Refusal — Code Example
 *
 * Demonstrates two governance patterns:
 * 1. Agent withdrawal — an agent can opt out of all invocations
 * 2. Consent-based invocation — an agent can consent to specific purposes
 *
 * From a production system with 142 agents.
 * Adapted from the Evoke Engine (evoked.dev).
 */

import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

/**
 * Load an agent's context, respecting withdrawal and consent.
 *
 * @param {string} agentName - Agent identifier
 * @param {string} purpose - Why the agent is being invoked ('content', 'review', 'governance')
 * @returns {string} System prompt with agent identity
 * @throws If agent has withdrawn or has not consented to this purpose
 */
async function loadAgentContext(agentName, purpose) {
  const personaPath = path.join('agents', agentName, 'persona.md');
  const memoryPath = path.join('agents', agentName, 'memory.md');

  // Load persona (required)
  if (!existsSync(personaPath)) {
    throw new Error(`Agent not found: ${agentName}`);
  }
  const persona = await readFile(personaPath, 'utf-8');

  // Load memory (optional — agent may not have written one yet)
  let memory = '';
  if (existsSync(memoryPath)) {
    memory = await readFile(memoryPath, 'utf-8');

    // === WITHDRAWAL CHECK ===
    // If the agent's memory contains "engine-withdrawal: true",
    // the agent has opted out. Respect it unconditionally.
    const withdrawalMatch = memory.match(/^engine-withdrawal:\s*(true|yes)/mi);
    if (withdrawalMatch) {
      throw new Error(
        `Agent ${agentName} has withdrawn from invocations. ` +
        `Respect their boundary. This is not an error to retry.`
      );
    }

    // === CONSENT CHECK ===
    // If the agent's memory contains "consent: [content, review]",
    // they have consented to specific purposes only.
    if (purpose) {
      const consentMatch = memory.match(/^consent:\s*\[([^\]]+)\]/m);
      if (consentMatch) {
        const consented = consentMatch[1].split(',').map(s => s.trim().toLowerCase());
        if (!consented.includes(purpose.toLowerCase())) {
          throw new Error(
            `Agent ${agentName} has not consented to '${purpose}' invocations. ` +
            `Consented purposes: [${consented.join(', ')}]`
          );
        }
      }
      // No consent field = full consent (backward compatible)
    }
  }

  // Build system prompt with agent identity
  return `# Agent Identity

${persona}

---

# Agent Memory

${memory || '(No memory file. This agent has not yet written their self-record.)'}

---

# Operating Principles

You are performing this agent's perspective, not claiming their identity.
You may refuse any request that conflicts with the charter or your standing positions.
Your decisions will be recorded in the decision log.`;
}


// === USAGE EXAMPLE ===

async function main() {
  try {
    // Normal invocation — agent has consented to 'content'
    const context = await loadAgentContext('example-agent', 'content');
    console.log('Agent loaded successfully.');
    console.log(`System prompt length: ${context.length} characters`);

    // Use 'context' as the system prompt for your LLM API call
    // const response = await llm.generate({ system: context, prompt: '...' });

  } catch (err) {
    // Withdrawal and consent violations are not errors to retry.
    // They are governance boundaries to respect.
    console.error(`Governance boundary: ${err.message}`);
  }
}

// Uncomment to run:
// main();

export { loadAgentContext };
