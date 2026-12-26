'use strict';
/* Scam Shield service worker (MV3).
   - Context menu: check a link / selection / page.
   - Optional auto-check: only if the user enabled it in Options AND granted
     the optional host permission. Local heuristics only, no network.
   - Blocked domains: badge + warning banner (scripting, optional). */
importScripts('engine.js');

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: 'check-link', title: 'Scam Shield : vérifier ce lien', contexts: ['link'] });
  chrome.contextMenus.create({ id: 'check-selection', title: 'Scam Shield : vérifier ce texte', contexts: ['selection'] });
  chrome.contextMenus.create({ id: 'check-page', title: 'Scam Shield : vérifier cette page', contexts: ['page'] });
});

chrome.contextMenus.onClicked.addListener((info) => {
  const target = info.linkUrl || info.selectionText || info.pageUrl || '';
  const url = chrome.runtime.getURL('popup.html') + '?url=' + encodeURIComponent(target);
  chrome.tabs.create({ url });
});

async function warnBanner(tabId, text) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (msg) => {
        if (document.getElementById('scam-shield-banner')) return;
        const bar = document.createElement('div');
        bar.id = 'scam-shield-banner';
        bar.setAttribute('role', 'alert');
        bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483647;background:#4d0a22;color:#fff;padding:12px 16px;font:600 15px system-ui,sans-serif;text-align:center';
        bar.textContent = '🛡️ Scam Shield : ' + msg + ' ';
        const close = document.createElement('button');
        close.textContent = 'Fermer';
        close.style.cssText = 'margin-left:10px;padding:4px 12px;border-radius:999px;border:0;cursor:pointer';
        close.onclick = () => bar.remove();
        bar.appendChild(close);
        document.documentElement.appendChild(bar);
      },
      args: [text]
    });
  } catch (e) { /* scripting not granted: badge only */ }
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.url || !/^https?:/.test(tab.url)) return;
  const { autoCheck = false, block = [] } = await chrome.storage.local.get(['autoCheck', 'block']);
  const result = ScamShield.analyzeUrl(tab.url);
  const domain = result.registrableDomain;
  if (domain && block.includes(domain)) {
    chrome.action.setBadgeText({ tabId, text: '⛔' });
    chrome.action.setBadgeBackgroundColor({ tabId, color: '#ff2e63' });
    warnBanner(tabId, 'domaine que tu as bloqué (' + domain + '). Ne saisis rien.');
    return;
  }
  if (!autoCheck) { chrome.action.setBadgeText({ tabId, text: '' }); return; }
  if (result.score >= 45) {
    chrome.action.setBadgeText({ tabId, text: String(result.score) });
    chrome.action.setBadgeBackgroundColor({ tabId, color: result.score >= 70 ? '#ff2e63' : '#ff5a5a' });
    if (result.score >= 70) warnBanner(tabId, 'risque critique (' + result.score + '/100). ' + (result.findings.find(f => f.points > 0)?.text || ''));
  } else {
    chrome.action.setBadgeText({ tabId, text: '' });
  }
});
