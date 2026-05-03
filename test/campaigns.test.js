import { createCampaignFile, listAllCampaigns, getCampaign, CAMPAIGN_TYPES, CAMPAIGN_STATUSES } from '../lib/campaigns.js';
import { mkdirSync, writeFileSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import yaml from 'js-yaml';

let originalCwd;
let tmpDir;

function setupProject() {
  tmpDir = join(tmpdir(), `robin-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(join(tmpDir, '.robin', 'campaigns'), { recursive: true });
  writeFileSync(join(tmpDir, '.robinrc.yml'), yaml.dump({ project: 'test', robin_dir: '.robin' }));
  originalCwd = process.cwd();
  process.chdir(tmpDir);
}

function teardown() {
  process.chdir(originalCwd);
  rmSync(tmpDir, { recursive: true, force: true });
}

describe('createCampaignFile', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('creates a campaign with correct ID', () => {
    const result = createCampaignFile('Q2 Content Push');
    expect(result.id).toBe('CMP-001');
    expect(result.campaign.name).toBe('Q2 Content Push');
    expect(result.campaign.status).toBe('draft');
    expect(result.campaign.type).toBe('content');
  });

  test('increments IDs', () => {
    createCampaignFile('First');
    const second = createCampaignFile('Second');
    expect(second.id).toBe('CMP-002');
  });

  test('accepts type and brand options', () => {
    const result = createCampaignFile('SEO Push', { type: 'seo', brand: 'robinoffer' });
    expect(result.campaign.type).toBe('seo');
    expect(result.campaign.brand).toBe('robinoffer');
  });

  test('initializes metrics at zero', () => {
    const result = createCampaignFile('Test');
    expect(result.campaign.metrics.pieces_produced).toBe(0);
    expect(result.campaign.metrics.leads_generated).toBe(0);
    expect(result.campaign.metrics.total_cost_usd).toBe(0);
  });
});

describe('listAllCampaigns', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('returns empty array when no campaigns', () => {
    expect(listAllCampaigns()).toEqual([]);
  });

  test('lists all campaigns', () => {
    createCampaignFile('A');
    createCampaignFile('B');
    expect(listAllCampaigns()).toHaveLength(2);
  });

  test('filters by status', () => {
    createCampaignFile('Draft One');
    // All start as draft
    const drafts = listAllCampaigns('draft');
    expect(drafts).toHaveLength(1);
    const active = listAllCampaigns('active');
    expect(active).toHaveLength(0);
  });
});

describe('getCampaign', () => {
  beforeEach(setupProject);
  afterEach(teardown);

  test('retrieves by ID', () => {
    createCampaignFile('Test Campaign');
    const campaign = getCampaign('CMP-001');
    expect(campaign.name).toBe('Test Campaign');
  });

  test('returns null for nonexistent ID', () => {
    expect(getCampaign('CMP-999')).toBeNull();
  });
});

describe('constants', () => {
  test('CAMPAIGN_TYPES has expected values', () => {
    expect(CAMPAIGN_TYPES).toContain('content');
    expect(CAMPAIGN_TYPES).toContain('outreach');
    expect(CAMPAIGN_TYPES).toContain('seo');
  });

  test('CAMPAIGN_STATUSES has expected values', () => {
    expect(CAMPAIGN_STATUSES).toContain('draft');
    expect(CAMPAIGN_STATUSES).toContain('active');
    expect(CAMPAIGN_STATUSES).toContain('completed');
  });
});
