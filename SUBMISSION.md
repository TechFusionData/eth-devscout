# Nosana Builders Challenge — Submission Materials

## Superteam Earn Submission Fields

**Project Name:** DevScout

**One-liner:**
Ethereum open-source intelligence agent — finds contributor-friendly issues across Lodestar, Lighthouse, alloy-rs, reth, and Geth in real time.

**Description (for submission form):**
DevScout is an ElizaOS v2 AI agent that lowers the barrier to Ethereum protocol contributions. It scans 5 major Ethereum client repositories for `good first issue` and `help wanted` tickets, reports live chain health (gas price, beacon epoch, participation rate), and summarises any GitHub issue with a difficulty estimate and approach hints. All inference runs on Nosana's decentralised GPU network using Qwen3.5-27B-AWQ-4bit. Built with the full ElizaOS v2 plugin architecture: 3 actions, 1 live provider, and a custom character configuration.

**GitHub Repository (fork of agent-challenge, elizaos-challenge branch):**
https://github.com/TechFusionData/agent-challenge/tree/elizaos-challenge

**Live Deployment URL:**
[ADD NOSANA DEPLOYMENT URL HERE]

**Demo Video URL:**
[ADD VIDEO URL HERE — keep under 60 seconds]

**Tech Stack:**
ElizaOS v2 · Nosana GPU (Qwen3.5-27B-AWQ-4bit) · TypeScript · GitHub REST API v3 · ethereum.publicnode.com · beaconcha.in

---

## Social Media Post (Twitter/X)

> 🔍 Just shipped DevScout — an @ElizaOS AI agent that finds @ethereum protocol contribution opportunities across Lodestar, Lighthouse, alloy-rs, reth, and Geth.
>
> Ask it "find me Rust issues" and it searches GitHub in real time. Live gas price in every message. Deployed on @nosana_io GPU infra.
>
> Built for the Nosana Builders Challenge 🏗️
>
> 👉 github.com/TechFusionData/eth-devscout
> [DEPLOYMENT URL]

---

## Farcaster Post (280 chars)

> DevScout — Ethereum OS intelligence agent on @nosana GPU 🔍
> Scans Lodestar/Lighthouse/alloy-rs/reth/Geth for good-first-issues, live gas price, issue summaries.
> Built with ElizaOS v2 for the Nosana Builders Challenge.
> github.com/TechFusionData/eth-devscout

---

## Key Talking Points for Demo Video (< 60 seconds)

1. (0-5s) "DevScout is an Ethereum contribution discovery agent — it runs on Nosana's GPU network."
2. (5-20s) Ask: "Find me good first issues in Ethereum clients" → show scan results across 5 repos
3. (20-35s) Ask: "Show me Rust issues only" → filtered results for Lighthouse/alloy-rs/reth
4. (35-50s) Ask: "What's the current gas price?" → live chain status
5. (50-60s) Paste a GitHub issue URL → show difficulty estimate + summary
6. End card: GitHub URL + Nosana deployment URL

**Screen recording tools:** QuickTime (Mac) or OBS. Keep it to 1 take, no music needed.

---

## Checklist Before Submitting

- [ ] Nosana GPU credits received (pending — see Discord outreach below)
- [ ] Agent deployed to Nosana (get deployment URL)
- [ ] Demo video recorded and uploaded (YouTube unlisted or Loom)
- [ ] Post on Twitter/X and copy the post URL
- [ ] Star these repos on GitHub: agent-challenge, nosana-programs, nosana-kit, nosana-cli
- [ ] Submit at earn.superteam.fun before **April 14, 2026** (form only asks for video link)

---

## Nosana Discord — Credit Request Message

Post this in the **#builders-challenge** or **#support** channel at nosana.com/discord:

> Hi team 👋 I'm participating in the ElizaOS Builders Challenge and have submitted the credits form at nosana.com/builders-credits twice (email: techfusioncontent@gmail.com, repo: https://github.com/TechFusionData/agent-challenge) but haven't received any confirmation email or credits on deploy.nosana.com after 24h. The account shows $0.00. Could you manually credit the account or check what's happening? Happy to share any other details needed. Thanks!

**Discord invite:** https://nosana.com/discord  
**Contact POC:** @djmbritt (David Britt, listed on Superteam Earn as the challenge contact)

---

## Superteam Earn Submission Note

The submission form at earn.superteam.fun **only has one field: "Link to Video"**.
Everything else (GitHub, deployment URL, description, social post) should be visible
in the video itself or its description. Make sure the video shows:
- The live Nosana deployment URL in the browser
- A GitHub link to TechFusionData/agent-challenge on elizaos-challenge branch
- The agent actually responding to at least one scan query
