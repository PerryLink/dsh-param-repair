# dsh-param-repair 完整配置参考

本页列出 `dsh-param-repair` 的全部 13 个配置键，主 `README.md` 仅展示最高频的 7 个键。

## 全部配置键（13 个）

| 键 | 默认值 | 含义 |
|---|---|---|
| `enabled` | `true` | 总开关；设为 `false` 不注册任何能力 |
| `repair.enabled` | `true` | 是否启用 `tools/post-execute` 自动修复层 |
| `repair.toolNames` | `[]` | 额外按名纳入修复的 JSON 文本工具列表（叠加于 string 根 / `json` 根 schema） |
| `repair.strategies.escapeRepair` | `true` | 转义字符串内的裸控制字符 |
| `repair.strategies.trailingComma` | `true` | 删除闭合括号前的多余尾逗号 |
| `repair.strategies.truncationClosure` | `true` | 闭合因截断而未闭合的字符串或对象/数组容器 |
| `repair.strategies.fieldCompletion` | `true` | 仅在 schema 允许 `null` 时以显式 `null` 补全缺失必填字段 |
| `repair.maxSteps` | `8` | 策略修复循环轮数上限（1..64） |
| `diffMaxChars` | `200` | 单条日志 diff 片段字符上限 |
| `diffMaxEntries` | `50` | 日志 diff 条目上限 |
| `registerCommand` | `true` | 是否注册 `/translate` 参数映射命令 |
| `registerTool` | `true` | 是否注册 `fix_json` 显式修复工具 |
| `rosettaDataPath` | *(未设置)* | 可选外部 rosetta 数据文件（与内置 `lib/rosetta-data.json` 同形）；非法文件在挂载期显式失败 |

## Profile 配置示例

```yaml
- insert:
    - id: dsh-param-repair
      name: dsh-param-repair
      config:
        enabled: true
        repair:
          enabled: true
          toolNames: ['emit-json']
          maxSteps: 8
        diffMaxChars: 200
        diffMaxEntries: 50
        registerCommand: true
        registerTool: true
```
