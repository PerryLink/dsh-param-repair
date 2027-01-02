# dsh-param-repair

> 同じリクエストをあらゆるプロバイダーで実行し、壊れた JSON は値を捏造せずその場で修復します。

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-param-repair
```

> DeepSeek 公式とは無関係のコミュニティプラグインです。正規リポジトリ：`PerryLink/dsh-param-repair`。

![dsh-param-repair スクリーンショット：DSH Web UI 上の fix_json ツールカードと /translate deepseek openai の 13 パラメータ対応表](docs/assets/dsh-param-repair-tool-card-2026-12-13.png)

## 概要

`dsh-param-repair` は DeepSeek Harness 向けの純粋な ESM・ビルド不要のホスト側プラグインです。次の 2 つの機能を提供します。

- **`/translate` と `lib/rosetta.mjs`（`transformRequest`）**：13 の正規 LLM パラメータを 11 プロバイダー（OpenAI、ERNIE、Qwen、Anthropic、Google、DeepSeek、Mistral、Cohere、xAI、Groq、Azure）間でマッピングします。
- **`tools/post-execute` 修復層と `fix_json` ツール**：成功したツール結果に含まれる破損 JSON を決定論的に修復し、有界スキーマ検証を行います。

## クイックスタート

1. DeepSeek Harness プロファイルにプラグインをインストールします。

```sh
dsh plugin --profile web add dsh-param-repair
```

2. チャットでプロバイダー間のパラメータ対応を確認します。

```text
/translate deepseek openai
```

3. `fix_json` ツールで壊れた JSON を明示的に修復するか、`cordis.patch.yml` で `repair.toolNames` を指定して自動後処理を有効にします。

## 主な機能

- **13 正規パラメータ × 11 プロバイダー対応**：温度、サンプリング、最大トークン、停止語、ツール制御などの差分を統一的にマッピングします。
- **決定論的 JSON 修復パイプライン**：コードフェンス抽出、`escapeRepair`、`trailingComma`、`truncationClosure`、nullable 限定の `fieldCompletion` を順番に適用し、値を捏造しません。
- **オプトイン型の自動後処理フック**：`tools/post-execute` は `repair.toolNames`（デフォルト `[]`）に一致するツール結果のみを対象にします。
- **純粋な ESM・ネットワーク通信なし**：外部 API 呼び出しなしでローカル完結し、ホットリロードに対応します。

## 仕組み

![dsh-param-repair のパラメータ変換および JSON 修復フロー図](docs/assets/dsh-param-repair-flow-v5-light.svg)

1. `/translate` または `transformRequest` 呼び出し時、`lib/rosetta.mjs` が正規パラメータをターゲット仕様へ変換し、`diffMaxChars` 以内で差分を要約します。
2. `fix_json` または `repair.toolNames` 対象ツールの `tools/post-execute` 発火時、`repair.maxSteps` の範囲内で決定論的修復とスキーマ検証を行います。

## コマンド・ツール・UI

| エントリー | 種類 | 説明 |
| --- | --- | --- |
| `/translate` | スラッシュコマンド | 11 プロバイダー間の 13 正規パラメータ対応を表示 |
| `fix_json` | エージェントツール | 破損 JSON の決定論的修復と有界スキーマ検証を実行 |
| `tools/post-execute` | ライフサイクルフック | `repair.toolNames` 指定ツールの成功結果を自動修復 |

## 設定

全 13 項目の詳細は [docs/configuration.md](docs/configuration.md) を参照してください。主要キーは次の通りです。

| 設定キー | デフォルト | 説明 |
| --- | --- | --- |
| `enabled` | `true` | プラグイン全体の有効化 |
| `repair.enabled` | `true` | 決定論的 JSON 修復層の有効化 |
| `repair.toolNames` | `[]` | `tools/post-execute` で自動修復するツール名一覧（デフォルト空＝自動変更なし） |
| `repair.maxSteps` | `6` | 1 回の修復で許可する最大ステップ数 |
| `diffMaxChars` | `4000` | 差分サマリーの最大文字数 |
| `registerCommand` | `true` | `/translate` コマンドを登録するか |
| `registerTool` | `true` | `fix_json` ツールを登録するか |

## セキュリティ境界・権限・既知の制限

- **宣言権限**：`fs:read`、`session:append`、`network:none`、`native-code:none`。
- **値の捏造禁止**：構文修復と nullable フィールド補完のみを行い、業務データを推測・生成しません。
- **デフォルト無介入**：`repair.toolNames` はデフォルト `[]` のため、明示設定しない限りツール出力を自動書き換えしません。

## 互換性

- **DeepSeek Harness**：`>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージ名変更**：`1.0.0` で旧名 `dsh-translate`（`0.2.x`）から `dsh-param-repair` に改称されました。

## 拡張と応用

- `dsh-param-repair/silent-repair` を直接インポートして独自パイプラインに組み込めます。
- 途中切れ JSON が起きやすいツールだけを `repair.toolNames` に限定登録することでオーバーヘッドを抑えられます。

## FAQ

- **導入直後にツール結果が自動修復されないのはなぜですか？** 安全のため `repair.toolNames` の初期値は `[]` です。対象ツール名を追加するか `fix_json` を明示呼び出ししてください。
- **修復できない JSON はどうなりますか？** `repair.maxSteps` 内で検証を通らない場合、値を捏造せず元の状態を保ったまま失敗を返します。

## エコシステムと相互運用

`dsh-param-repair` は PerryLink DeepSeek Harness プラグイン群の一部です。全プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
```

ライセンス：[Apache-2.0](LICENSE)。
