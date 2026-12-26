'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let currentUrl = '', last = null;

function render(result) {
  last = result;
  $('score').textContent = result.score;
  $('verdict').textContent = 'Risque ' + result.verdict;
  $('findings').innerHTML = result.findings.slice(0, 8).map(f =>
    `<div class="finding ${esc(f.level)}">${esc(f.text)}</div>`).join('') +
    (result.checks ? result.checks.map(c => c.status === 'live'
      ? `<div class="finding good"><strong>${esc(c.source)}</strong> : OK</div>`
      : `<div class="finding"><strong>${esc(c.source)}</strong> : indisponible, aucune conclusion.</div>`).join('') : '');
}

async function init() {
  const params = new URLSearchParams(location.search);
  currentUrl = params.get('url') || '';
  if (!currentUrl && typeof chrome !== 'undefined' && chrome.tabs) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    currentUrl = (tab && tab.url) || '';
  }
  $('url').innerHTML = currentUrl ? 'Site : <code>' + esc(currentUrl) + '</code>' : 'Aucun site lisible dans cet onglet.';
  if (currentUrl) render(ScamShield.analyzeUrl(currentUrl));
}
$('online').addEventListener('click', async () => {
  if (!currentUrl) return;
  $('online').disabled = true; $('online').textContent = 'Vérification…';
  try {
    const base = ScamShield.analyzeUrl(currentUrl);
    const checks = await ScamShield.runOnlineChecks(base.parsed, $('company').value.trim() || null);
    render(ScamShield.mergeOnline(base, checks));
  } finally { $('online').disabled = false; $('online').textContent = 'Vérifier en ligne'; }
});
$('block').addEventListener('click', async () => {
  const domain = last && last.registrableDomain;
  if (!domain || typeof chrome === 'undefined') return;
  const { block = [] } = await chrome.storage.local.get('block');
  if (!block.includes(domain)) block.push(domain);
  await chrome.storage.local.set({ block });
  $('block').textContent = 'Bloqué ✓ ' + domain;
});
$('options').addEventListener('click', () => { if (typeof chrome !== 'undefined' && chrome.runtime.openOptionsPage) chrome.runtime.openOptionsPage(); });
init();
