# Scam Shield — check the site and the company before you click, pay or sign

![Scam Shield](assets/hero.svg)

**That “PayPal” link from an SMS? Paste it here first.** Scam Shield reads the real domain, spots brand copies (typosquatting, homoglyphs, brand-in-subdomain tricks, stolen favicons), then — only if you click — asks official free registries how old the domain is and whether the company actually exists and is still active. You get a prudent risk score with every clue explained in plain French, never a fake “100% safe” stamp.

## Try it

- **Web app:** open `index.html` (or the GitHub Pages link) and paste a link, domain, email, SIREN/SIRET, VAT number, or the full text of a suspicious message.
- **Browser extension (Chrome/Edge/Brave/Firefox):** load the `extension/` folder as an unpacked extension — step by step in [docs/EXTENSION_INSTALL.md](docs/EXTENSION_INSTALL.md). Right-click any link → “Scam Shield : vérifier ce lien”.

## What it checks

**Locally, instantly, nothing sent:**
- Real registrable domain vs brand names hidden in subdomains (`paypal.com.secure-login.example` belongs to `secure-login.example`)
- Typosquatting (edit distance, transposed letters), homoglyphs (`paypa1`, Cyrillic lookalikes, mixed alphabets), punycode
- Official-domain list for 40+ brands (banks, La Poste, Ameli, impôts, Amazon, PayPal…) — exact match only
- Favicon/logo visual similarity (perceptual hash, computed on your device)
- IP hosts, URL shorteners, credentials in URL, dangerous file extensions, open redirects, bait keywords
- Message analysis: artificial urgency, gift-card/crypto payment, requests for codes, parcel-fee and fake-fine scams
- SIREN/SIRET checksum (Luhn) and French VAT key validation

**Online, only on your click, free official sources, no account, no key:**
- **RDAP** — domain age, registrar, registry status, DNSSEC
- **DNS over HTTPS (Cloudflare 1.1.1.1)** — A/AAAA/MX/NS, SPF, DMARC
- **Certificate Transparency (crt.sh)** — public TLS certificates
- **Annuaire des entreprises (data.gouv.fr, INSEE/INPI)** — does the French company exist, is it active or ceased, when was it created, where, doing what

If a source is down, it says “unavailable” and draws no conclusion. Nothing is invented.

## Honest limits

- A low score is **not a guarantee** and a high score is **not proof**. A new honest shop can look suspicious; an old, well-copied scam can look clean.
- Company verification covers the French official register; foreign companies need their own registry (VIES link included for EU VAT).
- The extension’s auto-check is off by default and needs your explicit browser permission; without it, popup + right-click still work.
- Not tested yet on a real iPhone/Safari or in the Chrome Web Store — install is manual (unpacked), which is free forever.

## Masterclass

The full method — reading domains right-to-left, the 7 reflexes, how each check works, what to do if you already clicked or paid — is in [docs/MASTERCLASS.md](docs/MASTERCLASS.md) (French) and [GUIDE_FR.md](GUIDE_FR.md).

## Privacy

No account, no tracker, no Scam Shield server. History and allow/block lists live in your browser’s local storage, exportable as JSON. Online checks send only the domain or company name to the sources above.

## Development

```bash
node tests/test.js        # engine + manifest + file checks
python3 build.py          # rebuild index.html from app.template.html + engine.js
```

One engine (`engine.js`) powers both the web app and the extension, so both judge identically.
