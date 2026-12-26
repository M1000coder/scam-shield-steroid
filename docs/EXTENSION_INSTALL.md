# Installer l’extension Scam Shield (gratuit, sans store)

L’extension est au format **Manifest V3**, le standard actuel de Chrome/Edge/Brave et accepté par Firefox. Elle n’est pas publiée dans un store : on la charge depuis le dossier `extension/` du repo. C’est gratuit et ça le restera.

## Chrome / Edge / Brave / Arc
1. Télécharge le repo (Code → Download ZIP) et décompresse-le, ou clone-le.
2. Ouvre `chrome://extensions` (Edge : `edge://extensions`).
3. Active **Mode développeur** (interrupteur en haut à droite).
4. Clique **Charger l’extension non empaquetée** et choisis le dossier **`extension/`**.
5. Épingle l’icône bouclier dans la barre d’outils.

## Firefox
1. Ouvre `about:debugging#/runtime/this-firefox`.
2. **Charger un module complémentaire temporaire** → choisis `extension/manifest.json`.
3. Note : en temporaire, Firefox retire l’extension au redémarrage. Pour une installation durable, il faudrait une signature Mozilla (gratuite, compte développeur) — non faite à ce jour.

## Utilisation
- **Sur une page** : clique l’icône → score et indices de la page ouverte.
- **Sur un lien** : clic droit → « Scam Shield : vérifier ce lien » (avant de cliquer !).
- **Sur un texte** : sélectionne un SMS/e-mail collé dans une page → clic droit → vérifier ce texte.
- **Vérification en ligne** : bouton dans la popup (sources officielles gratuites).
- **Auto-check** : Options → activer. Le navigateur demandera l’accès aux sites ; l’analyse reste 100 % locale. Refus = popup et clic droit continuent de marcher.

## Permissions, en toute transparence
| Permission | Pourquoi |
|---|---|
| `activeTab` | Lire l’URL de l’onglet quand tu cliques l’icône |
| `storage` | Tes listes bloqué/connu et le réglage auto-check, en local |
| `contextMenus` | Le clic droit « vérifier ce lien » |
| Hôtes API (4 domaines) | RDAP, DNS Cloudflare, crt.sh, Annuaire des entreprises — seulement au clic « en ligne » |
| `scripting` + accès sites (**optionnels**) | Bandeau d’alerte et auto-check, uniquement si tu les actives |

Aucun compte, aucun traqueur, aucun serveur Scam Shield.
