# DevScout 🔍

**Ethereum open-source intelligence agent** — built with [ElizaOS v2](https://elizaos.ai) and powered by [Nosana](https://nosana.io) decentralised GPU compute.

DevScout helps developers find high-quality contribution opportunities across major Ethereum protocol clients, reports live chain health, and explains GitHub issues with difficulty estimates.

---

## What DevScout Can Do

### 1. Scan for Contribution-Ready Issues
DevScout searches 5 major Ethereum repositories for `good first issue` and `help wanted` tickets:

| Repository | Language | Client Type |
|---|---|---|
| [ChainSafe/lodestar](https://github.com/ChainSafe/lodestar) | TypeScript | Consensus |
| [sigp/lighthouse](https://github.com/sigp/lighthouse) | Rust | Consensus |
| [alloy-rs/alloy](https://github.com/alloy-rs/alloy) | Rust | Libraries |
| [paradigmxyz/reth](https://github.com/paradigmxyz/reth) | Rust | Execution |
| [ethereum/go-ethereum](https://github.com/ethereum/go-ethereum) | Go | Execution |

Filter by language: *"Show me Rust issues"* or *"Find TypeScript good first issues"*

### 2. Live Ethereum Network Status
```
Gas Price: 12.34 Gwei
Beacon Epoch: 321,456
Participation Rate: 99.2%
```
Sourced from `ethereum.publicnode.com` and `beaconcha.in`.

### 3. Issue Summariser
Paste any GitHub issue URL and DevScout will:
- Summarise the problem in plain language
- Estimate difficulty (beginner / intermediate / advanced)
- Suggest how to approach the fix

---

## Quick Start

### Prerequisites
- [Bun](https://bun.sh) runtime
- [ElizaOS CLI](https://elizaos.ai/docs/cli): `npm install -g @elizaos/cli`
- A [Nosana](https://nosana.io) API key (for Qwen3.5 inference)
- GitHub Personal Access Token (optional, for higher rate limits)

### Setup

```bash
git clone https://github.com/TechFusionData/eth-devscout.git
cd eth-devscout
bun install
cp .env.example .env
# Edit .env with your Nosana API key and GitHub token
```

### Run

```bash
bun run start
# or for development with hot reload:
bun run dev
```

---

## Architecture

```
User message
    │
    ▼
ElizaOS Runtime
    │
    ├─► chainContextProvider  (injects live gas price into every message)
    │
    ├─► SCAN_ETH_ISSUES       (GitHub Search API → 5 repos, optional lang filter)
    ├─► GET_CHAIN_STATUS       (eth_gasPrice RPC + beaconcha.in API)
    └─► SUMMARIZE_ISSUE        (GitHub Issues API → plain-language summary)
```

All inference runs on **Nosana's decentralised GPU network** using `Qwen3.5-27B-AWQ-4bit`.

---

## Tech Stack

- **ElizaOS v2** — agent framework
- **Nosana** — decentralised GPU inference (Qwen3.5-27B-AWQ-4bit)
- **GitHub REST API v3** — issue discovery
- **ethereum.publicnode.com** — free Ethereum RPC
- **beaconcha.in** — beacon chain explorer API
- **TypeScript** — type-safe plugin code
- **Bun** — fast JS runtime

---

## Nosana Builders Challenge

This agent is submitted to the [Nosana Builders Challenge](https://earn.superteam.fun/listing/nosana-builders-challenge) — *Build an ElizaOS v2 AI agent that runs on Nosana's GPU network.*

The challenge rewards agents that demonstrate:
- ✅ Real utility (contribution discovery for Ethereum developers)
- ✅ Live data integration (chain status, GitHub API)
- ✅ ElizaOS v2 plugin architecture
- ✅ Deployment on Nosana GPU infrastructure

---

## License

MIT © TechFusionData
