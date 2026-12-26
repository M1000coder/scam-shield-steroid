# Masterclass anti-arnaque — la méthode Scam Shield

## 1. L’anatomie d’une arnaque en ligne
Presque toutes les arnaques suivent le même scénario : **appât** (colis bloqué, compte suspendu, gain, remboursement) → **urgence** (24 h, dernier avis) → **lien** vers une copie du site officiel → **vol** (identifiants, carte, code de validation) ou **paiement intraçable**. Scam Shield casse la chaîne à l’étape du lien et de l’entreprise, là où les preuves sont vérifiables.

## 2. Lire un domaine comme un pro
- Le **domaine enregistrable** est la seule identité : `secure-login.example` dans `paypal.com.secure-login.example/login`.
- **Marque en sous-domaine** : décor gratuit pour l’escroc. Signal critique.
- **Typosquatting** : `paypa1`, `arnazon` (rn→m), `gogle`, lettres inversées `amzaon`. Scam Shield mesure la distance d’édition et replie les confusables visuels.
- **Homoglyphes** : lettres cyrilliques/grecques identiques à l’œil (`а` ≠ `a`). Alphabets mélangés dans un domaine = alerte maximale. Le punycode `xn--` peut les cacher.
- **Favicon volé** : la copie reprend le logo officiel. L’empreinte visuelle (aHash 8×8) compare les icônes localement ; identique + domaine non officiel = copie probable.
- **Âge du domaine** (RDAP) : les campagnes d’arnaque vivent quelques jours. Moins de 30 jours = fort signal ; plus de 2 ans = rassurant, jamais une preuve (domaines expirés rachetés).
- **HTTPS** chiffre le tuyau, pas l’honnêteté du destinataire. Les certificats gratuits rendent le cadenas universel.

## 3. Vérifier l’entreprise, pas le discours
Un site peut raconter n’importe quoi ; un registre officiel, non.
1. **SIREN/SIRET** : la clé de contrôle (Luhn) élimine les numéros inventés en une seconde.
2. **Annuaire des entreprises (data.gouv.fr)** : existence, état actif/cessé, date de création, adresse du siège, activité (NAF), dirigeants. Une entreprise **cessée** qui « vend » encore, ou créée il y a 10 jours qui demande un gros virement : stop.
3. **Cohérence** : l’adresse, l’activité et le nom sur le site correspondent-ils au registre ? Un « vendeur de téléphones » enregistré comme… rien, ou comme entreprise de nettoyage, mérite une question.
4. **TVA européenne** : VIES pour les numéros UE ; la clé TVA FR se recalcule depuis le SIREN.
5. **Mentions légales** : absence, adresse floue, aucun SIRET, hébergeur introuvable = accumulation de signaux faibles.

## 4. Lire un message comme un enquêteur
Urgence artificielle, secret demandé, paiement en carte cadeau/crypto/virement instantané, demande de code ou de mot de passe, gain inattendu, frais de colis, amende par SMS : chaque marqueur ajoute du risque. Aucune banque, aucune administration ne demande un code de validation par message — ce code sert justement à valider **ton** paiement, souvent vers l’escroc.

## 5. Le score prudent
Le score additionne des indices pondérés et explique chacun. Deux garde-fous :
- **Jamais « sûr »** : le verdict le plus bas est « risque faible », avec la limite écrite.
- **Confiance séparée** : elle dépend du nombre de sources qui ont répondu. Source muette = « indisponible », aucune conclusion inventée.

## 6. Extension navigateur : la protection au quotidien
- **Clic droit** sur n’importe quel lien avant de cliquer.
- **Popup** sur la page ouverte : même moteur, même verdict.
- **Auto-check optionnel** : analyse locale de chaque page, badge et bandeau si risque élevé — seulement après ton autorisation explicite dans le navigateur.
- **Liste de blocage personnelle** : bandeau immédiat sur les domaines que tu as bannis.

## 7. Si le mal est fait
Mot de passe saisi → changement depuis le site officiel + double authentification partout où il était réutilisé. Carte saisie ou paiement → banque immédiatement, opposition, contestation. Code donné → banque aussi : le paiement validé par code est plus dur à contester, chaque minute compte. Puis signalement (Cybermalveillance, SignalConso, PHAROS) et conservation des preuves.

## 8. Ce que Scam Shield ne fait pas
Pas de liste noire mondiale en temps réel (les flux complets sont payants ou sous clé), pas d’analyse du contenu des pages distantes, pas de garantie. C’est un **détecteur d’indices + vérificateur de registres**, conçu pour te faire gagner les 30 secondes de réflexion que l’escroc veut te voler.
