# dsh-param-repair

> Ejecuta la misma solicitud en todos los proveedores y repara JSON mal formado al instante sin fabricar valores.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-param-repair?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-param-repair) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-param-repair/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-param-repair/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-param-repair?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-param-repair) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-param-repair?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-param-repair?ref=badge)

```sh
dsh plugin --profile web add dsh-param-repair
```

> Plugin comunitario, sin afiliación con DeepSeek. Repositorio canónico: [PerryLink/dsh-param-repair](https://github.com/PerryLink/dsh-param-repair) ([espejo en Gitee](https://gitee.com/perrylink/dsh-param-repair)).

![dsh-param-repair real screenshot: fix_json tool card and /translate deepseek openai 13-parameter mapping table in DSH Web UI](docs/assets/dsh-param-repair-tool-card-2026-12-13.png)

*Captura real (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `fix_json` repara JSON truncado y pasa la validación de esquema, seguido de `/translate deepseek openai` mostrando la tabla de mapeo de 13 parámetros entre proveedores.*

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **4,101** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-param-repair); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Introducción

`dsh-param-repair` es un plugin de host en ESM puro sin compilación para DeepSeek Harness. Ofrece dos utilidades deterministas: `/translate` (y `lib/rosetta.mjs`) mapea 13 parámetros canónicos de solicitudes LLM entre 11 proveedores, mientras que el hook `tools/post-execute` y la herramienta `fix_json` reparan de forma determinista el JSON mal formado en resultados exitosos de herramientas hasta superar una validación de esquema acotada, sin inventar datos.

> Aviso de cambio de nombre: Publicado anteriormente como `dsh-translate` (`0.2.x`), este paquete pasó a llamarse `dsh-param-repair` en `1.0.0`. El nombre de npm `dsh-translate` pertenece ahora al [plugin de traducción de página completa](https://github.com/PerryLink/dsh-translate). `/translate`, `fix_json`, los eventos `translate/fix` y todas las claves de configuración permanecen sin cambios: basta con sustituir el nombre del paquete en tu perfil.

## Inicio rápido

1. Instala el plugin en tu perfil de destino:

```sh
dsh plugin --profile web add dsh-param-repair
```

2. Reinicia el perfil de DSH.
3. Ejecuta `/translate deepseek openai` para inspeccionar mapeos de parámetros entre proveedores, invoca `fix_json` directamente sobre JSON dañado o configura `repair.toolNames` para reparación automática posterior a la ejecución.

## Capacidades principales

- **13 parámetros canónicos × 11 proveedores**: Cubre OpenAI, ERNIE, Qwen, Anthropic, Google, DeepSeek, Mistral, Cohere, xAI, Groq y Azure mediante `/translate` y `transformRequest` programático.
- **Canalización determinista de reparación JSON**: Aplica extracción de bloques, `escapeRepair`, limpieza de `trailingComma`, `truncationClosure` y `fieldCompletion` solo para campos anulables en pasos acotados.
- **Validación de esquema acotada sin fabricación**: Valida contra un subconjunto acotado de JSON Schema, nunca fabrica valores no nulos y nunca convierte resultados fallidos en éxitos.
- **Hook post-ejecución y rastro de auditoría**: Intercepta automáticamente salidas de herramientas permitidas mediante `tools/post-execute` y registra diferencias acotadas `translate/fix` (`diffMaxChars`).

## Cómo funciona

![dsh-param-repair workflow: /translate maps parameters across 11 providers while tools/post-execute and fix_json deterministically repair malformed JSON and validate against bounded schemas](docs/assets/dsh-param-repair-flow-v5-light.svg)

Las consultas de parámetros se ejecutan completamente sin conexión sobre la tabla Rosetta incluida. La reparación JSON se ejecuta de forma determinista hasta `repair.maxSteps` y sustituye una salida solo cuando tanto el análisis como la validación de esquema tienen éxito, registrando un evento de sesión `translate/fix`.

## Comandos, herramientas e interfaz

| Superficie | Tipo | Propósito |
|---|---|---|
| `/translate` | Comando slash | Comparar y mapear 13 parámetros canónicos de LLM entre 11 proveedores |
| `fix_json` | Herramienta | Reparar de forma determinista JSON mal formado o truncado con validación de esquema opcional |
| `tools/post-execute` | Hook post-ejecución | Reparar automáticamente salidas JSON para herramientas incluidas en `repair.toolNames` |
| `lib/rosetta.mjs` | Módulo ESM | Exporta `transformRequest` para traducción programática de solicitudes |

## Configuración

A continuación se muestran las 7 claves de configuración más comunes. Para las 13 claves completas, tipos y valores por defecto, consulta [docs/configuration.md](docs/configuration.md).

| Clave | Tipo | Valor por defecto | Descripción |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Interruptor principal del plugin |
| `repair.enabled` | `boolean` | `true` | Habilitar reparación automática JSON en `tools/post-execute` |
| `repair.toolNames` | `string[]` | `[]` | Lista blanca de nombres de herramientas elegibles para reparación automática |
| `repair.maxSteps` | `number` | `6` | Máximo de pasos deterministas de reparación por carga útil |
| `diffMaxChars` | `number` | `2000` | Longitud máxima del diff registrado en eventos de sesión `translate/fix` |
| `registerCommand` | `boolean` | `true` | Registrar el comando slash `/translate` |
| `registerTool` | `boolean` | `true` | Registrar la herramienta `fix_json` para invocación del modelo |

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos declarados**: `fs:read`, `session:append`, `network:none`, `native-code:none`.
- **Preserva la semántica de fallos**: Nunca convierte una ejecución fallida de herramienta en un resultado exitoso.
- **Cero fabricación de valores**: `fieldCompletion` solo rellena campos faltantes marcados explícitamente como anulables en el esquema y no puede recuperar datos realmente truncados.

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## Extensiones y uso avanzado

- **Reparación automática dirigida**: Añade herramientas de extracción estructurada propensas a JSON truncado en `repair.toolNames` dejando intactas todas las demás herramientas.
- **Importación independiente de Rosetta**: Importa `transformRequest` desde `lib/rosetta.mjs` en scripts Node ESM externos para reutilizar la tabla de mapeo de 11 proveedores.

## Preguntas frecuentes

**P: ¿Necesito cambiar mi configuración al migrar desde `dsh-translate` 0.2.x?**
No. Sustituye el nombre del paquete por `dsh-param-repair` en tu perfil; `/translate`, `fix_json` y todas las claves de configuración siguen siendo compatibles.

**P: ¿Qué ocurre si el JSON está demasiado corrupto para repararlo de forma determinista?**
Se conserva la carga útil original junto con un motivo claro de fallo de validación; no se adivina ni se fabrica ningún campo.

## Ecosistema e interoperabilidad

`dsh-param-repair` forma parte de la familia de plugins DSH de PerryLink y funciona limpiamente junto con `dsh-data-quality` y `dsh-translate`. Consulta el catálogo completo de 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Con licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
