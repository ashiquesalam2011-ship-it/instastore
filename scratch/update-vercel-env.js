
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

const lines = envContent.split('\n');
for (const line of lines) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;

  const [key, ...valueParts] = trimmed.split('=');
  const value = valueParts.join('=').trim();

  if (key && value) {
    console.log(`Adding ${key} to Vercel production...`);
    try {
      execSync(`npx vercel env add ${key} production --value "${value}" --yes --force`, { stdio: 'inherit' });
      console.log(`  Successfully added ${key} to production.`);
    } catch (e) {
      console.error(`  Failed to add ${key} to production: ${e.message}`);
    }
  }
}
