# dsh-param-repair 截图与视觉素材分镜脚本

## 现有素材核对

- `docs/assets/dsh-param-repair-tool-card-2026-12-13.png`：DSH Web UI 实景截图，展示 `fix_json` 工具结果卡片与 `/translate deepseek openai` 的 13 参数映射表（保留）。
- `docs/assets/dsh-param-repair-flow-v5-light.svg`：参数映射与确定性修复流程图（保留）。
- `docs/assets/dsh-param-repair-demo.gif`：动态演示 GIF（保留）。

## 推荐补拍分镜（1440×900，脱敏实景）

1. **分镜 1 — 跨厂商参数对比（主图）**
   - 画面：DSH Web UI 执行 `/translate deepseek anthropic`，完整呈现 13 个规范参数映射表及不兼容字段告警。
   - 重点：体现“同一份请求跑通 11 家厂商”的清晰对比。
2. **分镜 2 — 坏 JSON 确定性修复前后对照**
   - 画面：调用 `fix_json` 修复含代码块围栏、尾逗号与截断括号的 JSON，卡片展示 `steps`、修复后有效 JSON 与零编造字段说明。
   - 重点：突出 `repair.maxSteps` 与 schema 校验通过状态。
3. **分镜 3 — 插件市场详情与权限声明**
   - 画面：DSH Desktop 市场展示 `docs/MARKET-zh.md` 渲染效果与 `network:none` 离线权限徽章。
