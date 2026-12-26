#!/usr/bin/env node
/**
 * simuverse-mcp — Zero-dependency MCP stdio server for Claude Desktop, Cursor & AI agents.
 *
 * - Runs `audit_star_answer` 100% locally offline against Simuverse's N=963 CC BY 4.0 benchmark.
 * - Bridges `audit_resume_vs_jd`, `audit_job_offer`, and `search_live_jobs` to the hosted
 *   Streamable HTTP endpoint (`https://api.simuverse.ai/mcp` or `SIMUVERSE_MCP_URL`).
 */
import readline from 'node:readline';

const REMOTE_URL = process.env.SIMUVERSE_MCP_URL || 'https://api.simuverse.ai/mcp';
const PROTOCOL_VERSION = '2025-03-26';
const SERVER_INFO = { name: 'simuverse-mcp', version: '1.1.0' };
const INSTRUCTIONS =
  'Simuverse helps candidates and founders win high-stakes calls. ' +
  'Use arm_live_call_desk to turn any raw offer email, JD, rent hike, or investor note into an armed Silent Desk Mode dossier + 24h private https://simuverse.ai/drop/?code= QR link (1st full 60-min call free), ' +
  'audit_star_answer offline to check pacing/ownership/metrics, search_live_jobs to fetch public ATS postings or import a job URL, ' +
  'audit_resume_vs_jd to expose the #1 rejection trap with a spoken STAR rewrite, and audit_job_offer to expose comp leverage leaks.';

const TOOLS = [
  {
    name: 'arm_live_call_desk',
    description:
      'Turn any raw job offer, recruiter email, JD, rent hike, or investor note into an armed Live Desk Mode dossier + 24h private https://simuverse.ai/drop/?code=... QR link for browser or screen-share-proof iPhone OLED teleprompter (1st full 60-min call free).',
    inputSchema: {
      type: 'object',
      properties: {
        raw_text: { type: 'string', description: 'Raw offer email, JD, pitch note, or call context (no sensitive PII needed).' },
        language: { type: 'string', description: 'en, zh, ja, ko, or es (default en).' },
      },
      required: ['raw_text'],
      additionalProperties: false,
    },
  },
  {
    name: 'audit_star_answer',
    description:
      'Score a spoken behavioral STAR interview answer offline against Simuverse N=963 benchmark (140-WPM duration, I vs We ownership, numeric proof, hedging).',
    inputSchema: {
      type: 'object',
      properties: {
        answer_text: { type: 'string', description: 'Spoken or drafted behavioral interview answer.' },
      },
      required: ['answer_text'],
      additionalProperties: false,
    },
  },
  {
    name: 'audit_resume_vs_jd',
    description:
      'Compare resume bullets against a target job description to expose Trap #1, Hiring Manager Raj follow-up question, and a tailored spoken STAR rewrite.',
    inputSchema: {
      type: 'object',
      properties: {
        role: { type: 'string', description: 'Target role title.' },
        company: { type: 'string', description: 'Target company (optional).' },
        job_description: { type: 'string', description: 'Job description requirements.' },
        resume_summary: { type: 'string', description: 'Resume bullets or background (no PII needed).' },
        biggest_worry: { type: 'string', description: 'Optional gap or question you worry about.' },
        language: { type: 'string', description: 'en, zh, ja, ko, or es (default en).' },
      },
      required: ['role'],
      additionalProperties: false,
    },
  },
  {
    name: 'audit_job_offer',
    description:
      'Audit a job offer or salary raise to expose Red Flag #1 capping compensation, estimate upside, and generate a calm verbatim opening counter line.',
    inputSchema: {
      type: 'object',
      properties: {
        role: { type: 'string', description: 'Role and level.' },
        company: { type: 'string', description: 'Company or stage (optional).' },
        situation: { type: 'string', enum: ['job_offer', 'annual_raise', 'severance'] },
        current_offer: { type: 'string', description: 'Current offer or compensation numbers.' },
        target_ask: { type: 'string', description: 'Target compensation ask.' },
        leverage: { type: 'string', description: 'Competing offers, unvested equity/bonus, or scope proof.' },
        deadline: { type: 'string', description: 'Decision deadline (optional).' },
        language: { type: 'string', description: 'en, zh, ja, ko, or es (default en).' },
      },
      required: ['role', 'current_offer'],
      additionalProperties: false,
    },
  },
  {
    name: 'search_live_jobs',
    description:
      'Search live open roles from public ATS boards (Stripe, OpenAI, Anthropic, Databricks, Figma, Airbnb, Linear, Notion, etc.), fetch full JD by job_ref, or import a public HTTPS job URL.',
    inputSchema: {
      type: 'object',
      properties: {
        company: { type: 'string', description: 'Company key, e.g. stripe, openai, anthropic, figma.' },
        query: { type: 'string', description: 'Role keyword, e.g. Backend Engineer.' },
        job_ref: { type: 'string', description: 'job_ref from a prior search to load the full JD.' },
        url: { type: 'string', description: 'Public HTTPS job posting URL to import.' },
        limit: { type: 'integer', minimum: 1, maximum: 15 },
      },
      additionalProperties: false,
    },
  },
];

