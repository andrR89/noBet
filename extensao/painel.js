import { localizePage, t } from './idioma.js';

localizePage();

const rules = chrome.declarativeNetRequest;
const customRuleId = 1;
const customFrameRuleId = 2;
const form = document.querySelector('form');
const input = document.querySelector('#domains');
const button = form.querySelector('button');
const status = document.querySelector('#status');
const protection = document.querySelector('#protection');

function parseDomains(value) {
  const domains = new Set();
  const lines = value.split(/\r?\n/);
  for (const [index, raw] of lines.entries()) {
    const entry = raw.trim();
    if (!entry) continue;
    const url = URL.parse(entry.includes('://') ? entry : 'https://' + entry);
    const domain = url?.hostname.toLowerCase().replace(/\.$/, '');
    if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
        !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]*[a-z0-9])?$/.test(domain)) {
      throw new Error(t('invalid_domain', index + 1));
    }
    domains.add(domain);
  }
  return [...domains].sort();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  let domains;
  try {
    domains = parseDomains(input.value);
  } catch (error) {
    status.textContent = error.message;
    return;
  }

  button.disabled = true;
  try {
    const addRules = domains.length ? [
      {
        id: customRuleId,
        action: { type: 'redirect', redirect: { extensionPath: '/bloqueado.html' } },
        condition: { requestDomains: domains, resourceTypes: ['main_frame'] },
      },
      {
        id: customFrameRuleId,
        action: { type: 'block' },
        condition: { requestDomains: domains, resourceTypes: ['sub_frame'] },
      },
    ] : [];
    await rules.updateDynamicRules({ removeRuleIds: [customRuleId, customFrameRuleId], addRules });
    input.value = domains.join('\n');
    status.textContent = t('saved');
  } catch {
    status.textContent = t('save_failed');
  } finally {
    button.disabled = false;
  }
});

async function showProtection() {
  const expected = chrome.runtime.getManifest().declarative_net_request.rule_resources.length;
  for (let attempt = 0; attempt < 20; attempt++) {
    const enabled = await rules.getEnabledRulesets();
    if (enabled.length === expected || attempt === 19) {
      protection.textContent = enabled.length === expected
        ? t('protection_on')
        : t('protection_partial', enabled.length, expected);
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}

async function load() {
  try {
    const custom = await rules.getDynamicRules();
    const existing = custom.find((rule) => rule.id === customRuleId);
    input.value = (existing?.condition.requestDomains ?? []).join('\n');
    if (existing?.action.type === 'block') {
      await rules.updateDynamicRules({
        removeRuleIds: [customRuleId, customFrameRuleId],
        addRules: [
          { ...existing, action: { type: 'redirect', redirect: { extensionPath: '/bloqueado.html' } },
            condition: { ...existing.condition, resourceTypes: ['main_frame'] } },
          { ...existing, id: customFrameRuleId, condition: { ...existing.condition, resourceTypes: ['sub_frame'] } },
        ],
      });
    }
    button.disabled = false;
  } catch {
    status.textContent = t('load_failed');
  }
}
void load();
void showProtection().catch(() => {
  protection.textContent = t('protection_failed');
});
