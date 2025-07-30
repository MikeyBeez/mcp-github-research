# mcp-github-research

## Configuration for Claude Desktop

Add this to your Claude Desktop configuration file:

### macOS/Linux: `~/Library/Application Support/Claude/claude_desktop_config.json`
### Windows: `%APPDATA%/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "mcp-github-research": {
      "command": "node",
      "args": ["/Users/bard/Code/mcp-github-research/src/index.js"],
      "env": {
        "GITHUB_TOKEN": "your_github_token_here_optional"
      }
    }
  }
}
```

### If you already have other MCP servers configured:

```json
{
  "mcpServers": {
    "existing-server": {
      "command": "...",
      "args": ["..."]
    },
    "mcp-github-research": {
      "command": "node", 
      "args": ["/Users/bard/Code/mcp-github-research/src/index.js"],
      "env": {
        "GITHUB_TOKEN": "your_github_token_here_optional"
      }
    }
  }
}
```

## GitHub Token (Optional but Recommended)

For higher rate limits and access to private repositories, create a GitHub token:

1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate new token (classic)
3. Select scopes: `repo` (for private repos) or `public_repo` (for public only)
4. Copy the token and add it to the `env` section above

Without a token, you'll have lower rate limits but can still access public repositories.

## Available Tools

1. **github_search_issues** - Search issues across repositories
2. **github_get_issue_timeline** - Get complete timeline including label changes
3. **github_get_issue_events** - Get specific events for an issue
4. **github_list_repository_issues** - List issues from a repository
5. **github_analyze_label_history** - Analyze when labels were added to issues

## Testing

After adding to Claude Desktop config and restarting Claude:

1. Ask Claude: "List the available GitHub research tools"
2. Test with: "Search for numpy regression issues"
3. Test timeline: "Get timeline for numpy/numpy issue #22669"

## Example Usage

- "Search for closed regression issues in numpy/numpy"
- "When was the regression label added to the oldest numpy polynomial issue?"
- "Get the timeline for issue #22669 in numpy/numpy"
- "List all open issues with the bug label in tensorflow/tensorflow"
