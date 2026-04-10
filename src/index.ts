import {
  type Plugin,
  type Action,
  type Provider,
  type IAgentRuntime,
  type Memory,
  type State,
  type HandlerCallback,
  type ProviderResult,
  type ActionExample,
  type Content,
} from "@elizaos/core";

// ─── Configuration ────────────────────────────────────────────────────────────

const ETH_REPOS = [
  { owner: "ChainSafe",   repo: "lodestar",    lang: "TypeScript", label: "Lodestar"   },
  { owner: "sigp",        repo: "lighthouse",  lang: "Rust",       label: "Lighthouse" },
  { owner: "alloy-rs",    repo: "alloy",       lang: "Rust",       label: "alloy-rs"   },
  { owner: "paradigmxyz", repo: "reth",        lang: "Rust",       label: "reth"       },
  { owner: "ethereum",    repo: "go-ethereum", lang: "Go",         label: "Geth"       },
];

const GH_TOKEN = process.env.GITHUB_TOKEN ?? "";
const GH_HEADERS: Record<string, string> = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  ...(GH_TOKEN ? { Authorization: `Bearer ${GH_TOKEN}` } : {}),
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function ghFetch(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: GH_HEADERS });
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${url}`);
  return res.json();
}

function detectLangFilter(text: string): string | null {
  if (/\brust\b/i.test(text)) return "Rust";
  if (/\btypescript\b|\bts\b/i.test(text)) return "TypeScript";
  if (/\bgo\b|\bgolang\b/i.test(text)) return "Go";
  return null;
}

interface GhIssue {
  number: number;
  title: string;
  html_url: string;
  labels: Array<{ name: string }>;
  comments: number;
  created_at: string;
}

// ─── Action: SCAN_ETH_ISSUES ─────────────────────────────────────────────────

const scanIssuesAction: Action = {
  name: "SCAN_ETH_ISSUES",
  similes: [
    "FIND_ISSUES", "SEARCH_ISSUES", "GOOD_FIRST_ISSUE",
    "ETHEREUM_ISSUES", "OPEN_SOURCE_ISSUES", "FIND_BOUNTIES",
  ],
  description:
    "Scans major Ethereum client repositories (Lodestar, Lighthouse, alloy-rs, reth, Geth) " +
    "for open good-first-issue and help-wanted issues. Optionally filter by language (Rust, TypeScript, Go).",

  validate: async (_runtime: IAgentRuntime, _message: Memory): Promise<boolean> => true,

  handler: async (
    _runtime: IAgentRuntime,
    message: Memory,
    _state: State | undefined,
    _options: Record<string, unknown>,
    callback: HandlerCallback
  ): Promise<boolean> => {
    const text = (message.content as Content).text ?? "";
    const langFilter = detectLangFilter(text);

    const repos = langFilter
      ? ETH_REPOS.filter((r) => r.lang === langFilter)
      : ETH_REPOS;

    const lines: string[] = [
      `🔍 Scanning ${repos.length} Ethereum repo(s)${langFilter ? ` (${langFilter} only)` : ""}...\n`,
    ];

    for (const { owner, repo, label } of repos) {
      try {
        const q = encodeURIComponent(
          `repo:${owner}/${repo} state:open label:"good first issue","help wanted"`
        );
        const url = `https://api.github.com/search/issues?q=${q}&per_page=5&sort=created&order=desc`;
        const data = (await ghFetch(url)) as { items: GhIssue[]; total_count: number };

        lines.push(`**${label}** (${data.total_count} open)`);
        if (data.items.length === 0) {
          lines.push("  No recent issues found.\n");
          continue;
        }
        for (const issue of data.items.slice(0, 5)) {
          const age = Math.floor(
            (Date.now() - new Date(issue.created_at).getTime()) / 86_400_000
          );
          const tags = issue.labels.map((l) => l.name).join(", ");
          lines.push(`  #${issue.number}: ${issue.title}`);
          lines.push(`    📎 ${issue.html_url}`);
          lines.push(`    🏷️  ${tags} | 💬 ${issue.comments} comments | 📅 ${age}d ago`);
        }
        lines.push("");
      } catch (err) {
        lines.push(`  ⚠️ ${label}: ${(err as Error).message}\n`);
      }
    }

    lines.push(
      "💡 Ask me to summarize any specific issue, or ask for chain status."
    );

    await callback({ text: lines.join("\n") });
    return true;
  },

  examples: [
    [
      {
        name: "user",
        content: { text: "Find me some good first issues in Ethereum clients" } as Content,
      },
      {
        name: "DevScout",
        content: {
          text: "🔍 Scanning 5 Ethereum repos...\n\n**Lodestar** (3 open)\n  #5801: Fix typo in beacon API docs\n  ...",
        } as Content,
      },
    ],
    [
      {
        name: "user",
        content: { text: "Show me Rust issues I can contribute to" } as Content,
      },
      {
        name: "DevScout",
        content: {
          text: "🔍 Scanning 3 Ethereum repo(s) (Rust only)...\n\n**Lighthouse** (2 open)\n  ...",
        } as Content,
      },
    ],
  ] as ActionExample[][],
};

