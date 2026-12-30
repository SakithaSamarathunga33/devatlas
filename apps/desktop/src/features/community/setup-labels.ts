import type { SetupEntry, SetupKind, SetupTool } from "@/types/agent-setups.types";

/** `many` starts a heading; `few` follows a count ("3 MCP servers"). */
export const KIND_LABELS: Record<SetupKind, { one: string; few: string; many: string }> = {
  skill: { one: "skill", few: "skills", many: "Skills" },
  "mcp-server": { one: "MCP server", few: "MCP servers", many: "MCP servers" },
  plugin: { one: "plugin", few: "plugins", many: "Plugins" },
};

export const TOOL_LABELS: Record<SetupTool, string> = {
  "claude-code": "Claude Code",
  codex: "Codex",
};

/** Where an item comes from, as plain text. */
export function sourceLabel(entry: SetupEntry): string {
  const source = entry.source;
  if (source === null) return "No public source: installed from this computer";
  switch (source.type) {
    case "github":
      return `github.com/${source.id}`;
    case "npm":
      return `npm · ${source.id}`;
    case "pypi":
      return `PyPI · ${source.id}`;
  }
}

/** "12 skills · 3 MCP servers · 1 plugin", leaving out kinds with none. */
export function setupCounts(counts: Record<SetupKind, number>): string {
  const parts = (Object.keys(KIND_LABELS) as SetupKind[])
    .filter((kind) => counts[kind] > 0)
    .map((kind) => {
      const count = counts[kind];
      const label = count === 1 ? KIND_LABELS[kind].one : KIND_LABELS[kind].few;
      return `${String(count)} ${label}`;
    });
  return parts.length === 0 ? "Nothing shared" : parts.join(" · ");
}

/** Splits a kind's items into groups that share one source (a repo of skills) and the rest. */
export function bySource(entries: SetupEntry[]): {
  repos: [SetupEntry, ...SetupEntry[]][];
  singles: SetupEntry[];
} {
  const groups = new Map<string, [SetupEntry, ...SetupEntry[]]>();
  for (const entry of entries) {
    const id = entry.source === null ? entry.key : `${entry.source.type}:${entry.source.id}`;
    const group = groups.get(id);
    groups.set(id, group === undefined ? [entry] : [...group, entry]);
  }
  const all = [...groups.values()];
  return {
    repos: all.filter((group) => group.length > 1),
    singles: all.filter((group) => group.length === 1).flat(),
  };
}
