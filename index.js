#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { Octokit } from '@octokit/rest';
import dotenv from 'dotenv';

dotenv.config();

class GitHubMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: 'github-mcp-server',
        version: '0.1.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    });

    this.setupToolHandlers();
  }

  setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'search_repositories',
            description: 'Search for GitHub repositories',
            inputSchema: {
              type: 'object',
              properties: {
                query: {
                  type: 'string',
                  description: 'Search query for repositories',
                },
                sort: {
                  type: 'string',
                  description: 'Sort field (stars, forks, updated)',
                  enum: ['stars', 'forks', 'updated'],
                },
                order: {
                  type: 'string',
                  description: 'Sort order (asc, desc)',
                  enum: ['asc', 'desc'],
                },
                per_page: {
                  type: 'integer',
                  description: 'Number of results per page (max 100)',
                  maximum: 100,
                },
              },
              required: ['query'],
            },
          },
          {
            name: 'get_repository',
            description: 'Get details about a specific repository',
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
              },
              required: ['owner', 'repo'],
            },
          },
          {
            name: 'get_repository_contents',
            description: 'Get contents of a file or directory in a repository',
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
                path: {
                  type: 'string',
                  description: 'Path to file or directory',
                },
                ref: {
                  type: 'string',
                  description: 'Branch, tag, or commit SHA (optional)',
                },
              },
              required: ['owner', 'repo', 'path'],
            },
          },
          {
            name: 'create_issue',
            description: 'Create a new issue in a repository',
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
                title: {
                  type: 'string',
                  description: 'Issue title',
                },
                body: {
                  type: 'string',
                  description: 'Issue body',
                },
                labels: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Labels to add to the issue',
                },
              },
              required: ['owner', 'repo', 'title'],
            },
          },
          {
            name: 'list_issues',
            description: 'List issues in a repository',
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
                  description: 'Issue state',
                  enum: ['open', 'closed', 'all'],
                },
                labels: {
                  type: 'string',
                  description: 'Comma-separated list of labels',
                },
                per_page: {
                  type: 'integer',
                  description: 'Number of results per page (max 100)',
                  maximum: 100,
                },
              },
              required: ['owner', 'repo'],
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        const { name, arguments: args } = request.params;

        switch (name) {
          case 'search_repositories':
            return await this.searchRepositories(args);
          case 'get_repository':
            return await this.getRepository(args);
          case 'get_repository_contents':
            return await this.getRepositoryContents(args);
          case 'create_issue':
            return await this.createIssue(args);
          case 'list_issues':
            return await this.listIssues(args);
          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `Unknown tool: ${name}`
            );
        }
      } catch (error) {
        if (error instanceof McpError) {
          throw error;
        }
        throw new McpError(
          ErrorCode.InternalError,
          `Error executing tool: ${error.message}`
        );
      }
    });
  }

  async searchRepositories(args) {
    const { query, sort = 'stars', order = 'desc', per_page = 10 } = args;
    
    const response = await this.octokit.rest.search.repos({
      q: query,
      sort,
      order,
      per_page,
    });

    const results = response.data.items.map(repo => ({
      name: repo.name,
      full_name: repo.full_name,
      description: repo.description,
      html_url: repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language,
      updated_at: repo.updated_at,
    }));

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ 
            total_count: response.data.total_count,
            repositories: results 
          }, null, 2),
        },
      ],
    };
  }

  async getRepository(args) {
    const { owner, repo } = args;
    
    const response = await this.octokit.rest.repos.get({
      owner,
      repo,
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response.data, null, 2),
        },
      ],
    };
  }

  async getRepositoryContents(args) {
    const { owner, repo, path, ref } = args;
    
    const params = { owner, repo, path };
    if (ref) params.ref = ref;
    
    const response = await this.octokit.rest.repos.getContent(params);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response.data, null, 2),
        },
      ],
    };
  }

  async createIssue(args) {
    const { owner, repo, title, body, labels } = args;
    
    const response = await this.octokit.rest.issues.create({
      owner,
      repo,
      title,
      body,
      labels,
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            message: 'Issue created successfully',
            issue: {
              number: response.data.number,
              title: response.data.title,
              html_url: response.data.html_url,
              state: response.data.state,
            }
          }, null, 2),
        },
      ],
    };
  }

  async listIssues(args) {
    const { owner, repo, state = 'open', labels, per_page = 10 } = args;
    
    const params = { owner, repo, state, per_page };
    if (labels) params.labels = labels;
    
    const response = await this.octokit.rest.issues.listForRepo(params);

    const issues = response.data.map(issue => ({
      number: issue.number,
      title: issue.title,
      body: issue.body,
      state: issue.state,
      html_url: issue.html_url,
      labels: issue.labels.map(label => label.name),
      created_at: issue.created_at,
      updated_at: issue.updated_at,
    }));

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ issues }, null, 2),
        },
      ],
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('GitHub MCP server running on stdio');
  }
}

const server = new GitHubMCPServer();
server.run().catch(console.error);
