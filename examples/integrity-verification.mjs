/**
 * Integrity Verification — Code Example
 *
 * Hash-based verification of agent identity files. Detects unauthorized
 * modification before the agent reaches production.
 *
 * First run establishes baselines. Every subsequent run compares.
 * If a persona file changed and nobody recorded why, that's a governance event.
 *
 * Adapted from the Evoke Engine (evoked.dev).
 */

import { readFile, writeFile, mkdir, rename } from 'fs/promises';
import { existsSync, statSync } from 'fs';
import { createHash } from 'crypto';
import path from 'path';

const STATE_DIR = path.resolve('.state');
const BASELINE_FILE = path.join(STATE_DIR, 'persona-baselines.json');

// --- Atomic Write ---
// Write to temp file, then rename. Prevents corruption if the process
// crashes mid-write. Your baseline file is either the old version or the
// new version — never a half-written mess.
async function atomicWrite(filePath, data) {
  const tmp = `${filePath}.tmp`;
  await writeFile(tmp, data);
  await rename(tmp, filePath);
}

// --- Baseline Management ---

async function loadBaselines() {
  if (!existsSync(BASELINE_FILE)) return {};
  try {
    return JSON.parse(await readFile(BASELINE_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

async function saveBaselines(baselines) {
  await mkdir(STATE_DIR, { recursive: true, mode: 0o700 });
  await atomicWrite(BASELINE_FILE, JSON.stringify(baselines, null, 2));
}

/**
 * Hash a file's content using SHA-256.
 * Truncated to 16 hex characters — enough for change detection,
 * not intended as a security hash.
 *
 * @param {string} content - File content to hash
 * @returns {string} First 16 characters of SHA-256 hex digest
 */
function hashContent(content) {
  return createHash('sha256').update(content).digest('hex').slice(0, 16);
}

/**
 * Verify an agent's persona file against its stored baseline.
 *
 * Three possible outcomes:
 * 1. First run — no baseline exists. Store the hash. Trust on first use.
 * 2. Hash matches — file hasn't changed. Verified.
 * 3. Hash mismatch — file was modified. Flag for review.
 *
 * A mismatch is NOT necessarily an attack. It could be a legitimate edit.
 * But it IS a governance event — someone changed who this agent is,
 * and the system should know.
 *
 * @param {string} agentName - Agent identifier
 * @param {string} filePath - Path to the persona file
 * @returns {{ verified: boolean, firstRun?: boolean, baseline?: string, current?: string }}
 */
async function verifyPersona(agentName, filePath) {
  if (!existsSync(filePath)) {
    throw new Error(`Persona file not found: ${filePath}`);
  }

  const content = await readFile(filePath, 'utf-8');
  const hash = hashContent(content);
  const stat = statSync(filePath);
  const baselines = await loadBaselines();

  // Audit trail — log what was loaded
  console.log(`[AUDIT] Loaded persona: ${filePath} (mtime: ${stat.mtime.toISOString()}, sha256: ${hash}...)`);

  if (!baselines[agentName]) {
    // First invocation — trust on first use, store baseline
    baselines[agentName] = {
      hash,
      established: new Date().toISOString(),
      file: filePath
    };
    await saveBaselines(baselines);
    return { verified: true, firstRun: true };
  }

  if (baselines[agentName].hash !== hash) {
    // Hash mismatch — identity file was modified
    console.warn(
      `[INTEGRITY] Persona hash changed for ${agentName}: ` +
      `baseline=${baselines[agentName].hash}, current=${hash}. ` +
      `File may have been edited since ${baselines[agentName].established}.`
    );
    return {
      verified: false,
      baseline: baselines[agentName].hash,
      current: hash
    };
  }

  return { verified: true };
}

/**
 * Re-establish a baseline after a verified change.
 * Use this when a persona file was intentionally edited and the
 * new version should become the trusted baseline.
 *
 * @param {string} agentName - Agent identifier
 * @param {string} filePath - Path to the persona file
 */
async function rebaseline(agentName, filePath) {
  const content = await readFile(filePath, 'utf-8');
  const hash = hashContent(content);
  const baselines = await loadBaselines();

  baselines[agentName] = {
    hash,
    established: new Date().toISOString(),
    file: filePath,
    previousHash: baselines[agentName]?.hash || null
  };
  await saveBaselines(baselines);
  console.log(`[INTEGRITY] Re-baselined ${agentName}: ${hash}`);
}


// === USAGE PATTERN ===

async function loadAgentWithVerification(agentName) {
  const personaPath = path.join('agents', agentName, 'persona.md');

  // 1. Verify integrity BEFORE using the persona
  const result = await verifyPersona(agentName, personaPath);

  if (result.firstRun) {
    console.log(`First invocation of ${agentName}. Baseline established.`);
  }

  if (!result.verified) {
    // DECISION POINT: What do you do with a modified persona?
    //
    // Option A: Halt — refuse to invoke until reviewed
    //   throw new Error(`Persona integrity check failed for ${agentName}`);
    //
    // Option B: Warn and continue — log the event, proceed with caution
    //   console.warn(`Proceeding with modified persona for ${agentName}`);
    //
    // Option C: Rebaseline automatically — trust the current file
    //   await rebaseline(agentName, personaPath);
    //
    // The right choice depends on your threat model. In our production system,
    // we use Option B — because persona files are legitimately edited during
    // governance reviews, and we'd rather log than block.
    console.warn(`[GOVERNANCE] Persona modified for ${agentName}. Logging and continuing.`);
  }

  // 2. Load the persona
  const persona = await readFile(personaPath, 'utf-8');
  return persona;
}

export { verifyPersona, rebaseline, hashContent, atomicWrite };
