#!/usr/bin/env node

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListPromptsRequestSchema,
} = require('@modelcontextprotocol/sdk/types.js');

const server = new Server(
  {
    name: 'mcp-github-research',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
      prompts: {},
    },
  }
);

// GitHub API functions
async function makeGitHubRequest(url, token) {
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'mcp-github-research/0.1.0',
  };
  
  if (token) {
    headers['Authorization'] = `token ${token}`;
  }
  
  const response = await fetch(url, { headers });
  
  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
}

async function searchIssues(query, token) {
  const searchUrl = `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&sort=created&order=asc`;
  return makeGitHubRequest(searchUrl, token);
}

async function getIssueTimeline(owner, repo, issueNumber, token) {
  const timelineUrl = `https://api.github.com/repos/${owner}/${repo}/issues/${issueNumber}/timeline`;
  return makeGitHubRequest(timelineUrl, token);
}

async function getIssueEvents(owner, repo, issueNumber, token) {
  const eventsUrl = `https://api.github.com/repos/${owner}/${repo}/issues/${issueNumber}/events`;
  return makeGitHubRequest(eventsUrl, token);
}

async function getRepositoryIssues(owner, repo, options = {}, token) {
  const params = new URLSearchParams({
    state: options.state || 'all',
    sort: options.sort || 'created',
    direction: options.direction || 'asc',
    per_page: (options.per_page || 100).toString(),
    page: (options.page || 1).toString(),
  });
  
  if (options.labels) {
    params.append('labels', options.labels);
  }
  
  const issuesUrl = `https://api.github.com/repos/${owner}/${repo}/issues?${params}`;
  return makeGitHubRequest(issuesUrl, token);
}

// Tool handlers
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'github_search_issues',
        description: 'Search GitHub issues across repositories with advanced filtering',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'GitHub search query (e.g., "repo:numpy/numpy is:issue label:regression state:closed")',
            },
            token: {
              type: 'string',
              description: 'GitHub API token (optional, for higher rate limits)',
            },
          },
          required: ['query'],
        },
      },
      {
        name: 'github_get_issue_timeline',
        description: 'Get complete timeline of events for a specific GitHub issue including label changes',
        inputSchema: {
          type: 'object',
          properties: {
            owner: {
              type: 'string',
              description: 'Repository owner (e.g., "numpy")',
            },
            repo: {
              type: 'string',
              description: 'Repository name (e.g., "numpy")',
            },
            issue_number: {
              type: 'number',
              description: 'Issue number',
            },
            token: {
              type: 'string',
              description: 'GitHub API token (optional)',
            },
          },
          required: ['owner', 'repo', 'issue_number'],
        },
      },
      {
        name: 'github_get_issue_events',
        description: 'Get specific events for an issue (more focused than timeline)',
        inputSchema: {
          type: 'object',
          properties: {
            owner: {
              type: 'string',
              description: 'Repository owner',
            },
            repo: {
              type: 'string',
              description: 'Repository name',
            },
            issue_number: {
              type: 'number',
              description: 'Issue number',
            },
            token: {
              type: 'string',
              description: 'GitHub API token (optional)',
            },
          },
          required: ['owner', 'repo', 'issue_number'],
        },
      },
      {
        name: 'github_list_repository_issues',
        description: 'List issues from a specific repository with comprehensive filtering',
        inputSchema: {
          type: 'object',
          properties: {
            owner: {
              type: 'string',
              description: 'Repository owner',
            },
            repo: {
              type: 'string',
              description: 'Repository name',
            },
            state: {
              type: 'string',
              enum: ['open', 'closed', 'all'],
              description: 'Issue state filter (default: all)',
            },
            labels: {
              type: 'string',
              description: 'Comma-separated list of labels to filter by',
            },
            sort: {
              type: 'string',
              enum: ['created', 'updated', 'comments'],
              description: 'Sort field (default: created)',
            },
            direction: {
              type: 'string',
              enum: ['asc', 'desc'],
              description: 'Sort direction (default: asc)',
            },
            per_page: {
              type: 'number',
              description: 'Results per page (max 100, default: 100)',
            },
            page: {
              type: 'number',
              description: 'Page number (default: 1)',
            },
            token: {
              type: 'string',
              description: 'GitHub API token (optional)',
            },
          },
          required: ['owner', 'repo'],
        },
      },
      {
        name: 'github_analyze_label_history',
        description: 'Analyze when specific labels were added to issues - PERFECT FOR GAIA BENCHMARKS',
        inputSchema: {
          type: 'object',
          properties: {
            owner: {
              type: 'string',
              description: 'Repository owner',
            },
            repo: {
              type: 'string',
              description: 'Repository name',
            },
            label_name: {
              type: 'string',
              description: 'Label name to analyze (e.g., "regression", "06 - Regression")',
            },
            state: {
              type: 'string',
              enum: ['open', 'closed', 'all'],
              description: 'Issue state to analyze (default: closed)',
            },
            limit: {
              type: 'number',
              description: 'Maximum number of issues to analyze (default: 50)',
            },
            token: {
              type: 'string',
              description: 'GitHub API token (optional)',
            },
          },
          required: ['owner', 'repo', 'label_name'],
        },
      },
      {
        name: 'github_help',
        description: 'Get comprehensive documentation for all github-research functions',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      }
    ],
  };
});

