import { createChannel, listChannels, getChannel, ADAPTER_TYPES } from '../lib/channels.js';

export async function createChannelCmd(name, opts) {
  try {
    const { slug, filePath, channel } = createChannel(name, opts);
    console.log(`\n  Created channel: ${slug}`);
    console.log(`  Adapter: ${channel.adapter}`);
    console.log(`  File:    ${filePath}\n`);
  } catch (err) {
    console.error(`\n  Error: ${err.message}\n`);
    process.exitCode = 1;
  }
}

export async function listChannelsCmd() {
  const channels = listChannels();

  if (channels.length === 0) {
    console.log(`\n  No channels found. Create one with: robin channel create my-channel --adapter ${ADAPTER_TYPES[0]}\n`);
    return;
  }

  console.log(`\n  Channels (${channels.length}):\n`);
  console.log('  Slug                     Adapter         Description');
  console.log('  ' + '-'.repeat(65));

  for (const c of channels) {
    console.log(`  ${(c.slug || '').padEnd(25)}${(c.adapter || '-').padEnd(16)}${c.description || ''}`);
  }
  console.log();
}

export async function viewChannelCmd(slug) {
  const channel = getChannel(slug);
  if (!channel) {
    console.log(`\n  Channel "${slug}" not found.\n`);
    return;
  }

  console.log(`\n  ${channel.name}`);
  console.log(`  ${'='.repeat(40)}`);
  console.log(`  Slug:    ${channel.slug}`);
  console.log(`  Adapter: ${channel.adapter}`);
  if (channel.description) console.log(`  ${channel.description}`);

  if (channel.config) {
    console.log(`\n  Config:`);
    for (const [k, v] of Object.entries(channel.config)) {
      if (v != null) console.log(`    ${k}: ${v}`);
    }
  }
  console.log();
}
