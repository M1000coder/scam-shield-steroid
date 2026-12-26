/* Scam Shield engine — original code, local-first, no tracking.
   Works in browser (window.ScamShield) and Node (module.exports) for tests. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ScamShield = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Official domains per brand (registrable domains). A host that merely
     CONTAINS a brand name is not official: only exact registrable-domain
     matches (or subdomains of them) count. */
  const BRANDS = [
    { name: 'PayPal', domains: ['paypal.com', 'paypal.fr', 'paypal.me'] },
    { name: 'Amazon', domains: ['amazon.com', 'amazon.fr', 'amazon.co.uk', 'amazon.de', 'amazon.es', 'amazon.it'] },
    { name: 'Apple', domains: ['apple.com', 'icloud.com'] },
    { name: 'Microsoft', domains: ['microsoft.com', 'live.com', 'outlook.com', 'office.com', 'microsoftonline.com'] },
    { name: 'Google', domains: ['google.com', 'google.fr', 'gmail.com', 'youtube.com', 'youtu.be'] },
    { name: 'Meta/Facebook', domains: ['facebook.com', 'instagram.com', 'meta.com', 'whatsapp.com', 'messenger.com'] },
    { name: 'Netflix', domains: ['netflix.com'] },
    { name: 'TikTok', domains: ['tiktok.com'] },
    { name: 'Snapchat', domains: ['snapchat.com'] },
    { name: 'Discord', domains: ['discord.com', 'discord.gg'] },
    { name: 'Steam', domains: ['steampowered.com', 'steamcommunity.com'] },
    { name: 'Binance', domains: ['binance.com', 'binance.fr'] },
    { name: 'Coinbase', domains: ['coinbase.com'] },
    { name: 'La Poste', domains: ['laposte.fr', 'laposte.net', 'colissimo.fr'] },
    { name: 'Ameli', domains: ['ameli.fr', 'ameli-direct.fr'] },
    { name: 'Impôts (DGFiP)', domains: ['impots.gouv.fr'] },
    { name: 'Service-Public', domains: ['service-public.fr', 'service-public.gouv.fr'] },
    { name: 'FranceConnect', domains: ['franceconnect.gouv.fr'] },
    { name: 'ANTS', domains: ['ants.gouv.fr'] },
    { name: 'CAF', domains: ['caf.fr'] },
    { name: 'France Travail', domains: ['francetravail.fr', 'pole-emploi.fr'] },
    { name: 'SNCF', domains: ['sncf.com', 'sncf-connect.com', 'oui.sncf'] },
    { name: 'Orange', domains: ['orange.fr', 'orange.com', 'sosh.fr'] },
    { name: 'SFR', domains: ['sfr.fr', 'red-by-sfr.fr'] },
    { name: 'Bouygues Telecom', domains: ['bouyguestelecom.fr'] },
    { name: 'Free', domains: ['free.fr', 'free-mobile.fr'] },
    { name: 'BNP Paribas', domains: ['bnpparibas.fr', 'mabanque.bnpparibas'] },
    { name: 'Crédit Agricole', domains: ['credit-agricole.fr'] },
    { name: 'Société Générale', domains: ['societegenerale.fr', 'particuliers.sg.fr'] },
    { name: 'LCL', domains: ['lcl.fr'] },
    { name: 'La Banque Postale', domains: ['labanquepostale.fr'] },
    { name: 'Boursorama', domains: ['boursorama.com', 'boursobank.com'] },
    { name: 'Revolut', domains: ['revolut.com'] },
    { name: 'Leboncoin', domains: ['leboncoin.fr'] },
    { name: 'Vinted', domains: ['vinted.fr', 'vinted.com'] },
    { name: 'Cdiscount', domains: ['cdiscount.com'] },
    { name: 'Fnac', domains: ['fnac.com'] },
    { name: 'Darty', domains: ['darty.com'] },
    { name: 'Chronopost', domains: ['chronopost.fr'] },
    { name: 'Mondial Relay', domains: ['mondialrelay.fr'] },
    { name: 'UPS', domains: ['ups.com'] },
    { name: 'FedEx', domains: ['fedex.com'] },
    { name: 'DHL', domains: ['dhl.com', 'dhl.fr'] },
    { name: 'EDF', domains: ['edf.fr'] },
    { name: 'Engie', domains: ['engie.fr'] },
    { name: 'Doctolib', domains: ['doctolib.fr'] }
  ];

  const SHORTENERS = ['bit.ly','tinyurl.com','t.co','goo.gl','ow.ly','is.gd','buff.ly','rebrand.ly','cutt.ly','shorturl.at','rb.gy','tiny.cc','s.id','v.gd','qr.ae'];
  const RISKY_TLDS = ['zip','mov','top','xyz','click','link','gq','tk','ml','cf','ga','work','party','review','science','trade','webcam','bid','loan','men','date','faith','accountant','cricket','download','racing','win','stream','gdn','mom','lol','quest','cfd','sbs','bond','hair','beauty','skin','makeup','boats','homes','autos','motorcycles','yachts'];
  const KEYWORDS = ['login','signin','verify','verification','secure','security','update','confirm','account','wallet','recover','unlock','suspended','alert','urgent','gift','free','bonus','prize','winner','refund','payment','billing','invoice','support','helpdesk','auth','password','credential','connexion','verifier','securise','compte','remboursement','colis','livraison','amende','paiement'];
  const DANGEROUS_EXT = ['exe','apk','msi','dmg','scr','bat','cmd','ps1','vbs','js','jar','com','pif','hta','lnk','iso','img'];

  /* Homoglyph / confusable folding: Cyrillic/Greek lookalikes, digit-letter
     swaps and common visual substitutions folded to a canonical form. */
  const CONFUSABLES = {
    'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','к':'k','м':'m','н':'h','т':'t','в':'b','ѕ':'s','і':'i','ј':'j','ԁ':'d','ɡ':'g','ⅼ':'l','ο':'o','α':'a','е':'e','ρ':'p','τ':'t','ν':'v','κ':'k','χ':'x','ω':'w','ß':'ss','æ':'ae','œ':'oe','ø':'o','đ':'d','ł':'l','ı':'i','0':'o','1':'l','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s','!':'i','|':'l','rn':'m','vv':'w','cl':'d','ii':'u'
  };
  function foldConfusables(s) {
    let out = String(s || '').toLowerCase();
    // multi-char first
    out = out.replace(/rn/g, 'm').replace(/vv/g, 'w');
    out = out.split('').map(ch => CONFUSABLES[ch] || ch).join('');
    return out.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function scriptOf(ch) {
    const c = ch.codePointAt(0);
    if (c < 0x0250) return 'latin';
    if (c >= 0x0400 && c <= 0x04FF) return 'cyrillic';
    if (c >= 0x0370 && c <= 0x03FF) return 'greek';
    if (c >= 0x4E00 && c <= 0x9FFF) return 'cjk';
    if (c >= 0x0600 && c <= 0x06FF) return 'arabic';
    if (c >= 0x0590 && c <= 0x05FF) return 'hebrew';
    return 'other';
  }
  function mixedScripts(host) {
    const scripts = new Set();
    for (const ch of host) if (/\p{L}/u.test(ch)) scripts.add(scriptOf(ch));
    scripts.delete('other');
    return [...scripts];
  }

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  function similarity(a, b) {
    if (!a || !b) return 0;
    return 1 - levenshtein(a, b) / Math.max(a.length, b.length);
  }

  /* Minimal public-suffix handling for common multi-part suffixes. */
  const MULTI_SUFFIX = ['co.uk','org.uk','ac.uk','gov.uk','com.au','net.au','org.au','co.nz','com.br','com.cn','com.tw','co.jp','co.kr','com.mx','com.ar','com.co','co.in','com.sg','com.hk','gouv.fr','asso.fr','nom.fr'];
  function registrableDomain(host) {
    host = String(host || '').toLowerCase().replace(/\.$/, '');
    const parts = host.split('.').filter(Boolean);
    if (parts.length <= 2) return host;
    const last2 = parts.slice(-2).join('.');
    if (MULTI_SUFFIX.includes(last2)) return parts.slice(-3).join('.');
    return last2;
  }
  function sldOf(host) {
    const reg = registrableDomain(host);
    return reg.split('.')[0] || '';
  }

  /* Punycode decoding (RFC 3492) so homoglyph domains hidden behind xn--
     can be unmasked and compared to brands. */
  function punycodeDecodeLabel(label) {
    if (!label.startsWith('xn--')) return label;
    const input = label.slice(4);
    const output = [];
    let idx = input.lastIndexOf('-');
    let basic = idx >= 0 ? input.slice(0, idx) : '';
    let rest = idx >= 0 ? input.slice(idx + 1) : input;
    for (const ch of basic) output.push(ch.codePointAt(0));
    let n = 128, i = 0, bias = 72;
    const digit = c => c >= '0' && c <= '9' ? c.charCodeAt(0) - 22 : c >= 'a' && c <= 'z' ? c.charCodeAt(0) - 97 : c >= 'A' && c <= 'Z' ? c.charCodeAt(0) - 65 : 36;
    const adapt = (delta, numPoints, first) => {
      delta = first ? Math.floor(delta / 700) : Math.floor(delta / 2);
      delta += Math.floor(delta / numPoints);
      let k = 0;
      while (delta > 455) { delta = Math.floor(delta / 35); k += 36; }
      return k + Math.floor(36 * delta / (delta + 38));
    };
    let pos = 0;
    try {
      while (pos < rest.length) {
        const oldi = i;
        let w = 1;
        for (let k = 36; ; k += 36) {
          if (pos >= rest.length) throw new Error('bad punycode');
          const d = digit(rest[pos++]);
          if (d >= 36) throw new Error('bad punycode');
          i += d * w;
          const t = k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias;
          if (d < t) break;
          w *= (36 - t);
        }
        const outLen = output.length + 1;
        bias = adapt(i - oldi, outLen, oldi === 0);
        n += Math.floor(i / outLen);
        i = i % outLen;
        output.splice(i, 0, n);
        i++;
      }
    } catch (e) { return label; }
    return String.fromCodePoint(...output);
  }
  function decodeHost(host) {
    return String(host || '').split('.').map(punycodeDecodeLabel).join('.');
  }

  function parseInput(raw) {
    const input = String(raw || '').trim();
    if (!input) return { kind: 'empty', input };
    const digits = input.replace(/[\s.]/g, '');
    if (/^\d{9}$/.test(digits)) return { kind: 'siren', input, siren: digits };
    if (/^\d{14}$/.test(digits)) return { kind: 'siret', input, siret: digits, siren: digits.slice(0, 9) };
    if (/^FR[0-9A-Z]{2}\d{9}$/i.test(digits)) return { kind: 'vat-fr', input, vat: digits.toUpperCase(), siren: digits.slice(4) };
    if (!input.includes('://') && /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(input)) {
      const domain = input.split('@')[1].toLowerCase();
      return { kind: 'email', input, domain, url: null };
    }
    let candidate = input;
    if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(candidate) && !/\s/.test(candidate)) candidate = 'https://' + candidate;
    try {
      const url = new URL(candidate);
      if (/^https?:$/.test(url.protocol) || /^(data|javascript|file):$/.test(url.protocol)) {
        return { kind: 'url', input, url, host: url.hostname.toLowerCase() };
      }
    } catch (e) { /* fall through */ }
    if (input.length > 40 || /\s/.test(input)) return { kind: 'message', input };
    return { kind: 'company', input };
  }

  function luhnValid(num) {
    let sum = 0, alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
      let d = Number(num[i]);
      if (alt) { d *= 2; if (d > 9) d -= 9; }
      sum += d; alt = !alt;
    }
    return num.length > 0 && sum % 10 === 0;
  }
  function sirenValid(s) { return /^\d{9}$/.test(s) && luhnValid(s); }
  function siretValid(s) {
    if (!/^\d{14}$/.test(s)) return false;
    if (s.startsWith('356000000')) { // La Poste exception: sum of digits multiple of 5
      return s.split('').reduce((a, d) => a + Number(d), 0) % 5 === 0;
    }
    return luhnValid(s);
  }
  function vatFrValid(vat) {
    const m = /^FR(\d{2})(\d{9})$/.exec(String(vat).toUpperCase());
    if (!m) return false;
    const key = Number(m[1]), siren = Number(m[2]);
    return key === (12 + 3 * (siren % 97)) % 97;
  }

  /* Brand-copy detection: exact official, brand in subdomain, brand in SLD,
     typosquat (edit distance / confusable fold), brand+keyword combos. */
  function brandCheck(host) {
    const findings = [];
    const reg = registrableDomain(host);
    const sld = sldOf(host);
    const sub = host.slice(0, Math.max(0, host.length - reg.length - 1));
    const foldedSld = foldConfusables(sld);
    const foldedHost = foldConfusables(host);
    for (const brand of BRANDS) {
      const official = brand.domains.some(d => reg === d || host === d || host.endsWith('.' + d));
      if (official) return { official: brand, findings: [{ level: 'good', points: -25, code: 'official-domain', text: `Domaine officiel de ${brand.name} (${reg}).` }] };
    }
    for (const brand of BRANDS) {
      const tokens = [...new Set(brand.domains.map(d => foldConfusables(sldOf(d))))].filter(t => t.length >= 4);
      for (const token of tokens) {
        // brand token inside subdomain but registrable domain is someone else
        if (sub && foldConfusables(sub).split(/[.-]/).includes(token)) {
          findings.push({ level: 'critical', points: 45, code: 'brand-in-subdomain', text: `« ${brand.name} » est seulement dans un sous-domaine : le vrai domaine est ${reg}, pas celui de ${brand.name}.` });
          continue;
        }
        if (foldedSld === token && sld !== token) {
          findings.push({ level: 'critical', points: 50, code: 'homoglyph', text: `Homoglyphe : ${sld} imite visuellement ${brand.name} (caractères ressemblants).` });
          continue;
        }
        if (foldedSld.includes(token) && foldedSld !== token) {
          findings.push({ level: 'high', points: 38, code: 'brand-in-domain', text: `Le domaine contient « ${token} » (${brand.name}) sans être le domaine officiel.` });
          continue;
        }
        const dist = levenshtein(foldedSld, token);
        const sim = similarity(foldedSld, token);
        if ((dist === 1 && token.length >= 5) || (dist === 2 && token.length >= 8 && sim >= 0.72)) {
          findings.push({ level: 'high', points: 36, code: 'typosquat', text: `Typosquatting possible : ${sld} ressemble à ${brand.name} (${token}) à ${dist} lettre(s) près.` });
          continue;
        }
        // transposed letters
        if (foldedSld.length === token.length && foldedSld !== token) {
          let diffs = [];
          for (let i = 0; i < token.length; i++) if (foldedSld[i] !== token[i]) diffs.push(i);
          if (diffs.length === 2 && diffs[1] === diffs[0] + 1 && foldedSld[diffs[0]] === token[diffs[1]] && foldedSld[diffs[1]] === token[diffs[0]]) {
            findings.push({ level: 'high', points: 36, code: 'typosquat-transpose', text: `Lettres inversées par rapport à ${brand.name} : ${sld} vs ${token}.` });
          }
        }
      }
    }
    // de-duplicate, keep strongest per code+brand text
    const seen = new Set();
    return { official: null, findings: findings.filter(f => { const k = f.code + f.text; if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => b.points - a.points).slice(0, 4) };
  }

  function analyzeUrl(raw) {
    const parsed = parseInput(raw);
    const findings = [];
    let score = 0;
    const add = (level, points, code, text) => { findings.push({ level, points, code, text }); score += points; };

    if (parsed.kind === 'empty') return { parsed, score: 0, verdict: 'inconnu', confidence: 0, findings: [{ level: 'info', points: 0, code: 'empty', text: 'Colle un lien, un domaine, un e-mail, un SIREN/SIRET ou un message.' }] };

    if (parsed.kind === 'siren' || parsed.kind === 'siret' || parsed.kind === 'vat-fr') {
      if (parsed.siren) {
        if (sirenValid(parsed.siren)) add('good', -10, 'siren-luhn', 'SIREN : clé de contrôle (Luhn) valide. Vérifie ensuite qu’il est actif au registre officiel.');
        else add('high', 35, 'siren-luhn', 'SIREN : clé de contrôle invalide — numéro probablement inventé ou mal copié.');
      }
      if (parsed.siret) {
        if (siretValid(parsed.siret)) add('good', -5, 'siret-luhn', 'SIRET : clé de contrôle valide.');
        else add('high', 30, 'siret-luhn', 'SIRET : clé de contrôle invalide.');
      }
      if (parsed.vat) {
        if (vatFrValid(parsed.vat)) add('good', -5, 'vat-key', 'N° TVA FR : clé calculée cohérente avec le SIREN.');
        else add('high', 30, 'vat-key', 'N° TVA FR : clé incohérente avec le SIREN.');
      }
      return finish(parsed, score, findings, 35);
    }

    if (parsed.kind === 'message' || parsed.kind === 'company') {
      return analyzeMessage(parsed);
    }

    const host = parsed.host || parsed.domain || '';
    const url = parsed.url;
    const reg = registrableDomain(host);
    const sld = sldOf(host);
    const labels = host.split('.').filter(Boolean);
    const tld = labels[labels.length - 1] || '';

    if (url) {
      if (url.protocol === 'http:') add('medium', 14, 'http', 'Pas de HTTPS : les données transitent en clair. Ne saisis aucun mot de passe ni paiement.');
      else if (url.protocol === 'https:') add('info', 0, 'https', 'HTTPS présent — nécessaire, mais pas une preuve d’honnêteté : les arnaques aussi ont un cadenas.');
      if (/^(data|javascript|file):$/.test(url.protocol)) add('critical', 60, 'scheme', `Schéma dangereux : ${url.protocol} — ne clique pas.`);
      if (url.username || url.password) add('critical', 45, 'url-credentials', 'Identifiants intégrés dans l’URL (avant le @) : technique classique pour masquer le vrai domaine.');
      if (url.port && !['80', '443'].includes(url.port)) add('medium', 12, 'port', `Port inhabituel : ${url.port}.`);
      const pathText = foldConfusables(url.pathname + ' ' + url.search);
      const kw = KEYWORDS.filter(k => pathText.includes(k));
      if (kw.length >= 2) add('medium', 10 + Math.min(10, kw.length * 2), 'path-keywords', `Mots sensibles dans le chemin : ${kw.slice(0, 5).join(', ')}.`);
      const ext = (url.pathname.match(/\.([a-z0-9]{2,4})$/i) || [])[1];
      if (ext && DANGEROUS_EXT.includes(ext.toLowerCase())) add('critical', 45, 'dangerous-ext', `Lien direct vers un fichier exécutable (.${ext}) : ne télécharge pas.`);
      if (/[?&](url|redirect|next|return|goto|target)=https?%3A/i.test(url.search)) add('medium', 14, 'open-redirect', 'Paramètre de redirection vers un autre site : la destination réelle peut différer.');
      if (url.href.length > 180) add('low', 6, 'long-url', 'URL très longue, souvent utilisée pour noyer le vrai domaine.');
    }
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')) add('high', 32, 'ip-host', 'Adresse IP au lieu d’un nom de domaine : quasi jamais légitime pour une marque ou une banque.');
    const decodedHost = decodeHost(host);
    if (host.includes('xn--')) add('high', 30, 'punycode', `Domaine punycode (xn--) : forme réelle « ${decodedHost} ». Vérifie le nom caractère par caractère.`);
    const scripts = mixedScripts(decodedHost);
    if (scripts.length > 1) add('critical', 42, 'mixed-scripts', `Alphabets mélangés dans le domaine (${scripts.join(' + ')}) : signe d’homoglyphe.`);
    if (SHORTENERS.includes(reg)) add('medium', 18, 'shortener', 'Lien raccourci : la destination réelle est cachée. Déplie-le avant de cliquer.');
    if (RISKY_TLDS.includes(tld)) add('low', 8, 'tld', `Extension .${tld} souvent abusée par les arnaques (faible indice seul, à combiner).`);
    if (labels.length >= 5) add('medium', 12, 'many-subdomains', `${labels.length} niveaux de sous-domaines : technique pour faire croire à un site officiel.`);
    const hyphens = (sld.replace(/^xn--/, '').match(/-/g) || []).length;
    if (hyphens >= 2) add('low', 7, 'hyphens', 'Plusieurs tirets dans le nom de domaine, fréquent sur les copies.');
    if (!sld.startsWith('xn--') && /\d/.test(sld) && /[a-z]/i.test(sld)) add('low', 5, 'digits', 'Chiffres mélangés aux lettres dans le domaine (ex. paypa1, amaz0n).');
    if (sld.length >= 22) add('low', 6, 'long-sld', 'Nom de domaine très long.');
    const hostKw = KEYWORDS.filter(k => foldConfusables(sld).includes(k));
    if (hostKw.length) add('medium', 9 + Math.min(9, hostKw.length * 3), 'domain-keywords', `Mot(s) d’appât dans le domaine : ${hostKw.slice(0, 4).join(', ')}.`);

    const brand = brandCheck(decodedHost);
    for (const f of brand.findings) add(f.level, f.points, f.code, f.text);
    if (!brand.official && !brand.findings.length) {
      add('info', 0, 'no-brand', 'Aucune imitation de marque connue détectée dans le domaine. Ça ne prouve pas que le site est honnête.');
    }
    if (parsed.kind === 'email') {
      add('info', 0, 'email-domain', `Domaine de l’expéditeur : ${host}. Compare-le au domaine officiel, lettre par lettre.`);
    }
    const result = finish(parsed, score, findings, brand.official ? 70 : 45);
    result.brand = brand;
    result.registrableDomain = reg;
    return result;
  }

  const MESSAGE_RULES = [
    { re: /(urgent|immédiat|sous \d+\s?(h|heures?)|dernier avis|compte (sera )?(bloqué|suspendu|fermé)|action requise)/i, points: 16, code: 'urgency', text: 'Urgence artificielle : on te presse pour t’empêcher de vérifier.' },
    { re: /(cartes? cadeaux?|gift cards?|bitcoin|crypto|virement (instantané|urgent)|western union|moneygram|transcash|pcs|neosurf)/i, points: 30, code: 'payment-untraceable', text: 'Paiement intraçable demandé (carte cadeau, crypto, virement urgent) : signal d’arnaque majeur.' },
    { re: /(code (de )?(vérification|confirmation|sécurité)|mot de passe|code secret|identifiants|numéro de carte|cryptogramme)/i, points: 26, code: 'asks-secrets', text: 'Demande de code/mot de passe/données de carte : aucune banque ni administration ne demande ça par message.' },
    { re: /(vous avez gagné|gagnant|prix|loterie|iphone gratuit|remboursement de \d|trop-perçu)/i, points: 18, code: 'too-good', text: 'Gain ou remboursement inattendu : appât classique.' },
    { re: /(ne (le )?dites à personne|secret|confidentiel|ne prévenez pas)/i, points: 16, code: 'secrecy', text: 'On te demande de garder le secret : isolement typique des escrocs.' },
    { re: /(colis|livraison).{0,40}(frais|taxe|douane|2[.,]\d\d ?€|payer)/i, points: 20, code: 'parcel-fee', text: 'Frais de colis à payer par lien : arnaque SMS très répandue.' },
    { re: /(amende|contravention|antai|stationnement).{0,40}(payer|majorée|lien)/i, points: 20, code: 'fine', text: 'Amende à payer via un lien : les vraies amendes passent par amendes.gouv.fr, jamais par SMS.' },
    { re: /(cher client|cher utilisateur|madame, monsieur,|dear customer)/i, points: 6, code: 'generic', text: 'Formule générique sans ton nom : envoi de masse probable.' },
    { re: /https?:\/\/[^\s]+/i, points: 8, code: 'has-link', text: 'Le message contient un lien : analyse-le séparément avant tout clic.' }
  ];
  function analyzeMessage(parsed) {
    const findings = []; let score = 0;
    for (const rule of MESSAGE_RULES) {
      if (rule.re.test(parsed.input)) { findings.push({ level: rule.points >= 24 ? 'high' : 'medium', points: rule.points, code: rule.code, text: rule.text }); score += rule.points; }
    }
    const urls = parsed.input.match(/https?:\/\/[^\s)]+/gi) || [];
    let worst = null;
    for (const u of urls.slice(0, 3)) {
      const r = analyzeUrl(u.replace(/[.,;]$/, ''));
      if (!worst || r.score > worst.score) worst = r;
    }
    if (worst && worst.score > 0) {
      findings.push({ level: worst.score >= 50 ? 'critical' : 'medium', points: Math.round(worst.score * 0.7), code: 'link-risk', text: `Lien dans le message : risque ${worst.score}/100 (${worst.findings.filter(f => f.points > 0).slice(0, 2).map(f => f.text).join(' ')})` });
      score += Math.round(worst.score * 0.7);
    }
    if (!findings.length) findings.push({ level: 'info', points: 0, code: 'no-signal', text: 'Aucun signal connu dans ce texte. Reste prudent : vérifie l’expéditeur par un canal officiel.' });
    return finish(parsed, score, findings, 40);
  }

  function finish(parsed, score, findings, confidence) {
    score = Math.max(0, Math.min(100, Math.round(score)));
    const verdict = score >= 70 ? 'critique' : score >= 45 ? 'élevé' : score >= 20 ? 'à vérifier' : 'faible';
    const advice = {
      'critique': ['Ne clique pas, ne paie pas, ne saisis rien.', 'Signale le message/site (voir liens de signalement).', 'Si tu as déjà saisi des infos : change tes mots de passe depuis le site officiel et appelle ta banque.'],
      'élevé': ['N’entre aucune donnée sur ce site.', 'Va sur le site officiel en tapant toi-même l’adresse, ou via l’app officielle.', 'Vérifie l’entreprise au registre officiel avant tout paiement.'],
      'à vérifier': ['Vérifie le domaine lettre par lettre et l’entreprise au registre.', 'Évite de payer par virement/carte cadeau ; préfère un moyen avec recours.', 'Cherche des avis indépendants hors du site lui-même.'],
      'faible': ['Aucun signal fort détecté, mais ce n’est jamais une garantie.', 'Reste vigilant sur les prix trop beaux et les demandes urgentes.']
    }[verdict];
    return { parsed, score, verdict, confidence, findings: findings.sort((a, b) => b.points - a.points), advice };
  }

  /* Favicon / logo similarity: perceptual average-hash (aHash) over RGBA
     pixels, computed locally. Compare a site's favicon against the official
     brand favicon hash supplied by the user/extension. Same-looking icon on
     a non-official domain = strong copy signal; different icon proves
     nothing. Pure function over pixel arrays so it is testable. */
  function averageHash(pixels, width, height) {
    // pixels: Uint8ClampedArray RGBA. Downsample to 8x8 grayscale.
    const cells = new Array(64).fill(0), counts = new Array(64).fill(0);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const a = pixels[i + 3] / 255;
      const gray = (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) * a + 255 * (1 - a);
      const cx = Math.min(7, Math.floor(x / width * 8)), cy = Math.min(7, Math.floor(y / height * 8));
      cells[cy * 8 + cx] += gray; counts[cy * 8 + cx]++;
    }
    const avg = cells.map((v, i) => v / Math.max(1, counts[i]));
    const mean = avg.reduce((a, b) => a + b, 0) / 64;
    return avg.map(v => (v >= mean ? '1' : '0')).join('');
  }
  function hashDistance(h1, h2) {
    if (!h1 || !h2 || h1.length !== h2.length) return null;
    let d = 0; for (let i = 0; i < h1.length; i++) if (h1[i] !== h2[i]) d++;
    return d;
  }
  function faviconFinding(host, siteHash, officialHash, brandName) {
    const d = hashDistance(siteHash, officialHash);
    if (d === null) return null;
    const brand = brandCheck(host);
    if (brand.official) return { level: 'info', points: 0, code: 'favicon-official', text: `Favicon comparée sur le domaine officiel de ${brandName} (distance ${d}/64).` };
    if (d <= 6) return { level: 'critical', points: 40, code: 'favicon-copy', text: `Le favicon/logo est quasi identique à celui de ${brandName} (distance ${d}/64) alors que le domaine n’est pas officiel : copie probable.` };
    if (d <= 14) return { level: 'medium', points: 16, code: 'favicon-similar', text: `Favicon ressemblant à celui de ${brandName} (distance ${d}/64) sur un domaine non officiel.` };
    return { level: 'info', points: 0, code: 'favicon-diff', text: `Favicon différent de celui de ${brandName} (distance ${d}/64) — n’exclut pas une copie sans logo.` };
  }

  /* ---- Online checks (only on explicit user action) ---- */
  async function fetchJson(url, opts, timeoutMs) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 9000) : null;
    try {
      const res = await fetch(url, Object.assign({ signal: ctrl ? ctrl.signal : undefined }, opts || {}));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally { if (timer) clearTimeout(timer); }
  }

  async function checkRdap(domain) {
    const data = await fetchJson('https://rdap.org/domain/' + encodeURIComponent(domain), { headers: { Accept: 'application/rdap+json, application/json' } });
    const events = {};
    for (const e of data.events || []) events[e.eventAction] = e.eventDate;
    const registrar = (data.entities || []).filter(e => (e.roles || []).includes('registrar'))
      .map(e => { const v = (e.vcardArray && e.vcardArray[1] || []).find(x => x[0] === 'fn'); return v ? v[3] : null; }).filter(Boolean)[0] || null;
    const created = events.registration ? new Date(events.registration) : null;
    const ageDays = created ? Math.floor((Date.now() - created.getTime()) / 86400000) : null;
    const findings = [];
    if (ageDays !== null) {
      if (ageDays < 30) findings.push({ level: 'high', points: 30, code: 'domain-young', text: `Domaine créé il y a ${ageDays} jour(s) : les arnaques utilisent des domaines très récents.` });
      else if (ageDays < 180) findings.push({ level: 'medium', points: 14, code: 'domain-young', text: `Domaine récent (${ageDays} jours).` });
      else if (ageDays > 730) findings.push({ level: 'good', points: -8, code: 'domain-old', text: `Domaine ancien (${Math.floor(ageDays / 365)} an(s)) — indice rassurant, pas une preuve.` });
    }
    if ((data.status || []).some(s => /hold/i.test(s))) findings.push({ level: 'high', points: 25, code: 'domain-hold', text: 'Statut registre « hold » : domaine suspendu ou en litige.' });
    return { source: 'RDAP (registre officiel du domaine)', status: 'live', data: { registrar, created: events.registration || null, expires: events.expiration || null, updated: events['last changed'] || null, ageDays, status: data.status || [], dnssec: !!(data.secureDNS && data.secureDNS.delegationSigned), nameservers: (data.nameservers || []).map(n => n.ldhName).filter(Boolean) }, findings };
  }

  async function checkDns(domain) {
    const types = ['A', 'AAAA', 'MX', 'NS', 'TXT'];
    const out = {};
    await Promise.all(types.map(async t => {
      try {
        const j = await fetchJson(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${t}`, { headers: { Accept: 'application/dns-json' } });
        out[t] = (j.Answer || []).map(a => a.data);
        out[t + '_status'] = j.Status;
      } catch (e) { out[t] = null; }
    }));
    let dmarc = null;
    try {
      const j = await fetchJson(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent('_dmarc.' + domain)}&type=TXT`, { headers: { Accept: 'application/dns-json' } });
      dmarc = (j.Answer || []).map(a => a.data).join(' ') || null;
    } catch (e) { /* ignore */ }
    const findings = [];
    const hasA = (out.A && out.A.length) || (out.AAAA && out.AAAA.length);
    if (out.A_status === 3) findings.push({ level: 'high', points: 25, code: 'nxdomain', text: 'Le domaine ne résout pas (NXDOMAIN) : site inexistant ou déjà fermé.' });
    else if (!hasA) findings.push({ level: 'medium', points: 10, code: 'no-address', text: 'Aucune adresse A/AAAA trouvée pour ce domaine.' });
    const txt = (out.TXT || []).join(' ');
    if (out.MX && out.MX.length && !/v=spf1/i.test(txt)) findings.push({ level: 'low', points: 5, code: 'no-spf', text: 'E-mails possibles (MX) mais pas de SPF : usurpation d’e-mail plus facile.' });
    if (out.MX && out.MX.length && !dmarc) findings.push({ level: 'low', points: 5, code: 'no-dmarc', text: 'Pas de politique DMARC publiée.' });
    if (dmarc && /p=reject/i.test(dmarc)) findings.push({ level: 'good', points: -4, code: 'dmarc-reject', text: 'DMARC strict (p=reject) : bonne hygiène e-mail.' });
    return { source: 'DNS via Cloudflare 1.1.1.1 (DoH)', status: 'live', data: { A: out.A, AAAA: out.AAAA, MX: out.MX, NS: out.NS, spf: /v=spf1/i.test(txt), dmarc }, findings };
  }

  async function checkCerts(domain) {
    const rows = await fetchJson('https://crt.sh/?q=' + encodeURIComponent(domain) + '&output=json&exclude=expired', {}, 15000);
    const list = Array.isArray(rows) ? rows : [];
    const issuers = [...new Set(list.map(r => r.issuer_name).filter(Boolean))].slice(0, 5);
    const firstSeen = list.map(r => r.not_before).filter(Boolean).sort()[0] || null;
    const findings = [];
    if (!list.length) findings.push({ level: 'medium', points: 10, code: 'no-cert', text: 'Aucun certificat TLS public trouvé pour ce domaine.' });
    else if (firstSeen && (Date.now() - new Date(firstSeen).getTime()) < 30 * 86400000) findings.push({ level: 'medium', points: 12, code: 'cert-young', text: 'Premier certificat émis il y a moins de 30 jours.' });
    return { source: 'Certificate Transparency (crt.sh)', status: 'live', data: { certificates: list.length, issuers, firstSeen }, findings };
  }

  async function checkCompany(query) {
    const j = await fetchJson('https://recherche-entreprises.api.gouv.fr/search?q=' + encodeURIComponent(query) + '&per_page=5');
    const results = (j.results || []).map(r => ({
      name: r.nom_complet || r.nom_raison_sociale || null,
      siren: r.siren || null,
      active: r.etat_administratif === 'A',
      created: r.date_creation || null,
      activity: r.activite_principale || null,
      address: r.siege ? [r.siege.adresse, r.siege.code_postal, r.siege.libelle_commune].filter(Boolean).join(' ') : null,
      directors: (r.dirigeants || []).slice(0, 5).map(d => [d.prenoms, d.nom].filter(Boolean).join(' ') || d.denomination).filter(Boolean)
    }));
    const findings = [];
    if (!results.length) findings.push({ level: 'high', points: 28, code: 'company-not-found', text: 'Aucune entreprise trouvée au registre officiel français pour cette recherche. (Peut être étrangère, non diffusible, ou inventée.)' });
    else if (results.every(r => !r.active)) findings.push({ level: 'critical', points: 40, code: 'company-ceased', text: 'Entreprise(s) trouvée(s) mais cessée(s) au registre : vendre sous ce nom est un signal grave.' });
    else {
      const top = results[0];
      findings.push({ level: 'good', points: -10, code: 'company-active', text: `Entreprise active au registre : ${top.name} (SIREN ${top.siren}${top.created ? ', créée le ' + top.created : ''}). Vérifie que l’adresse et l’activité correspondent au site.` });
      if (top.created && (Date.now() - new Date(top.created).getTime()) < 90 * 86400000) findings.push({ level: 'medium', points: 12, code: 'company-young', text: 'Entreprise créée il y a moins de 90 jours : prudence avant un gros paiement.' });
    }
    return { source: 'Annuaire des entreprises (data.gouv.fr, INSEE/INPI)', status: 'live', data: { results }, findings };
  }

  async function runOnlineChecks(parsed, companyQuery) {
    const checks = [];
    const domain = parsed.host ? registrableDomain(parsed.host) : (parsed.domain ? registrableDomain(parsed.domain) : null);
    const jobs = [];
    if (domain) {
      jobs.push(checkRdap(domain).catch(e => ({ source: 'RDAP', status: 'error', error: String(e.message || e), findings: [] })));
      jobs.push(checkDns(domain).catch(e => ({ source: 'DNS (DoH)', status: 'error', error: String(e.message || e), findings: [] })));
      jobs.push(checkCerts(domain).catch(e => ({ source: 'Certificate Transparency (crt.sh)', status: 'error', error: String(e.message || e), findings: [] })));
    }
    const q = companyQuery || (parsed.kind === 'company' ? parsed.input : null) || parsed.siren || null;
    if (q) jobs.push(checkCompany(q).catch(e => ({ source: 'Annuaire des entreprises', status: 'error', error: String(e.message || e), findings: [] })));
    for (const c of await Promise.all(jobs)) checks.push(c);
    return checks;
  }

  function mergeOnline(base, checks) {
    let score = base.score;
    const findings = [...base.findings];
    let live = 0;
    for (const c of checks) {
      if (c.status === 'live') live++;
      for (const f of c.findings || []) { findings.push(f); score += f.points; }
    }
    const confidence = Math.min(95, base.confidence + live * 12);
    const done = finish(base.parsed, score, findings, confidence);
    done.checks = checks;
    done.brand = base.brand; done.registrableDomain = base.registrableDomain;
    return done;
  }

  const REPORT_LINKS = [
    { label: 'Cybermalveillance.gouv.fr — aide et signalement', url: 'https://www.cybermalveillance.gouv.fr/' },
    { label: 'SignalConso — signaler une entreprise / un site marchand', url: 'https://signal.conso.gouv.fr/' },
    { label: 'Internet-signalement.gouv.fr (PHAROS)', url: 'https://www.internet-signalement.gouv.fr/' },
    { label: 'Signal Spam — e-mails/SMS indésirables', url: 'https://www.signal-spam.fr/' },
    { label: 'Annuaire des entreprises (officiel)', url: 'https://annuaire-entreprises.data.gouv.fr/' },
    { label: 'VIES — vérifier un n° TVA européen', url: 'https://ec.europa.eu/taxation_customs/vies/' }
  ];

  return {
    BRANDS, SHORTENERS, RISKY_TLDS, REPORT_LINKS,
    parseInput, analyzeUrl, analyzeMessage, brandCheck, registrableDomain, sldOf,
    foldConfusables, levenshtein, similarity, mixedScripts,
    sirenValid, siretValid, vatFrValid, luhnValid,
    averageHash, hashDistance, faviconFinding,
    checkRdap, checkDns, checkCerts, checkCompany, runOnlineChecks, mergeOnline
  };
});
