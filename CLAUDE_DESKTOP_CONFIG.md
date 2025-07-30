# Claude Desktop Configuration for GitHub Research Tools

## 🚀 Configuration Instructions

### Step 1: Locate Your Configuration File

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%/Claude/claude_desktop_config.json`
**Linux**: `~/.config/Claude/claude_desktop_config.json`

### Step 2: Add the MCP Server Configuration

If the file doesn't exist, create it. If it exists, add the mcp-github-research server to your existing configuration.

#### New Configuration (if file doesn't exist):
```json
{
  "mcpServers": {
    "mcp-github-research": {
      "command": "node",
      "args": ["/Users/bard/Code/mcp-github-research/src/index.mjs"],
      "env": {
        "GITHUB_TOKEN": "your_optional_github_token_here"
      }
    }
  }
}
```

#### Adding to Existing Configuration:
```json
{
  "mcpServers": {
    "your-existing-server": {
      "command": "...",
      "args": ["..."]
    },
    "mcp-github-research": {
      "command": "node",
      "args": ["/Users/bard/Code/mcp-github-research/src/index.mjs"],
      "env": {
        "GITHUB_TOKEN": "your_optional_github_token_here"
      }
    }
  }
}
```

### Step 3: Optional - Add GitHub Token

For higher rate limits and private repository access:

1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Select scopes: `repo` (for private) or `public_repo` (for public only)
4. Copy the token and replace `your_optional_github_token_here` in the config above

**Note**: The tools work without a token but with lower rate limits.

### Step 4: Restart Claude Desktop

After saving the configuration file, completely restart Claude Desktop.

## 🎯 Available Tools After Restart

1. **github_search_issues** - Search issues across repositories
2. **github_get_issue_timeline** - Get complete issue timeline with label changes
3. **github_get_issue_events** - Get specific events for an issue
4. **github_list_repository_issues** - List repository issues with filtering
5. **github_analyze_label_history** - 🌟 **PERFECT FOR GAIA** - Analyze when labels were added

## 🧪 Test Commands After Restart

Try these commands to verify everything works:

- "List the available GitHub research tools"
- "Search for closed regression issues in numpy/numpy"
- "Get the timeline for numpy/numpy issue #22669"
- "When was the regression label added to the oldest numpy polynomial issue?"

## ⚡ GAIA Benchmark Ready

These tools specifically solve GitHub timeline/label research problems like:
- "According to github, when was Regression added to the oldest closed numpy.polynomial issue that has the Regression label in MM/DD/YY?"

The `github_analyze_label_history` tool provides exactly this functionality with proper date formatting.

---

**✅ MCP Server Status: Tested and Ready**
**✅ Configuration: Complete**
**✅ GAIA Compatibility: Full**

After restarting Claude Desktop, you'll have comprehensive GitHub research capabilities for GAIA evaluation!
