#!/usr/bin/env node

import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

class SplitCostsGitHubIntegration {
  constructor() {
    this.splitCostsBaseUrl = process.env.SPLITCOSTS_API_URL || 'http://localhost:5127';
    this.githubToken = process.env.GITHUB_TOKEN;
  }

  // Test connection to SplitCosts API
  async testSplitCostsConnection() {
    try {
      const response = await fetch(`${this.splitCostsBaseUrl}/weatherforecast`);
      if (response.ok) {
        const data = await response.json();
        console.log('✅ SplitCosts API is accessible');
        console.log(`   Sample forecast: ${data[0]?.summary} at ${data[0]?.temperatureC}°C`);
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

  // Search for related projects (public, no auth required)
  async searchRelatedProjects(query) {
    try {
      const searchQuery = `${query} expense splitting cost sharing bill`;
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(searchQuery)}&sort=stars&order=desc&per_page=5`;
      
      const headers = {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'SplitCosts-GitHub-Integration'
      };

      if (this.githubToken) {
        headers['Authorization'] = `token ${this.githubToken}`;
      }

      const response = await fetch(url, { headers });
      
      if (!response.ok) {
        console.log('❌ GitHub API error:', response.status, response.statusText);
        return [];
      }

      const data = await response.json();
      const projects = data.items.map(repo => ({
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        url: repo.html_url,
        stars: repo.stargazers_count,
        language: repo.language,
      }));

      console.log(`Found ${projects.length} related projects:`);
      projects.forEach(project => {
        console.log(`  📁 ${project.full_name} (⭐ ${project.stars}) - ${project.description || 'No description'}`);
      });

      return projects;
    } catch (error) {
      console.error('❌ Failed to search projects:', error.message);
      return [];
    }
  }

  // Get SplitCosts API info
  async getSplitCostsInfo() {
    try {
      console.log('📊 SplitCosts API Information:');
      console.log(`   Base URL: ${this.splitCostsBaseUrl}`);
      console.log('   Available endpoints:');
      console.log('   • GET /weatherforecast - Sample weather data');
      console.log('   • GET /swagger - API documentation');
      
      const response = await fetch(`${this.splitCostsBaseUrl}/weatherforecast`);
      if (response.ok) {
        console.log('   • Status: ✅ Online and responding');
      } else {
        console.log('   • Status: ❌ Error response');
      }
    } catch (error) {
      console.log('   • Status: ❌ Unreachable');
    }
  }

  // Demo integration capabilities
  async runDemo() {
    console.log('🚀 SplitCosts-GitHub MCP Integration Demo\n');

    // Test SplitCosts connection
    console.log('1. Testing SplitCosts API connection...');
    await this.testSplitCostsConnection();
    console.log('');

    // Show SplitCosts info
    console.log('2. SplitCosts API Information:');
    await this.getSplitCostsInfo();
    console.log('');

    // Search for related projects
    console.log('3. Searching for related expense splitting projects...');
    if (this.githubToken) {
      console.log('   Using authenticated GitHub API requests');
    } else {
      console.log('   Using public GitHub API (rate limited)');
      console.log('   Tip: Add GITHUB_TOKEN to .env for higher rate limits');
    }
    await this.searchRelatedProjects('expense splitting');
    console.log('');

    console.log('4. 🎯 Integration is ready!');
    console.log('');
    console.log('   Your SplitCosts project can now leverage GitHub MCP for:');
    console.log('   ✨ Project discovery and inspiration');
    console.log('   🐛 Bug tracking and issue management');
    console.log('   🔍 Research similar solutions');
    console.log('   📝 Documentation collaboration');
    console.log('   🚀 Open source community engagement');
    console.log('');
    console.log('   To use with full GitHub features:');
    console.log('   1. Create a GitHub token at: https://github.com/settings/tokens');
    console.log('   2. Add it to your .env file: GITHUB_TOKEN=your_token_here');
    console.log('   3. Use the GitHub MCP server with Claude or other MCP clients');
    console.log('');
    console.log('   GitHub MCP Server: /Users/mdabdullahfaruque/Documents/Projects/github-mcp-server/');
    console.log('   SplitCosts API: /Users/mdabdullahfaruque/Documents/Projects/splitcosts/');
  }
}

// Example usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const integration = new SplitCostsGitHubIntegration();
  
  if (process.argv[2] === 'demo') {
    integration.runDemo().catch(console.error);
  } else {
    console.log('SplitCosts-GitHub MCP Integration');
    console.log('');
    console.log('Usage:');
    console.log('  node integration.js demo    # Run integration demo');
    console.log('');
    console.log('Available methods:');
    console.log('  - testSplitCostsConnection()');
    console.log('  - searchRelatedProjects(query)');
    console.log('  - getSplitCostsInfo()');
  }
}

export default SplitCostsGitHubIntegration;
