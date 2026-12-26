'use strict';
const $ = id => document.getElementById(id);
async function load() {
  const { autoCheck = false, block = [], allow = [] } = await chrome.storage.local.get(['autoCheck', 'block', 'allow']);
  $('auto').checked = !!autoCheck;
  $('block').value = block.join('\n');
  $('allow').value = allow.join('\n');
}
$('auto').addEventListener('change', async (e) => {
  if (e.target.checked) {
    const granted = await chrome.permissions.request({ permissions: ['scripting'], origins: ['https://*/*', 'http://*/*'] });
    if (!granted) {
      e.target.checked = false;
      $('auto-status').textContent = 'Autorisation refusée : la vérification automatique reste désactivée. La popup et le clic droit fonctionnent toujours.';
      return;
    }
    $('auto-status').textContent = 'Activée. Analyse locale uniquement, aucun envoi réseau.';
  } else {
    $('auto-status').textContent = 'Désactivée.';
  }
  await chrome.storage.local.set({ autoCheck: e.target.checked });
});
$('save').addEventListener('click', async () => {
  const parse = v => [...new Set(v.split('\n').map(s => s.trim().toLowerCase()).filter(Boolean))];
  await chrome.storage.local.set({ block: parse($('block').value), allow: parse($('allow').value) });
  $('saved').textContent = 'Enregistré ✓';
});
load();
