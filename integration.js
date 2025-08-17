#!/usr/bin/env node

import { Octokit } from '@octokit/rest';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

class SplitCostsGitHubIntegration {
  constructor() {
    this.octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    });
    this.splitCostsBaseUrl = process.env.SPLITCOSTS_API_URL || 'http://localhost:5127';
  }

  // Test connection to SplitCosts API
  async testSplitCostsConnection() {
    try {
      const response = await fetch(`${this.splitCostsBaseUrl}/weatherforecast`);
      if (response.ok) {
        console.log('✅ SplitCosts API is accessible');
        return true;
      } else {
        console.log('❌ SplitCosts API returned error:', response.status);
        return false;
      }
    } catch (error) {
      console.log('❌ Cannot connect to SplitCosts API:', error.message);
      return false;
    }
  }

  // Create GitHub issue for SplitCosts bug reports
  async createBugReport(owner, repo, bugDetails) {
    try {
      const issue = await this.octokit.rest.issues.create({
        owner,
        repo,
        title: `[Bug Report] ${bugDetails.title}`,
        body: `
## Bug Description
${bugDetails.description}

## SplitCosts API Details
- **Endpoint**: ${bugDetails.endpoint || 'Unknown'}
- **Expected Behavior**: ${bugDetails.expected || 'Not specified'}
- **Actual Behavior**: ${bugDetails.actual || 'Not specified'}

## Environment
- **SplitCosts API**: ${this.splitCostsBaseUrl}
- **Timestamp**: ${new Date().toISOString()}

## Additional Notes
${bugDetails.notes || 'None'}

---
*This issue was created automatically via the SplitCosts-GitHub MCP integration.*
        `,
        labels: ['bug', 'splitcosts', 'api'],
      });

      console.log(`✅ Bug report created: ${issue.data.html_url}`);
      return issue.data;
    } catch (error) {
      console.error('❌ Failed to create bug report:', error.message);
      throw error;
    }
  }

  // Create GitHub issue for feature requests
  async createFeatureRequest(owner, repo, featureDetails) {
    try {
      const issue = await this.octokit.rest.issues.create({
        owner,
        repo,
        title: `[Feature Request] ${featureDetails.title}`,
        body: `
## Feature Description
${featureDetails.description}

## Use Case
${featureDetails.useCase || 'Not specified'}

## Proposed Implementation
${featureDetails.implementation || 'To be determined'}

## SplitCosts Integration
- **Related API**: ${this.splitCostsBaseUrl}
- **Impact**: ${featureDetails.impact || 'Unknown'}

## Additional Context
${featureDetails.context || 'None'}

---
*This feature request was created via the SplitCosts-GitHub MCP integration.*
        `,
        labels: ['enhancement', 'splitcosts', 'feature-request'],
      });

      console.log(`✅ Feature request created: ${issue.data.html_url}`);
      return issue.data;
    } catch (error) {
      console.error('❌ Failed to create feature request:', error.message);
      throw error;
    }
  }

  // Search for similar projects or issues
  async searchRelatedProjects(query) {
    try {
      const response = await this.octokit.rest.search.repos({
        q: `${query} expense splitting cost sharing bill`,
        sort: 'stars',
        order: 'desc',
        per_page: 10,
      });

      const projects = response.data.items.map(repo => ({
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        url: repo.html_url,
        stars: repo.stargazers_count,
        language: repo.language,
      }));

      console.log(`Found ${projects.length} related projects:`);
      projects.forEach(project => {
        console.log(`  📁 ${project.full_name} (⭐ ${project.stars}) - ${project.description}`);
      });

      return projects;
    } catch (error) {
      console.error('❌ Failed to search projects:', error.message);
      throw error;
    }
  }

  // Run integration demo
  async runDemo() {
    console.log('🚀 SplitCosts-GitHub MCP Integration Demo\n');

    // Test SplitCosts connection
    console.log('1. Testing SplitCosts API connection...');
    await this.testSplitCostsConnection();
    console.log('');

    // Search for related projects
    console.log('2. Searching for related expense splitting projects...');
    await this.searchRelatedProjects('expense splitting');
    console.log('');

    console.log('3. Integration is ready! You can now:');
    console.log('   • Create bug reports and feature requests');
    console.log('   • Search for related projects');
    console.log('   • Track development progress');
    console.log('   • Use GitHub MCP tools with SplitCosts context');
  }
}

// Example usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const integration = new SplitCostsGitHubIntegration();
  
  if (process.argv[2] === 'demo') {
    integration.runDemo().catch(console.error);
  } else {
    console.log('Usage:');
    console.log('  node integration.js demo    # Run integration demo');
    console.log('');
    console.log('Available methods:');
    console.log('  - testSplitCostsConnection()');
    console.log('  - createBugReport(owner, repo, bugDetails)');
    console.log('  - createFeatureRequest(owner, repo, featureDetails)');
    console.log('  - searchRelatedProjects(query)');
  }
}

export default SplitCostsGitHubIntegration;
