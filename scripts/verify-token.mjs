import dotenv from 'dotenv';
import { Octokit } from '@octokit/rest';

dotenv.config();

if (!process.env.GITHUB_TOKEN) {
  console.error('GITHUB_TOKEN is not set in .env');
  process.exit(1);
}

try {
  const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });
  const resp = await octokit.request('GET /user');
  const rate = await octokit.request('GET /rate_limit');

  console.log(JSON.stringify({
    authenticated: true,
    login: resp.data.login,
    name: resp.data.name,
    rate_limit: rate.data.rate.limit,
    rate_remaining: rate.data.rate.remaining
  }, null, 2));
  process.exit(0);
} catch (err) {
  console.error('Authentication failed');
  if (err.status) console.error('Status:', err.status);
  console.error(err.message);
  process.exit(1);
}
