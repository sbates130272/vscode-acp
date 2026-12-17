import * as vscode from 'vscode';

/**
 * Configuration for a single ACP agent.
 */
export interface AgentConfigEntry {
  /** NPX package to run (e.g., "@anthropic-ai/claude-code@latest") */
  command: string;
  /** Command-line arguments */
  args?: string[];
  /** Environment variables */
  env?: Record<string, string>;
  /** Display name */
  displayName?: string;
}

/**
 * Read agent configurations from VS Code settings.
 * Returns a map of agent name → config.
 *
 * VS Code merges user settings over the package.json defaults per key, so
 * built-in agents cannot be deleted from settings alone. Agents named in
 * the `acp.hiddenAgents` setting are filtered out here instead, which lets
 * users trim the default list down to the agents they actually use.
 */
export function getAgentConfigs(): Record<string, AgentConfigEntry> {
  const config = vscode.workspace.getConfiguration('acp');
  const agents = config.get<Record<string, AgentConfigEntry>>('agents', {});
  const hidden = config.get<string[]>('hiddenAgents', []);
  if (hidden.length === 0) {
    return agents;
  }
  const hiddenSet = new Set(hidden);
  return Object.fromEntries(
    Object.entries(agents).filter(([name]) => !hiddenSet.has(name)),
  );
}

/**
 * Get the list of agent names available.
 */
export function getAgentNames(): string[] {
  return Object.keys(getAgentConfigs());
}

/**
 * Get a specific agent config by name.
 */
export function getAgentConfig(name: string): AgentConfigEntry | undefined {
  return getAgentConfigs()[name];
}