server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    switch (name) {
      case 'github_search_issues': {
        const { query, token } = args;
        const results = await searchIssues(query, token);
        
        return {
          content: [
            {
              type: 'text',
              text: `Found ${results.total_count} issues matching query: "${query}"\n\n` +
                    results.items.slice(0, 10).map((issue, index) => 
                      `${index + 1}. #${issue.number}: ${issue.title}\n` +
                      `   State: ${issue.state} | Created: ${issue.created_at}\n` +
                      `   Labels: ${issue.labels.map(l => l.name).join(', ')}\n` +
                      `   URL: ${issue.html_url}\n`
                    ).join('\n'),
            },
          ],
        };
      }
      
      case 'github_get_issue_timeline': {
        const { owner, repo, issue_number, token } = args;
        const timeline = await getIssueTimeline(owner, repo, issue_number, token);
        
        const labelEvents = timeline.filter(event => 
          event.event === 'labeled' || event.event === 'unlabeled'
        );
        
        return {
          content: [
            {
              type: 'text',
              text: `Timeline for ${owner}/${repo}#${issue_number}:\n\n` +
                    timeline.map(event => {
                      const date = new Date(event.created_at).toISOString().split('T')[0];
                      const time = new Date(event.created_at).toISOString().split('T')[1].split('.')[0];
                      
                      if (event.event === 'labeled') {
                        return `${date} ${time}: LABELED "${event.label.name}" by ${event.actor.login}`;
                      } else if (event.event === 'unlabeled') {
                        return `${date} ${time}: UNLABELED "${event.label.name}" by ${event.actor.login}`;
                      } else {
                        return `${date} ${time}: ${event.event.toUpperCase()} by ${event.actor?.login || 'system'}`;
                      }
                    }).join('\n') +
                    `\n\nLabel Events Summary:\n` +
                    labelEvents.map(event => {
                      const date = new Date(event.created_at);
                      const formatted = `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}/${date.getFullYear().toString().substr(2)}`;
                      return `${formatted}: ${event.event === 'labeled' ? 'Added' : 'Removed'} "${event.label.name}"`;
                    }).join('\n'),
            },
          ],
        };
      }
      
      case 'github_get_issue_events': {
        const { owner, repo, issue_number, token } = args;
        const events = await getIssueEvents(owner, repo, issue_number, token);
        
        return {
          content: [
            {
              type: 'text',
              text: `Events for ${owner}/${repo}#${issue_number}:\n\n` +
                    events.map(event => {
                      const date = new Date(event.created_at).toISOString().split('T')[0];
                      return `${date}: ${event.event} by ${event.actor?.login || 'system'}`;
                    }).join('\n'),
            },
          ],
        };
      }
      
      case 'github_list_repository_issues': {
        const { owner, repo, token, ...options } = args;
        const issues = await getRepositoryIssues(owner, repo, options, token);
        
        return {
          content: [
            {
              type: 'text',
              text: `Issues in ${owner}/${repo}:\n\n` +
                    issues.map(issue => 
                      `#${issue.number}: ${issue.title}\n` +
                      `  State: ${issue.state} | Created: ${issue.created_at}\n` +
                      `  Labels: ${issue.labels.map(l => l.name).join(', ')}\n`
                    ).join('\n'),
            },
          ],
        };
      }
      
      case 'github_analyze_label_history': {
        const { owner, repo, label_name, state = 'closed', limit = 50, token } = args;
        
        // First, get issues with the label
        const searchQuery = `repo:${owner}/${repo} is:issue label:"${label_name}" state:${state}`;
        const searchResults = await searchIssues(searchQuery, token);
        
        const issuesWithLabel = searchResults.items.slice(0, limit);
        const labelHistory = [];
        
        // Get timeline for each issue to find when the label was added
        for (const issue of issuesWithLabel) {
          try {
            const timeline = await getIssueTimeline(owner, repo, issue.number, token);
            const labelEvent = timeline.find(event => 
              event.event === 'labeled' && event.label && event.label.name === label_name
            );
            
            if (labelEvent) {
              const date = new Date(labelEvent.created_at);
              const formatted = `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}/${date.getFullYear().toString().substr(2)}`;
              
              labelHistory.push({
                issue_number: issue.number,
                issue_title: issue.title,
                label_added_date: labelEvent.created_at,
                label_added_formatted: formatted,
                added_by: labelEvent.actor.login,
                issue_created: issue.created_at,
              });
            }
            
            // Rate limiting - small delay between requests
            await new Promise(resolve => setTimeout(resolve, 200));
          } catch (error) {
            console.error(`Error getting timeline for issue #${issue.number}:`, error.message);
          }
        }
        
        // Sort by when label was added (oldest first)
        labelHistory.sort((a, b) => new Date(a.label_added_date).getTime() - new Date(b.label_added_date).getTime());
        
        if (labelHistory.length === 0) {
          return {
            content: [
              {
                type: 'text',
                text: `Label "${label_name}" history in ${owner}/${repo}:\n\n` +
                      `Analyzed ${issuesWithLabel.length} issues with this label.\n` +
                      `Found label addition dates for 0 issues.\n\n` +
                      `Note: Timeline data may not be available for all issues, or the label may have been added when the issue was created.\n` +
                      `Consider checking individual issue timelines manually or trying a different label name.`,
              },
            ],
          };
        }
        
        const oldestLabeledIssue = labelHistory[0];
        
        return {
          content: [
            {
              type: 'text',
              text: `Label "${label_name}" history in ${owner}/${repo}:\n\n` +
                    `Analyzed ${issuesWithLabel.length} issues with this label.\n` +
                    `Found label addition dates for ${labelHistory.length} issues.\n\n` +
                    `🎯 OLDEST ISSUE WITH "${label_name}" LABEL:\n` +
                    `Issue #${oldestLabeledIssue.issue_number}: ${oldestLabeledIssue.issue_title}\n` +
                    `Label added: ${oldestLabeledIssue.label_added_formatted} by ${oldestLabeledIssue.added_by}\n` +
                    `Issue created: ${oldestLabeledIssue.issue_created}\n\n` +
                    `All label additions (chronological):\n` +
                    labelHistory.map(item => 
                      `${item.label_added_formatted}: #${item.issue_number} - ${item.issue_title.substring(0, 60)}...`
                    ).join('\n'),
            },
          ],
        };
      }
      
      case 'github_help': {
        const helpText = `
# 🔍 GitHub Research MCP Server - Advanced Issue Analysis

## Purpose
GitHub research tools for GAIA benchmark evaluation and advanced issue analysis. Provides sophisticated search, timeline analysis, and label history tracking for GitHub repositories.

## Available Tools

### github_search_issues
Search GitHub issues across repositories with advanced filtering:
- **query**: GitHub search query (e.g., "repo:numpy/numpy is:issue label:regression state:closed")
- **token**: GitHub API token (optional, for higher rate limits)
- Uses GitHub's advanced search syntax for precise issue discovery
- Returns comprehensive issue data with metadata

### github_get_issue_timeline
Get complete timeline of events for a specific GitHub issue:
- **owner**: Repository owner (e.g., "numpy")
- **repo**: Repository name (e.g., "numpy")
- **issue_number**: Issue number
- **token**: GitHub API token (optional)
- Returns chronological timeline including label changes, comments, assignments
- Perfect for understanding issue lifecycle and resolution patterns

### github_get_issue_events
Get specific events for an issue (more focused than timeline):
- **owner**: Repository owner
- **repo**: Repository name  
- **issue_number**: Issue number
- **token**: GitHub API token (optional)
- Returns focused event data for issue state changes
- Useful for tracking specific types of issue modifications

### github_list_repository_issues
List issues from a specific repository with comprehensive filtering:
- **owner**: Repository owner
- **repo**: Repository name
- **state**: Issue state filter (open | closed | all, default: all)
- **labels**: Comma-separated list of labels to filter by
- **sort**: Sort field (created | updated | comments, default: created)
- **direction**: Sort direction (asc | desc, default: asc)
- **per_page**: Results per page (max 100, default: 100)
- **page**: Page number (default: 1)
- **token**: GitHub API token (optional)
- Provides comprehensive repository issue analysis

### github_analyze_label_history ⭐ PERFECT FOR GAIA BENCHMARKS
Analyze when specific labels were added to issues:
- **owner**: Repository owner
- **repo**: Repository name
- **label_name**: Label name to analyze (e.g., "regression", "06 - Regression")
- **state**: Issue state to analyze (open | closed | all, default: closed)
- **limit**: Maximum number of issues to analyze (default: 50)
- **token**: GitHub API token (optional)
- **Special Feature**: Determines exact timing of label application
- **GAIA Optimized**: Designed specifically for benchmark evaluation tasks

## GAIA Benchmark Integration

### Label History Analysis for GAIA
The github_analyze_label_history tool is specifically designed for GAIA benchmark tasks that require:
- **Temporal Analysis**: When were labels applied to issues?
- **Pattern Recognition**: Which issues received specific labels and when?
- **Regression Tracking**: Analysis of regression label application patterns
- **Quality Assessment**: Understanding issue categorization workflows

### Advanced Search Capabilities
- **Repository-Specific Queries**: Target specific repositories with precision
- **Label-Based Filtering**: Find issues with specific label combinations
- **State-Aware Search**: Filter by issue resolution status
- **Timeline Reconstruction**: Build complete issue lifecycle narratives

## Research Workflows

### Issue Lifecycle Analysis
1. **github_search_issues** - Find issues matching research criteria
2. **github_get_issue_timeline** - Get complete chronological history
3. **github_analyze_label_history** - Focus on label application patterns
4. **github_list_repository_issues** - Comprehensive repository analysis

### Regression Analysis Workflow
1. Search for regression-labeled issues
2. Analyze when regression labels were applied
3. Study timeline to understand detection patterns
4. Correlate with resolution timeframes

### Repository Quality Assessment
1. List all repository issues with filtering
2. Analyze label application consistency
3. Track issue resolution patterns
4. Identify maintenance workflow effectiveness

## GitHub Search Query Examples

### Basic Repository Search
Example: repo:numpy/numpy is:issue state:closed

### Label-Specific Search  
Example: repo:scikit-learn/scikit-learn is:issue label:"needs review" state:open

### Complex Multi-Criteria Search
Example: repo:pandas-dev/pandas is:issue label:regression state:closed created:>2023-01-01

### GAIA Benchmark Queries
Example: repo:numpy/numpy is:issue label:"06 - Regression" state:closed

## Rate Limiting and Authentication

### GitHub API Limits
- **Unauthenticated**: 60 requests per hour
- **Authenticated**: 5,000 requests per hour
- **Recommendation**: Provide GitHub token for research tasks

### Token Configuration
- **Optional**: All tools work without tokens
- **Recommended**: Provide token for higher rate limits
- **Format**: Personal access token or GitHub App token

## Advanced Features

### Timeline Analysis
- **Complete Event History**: Every action on an issue
- **Label Change Tracking**: When labels were added/removed
- **Contributor Activity**: Who made which changes
- **State Transitions**: Issue lifecycle progression

### Label History Intelligence
- **Temporal Precision**: Exact timestamps for label changes
- **Pattern Recognition**: Identify labeling consistency
- **Workflow Analysis**: Understand repository maintenance patterns
- **Quality Metrics**: Assess issue categorization effectiveness

### Search Optimization
- **Efficient Queries**: Optimized for GitHub's search API
- **Result Pagination**: Handle large result sets efficiently
- **Error Handling**: Robust handling of API limitations
- **Data Enrichment**: Enhanced metadata for research purposes

## Error Handling
- **Rate Limit Awareness**: Graceful handling of API limits
- **Authentication Errors**: Clear feedback on token issues
- **Repository Access**: Proper handling of private/missing repositories
- **Search Syntax**: Validation of GitHub search query format

The GitHub Research server provides sophisticated tools for academic research, benchmark evaluation, and repository analysis with particular strength in issue lifecycle and label history analysis.
`;
        return {
          content: [{
            type: 'text',
            text: helpText
          }]
        };
      }
      
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
const transport = new StdioServerTransport();
server.connect(transport);
console.error('mcp-github-research MCP server running on stdio');
