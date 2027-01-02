# dsh-param-repair

> Execute a mesma requisição em todos os provedores e repare JSON malformado na hora sem fabricar valores.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-param-repair?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-param-repair) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-param-repair/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-param-repair/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-param-repair?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-param-repair) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-param-repair?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-param-repair?ref=badge)

```sh
dsh plugin --profile web add dsh-param-repair
```

> Plugin comunitário, sem afiliação com a DeepSeek. Repositório canônico: [PerryLink/dsh-param-repair](https://github.com/PerryLink/dsh-param-repair) ([espelho no Gitee](https://gitee.com/perrylink/dsh-param-repair)).

![dsh-param-repair real screenshot: fix_json tool card and /translate deepseek openai 13-parameter mapping table in DSH Web UI](docs/assets/dsh-param-repair-tool-card-2026-12-13.png)

*Captura real (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `fix_json` repara JSON truncado e passa na validação de esquema, seguido de `/translate deepseek openai` exibindo a tabela de mapeamento de 13 parâmetros entre provedores.*

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **4,101** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-param-repair); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Introdução

`dsh-param-repair` é um plugin de host em ESM puro sem etapa de build para o DeepSeek Harness. Ele fornece dois utilitários determinísticos: `/translate` (e `lib/rosetta.mjs`) mapeia 13 parâmetros canônicos de requisições LLM entre 11 provedores, enquanto o hook `tools/post-execute` e a ferramenta `fix_json` reparam deterministicamente JSON malformado em resultados bem-sucedidos de ferramentas até passarem pela validação de esquema limitada, sem inventar dados.

> Aviso de renomeação de pacote: Anteriormente publicado como `dsh-translate` (`0.2.x`), este pacote tornou-se `dsh-param-repair` na versão `1.0.0`. O nome npm `dsh-translate` agora pertence ao [plugin de tradução de página inteira](https://github.com/PerryLink/dsh-translate). `/translate`, `fix_json`, os eventos `translate/fix` e todas as chaves de configuração permanecem inalterados — basta trocar o nome do pacote no seu perfil.

## Início rápido

1. Instale o plugin no seu perfil de destino:

```sh
dsh plugin --profile web add dsh-param-repair
```

2. Reinicie o perfil do DSH.
3. Execute `/translate deepseek openai` para inspecionar mapeamentos de parâmetros entre fornecedores, chame `fix_json` diretamente em JSON quebrado ou configure `repair.toolNames` para reparo automático pós-execução.

## Recursos principais

- **13 parâmetros canônicos × 11 provedores**: Cobre OpenAI, ERNIE, Qwen, Anthropic, Google, DeepSeek, Mistral, Cohere, xAI, Groq e Azure via `/translate` e `transformRequest` programático.
- **Pipeline determinístico de reparo JSON**: Aplica extração de cercas de código, `escapeRepair`, limpeza de `trailingComma`, `truncationClosure` e `fieldCompletion` apenas para campos anuláveis em etapas limitadas.
- **Validação de esquema limitada sem fabricação**: Valida contra um subconjunto limitado de JSON Schema, nunca fabrica valores não nulos e nunca transforma resultados falhos em sucessos.
- **Hook pós-execução e trilha de auditoria**: Intercepta automaticamente saídas de ferramentas permitidas via `tools/post-execute` e registra diffs limitados `translate/fix` (`diffMaxChars`).

## Como funciona

![dsh-param-repair workflow: /translate maps parameters across 11 providers while tools/post-execute and fix_json deterministically repair malformed JSON and validate against bounded schemas](docs/assets/dsh-param-repair-flow-v5-light.svg)

As consultas de parâmetros rodam totalmente offline sobre a tabela Rosetta embutida. O reparo JSON executa deterministicamente até `repair.maxSteps` e substitui uma saída apenas quando tanto o parsing quanto a validação de esquema têm sucesso, registrando um evento de sessão `translate/fix`.

## Comandos, ferramentas e interface

| Superfície | Tipo | Finalidade |
|---|---|---|
| `/translate` | Comando slash | Comparar e mapear 13 parâmetros canônicos de LLM entre 11 provedores |
| `fix_json` | Ferramenta | Reparar deterministicamente JSON malformado ou truncado com validação de esquema opcional |
| `tools/post-execute` | Hook pós-execução | Reparar automaticamente saídas JSON para ferramentas listadas em `repair.toolNames` |
| `lib/rosetta.mjs` | Módulo ESM | Exporta `transformRequest` para tradução programática de requisições |

## Configuração

As 7 chaves de configuração mais comuns estão listadas abaixo. Para todas as 13 chaves, tipos e padrões, consulte [docs/configuration.md](docs/configuration.md).

| Chave | Tipo | Padrão | Descrição |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Chave geral para ativar/desativar o plugin |
| `repair.enabled` | `boolean` | `true` | Habilitar reparo automático de JSON em `tools/post-execute` |
| `repair.toolNames` | `string[]` | `[]` | Lista de nomes de ferramentas elegíveis para reparo automático pós-execução |
| `repair.maxSteps` | `number` | `6` | Máximo de etapas determinísticas de reparo por payload |
| `diffMaxChars` | `number` | `2000` | Tamanho máximo do diff registrado em eventos de sessão `translate/fix` |
| `registerCommand` | `boolean` | `true` | Registrar o comando slash `/translate` |
| `registerTool` | `boolean` | `true` | Registrar a ferramenta `fix_json` para invocação pelo modelo |

## Limites de segurança, permissões e limitações conhecidas

- **Permissões declaradas**: `fs:read`, `session:append`, `network:none`, `native-code:none`.
- **Preserva a semântica de falha**: Nunca converte uma execução falha de ferramenta em um resultado bem-sucedido.
- **Zero fabricação de valores**: `fieldCompletion` preenche apenas campos ausentes explicitamente marcados como anuláveis no esquema e não recupera dados realmente truncados.

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## Extensões e uso avançado

- **Reparo automático direcionado**: Adicione ferramentas de extração estruturada propensas a JSON truncado em `repair.toolNames`, mantendo todas as demais ferramentas intactas.
- **Importações autônomas da tabela Rosetta**: Importe `transformRequest` de `lib/rosetta.mjs` em scripts Node ESM externos para reutilizar a tabela de mapeamento de 11 provedores.

## Perguntas frequentes

**P: Preciso alterar minha configuração ao migrar de `dsh-translate` 0.2.x?**
Não. Substitua o nome do pacote por `dsh-param-repair` no seu perfil; `/translate`, `fix_json` e todas as chaves de configuração continuam compatíveis.

**P: O que acontece se o JSON estiver corrompido demais para reparo determinístico?**
O payload original é preservado junto com um motivo claro de falha de validação — nenhum campo é adivinhado ou fabricado.

## Ecossistema e interoperabilidade

`dsh-param-repair` faz parte da família de plugins DSH da PerryLink e funciona bem junto com `dsh-data-quality` e `dsh-translate`. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
