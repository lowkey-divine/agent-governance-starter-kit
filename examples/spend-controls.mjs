/**
 * Spend Controls — Code Example
 *
 * Budget guardrails for agentic systems that call paid APIs.
 * Defaults to safe: corrupted state halts rather than authorizes.
 *
 * Adapted from the Evoke Engine (evoked.dev).
 */

import { readFile, writeFile, mkdir, rename } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const STATE_DIR = path.resolve('.state');
const DAILY_SPEND_CAP = parseFloat(process.env.DAILY_SPEND_CAP) || 2.00;

// --- Atomic Write ---
// Write to temp file, then rename. Prevents corruption if the process
// crashes mid-write. Your state file is either the old version or the
// new version — never a half-written mess.
async function atomicWrite(filePath, data) {
  const tmp = `${filePath}.tmp`;
  await writeFile(tmp, data);
  await rename(tmp, filePath);
}

// --- Spend File Path ---
// One file per day. Yesterday's spend doesn't affect today's budget.
function getSpendFile() {
  const dateStr = new Date().toISOString().split('T')[0];
  return path.join(STATE_DIR, `spend-${dateStr}.json`);
}

/**
 * Check if we're under budget BEFORE making an API call.
 *
 * @returns {{ ok: boolean, totalToday: number, remaining: number }}
 */
async function checkBudget() {
  await mkdir(STATE_DIR, { recursive: true, mode: 0o700 });
  const spendFile = getSpendFile();

  if (!existsSync(spendFile)) {
    return { ok: true, totalToday: 0, remaining: DAILY_SPEND_CAP };
  }

  try {
    const record = JSON.parse(await readFile(spendFile, 'utf-8'));
    const ok = record.total < DAILY_SPEND_CAP;
    return { ok, totalToday: record.total, remaining: Math.max(0, DAILY_SPEND_CAP - record.total) };
  } catch {
    // CRITICAL: Corrupted spend file must HALT, not authorize unlimited spend.
    // This is the most important line in this file. If the spend record is
    // unreadable, the safe default is "you've spent everything" — not "you've
    // spent nothing."
    console.error('[GUARDRAIL] Spend file corrupted — halting to protect budget');
    return { ok: false, totalToday: DAILY_SPEND_CAP, remaining: 0 };
  }
}

/**
 * Record a cost after an API call completes.
 *
 * @param {number} cost - Cost in USD
 * @param {string} source - What generated this cost
 * @returns {{ totalToday: number, remaining: number, halted: boolean }}
 */
async function recordCost(cost, source = 'unknown') {
  await mkdir(STATE_DIR, { recursive: true, mode: 0o700 });
  const spendFile = getSpendFile();

  let record = { date: new Date().toISOString().split('T')[0], entries: [], total: 0 };
  if (existsSync(spendFile)) {
    try {
      record = JSON.parse(await readFile(spendFile, 'utf-8'));
    } catch {
      // Corrupted — start fresh for this day
    }
  }

  record.entries.push({
    time: new Date().toISOString(),
    cost: parseFloat(cost.toFixed(6)),
    source
  });
  record.total = record.entries.reduce((sum, e) => sum + e.cost, 0);

  await atomicWrite(spendFile, JSON.stringify(record, null, 2));

  const halted = record.total >= DAILY_SPEND_CAP;
  if (halted) {
    console.error(`[GUARDRAIL] Daily spend cap reached — $${record.total.toFixed(4)} of $${DAILY_SPEND_CAP.toFixed(2)}`);
  }

  return { totalToday: record.total, remaining: Math.max(0, DAILY_SPEND_CAP - record.total), halted };
}


// === USAGE PATTERN ===

async function callAgentWithBudget(agentName, prompt) {
  // 1. Check budget BEFORE the API call
  const budget = await checkBudget();
  if (!budget.ok) {
    console.log(`Budget exceeded. $${budget.totalToday.toFixed(4)} spent today. Skipping ${agentName}.`);
    return null;
  }

  // 2. Make the API call
  console.log(`Calling ${agentName}... ($${budget.remaining.toFixed(4)} remaining)`);
  // const response = await llm.generate({ agent: agentName, prompt });
  // const cost = calculateCost(response.usage);
  const cost = 0.03; // placeholder

  // 3. Record the cost AFTER the API call
  const result = await recordCost(cost, `agent:${agentName}`);

  if (result.halted) {
    console.log('Budget cap reached. No more API calls today.');
  }

  return { /* response */ };
}

export { checkBudget, recordCost, atomicWrite };
