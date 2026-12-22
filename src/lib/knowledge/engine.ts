import "server-only";

/**
 * Seam for Campfire's Knowledge Engine — the self-hosted "second brain" data
 * engine (a VPS running a local model, vector store and retrieval API). It is
 * NOT built yet; this file is the contract the rest of Hub codes against, so the
 * live engine can be slotted in later without changing any caller.
 *
 * Two rules hold here, the same as everywhere else in Hub:
 *
 *  1. Server-side only. The engine's base URL and key never reach the browser.
 *     Hub calls the engine from Server Components / route handlers, the way it
 *     will call CreatorLab. The browser only ever sees the result.
 *
 *  2. Account-scoped. Every call takes an `accountId`, and the caller must have
 *     checked the signed-in person can access that account first (requirePage /
 *     requirePermission + can_access_account in RLS). The engine is a shared
 *     store; isolation is Hub's job on the way in, exactly as for the database.
 *
 * To make it live: implement `createKnowledgeEngine()` to POST to the VPS using
 * `knowledgeEngineConfig()`, keep the method signatures, and delete the "not
 * configured" guard. Nothing that calls `getKnowledgeEngine()` has to change.
 */

export type KnowledgeConfig = {
  baseUrl: string;
  apiKey: string;
};

/** A single retrieved passage, with where it came from. */
export type KnowledgeHit = {
  id: string;
  title: string;
  snippet: string;
  source: string;
  score: number;
};

export type KnowledgeSearch = {
  accountId: string;
  query: string;
  limit?: number;
};

/** What Hub asks of the engine. Add methods here as the engine grows. */
export type KnowledgeEngine = {
  /** Retrieval for an account's own corpus. Results are already account-scoped. */
  search(input: KnowledgeSearch): Promise<KnowledgeHit[]>;
  /** Is the engine reachable and configured? For the Integrations status row. */
  health(): Promise<{ ok: boolean; detail: string }>;
};

/**
 * Read the engine's config at call time (not import time), so builds and pages
 * that never touch it don't need the values. Returns null when unset.
 */
export function knowledgeEngineConfig(): KnowledgeConfig | null {
  const baseUrl = process.env.KNOWLEDGE_ENGINE_URL;
  const apiKey = process.env.KNOWLEDGE_ENGINE_API_KEY;
  if (!baseUrl || !apiKey) return null;
  return { baseUrl, apiKey };
}

export function isKnowledgeEngineConfigured(): boolean {
  return knowledgeEngineConfig() !== null;
}

/**
 * Get the engine. Until the VPS exists, every method throws a clear error, so a
 * caller fails loudly in development rather than returning fake data. When you
 * wire the real engine, build it from `cfg` here and return it.
 */
export function getKnowledgeEngine(): KnowledgeEngine {
  const cfg = knowledgeEngineConfig();
  if (!cfg) {
    const notReady = (): never => {
      throw new Error(
        "Knowledge Engine is not configured. Set KNOWLEDGE_ENGINE_URL and " +
          "KNOWLEDGE_ENGINE_API_KEY, then implement createKnowledgeEngine() in " +
          "src/lib/knowledge/engine.ts. See HANDOVER.md → Knowledge Engine.",
      );
    };
    return { search: notReady, health: notReady };
  }
  return createKnowledgeEngine(cfg);
}

/**
 * The live client. Stubbed until the VPS is built. Implement with fetch():
 *
 *   const res = await fetch(`${cfg.baseUrl}/search`, {
 *     method: "POST",
 *     headers: { authorization: `Bearer ${cfg.apiKey}`, "content-type": "application/json" },
 *     body: JSON.stringify({ account_id: input.accountId, query: input.query, limit: input.limit ?? 8 }),
 *   });
 *
 * Send `account_id` on every request so the engine can enforce its own scope as
 * a second line, the way the database's RLS backs up the app's checks.
 */
function createKnowledgeEngine(cfg: KnowledgeConfig): KnowledgeEngine {
  const notBuilt = (): never => {
    throw new Error(
      `Knowledge Engine (${cfg.baseUrl}) is configured but its client isn't built yet. ` +
        "Fill in createKnowledgeEngine() in src/lib/knowledge/engine.ts.",
    );
  };
  return { search: notBuilt, health: notBuilt };
}
