# dsh-param-repair

> 讓同一份請求跑通每一家廠商——損壞 JSON 當場修好，絕不編造資料。

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-param-repair
```

> 社群外掛，與 DeepSeek 官方無關。唯一上游儲存庫：`PerryLink/dsh-param-repair`。

![dsh-param-repair 實景截圖：DSH Web UI 中的 fix_json 工具結果卡片與 /translate deepseek openai 的 13 個參數映射表](docs/assets/dsh-param-repair-tool-card-2026-12-13.png)

## 簡介

`dsh-param-repair` 是面向 DeepSeek Harness 的純 ESM、零建置主機端外掛，提供兩項互補能力：

- **`/translate` 與 `lib/rosetta.mjs`（`transformRequest`）**：將 13 個規範 LLM 參數映射到 11 家廠商（OpenAI、ERNIE、Qwen、Anthropic、Google、DeepSeek、Mistral、Cohere、xAI、Groq、Azure），避免跨廠商切換時的參數名稱與語意落差。
- **`tools/post-execute` 修復層與 `fix_json` 工具**：對成功工具結果中的損壞 JSON 進行確定性修復並結合有界 Schema 驗證，在絕不捏造業務欄位值的前提下恢復可解析輸出。

## 快速上手

1. 在目標 DeepSeek Harness profile 中安裝外掛：

```sh
dsh plugin --profile web add dsh-param-repair
```

2. 在對話中試跑跨廠商參數對照：

```text
/translate deepseek openai
```

3. 使用 `fix_json` 工具測試對殘缺或帶程式碼圍欄的 JSON 進行確定性修復；如需對特定工具開啟自動後置修復，請在 `cordis.patch.yml` 中顯式配置 `repair.toolNames`。

## 核心能力

- **13 規範參數 × 11 廠商映射**：統一處理溫度、採樣、最大 Token、停止詞、工具選擇與結構化輸出等 13 項規範參數，並清楚標示不支援或被裁剪的欄位。
- **確定性 JSON 修復管線**：依序執行程式碼圍欄擷取、`escapeRepair`、`trailingComma`、`truncationClosure` 與僅限可空欄位的 `fieldCompletion`，不呼叫外部 LLM，也不捏造未知資料。
- **可選工具後置修復鉤子**：透過 `tools/post-execute` 僅針對白名單工具結果觸發修復，預設 `repair.toolNames` 為 `[]`（關閉自動修改）。
- **純 ESM、零執行期外部網路**：離線可跑、熱載入友好，支援交易式安裝與安全卸載。

## 工作原理

![dsh-param-repair 參數映射與確定性 JSON 修復流程圖](docs/assets/dsh-param-repair-flow-v5-light.svg)

1. 呼叫 `/translate` 或匯入 `transformRequest` 時，`lib/rosetta.mjs` 依目標廠商規格轉換規範請求並產出差異報告（受 `diffMaxChars` 約束）。
2. 呼叫 `fix_json` 或命中 `repair.toolNames` 白名單的 `tools/post-execute` 結果時，修復器在 `repair.maxSteps` 步數上限內執行確定性語法與可空欄位修復，並以有界 Schema 驗證結果。

## 命令、工具與介面

| 入口 | 類型 | 說明 |
| --- | --- | --- |
| `/translate` | 斜線指令 | 檢視並對照 11 家廠商之間的 13 項規範參數映射 |
| `fix_json` | 代理工具 | 對損壞 JSON 執行確定性修復與有界 Schema 驗證 |
| `tools/post-execute` | 生命週期鉤子 | 對符合 `repair.toolNames` 白名單的成功工具輸出自動執行 JSON 修復 |

## 配置

完整 13 項配置鍵請參閱 [docs/configuration.md](docs/configuration.md)，核心配置如下：

| 配置鍵 | 預設值 | 說明 |
| --- | --- | --- |
| `enabled` | `true` | 是否啟用外掛 |
| `repair.enabled` | `true` | 是否啟用確定性 JSON 修復層 |
| `repair.toolNames` | `[]` | 允許 `tools/post-execute` 自動修復的工具白名單（預設空陣列，即不自動修改） |
| `repair.maxSteps` | `6` | 單次修復允許的最大確定性步驟數 |
| `diffMaxChars` | `4000` | 差異摘要輸出的最大字元數 |
| `registerCommand` | `true` | 是否註冊 `/translate` 斜線指令 |
| `registerTool` | `true` | 是否註冊 `fix_json` 代理工具 |

## 安全邊界、權限與已知限制

- **宣告權限**：`fs:read`、`session:append`、`network:none`、`native-code:none`。
- **不編造業務數值**：修復層只做語法修復與允許 `null` 的欄位補齊，絕不猜測或填入虛構的業務字串或數字。
- **預設不攔截任何工具**：`repair.toolNames` 預設為 `[]`，需由使用者顯式列入工具名稱才會啟用自動後置修復。

## 相容性

- **DeepSeek Harness**：`>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件更名紀錄**：`1.0.0` 起由舊名 `dsh-translate`（`0.2.x`）更名為 `dsh-param-repair`。

## 擴展與進階

- 可直接透過程式匯入 `dsh-param-repair/silent-repair` 在自訂管線中複用靜默修復器。
- 搭配 `repair.toolNames` 僅鎖定容易輸出截斷 JSON 的外部工具，兼顧低開銷與高可靠性。

## FAQ

- **為什麼安裝後工具結果沒有被自動修復？** 出於安全預設，`repair.toolNames` 為 `[]`；請將目標工具名稱加入白名單，或直接呼叫 `fix_json`。
- **修復失敗時會篡改原始輸出嗎？** 不會；若無法在 `repair.maxSteps` 內通過驗證，外掛會保留原始錯誤與上下文而不捏造資料。

## 生態與互操作

`dsh-param-repair` 屬於 PerryLink DeepSeek Harness 外掛家族，可與提示詞治理、結構化資料品檢與多廠商路由外掛搭配使用，完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run check
```

授權條款：[Apache-2.0](LICENSE)。
