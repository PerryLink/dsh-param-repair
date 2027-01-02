# dsh-param-repair

> Dieselbe Anfrage bei jedem Anbieter ausführen und fehlerhaftes JSON sofort deterministisch reparieren, ohne Werte zu erfinden.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-param-repair
```

> Community-Plugin, nicht mit DeepSeek verbunden. Kanonisches Repository: `PerryLink/dsh-param-repair`.

![dsh-param-repair Screenshot: fix_json Tool-Karte und /translate deepseek openai 13-Parameter-Zuordnung in der DSH Web UI](docs/assets/dsh-param-repair-tool-card-2026-12-13.png)

## Überblick

`dsh-param-repair` ist ein reines ESM-Host-Plugin ohne Build-Schritt für DeepSeek Harness mit zwei sich ergänzenden Funktionen:

- **`/translate` und `lib/rosetta.mjs` (`transformRequest`)**: Übersetzt 13 kanonische LLM-Parameter zwischen 11 Anbietern (OpenAI, ERNIE, Qwen, Anthropic, Google, DeepSeek, Mistral, Cohere, xAI, Groq, Azure).
- **`tools/post-execute`-Reparaturschicht und `fix_json`-Tool**: Repariert fehlerhaftes JSON in erfolgreichen Tool-Ausgaben deterministisch mit begrenzter Schema-Validierung, ohne jemals Werte zu erfinden.

## Schnellstart

1. Plugin im DeepSeek-Harness-Profil installieren:

```sh
dsh plugin --profile web add dsh-param-repair
```

2. Parameter-Zuordnung zwischen zwei Anbietern im Chat anzeigen:

```text
/translate deepseek openai
```

3. Fehlerhaftes JSON direkt mit `fix_json` reparieren oder `repair.toolNames` in `cordis.patch.yml` setzen, um automatische Nachbearbeitung zu aktivieren.

## Kernfunktionen

- **13 kanonische Parameter × 11 Anbieter**: Bildet Temperatur, Sampling, Token-Limits, Stop-Sequenzen und Tool-Steuerung konsistent ab.
- **Deterministische JSON-Reparaturpipeline**: Führt Code-Fence-Extraktion, `escapeRepair`, `trailingComma`, `truncationClosure` und nullable-beschränkte `fieldCompletion` ohne Datenerfindung aus.
- **Opt-in-Post-Execute-Hook**: `tools/post-execute` greift nur für Tools in `repair.toolNames` (Standard `[]`, daher standardmäßig inaktiv).
- **Reines ESM ohne Netzwerkzugriff**: Lokal ausführbar, Hot-Reload-fähig und sauber entladbar.

## Funktionsweise

![dsh-param-repair Datenfluss für Parameter-Mapping und deterministische JSON-Reparatur](docs/assets/dsh-param-repair-flow-v5-light.svg)

1. Bei `/translate` oder `transformRequest` übersetzt `lib/rosetta.mjs` die kanonische Anfrage für den Zielanbieter und begrenzt den Diff über `diffMaxChars`.
2. Bei `fix_json` oder einem Treffer in `repair.toolNames` während `tools/post-execute` führt der Reparaturpfad bis zu `repair.maxSteps` deterministische Schritte samt Schema-Prüfung aus.

## Befehle, Tools und Oberfläche

| Einstieg | Typ | Beschreibung |
| --- | --- | --- |
| `/translate` | Slash-Befehl | Zeigt das 13-Parameter-Mapping zwischen 11 LLM-Anbietern |
| `fix_json` | Agent-Tool | Repariert defektes JSON deterministisch und validiert das Schema |
| `tools/post-execute` | Lifecycle-Hook | Repariert JSON-Ergebnisse von Tools in `repair.toolNames` automatisch |

## Konfiguration

Alle 13 Schlüssel finden sich in [docs/configuration.md](docs/configuration.md). Die wichtigsten Optionen:

| Schlüssel | Standard | Beschreibung |
| --- | --- | --- |
| `enabled` | `true` | Aktiviert oder deaktiviert das Plugin |
| `repair.enabled` | `true` | Aktiviert die deterministische JSON-Reparaturschicht |
| `repair.toolNames` | `[]` | Whitelist für automatische Reparatur in `tools/post-execute` |
| `repair.maxSteps` | `6` | Maximale Anzahl deterministischer Reparaturschritte |
| `diffMaxChars` | `4000` | Maximale Zeichenzahl für Diff-Ausgaben |
| `registerCommand` | `true` | Registriert den Befehl `/translate` |
| `registerTool` | `true` | Registriert das Tool `fix_json` |

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Deklarierte Berechtigungen**: `fs:read`, `session:append`, `network:none`, `native-code:none`.
- **Keine erfundenen Werte**: Nur Syntaxreparaturen und nullable Feld-Ergänzungen sind erlaubt.
- **Standardmäßig keine stille Änderung**: Da `repair.toolNames` standardmäßig `[]` ist, bleiben Tool-Ausgaben ohne explizite Freigabe unverändert.

## Kompatibilität

- **DeepSeek Harness**: `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Umbenennung**: Ab `1.0.0` von `dsh-translate` (`0.2.x`) in `dsh-param-repair` umbenannt.

## Erweiterungen und fortgeschrittene Nutzung

- Über `dsh-param-repair/silent-repair` lässt sich der Reparaturkern direkt in eigenen Skripten nutzen.
- Beschränken Sie `repair.toolNames` auf Tools, die häufig abgeschnittenes JSON liefern.

## FAQ

- **Warum werden Tool-Ausgaben nach der Installation nicht automatisch repariert?** Aus Sicherheitsgründen ist `repair.toolNames` standardmäßig `[]`; fügen Sie gewünschte Tools hinzu oder nutzen Sie `fix_json`.
- **Was passiert, wenn die Reparatur fehlschlägt?** Reichen `repair.maxSteps` nicht für eine gültige Ausgabe, werden keine Daten erfunden und der Fehler bleibt transparent erhalten.

## Ökosystem und Interoperabilität

`dsh-param-repair` gehört zur PerryLink-Plugin-Familie für DeepSeek Harness. Den vollständigen Katalog finden Sie in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```sh
pnpm install
pnpm run check
```

Lizenz: [Apache-2.0](LICENSE).