// ─── Action: GET_CHAIN_STATUS ─────────────────────────────────────────────────

const chainStatusAction: Action = {
  name: "GET_CHAIN_STATUS",
  similes: [
    "CHAIN_STATUS", "GAS_PRICE", "NETWORK_STATUS",
    "ETH_STATUS", "BEACON_STATUS", "ETHEREUM_HEALTH",
  ],
  description:
    "Returns live Ethereum network status: current gas price from the execution layer " +
    "and the latest beacon chain epoch/participation rate.",

  validate: async (_runtime: IAgentRuntime, _message: Memory): Promise<boolean> => true,

  handler: async (
    _runtime: IAgentRuntime,
    _message: Memory,
    _state: State | undefined,
    _options: Record<string, unknown>,
    callback: HandlerCallback
  ): Promise<boolean> => {
    const lines: string[] = ["⛓️ **Ethereum Network Status**\n"];

    // Execution layer — gas price
    try {
      const body = JSON.stringify({
        jsonrpc: "2.0",
        method: "eth_gasPrice",
        params: [],
        id: 1,
      });
      const res = await fetch("https://ethereum.publicnode.com", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      const json = (await res.json()) as { result: string };
      const gwei = Number(BigInt(json.result)) / 1e9;
      lines.push(`**Gas Price:** ${gwei.toFixed(2)} Gwei`);
    } catch (err) {
      lines.push(`Gas Price: ⚠️ ${(err as Error).message}`);
    }

    // Consensus layer — beacon epoch
    try {
      const data = (await fetch("https://beaconcha.in/api/v1/epoch/latest").then((r) =>
        r.json()
      )) as { data: { epoch: number; globalparticipationrate: number } };
      const { epoch, globalparticipationrate } = data.data;
      const pct = (globalparticipationrate * 100).toFixed(1);
      lines.push(`**Beacon Epoch:** ${epoch}`);
      lines.push(`**Participation Rate:** ${pct}%`);
    } catch (err) {
      lines.push(`Beacon: ⚠️ ${(err as Error).message}`);
    }

    lines.push("\n_Data sourced from ethereum.publicnode.com & beaconcha.in_");

    await callback({ text: lines.join("\n") });
    return true;
  },

  examples: [
    [
      {
        name: "user",
        content: { text: "What's the current Ethereum gas price?" } as Content,
      },
      {
        name: "DevScout",
        content: {
          text: "⛓️ **Ethereum Network Status**\n\n**Gas Price:** 12.34 Gwei\n**Beacon Epoch:** 321456\n**Participation Rate:** 99.2%",
        } as Content,
      },
    ],
  ] as ActionExample[][],
};

// ─── Action: SUMMARIZE_ISSUE ──────────────────────────────────────────────────

const summarizeIssueAction: Action = {
  name: "SUMMARIZE_ISSUE",
  similes: [
    "SUMMARIZE", "EXPLAIN_ISSUE", "ISSUE_DETAILS",
    "WHAT_IS_THIS_ISSUE", "DESCRIBE_ISSUE",
  ],
  description:
    "Fetches and summarises a GitHub issue from any Ethereum repository. " +
    "Provide a GitHub issue URL (e.g. github.com/sigp/lighthouse/issues/1234) and DevScout " +
    "will explain the problem, difficulty, and suggest how to approach it.",

  validate: async (_runtime: IAgentRuntime, message: Memory): Promise<boolean> => {
    const text = (message.content as Content).text ?? "";
    return /github\.com\/.+\/issues\/\d+/.test(text);
  },

  handler: async (
    _runtime: IAgentRuntime,
    message: Memory,
    _state: State | undefined,
    _options: Record<string, unknown>,
    callback: HandlerCallback
  ): Promise<boolean> => {
    const text = (message.content as Content).text ?? "";
    const match = text.match(/github\.com\/([^/]+)\/([^/]+)\/issues\/(\d+)/);
    if (!match) {
      await callback({ text: "❌ Please include a GitHub issue URL like `github.com/owner/repo/issues/123`." });
      return false;
    }

    const [, owner, repo, num] = match;
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/issues/${num}`;

    try {
      const issue = (await ghFetch(apiUrl)) as {
        title: string;
        body: string | null;
        labels: Array<{ name: string }>;
        comments: number;
        html_url: string;
        created_at: string;
      };

      const body = (issue.body ?? "No description provided.").slice(0, 1200);
      const tags = issue.labels.map((l) => l.name).join(", ") || "none";
      const age = Math.floor((Date.now() - new Date(issue.created_at).getTime()) / 86_400_000);

      // Simple difficulty heuristic
      const difficulty =
        tags.includes("good first issue")
          ? "🟢 Beginner-friendly"
          : tags.includes("help wanted")
          ? "🟡 Intermediate"
          : "🔴 Advanced";

      const summary = [
        `📋 **${issue.title}**`,
        `🔗 ${issue.html_url}`,
        `🏷️  Labels: ${tags}`,
        `💬 Comments: ${issue.comments} | 📅 Opened: ${age}d ago`,
        `⚡ Difficulty: ${difficulty}`,
        "",
        "**Description:**",
        body.length >= 1200 ? body + "\n_(truncated)_" : body,
        "",
        "**Getting started:** Clone the repo, search for the relevant code mentioned in the issue, and read existing tests to understand the expected behaviour.",
      ].join("\n");

      await callback({ text: summary });
      return true;
    } catch (err) {
      await callback({ text: `❌ Could not fetch issue: ${(err as Error).message}` });
      return false;
    }
  },

  examples: [
    [
      {
        name: "user",
        content: {
          text: "Can you summarize https://github.com/sigp/lighthouse/issues/7000?",
        } as Content,
      },
      {
        name: "DevScout",
        content: {
          text: "📋 **Fix validator metrics reporting**\n🔗 https://github.com/sigp/lighthouse/issues/7000\n...",
        } as Content,
      },
    ],
  ] as ActionExample[][],
};

// ─── Provider: Live Chain Context ─────────────────────────────────────────────

const chainContextProvider: Provider = {
  get: async (
    _runtime: IAgentRuntime,
    _message: Memory,
    _state?: State
  ): Promise<ProviderResult> => {
    try {
      const body = JSON.stringify({
        jsonrpc: "2.0",
        method: "eth_gasPrice",
        params: [],
        id: 1,
      });
      const res = await fetch("https://ethereum.publicnode.com", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      const json = (await res.json()) as { result: string };
      const gwei = Number(BigInt(json.result)) / 1e9;
      return {
        text: `Current Ethereum gas price: ${gwei.toFixed(2)} Gwei.`,
        values: { currentGasGwei: gwei },
      };
    } catch {
      return { text: "Ethereum gas price: unavailable." };
    }
  },
};

// ─── Plugin Export ────────────────────────────────────────────────────────────

export const devScoutPlugin: Plugin = {
  name: "devscout",
  description:
    "DevScout — Ethereum open-source intelligence agent. " +
    "Scans Ethereum client repos for contributor-friendly issues, " +
    "reports live chain status, and summarises GitHub issues.",
  actions: [scanIssuesAction, chainStatusAction, summarizeIssueAction],
  providers: [chainContextProvider],
};

export default devScoutPlugin;
