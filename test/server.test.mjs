import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, '../bin/simuverse-mcp.mjs');

test('stdio MCP server handles initialize, tools/list, and offline audit_star_answer', async () => {
  const proc = spawn(process.execPath, [BIN], { stdio: ['pipe', 'pipe', 'pipe'] });
  const lines = [];
  let buf = '';
  proc.stdout.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    let idx;
    while ((idx = buf.indexOf('\n')) >= 0) {
      lines.push(JSON.parse(buf.slice(0, idx)));
      buf = buf.slice(idx + 1);
    }
  });

  const send = (obj) => proc.stdin.write(JSON.stringify(obj) + '\n');
  send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } });
  send({ jsonrpc: '2.0', method: 'notifications/initialized' });
  send({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  send({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'audit_star_answer',
      arguments: { answer_text: 'We kind of helped migrate our team service and it went pretty well.' },
    },
  });
  proc.stdin.end();

  await new Promise((resolve, reject) => {
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`exit ${code}`))));
  });

  assert.equal(lines.length, 3);
  assert.equal(lines[0].result.serverInfo.name, 'simuverse-mcp');
  assert.equal(lines[0].result.serverInfo.version, '1.1.0');
  assert.deepEqual(
    lines[1].result.tools.map((t) => t.name),
    ['arm_live_call_desk', 'audit_star_answer', 'audit_resume_vs_jd', 'audit_job_offer', 'search_live_jobs']
  );
  assert.equal(lines[2].result.isError, false);
  assert.equal(lines[2].result.structuredContent.passed, false);
  assert.ok(lines[2].result.structuredContent.flags.some((f) => f.includes('OWNERSHIP_RISK')));
});
