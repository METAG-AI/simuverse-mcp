# simuverse-mcp

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Hosted MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-e9cf8f)](https://api.simuverse.ai/mcp)
[![Docs](https://img.shields.io/badge/docs-simuverse.ai%2Fmcp-0a090d)](https://simuverse.ai/mcp/)
[![Glama MCP Server](https://glama.ai/mcp/servers/METAG-AI/simuverse-mcp/badges/score.svg)](https://glama.ai/mcp/servers/METAG-AI/simuverse-mcp)

<a href="https://glama.ai/mcp/servers/METAG-AI/simuverse-mcp">
  <img width="380" height="200" src="https://glama.ai/mcp/servers/METAG-AI/simuverse-mcp/badge" alt="Simuverse MCP server" />
</a>

**Interview red-flag audits, N=963 STAR answer scoring, live public ATS job imports, and salary counter-offer diagnostics for Claude, Cursor, Windsurf, and AI agents.**

Zero API key required for free diagnostics. Runs `audit_star_answer` 100% locally offline and connects to Simuverse's hosted MCP server (`https://api.simuverse.ai/mcp`) for full Resume-vs-JD and Offer audits.

## Quick Setup

### 1. Hosted Streamable HTTP (Recommended — Zero Install)
**Claude Code:**
```bash
claude mcp add --transport http simuverse https://api.simuverse.ai/mcp
```

**Cursor / Windsurf (`~/.cursor/mcp.json`):**
```json
{
  "mcpServers": {
    "simuverse": {
      "url": "https://api.simuverse.ai/mcp"
    }
  }
}
```

### 2. Local Stdio (`npx`, Node 18+, zero dependencies)
**Claude Desktop (`claude_desktop_config.json`):**
```json
{
  "mcpServers": {
    "simuverse": {
      "command": "npx",
      "args": ["-y", "simuverse-mcp"]
    }
  }
}
```

## Tools Exposed

| Tool | Runs | What it does |
|---|---|---|
| `audit_star_answer` | Offline local (<1ms) | Scores spoken STAR pacing (140 WPM), `"I"` vs `"We"` ownership ratio, numeric proof count, and hedging softeners against Simuverse's [CC BY 4.0 N=963 benchmark](https://simuverse.ai/research/ai-mock-interview-benchmark-2026/). |
| `search_live_jobs` | Hosted ATS / URL | Searches live open postings on official public ATS boards (Stripe, OpenAI, Anthropic, Databricks, Figma, Airbnb, Linear, Notion, etc.) or imports any public HTTPS job posting URL. |
| `audit_resume_vs_jd` | Hosted free audit | Exposes the #1 red-flag gap between your resume and target JD, Hiring Manager Raj's skeptical follow-up question, a rewritten STAR script, and a link to rehearse live by voice. |
| `audit_job_offer` | Hosted free audit | Estimates negotiation upside, flags Red Flag #1 capping compensation, writes a calm verbatim opening counter line, and links to a live voice negotiation with VP David. |

## Pairs Cleanly with Job-Search MCP Servers (e.g. `freehire-mcp`)

1. Find an open role using your job-search MCP (`freehire-mcp` or `simuverse.search_live_jobs`).
2. Ask Claude/Cursor: *"Compare my resume against this JD using `simuverse` and rewrite my weakest story."*
3. Click the returned link to stress-test your answers out loud in a real-time 3-minute AI voice mock interview (free, no sign-up) or unlock the full Battle Pack.

## Try Online on Glama

Browse tools, check quality scores, or test `simuverse-mcp` online without installing using [Glama MCP Server Listing](https://glama.ai/mcp/servers/METAG-AI/simuverse-mcp) and [Glama MCP Inspector](https://glama.ai/mcp/inspector).

## Privacy & License

- Never pass sensitive PII (SSN, phone, address); role title + anonymized resume bullets are all that's needed.
- MIT License — see [LICENSE](LICENSE). Hosted endpoint docs: [https://simuverse.ai/mcp/](https://simuverse.ai/mcp/).