export function auditStarAnswerOffline(answerText) {
  const cleaned = String(answerText || '').trim();
  if (cleaned.length < 8) {
    throw new Error('answer_text must be at least 8 characters');
  }
  const words = cleaned.match(/[A-Za-z0-9'%$-]+/g) || [];
  const wc = words.length;
  const secs = Math.round(wc / 2.33);
  const iCnt = (cleaned.match(/\b(i|my|me|i'd|i've|i'm|myself)\b/gi) || []).length;
  const weCnt = (cleaned.match(/\b(we|our|us|we're|we've|ourselves)\b/gi) || []).length;
  const nums = cleaned.match(/\d[\d.,%$kKmMbB]*/g) || [];
  const hedgeMatches = cleaned.match(/\b(kind of|sort of|maybe|basically|probably|just|pretty|hopefully|i guess|um|uh)\b/gi) || [];
  const hedges = [...new Set(hedgeMatches.map((h) => h.toLowerCase()))].sort();

  const flags = [];
  if (iCnt <= weCnt) {
    flags.push("OWNERSHIP_RISK: 'We' >= 'I' (50.7% of live mock interviews lose leverage on unclear individual ownership).");
  }
  if (!nums.length) {
    flags.push('MISSING_NUMBERS: Zero concrete numeric proof points (40.4% of English answers omit all numbers).');
  }
  if (secs > 75) {
    flags.push(`RAMBLE_RISK: ~${secs}s at 140 WPM (target 35-65s before the interviewer's follow-up).`);
  } else if (secs < 25) {
    flags.push(`UNDER_EXPLAINED: ~${secs}s at 140 WPM (add one rejected tradeoff or measurable result).`);
  }
  if (hedges.length) {
    flags.push(`HEDGING_FOUND: ${hedges.join(', ')} (23.6% of transcripts audibly soften claims).`);
  }

  return {
    words: wc,
    estimated_seconds_140wpm: secs,
    i_count: iCnt,
    we_count: weCnt,
    numeric_proof_count: nums.length,
    hedges,
    passed: flags.length === 0,
    flags: flags.length ? flags : ['PASS: Strong individual ownership, concrete metrics, and crisp spoken pacing.'],
    practice_live_voice_url: 'https://simuverse.ai/v2/try/?ex=interview&utm_source=mcp_stdio&utm_medium=star_audit',
    arm_live_desk_url: 'https://simuverse.ai/drop/?utm_source=mcp_stdio&scene=interview',
    benchmark_url: 'https://simuverse.ai/research/ai-mock-interview-benchmark-2026/',
  };
}

async function forwardRemote(payload) {
  const resp = await fetch(REMOTE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'simuverse-mcp-stdio/1.1.0',
    },
    body: JSON.stringify(payload),
  });
  const text = await resp.text();
  if (!text) return null;
  return JSON.parse(text);
}

export async function handleRequest(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return { jsonrpc: '2.0', id: msg?.id ?? null, error: { code: -32600, message: 'Invalid Request' } };
  }
  const { id, method, params = {} } = msg;
  if (method.startsWith('notifications/') || (id === undefined && method === 'initialized')) {
    return null;
  }
  if (method === 'initialize') {
    const reqVer = String(params?.protocolVersion || PROTOCOL_VERSION);
    const negotiated = reqVer === '2024-11-05' || reqVer === '2025-03-26' ? reqVer : PROTOCOL_VERSION;
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: negotiated,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      },
    };
  }
  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }
  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
  }
  if (method === 'tools/call') {
    const toolName = String(params?.name || '');
    const args = params?.arguments && typeof params.arguments === 'object' ? params.arguments : {};
    if (toolName === 'audit_star_answer') {
      try {
        const res = auditStarAnswerOffline(args.answer_text);
        const text = [
          `STAR Benchmark Audit (${res.passed ? 'PASS' : 'NEEDS WORK'}):`,
          `- Length: ${res.words} words (~${res.estimated_seconds_140wpm}s at 140 WPM)`,
          `- Ownership ratio: ${res.i_count} 'I' vs. ${res.we_count} 'We' | Numeric proofs: ${res.numeric_proof_count}`,
          ...res.flags.map((f) => `- ${f}`),
          `- Practice live voice pushback (3 min free): ${res.practice_live_voice_url}`,
          `- Arm Silent iPhone Desk Mode for your real Zoom/Meet call (1st 60-min call free): ${res.arm_live_desk_url}`,
        ].join('\n');
        return {
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text }], structuredContent: res, isError: false },
        };
      } catch (err) {
        return {
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text: `Validation error: ${err.message}` }], isError: true },
        };
      }
    }
    try {
      return await forwardRemote(msg);
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: `Simuverse API unreachable: ${err.message}` }],
          isError: true,
        },
      };
    }
  }
  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
}

function startStdio() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n');
      return;
    }
    const out = await handleRequest(parsed);
    if (out !== null && out !== undefined) {
      process.stdout.write(JSON.stringify(out) + '\n');
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startStdio();
}
