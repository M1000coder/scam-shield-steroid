'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const S = require(path.join(root, 'engine.js'));
let n = 0;
const ok = (cond, msg) => { assert(cond, msg); n++; };
const codes = r => r.findings.map(f => f.code);

// Official domains: exact registrable match only
let r = S.analyzeUrl('https://www.paypal.com/fr/home');
ok(r.brand.official && r.brand.official.name === 'PayPal', 'paypal official');
ok(r.score < 20, 'official low score');
r = S.analyzeUrl('https://secure.impots.gouv.fr/login');
ok(r.brand.official, 'impots.gouv.fr official subdomain');

// Brand in subdomain = critical
r = S.analyzeUrl('https://paypal.com.secure-login.example/verify');
ok(codes(r).includes('brand-in-subdomain'), 'brand in subdomain detected');
ok(r.score >= 45, 'brand in subdomain high score');
ok(r.registrableDomain === 'secure-login.example', 'registrable domain correct');

// Typosquatting variants
for (const u of ['https://paypa1.com/', 'https://arnazon.fr/', 'https://amzaon.com/', 'https://gogle.com/', 'https://paypall.com/', 'https://laposte-livraison.example/']) {
  const rr = S.analyzeUrl(u);
  ok(rr.score >= 20, 'typosquat-ish flagged: ' + u + ' score ' + rr.score);
}
r = S.analyzeUrl('https://paypa1.com/login');
ok(codes(r).some(c => c.startsWith('typosquat') || c === 'homoglyph' || c === 'brand-in-domain'), 'paypa1 copy detected');

// Homoglyph: Cyrillic а in "pаypal"
r = S.analyzeUrl('https://pаypal.com/');
ok(codes(r).includes('mixed-scripts') || codes(r).includes('homoglyph'), 'homoglyph/mixed scripts detected');
ok(r.score >= 40, 'homoglyph high score');

// Punycode, IP, shortener, credentials, dangerous ext, http
ok(codes(S.analyzeUrl('https://xn--paypl-6ve.com/')).includes('punycode'), 'punycode');
ok(codes(S.analyzeUrl('http://185.220.1.1/login')).includes('ip-host'), 'ip host');
ok(codes(S.analyzeUrl('https://bit.ly/abc123')).includes('shortener'), 'shortener');
ok(codes(S.analyzeUrl('https://paypal.com@evil.example/')).includes('url-credentials'), 'credentials in url');
ok(codes(S.analyzeUrl('https://example.com/update.exe')).includes('dangerous-ext'), 'dangerous ext');
ok(codes(S.analyzeUrl('http://example.com/')).includes('http'), 'http flagged');

// Innocent unknown site: no brand accusation, prudent verdict
r = S.analyzeUrl('https://boulangerie-martin.fr/');
ok(!r.brand.official && r.score < 20, 'unknown honest-looking site low score');
ok(['faible', 'à vérifier'].includes(r.verdict), 'prudent verdict wording');

// SIREN / SIRET / VAT checksums
ok(S.sirenValid('443061841'), 'valid siren');
ok(!S.sirenValid('443061842'), 'invalid siren');
ok(S.siretValid('44306184100047') === S.luhnValid('44306184100047'), 'siret luhn consistent');
ok(S.vatFrValid('FR' + String((12 + 3 * (443061841 % 97)) % 97).padStart(2, '0') + '443061841'), 'vat fr key');
r = S.analyzeUrl('443061842');
ok(codes(r).includes('siren-luhn') && r.score >= 30, 'fake siren flagged');

// Message analysis
r = S.analyzeUrl('Votre colis est bloqué. Payez 1,99 € de frais de douane sous 24h : https://laposte-livraison.example/payer');
ok(r.score >= 45, 'parcel sms high score, got ' + r.score);
r = S.analyzeUrl('Bonjour, votre rendez-vous est confirmé pour mardi 10h. À bientôt.');
ok(r.score < 20, 'normal message low score');
r = S.analyzeUrl('URGENT: achetez des cartes cadeaux et envoyez les codes, ne dites à personne');
ok(r.score >= 45, 'gift card scam flagged');

