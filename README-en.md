# dsh-param-repair

> Run the same request across every provider—and repair malformed JSON on the spot without fabricating values.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-param-repair?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-param-repair) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-param-repair/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-param-repair/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-param-repair?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-param-repair) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-param-repair?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-param-repair?ref=badge)

```sh
dsh plugin --profile web add dsh-param-repair
```

> Community plugin, unaffiliated with DeepSeek. Canonical repository: [PerryLink/dsh-param-repair](https://github.com/PerryLink/dsh-param-repair) ([Gitee mirror](https://gitee.com/perrylink/dsh-param-repair)).

![dsh-param-repair real screenshot: fix_json tool card and /translate deepseek openai 13-parameter mapping table in DSH Web UI](docs/assets/dsh-param-repair-tool-card-2026-12-13.png)

*Real capture (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `fix_json` repairs truncated JSON and passes schema validation, followed by `/translate deepseek openai` displaying the 13-parameter vendor mapping table.*

<!-- automd:npm-downloads -->
> npm total downloads: **4,101** (2026-11-08 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-param-repair); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Introduction

`dsh-param-repair` is a zero-build, pure-ESM host plugin for DeepSeek Harness. It delivers two deterministic utilities: `/translate` (and `lib/rosetta.mjs`) maps 13 canonical LLM request parameters across 11 providers, while the `tools/post-execute` hook and `fix_json` tool deterministically repair malformed JSON in successful tool results until they pass bounded schema validation—without inventing data.

> Package rename notice: Formerly published as `dsh-translate` (`0.2.x`), this package became `dsh-param-repair` in `1.0.0`. The `dsh-translate` npm name now belongs to the [full-page translation plugin](https://github.com/PerryLink/dsh-translate). `/translate`, `fix_json`, `translate/fix` events, and all configuration keys remain unchanged—simply swap the package name in your profile.

## Quick Start

1. Install the plugin into your target profile:

```sh
dsh plugin --profile web add dsh-param-repair
```

2. Restart the DSH profile.
3. Run `/translate deepseek openai` to inspect cross-vendor parameter mappings, or call `fix_json` directly on broken JSON.

> **Auto-repair hook is off by default**: `repair.toolNames` defaults to `[]`, so the `tools/post-execute` hook is a no-op until you allowlist target tools in your profile config:
>
> ```yaml
> plugins:
>   dsh-param-repair:
>     repair:
>       toolNames: ["your_tool_name"]
> ```

## Core Capabilities

- **13 Canonical Params × 11 Providers**: Covers OpenAI, ERNIE, Qwen, Anthropic, Google, DeepSeek, Mistral, Cohere, xAI, Groq, and Azure via `/translate` and programmatic `transformRequest`.
- **Deterministic JSON Repair Pipeline**: Applies fence extraction, `escapeRepair`, `trailingComma` cleanup, `truncationClosure`, and nullable-only `fieldCompletion` in bounded steps.
- **Bounded Schema Validation Without Fabrication**: Validates against a bounded JSON Schema subset, never fabricates non-null values, and never flips failed tool results into successes.
- **Post-Execute Hook & Audit Trail**: Intercepts allowlisted tool outputs automatically via `tools/post-execute` and logs bounded `translate/fix` diffs (`diffMaxChars`).

## How It Works

![dsh-param-repair workflow: /translate maps parameters across 11 providers while tools/post-execute and fix_json deterministically repair malformed JSON and validate against bounded schemas](docs/assets/dsh-param-repair-flow-v5-light.svg)

Parameter lookups run entirely offline against the bundled Rosetta table. JSON repair runs deterministically up to `repair.maxSteps` and replaces an output only when both parsing and schema validation succeed, recording a `translate/fix` session event.

## Commands, Tools & UI

| Surface | Kind | Purpose |
|---|---|---|
| `/translate` | Slash command | Compare and map 13 canonical LLM parameters across 11 providers |
| `fix_json` | Tool | Deterministically repair malformed or truncated JSON with optional schema validation |
| `tools/post-execute` | Post-execute hook | Automatically repair JSON outputs for tools listed in `repair.toolNames` |
| `lib/rosetta.mjs` | ESM module | Exports `transformRequest` for programmatic request translation |

## Configuration

The 7 most common configuration keys are listed below. For all 13 keys, types, and defaults, see [docs/configuration.md](docs/configuration.md).

| Key | Type | Default | Description |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Master toggle for the plugin |
| `repair.enabled` | `boolean` | `true` | Enable automatic `tools/post-execute` JSON repair |
| `repair.toolNames` | `string[]` | `[]` | Allowlist of tool names eligible for automatic post-execute repair |
| `repair.maxSteps` | `number` | `6` | Maximum deterministic repair steps per payload |
| `diffMaxChars` | `number` | `2000` | Maximum diff length recorded in `translate/fix` session events |
| `registerCommand` | `boolean` | `true` | Register the `/translate` slash command |
| `registerTool` | `boolean` | `true` | Register the `fix_json` tool for model invocation |

## Security Boundaries, Permissions & Known Limitations

- **Declared Permissions**: `fs:read`, `session:append`, `network:none`, `native-code:none`.
- **Preserves Failure Semantics**: Never converts a failed tool execution into a successful result.
- **Zero Value Fabrication**: `fieldCompletion` fills only missing fields explicitly marked nullable in the schema and cannot recover genuinely truncated data.

## Compatibility

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## Extensions & Advanced Usage

- **Targeted Auto-Repair**: Add structured-extraction tools prone to truncated JSON to `repair.toolNames` while leaving all other tools untouched.
- **Standalone Rosetta Imports**: Import `transformRequest` from `lib/rosetta.mjs` in external Node ESM scripts to reuse the 11-provider mapping table.

## FAQ

**Q: Do I need to change my config when migrating from `dsh-translate` 0.2.x?**
No. Replace the package name with `dsh-param-repair` in your profile; `/translate`, `fix_json`, and all config keys remain compatible.

**Q: What happens if JSON is too corrupted to repair deterministically?**
The original payload is preserved alongside a clear validation failure reason—no fields are guessed or fabricated.

## Ecosystem & Interoperability

`dsh-param-repair` is part of the PerryLink DSH plugin family and works cleanly alongside `dsh-data-quality` and `dsh-translate`. See the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
