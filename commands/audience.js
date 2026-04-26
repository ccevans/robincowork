import { createAudience, listAudiences, getAudience } from '../lib/audiences.js';

export async function createAudienceCmd(name, opts) {
  try {
    const { slug, filePath, audience } = createAudience(name, opts);
    console.log(`\n  Created audience: ${slug}`);
    console.log(`  Source: ${audience.source}`);
    console.log(`  File:   ${filePath}\n`);
  } catch (err) {
    console.error(`\n  Error: ${err.message}\n`);
    process.exitCode = 1;
  }
}

export async function listAudiencesCmd() {
  const audiences = listAudiences();

  if (audiences.length === 0) {
    console.log('\n  No audiences found. Create one with: robin audience create "My Audience"\n');
    return;
  }

  console.log(`\n  Audiences (${audiences.length}):\n`);
  console.log('  Slug                     Source          Count    Description');
  console.log('  ' + '-'.repeat(70));

  for (const a of audiences) {
    console.log(
      `  ${(a.slug || '').padEnd(25)}${(a.source || '-').padEnd(16)}${String(a.count || 0).padEnd(9)}${a.description || ''}`
    );
  }
  console.log();
}

export async function viewAudienceCmd(slug) {
  const audience = getAudience(slug);
  if (!audience) {
    console.log(`\n  Audience "${slug}" not found.\n`);
    return;
  }

  console.log(`\n  ${audience.name}`);
  console.log(`  ${'='.repeat(40)}`);
  console.log(`  Slug:    ${audience.slug}`);
  console.log(`  Source:  ${audience.source}`);
  console.log(`  Count:   ${audience.count || 0}`);
  if (audience.description) console.log(`  ${audience.description}`);

  if (audience.filters) {
    console.log(`\n  Filters:`);
    for (const [k, v] of Object.entries(audience.filters)) {
      if (v != null && (!Array.isArray(v) || v.length > 0)) {
        console.log(`    ${k}: ${Array.isArray(v) ? v.join(', ') : v}`);
      }
    }
  }
  console.log();
}
