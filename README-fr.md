# dsh-param-repair

> Exécutez la même requête sur chaque fournisseur et réparez le JSON malformé sur place sans inventer de valeurs.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-param-repair
```

> Plugin communautaire, sans affiliation avec DeepSeek. Dépôt canonique : `PerryLink/dsh-param-repair`.

![Capture d'écran dsh-param-repair : carte outil fix_json et tableau de correspondance des 13 paramètres /translate deepseek openai dans l'interface web DSH](docs/assets/dsh-param-repair-tool-card-2026-12-13.png)

## Présentation

`dsh-param-repair` est un plugin hôte pur ESM sans étape de build pour DeepSeek Harness, réunissant deux capacités complémentaires :

- **`/translate` et `lib/rosetta.mjs` (`transformRequest`)** : traduit 13 paramètres LLM canoniques entre 11 fournisseurs (OpenAI, ERNIE, Qwen, Anthropic, Google, DeepSeek, Mistral, Cohere, xAI, Groq, Azure).
- **Couche `tools/post-execute` et outil `fix_json`** : répare de manière déterministe le JSON malformé dans les résultats d'outils réussis avec validation de schéma bornée, sans jamais fabriquer de données métier.

## Démarrage rapide

1. Installez le plugin dans votre profil DeepSeek Harness :

```sh
dsh plugin --profile web add dsh-param-repair
```

2. Comparez les paramètres entre deux fournisseurs dans la conversation :

```text
/translate deepseek openai
```

3. Appelez `fix_json` pour réparer un JSON cassé à la demande, ou configurez `repair.toolNames` dans `cordis.patch.yml` pour activer la réparation automatique en post-exécution.

## Capacités principales

- **13 paramètres canoniques × 11 fournisseurs** : mappe température, échantillonnage, limite de jetons, séquences d'arrêt et sélection d'outils tout en signalant les champs non pris en charge.
- **Pipeline déterministe de réparation JSON** : applique extraction de blocs de code, `escapeRepair`, `trailingComma`, `truncationClosure` et `fieldCompletion` réservé aux champs nullables, sans inventer de valeurs.
- **Hook post-exécution opt-in** : `tools/post-execute` ne répare que les outils listés dans `repair.toolNames` (`[]` par défaut, donc inactif sans configuration explicite).
- **Pur ESM et hors ligne** : aucun appel réseau sortant, rechargement à chaud pris en charge.

## Fonctionnement

![Schéma de flux dsh-param-repair pour le mappage de paramètres et la réparation JSON](docs/assets/dsh-param-repair-flow-v5-light.svg)

1. Lors de `/translate` ou `transformRequest`, `lib/rosetta.mjs` convertit la requête canonique vers le fournisseur cible et produit un diff borné par `diffMaxChars`.
2. Lors de `fix_json` ou d'un résultat correspondant à `repair.toolNames` dans `tools/post-execute`, le réparateur exécute jusqu'à `repair.maxSteps` étapes déterministes suivies d'une validation de schéma.

## Commandes, outils et interface

| Entrée | Type | Description |
| --- | --- | --- |
| `/translate` | Commande slash | Affiche la table de correspondance des 13 paramètres entre 11 fournisseurs |
| `fix_json` | Outil agent | Répare un JSON malformé de façon déterministe et valide le schéma |
| `tools/post-execute` | Hook de cycle de vie | Répare automatiquement le JSON des outils listés dans `repair.toolNames` |

## Configuration

Les 13 clés complètes sont documentées dans [docs/configuration.md](docs/configuration.md). Clés principales :

| Clé | Valeur par défaut | Description |
| --- | --- | --- |
| `enabled` | `true` | Active ou désactive le plugin |
| `repair.enabled` | `true` | Active ou désactive la couche de réparation JSON |
| `repair.toolNames` | `[]` | Liste blanche des outils réparés automatiquement par `tools/post-execute` |
| `repair.maxSteps` | `6` | Nombre maximal d'étapes déterministes par réparation |
| `diffMaxChars` | `4000` | Longueur maximale du résumé de diff |
| `registerCommand` | `true` | Enregistre la commande `/translate` |
| `registerTool` | `true` | Enregistre l'outil `fix_json` |

## Limites de sécurité, permissions et restrictions connues

- **Permissions déclarées** : `fs:read`, `session:append`, `network:none`, `native-code:none`.
- **Aucune fabrication de valeurs** : seules les réparations syntaxiques et la complétion de champs nullables sont autorisées.
- **Désactivé par défaut sur les outils** : `repair.toolNames` vaut `[]` par défaut afin de ne jamais modifier silencieusement des résultats non ciblés.

## Compatibilité

- **DeepSeek Harness** : `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Renommage du paquet** : renommé de `dsh-translate` (`0.2.x`) vers `dsh-param-repair` à partir de `1.0.0`.

## Extensions et usage avancé

- Importez `dsh-param-repair/silent-repair` pour réutiliser le réparateur déterministe dans vos propres scripts.
- Limitez `repair.toolNames` aux outils sujets aux sorties JSON tronquées pour préserver les performances.

## FAQ

- **Pourquoi les résultats d'outils ne sont-ils pas réparés automatiquement après l'installation ?** Par sécurité, `repair.toolNames` est `[]` par défaut ; ajoutez les noms d'outils voulus ou appelez `fix_json`.
- **Que se passe-t-il si la réparation échoue ?** Si la validation échoue dans la limite `repair.maxSteps`, aucune valeur n'est inventée et l'erreur d'origine reste visible.

## Écosystème et interopérabilité

`dsh-param-repair` fait partie de la famille de plugins PerryLink pour DeepSeek Harness. Consultez [docs/family.md](docs/family.md) pour le catalogue complet.

## Développement et licence

```sh
pnpm install
pnpm run check
```

Licence : [Apache-2.0](LICENSE).
