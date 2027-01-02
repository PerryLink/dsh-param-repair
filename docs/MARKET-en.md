# Vendor Parameter Mapping & JSON Repair (dsh-param-repair)

> Run the same request across every provider and repair malformed JSON deterministically—without fabricating values.

![dsh-param-repair tool card and /translate mapping table](assets/dsh-param-repair-tool-card-2026-12-13.png)

## What It Solves

Switching between LLM providers breaks requests over subtle parameter differences, while truncated or fenced tool-result JSON stalls agent loops. `dsh-param-repair` solves both locally inside the DeepSeek Harness host with pure ESM and zero network egress.

## 30-Second Quick Start

```sh
dsh plugin --profile web add dsh-param-repair
```

- Run `/translate deepseek openai` in chat to inspect the 13-parameter mapping across 11 providers.
- Call `fix_json` to deterministically repair broken JSON with bounded schema validation.
- Add tool names to `repair.toolNames` in `cordis.patch.yml` when you want automatic `tools/post-execute` repair.

## Key Highlights

- **13 canonical params × 11 providers**: Covers OpenAI, ERNIE, Qwen, Anthropic, Google, DeepSeek, Mistral, Cohere, xAI, Groq, and Azure.
- **No fabricated values**: Applies fence extraction, `escapeRepair`, `trailingComma`, `truncationClosure`, and nullable-only `fieldCompletion`.
- **Safe opt-in default**: `repair.toolNames` defaults to `[]`, so tool outputs are never silently altered unless opted in.

## Security & Compatibility

- **Declared permissions**: `fs:read`, `session:append`, `network:none`, `native-code:none`.
- **Compatibility**: DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0.
