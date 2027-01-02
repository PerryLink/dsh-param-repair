# 厂商参数映射与报文修复（dsh-param-repair）

> 让同一份请求跑通每一家厂商——坏 JSON 当场确定性修好，绝不编造数据。

![dsh-param-repair 工具结果卡片与 /translate 映射表](assets/dsh-param-repair-tool-card-2026-12-13.png)

## 解决什么问题

多厂商切换时，13 个常见 LLM 参数在不同接口里名称与边界各不相同；工具返回的 JSON 也常因代码围栏、尾逗号或截断导致解析中断。`dsh-param-repair` 在本地主进程内同时解决这两类高频故障，零外部网络请求、零构建依赖。

## 30 秒上手

```sh
dsh plugin --profile web add dsh-param-repair
```

- 在对话中输入 `/translate deepseek openai`，即时查看 13 个规范参数在 11 家厂商间的映射差异。
- 调用 `fix_json` 对损坏的 JSON 文本做确定性修复与有界 schema 校验。
- 如需对特定工具开启 `tools/post-execute` 自动修复，在 `cordis.patch.yml` 中显式配置 `repair.toolNames`。

## 核心亮点

- **13 参数 × 11 厂商**：覆盖 OpenAI、ERNIE、Qwen、Anthropic、Google、DeepSeek、Mistral、Cohere、xAI、Groq、Azure。
- **绝不编造数据**：仅执行围栏提取、`escapeRepair`、`trailingComma`、`truncationClosure` 与仅限可空字段的 `fieldCompletion`。
- **默认零侵入**：`repair.toolNames` 默认为 `[]`，未列入白名单的工具输出不会被自动改写。

## 安全与兼容

- **权限声明**：`fs:read`、`session:append`、`network:none`、`native-code:none`。
- **兼容范围**：DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0。
