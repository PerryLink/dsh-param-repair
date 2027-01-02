# dsh-param-repair

> 让同一份请求跑通每一家厂商——坏 JSON 当场修好，绝不编造数据。

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-param-repair?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-param-repair) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-param-repair/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-param-repair/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-param-repair?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-param-repair) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-param-repair?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-param-repair?ref=badge)

```sh
dsh plugin --profile web add dsh-param-repair
```

> 社区插件，与 DeepSeek 官方无关。唯一上游仓库：[PerryLink/dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)（[Gitee 镜像](https://gitee.com/perrylink/dsh-param-repair)）。

![dsh-param-repair 真实截图：DSH Web UI 中 fix_json 工具结果卡片与 /translate deepseek openai 的 13 参数映射表](docs/assets/dsh-param-repair-tool-card-2026-12-13.png)

*真实截图（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：同一会话中 `fix_json` 修复截断 JSON 并通过 schema 校验，下方 `/translate deepseek openai` 输出 13 个规范参数的跨厂商映射表。*

<!-- automd:npm-downloads -->
> npm 累计下载量：**4,101**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-param-repair)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 输入 `/translate deepseek openai` 查看跨厂商参数映射，或让我用 `fix_json` 修复一段带尾逗号与截断括号的 JSON 输出。

## 简介

`dsh-param-repair` 是面向 DeepSeek Harness 的纯主机端 ESM 插件（零构建步骤）。它提供两项确定性能力：一是通过 `/translate` 与 `lib/rosetta.mjs` 将 13 个规范 LLM 请求参数映射到 11 家主流模型厂商；二是通过 `tools/post-execute` 监听器与 `fix_json` 工具，在不编造业务值的前提下将成功工具结果里的损坏 JSON 修复至通过 schema 校验。

> 包名迁移说明：本包原名 `dsh-translate`（`0.2.x`），自 `1.0.0` 起更名为 `dsh-param-repair`；npm 名称 `dsh-translate` 现归属[整页翻译插件](https://github.com/PerryLink/dsh-translate)。`/translate` 命令、`fix_json` 工具、`translate/fix` 事件与全部配置键均保持不变，升级只需在 profile 中替换包名。

## 快速上手

1. 安装插件到目标 profile：

```sh
dsh plugin --profile web add dsh-param-repair
```

2. 重启对应的 DSH profile。
3. 在会话中输入 `/translate deepseek openai` 查看跨厂商参数对照，或直接让模型调用 `fix_json` 修复损坏的 JSON 文本。

> **自动后置修复默认关闭**：`repair.toolNames` 默认为 `[]`，**未配置白名单前 `tools/post-execute` 自动修复钩子不会触发**。如需自动修复指定工具返回的损坏 JSON，请在 profile 配置中添加：
>
> ```yaml
> plugins:
>   dsh-param-repair:
>     repair:
>       toolNames: ["your_tool_name"]
> ```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **13 参数 × 11 厂商对照与转换**：覆盖 OpenAI、ERNIE、Qwen、Anthropic、Google、DeepSeek、Mistral、Cohere、xAI、Groq、Azure，支持通过 `/translate` 查表以及在代码中调用 `transformRequest` 转换请求体。
- **确定性 JSON 修复管线**：依次执行围栏提取（fence extraction）、转义修复（`escapeRepair`）、尾逗号清理（`trailingComma`）、截断闭合（`truncationClosure`）与仅限可空字段补齐（`fieldCompletion`）。
- **有界 Schema 校验且绝不编造**：支持有界 JSON Schema 子集校验，绝不填充非空虚构值，也绝不将原本失败的工具调用伪装成成功结果。
- **自动后置修复与 0.4.1 PTC 兼容**：在 `tools/post-execute` 阶段按白名单自动介入，并在发生修复时向会话写入 `translate/fix` 差异记录（受 `diffMaxChars` 控制）；`fix_json` 标注只读 `isConcurrencySafe` 且适配 `0.4.1-alpha.1` 默认 PTC（`run_code`）工具作用域查找。

## 工作原理

![dsh-param-repair 工作流：/translate 查表转换 11 家厂商参数，tools/post-execute 与 fix_json 对损坏 JSON 执行确定性修复与有界 schema 校验](docs/assets/dsh-param-repair-flow-v5-light.svg)

参数映射部分直接基于仓内静态 Rosetta 映射表运行，无外部网络请求；JSON 修复部分按固定步数上限（`repair.maxSteps`）执行确定性语法修补，仅在修复后通过解析与 schema 校验时替换输出并记录差异事件。

## 命令、工具与界面

| 入口 | 类型 | 作用说明 |
|---|---|---|
| `/translate` | 斜杠命令 | 查询 13 个规范 LLM 参数在 11 家厂商间的字段映射与差异 |
| `fix_json` | 工具 | 对损坏或被截断的 JSON 文本执行确定性修复与可选 schema 校验 |
| `tools/post-execute` | 后置钩子 | 对命中 `repair.toolNames` 的成功工具结果自动执行 JSON 修复 |
| `lib/rosetta.mjs` | ESM 模块 | 导出 `transformRequest` 供脚本或其他插件编程调用 |

## 配置

以下列出最常用的 7 个核心配置键；全部 13 个配置键、类型与默认值见 [docs/configuration.md](docs/configuration.md)。

| 配置键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `enabled` | `boolean` | `true` | 插件总开关 |
| `repair.enabled` | `boolean` | `true` | 是否启用 `tools/post-execute` 自动 JSON 修复 |
| `repair.toolNames` | `string[]` | `[]` | 启用自动后置修复的工具名白名单 |
| `repair.maxSteps` | `number` | `6` | 单次修复允许执行的最大确定性修复步数 |
| `diffMaxChars` | `number` | `2000` | 写入 `translate/fix` 审计事件时的最大差异字符数 |
| `registerCommand` | `boolean` | `true` | 是否注册 `/translate` 斜杠命令 |
| `registerTool` | `boolean` | `true` | 是否向模型注册 `fix_json` 工具 |

## 安全边界、权限与已知限制

- **声明权限**：`fs:read`、`session:append`、`network:none`、`native-code:none`。
- **不改写失败状态**：仅处理已成功返回的工具结果，绝不掩盖或翻转底层工具的错误状态。
- **不编造业务数据**：`fieldCompletion` 仅补齐 schema 明确允许为 `null` 的缺失字段，无法恢复已被截断丢失的真实业务值。

## 兼容性

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已对齐 `0.4.1-alpha.1` 默认 PTC 模式与双模兼容）· Node `^24.22.3 || >=26.13.1` · 协议 `harness-profile` · 许可证 `Apache-2.0` · 最近核验 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

## 扩展与进阶

- **限定高风险工具自动修复**：将容易产出截断 JSON 的结构化抽取工具名称填入 `repair.toolNames`，其余工具保持原样透传。
- **独立引用 Rosetta 映射库**：可在外部 Node ESM 脚本中直接导入 `lib/rosetta.mjs` 的 `transformRequest`，复用 11 家厂商的参数映射规则。

## FAQ

**Q：从 `dsh-translate` 0.2.x 升级后需要改配置吗？**
只需在 profile 中将包名改为 `dsh-param-repair`，原有的 `/translate`、`fix_json` 与全部配置键保持兼容。

**Q：损坏太严重导致无法确定性修复时会怎样？**
插件会保留原始输出并返回明确的校验失败原因，不会强行猜测或捏造字段值。

## 生态与互操作

`dsh-param-repair` 是 PerryLink DSH 插件家族成员，可与 `dsh-data-quality`、`dsh-translate` 等插件搭配使用。完整 99 个插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
