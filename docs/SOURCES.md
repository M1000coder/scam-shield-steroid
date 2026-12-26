# Sources officielles gratuites utilisées

Vérifiées le 2026-12-26. Toutes gratuites, sans compte ni clé API. Appelées **uniquement** quand l’utilisateur clique « Vérifier en ligne ».

| Source | Ce qu’elle prouve | Endpoint | Limites |
|---|---|---|---|
| RDAP (registres de domaines, via rdap.org) | Âge du domaine, registrar, statut, DNSSEC | `https://rdap.org/domain/<domaine>` | Certains ccTLD sans RDAP ; rate-limit des registres |
| DNS over HTTPS Cloudflare 1.1.1.1 | A/AAAA/MX/NS, SPF, DMARC | `https://cloudflare-dns.com/dns-query` | Vue du résolveur, cache TTL |
| Certificate Transparency (crt.sh, Sectigo) | Certificats TLS publics, premier vu | `https://crt.sh/?q=<domaine>&output=json` | Parfois lent/indisponible ; historique seulement |
| Annuaire des entreprises (DINUM, INSEE/INPI, data.gouv.fr) | Existence, actif/cessé, création, adresse, activité, dirigeants | `https://recherche-entreprises.api.gouv.fr/search` | France uniquement ; données diffusibles Sirene ; 7 req/s/IP |

## Signalement (liens, aucune donnée envoyée par l’outil)
- Cybermalveillance.gouv.fr — https://www.cybermalveillance.gouv.fr/
- SignalConso — https://signal.conso.gouv.fr/
- PHAROS / internet-signalement.gouv.fr — https://www.internet-signalement.gouv.fr/
- Signal Spam — https://www.signal-spam.fr/
- VIES (TVA UE) — https://ec.europa.eu/taxation_customs/vies/

## Écartées volontairement
Google Safe Browsing, VirusTotal, urlscan (soumission) : clés API et/ou envoi d’URL à un tiers. Flux de listes noires complets : payants. Le choix ici : local d’abord, registres officiels ensuite, zéro clé, zéro traqueur.