// Favicon similarity (aHash)
const solid = (v) => { const p = new Uint8ClampedArray(64 * 64 * 4); for (let i = 0; i < p.length; i += 4) { p[i] = p[i+1] = p[i+2] = v; p[i+3] = 255; } return p; };
const half = () => { const p = new Uint8ClampedArray(64 * 64 * 4); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const i = (y*64+x)*4; const v = x < 32 ? 0 : 255; p[i]=p[i+1]=p[i+2]=v; p[i+3]=255; } return p; };
const hHalf = S.averageHash(half(), 64, 64);
ok(hHalf.length === 64, 'ahash 64 bits');
ok(S.hashDistance(hHalf, hHalf) === 0, 'identical favicon distance 0');
const f = S.faviconFinding('paypa1.example', hHalf, hHalf, 'PayPal');
ok(f && f.code === 'favicon-copy' && f.points >= 40, 'favicon copy on non-official domain');
const f2 = S.faviconFinding('paypal.com', hHalf, hHalf, 'PayPal');
ok(f2 && f2.points === 0, 'favicon on official domain no penalty');

// Merge online: unavailable source adds nothing, live young domain adds risk
const base = S.analyzeUrl('https://example-shop.example/');
const merged = S.mergeOnline(base, [
  { source: 'RDAP', status: 'error', error: 'HTTP 503', findings: [] },
  { source: 'DNS', status: 'live', findings: [{ level: 'high', points: 30, code: 'domain-young', text: 'young' }] }
]);
ok(merged.score >= base.score + 25, 'online findings merged');
ok(merged.confidence > base.confidence, 'confidence rises with live source');

// Files & extension manifest
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'extension/manifest.json'), 'utf8'));
ok(manifest.manifest_version === 3, 'MV3 manifest');
ok(manifest.action.default_popup === 'popup.html', 'popup declared');
ok(manifest.background.service_worker === 'background.js', 'service worker declared');
ok(!manifest.permissions.includes('<all_urls>'), 'no blanket host permission');
ok((manifest.optional_host_permissions || []).length > 0, 'broad access is optional only');
for (const f of ['index.html','app.template.html','engine.js','README.md','GUIDE_FR.md','LICENSE','metadata.json','social-preview.png','assets/logo.svg','assets/hero.svg','docs/MASTERCLASS.md','docs/EXTENSION_INSTALL.md','docs/SOURCES.md','extension/popup.html','extension/popup.js','extension/background.js','extension/options.html','extension/options.js','extension/engine.js','extension/icon128.png']) {
  ok(fs.existsSync(path.join(root, f)), 'exists ' + f);
}
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
ok(!/https?:\/\/cdn|unpkg|jsdelivr|googleapis/i.test(index), 'no CDN in app');
ok(index.includes('ScamShield'), 'engine inlined in index.html');
for (const id of ['input','company','analyze','online','findings','advice','brands','history','fav-compare']) {
  ok(index.includes('id="' + id + '"'), 'DOM id ' + id);
}
const extEngine = fs.readFileSync(path.join(root, 'extension/engine.js'), 'utf8');
ok(extEngine === fs.readFileSync(path.join(root, 'engine.js'), 'utf8'), 'extension engine in sync');
// Copyright only in LICENSE
for (const f of ['README.md','GUIDE_FR.md','index.html','docs/MASTERCLASS.md']) {
  ok(!/copyright|MIT License/i.test(fs.readFileSync(path.join(root, f), 'utf8')), 'no copyright/MIT mention in ' + f);
}
ok(/Copyright \(c\) 2026 M1000coder/.test(fs.readFileSync(path.join(root, 'LICENSE'), 'utf8')), 'LICENSE holder');
// No personal data
const all = ['index.html','README.md','engine.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
ok(!/oscar/i.test(all), 'no personal name in publishable files');

console.log('scam-shield-steroid tests OK (' + n + ' checks)');
