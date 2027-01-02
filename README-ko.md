# dsh-param-repair

> 동일한 요청을 모든 공급자에서 실행하고, 손상된 JSON을 값을 지어내지 않고 즉시 복구합니다.

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-param-repair
```

> DeepSeek 공식과 무관한 커뮤니티 플러그인입니다. 정식 저장소: `PerryLink/dsh-param-repair`.

![dsh-param-repair 스크린샷: DSH Web UI의 fix_json 도구 카드 및 /translate deepseek openai 13개 파라미터 매핑 표](docs/assets/dsh-param-repair-tool-card-2026-12-13.png)

## 개요

`dsh-param-repair`는 DeepSeek Harness용 순수 ESM, 무빌드 호스트 플러그인으로 두 가지 핵심 기능을 제공합니다.

- **`/translate` 및 `lib/rosetta.mjs` (`transformRequest`)**: 13개의 표준 LLM 파라미터를 11개 공급자(OpenAI, ERNIE, Qwen, Anthropic, Google, DeepSeek, Mistral, Cohere, xAI, Groq, Azure) 간에 매핑합니다.
- **`tools/post-execute` 복구 계층 및 `fix_json` 도구**: 성공한 도구 출력의 손상된 JSON을 결정론적으로 복구하고 제한된 스키마 검증을 수행합니다.

## 빠른 시작

1. DeepSeek Harness 프로필에 플러그인을 설치합니다.

```sh
dsh plugin --profile web add dsh-param-repair
```

2. 대화에서 공급자 간 파라미터 매핑을 확인합니다.

```text
/translate deepseek openai
```

3. `fix_json` 도구로 손상된 JSON을 직접 복구하거나, `cordis.patch.yml`에 `repair.toolNames`를 지정해 자동 후처리 복구를 활성화합니다.

## 핵심 기능

- **13개 표준 파라미터 × 11개 공급자 매핑**: 온도, 샘플링, 최대 토큰, 중단 시퀀스, 도구 선택 등 13개 파라미터의 공급자별 차이를 일관되게 변환합니다.
- **결정론적 JSON 복구 파이프라인**: 코드 펜스 추출, `escapeRepair`, `trailingComma`, `truncationClosure`, nullable 전용 `fieldCompletion`을 순차 적용하며 값을 임의로 생성하지 않습니다.
- **선택적 자동 후처리 훅**: `tools/post-execute`는 기본적으로 `repair.toolNames`가 `[]`로 비활성화되어 있으며, 지정된 도구 결과에만 동작합니다.
- **순수 ESM 및 네트워크 미사용**: 외부 API 호출 없이 로컬에서 동작하며 핫 리로드를 지원합니다.

## 동작 원리

![dsh-param-repair 파라미터 매핑 및 결정론적 JSON 복구 흐름도](docs/assets/dsh-param-repair-flow-v5-light.svg)

1. `/translate` 또는 `transformRequest` 호출 시 `lib/rosetta.mjs`가 표준 요청을 대상 공급자 형식으로 변환하고 `diffMaxChars` 한도 내에서 차이를 요약합니다.
2. `fix_json` 호출 또는 `repair.toolNames` 대상 도구의 `tools/post-execute` 실행 시 `repair.maxSteps` 한도 내에서 결정론적 복구와 스키마 검증을 수행합니다.

## 명령어, 도구 및 UI

| 항목 | 유형 | 설명 |
| --- | --- | --- |
| `/translate` | 슬래시 명령 | 11개 공급자 간 13개 표준 파라미터 매핑 표 조회 |
| `fix_json` | 에이전트 도구 | 손상된 JSON의 결정론적 복구 및 스키마 검증 수행 |
| `tools/post-execute` | 라이프사이클 훅 | `repair.toolNames` 허용 목록 도구의 성공 결과 자동 복구 |

## 설정

전체 13개 설정 키는 [docs/configuration.md](docs/configuration.md)를 참고하세요. 핵심 설정은 다음과 같습니다.

| 설정 키 | 기본값 | 설명 |
| --- | --- | --- |
| `enabled` | `true` | 플러그인 활성화 여부 |
| `repair.enabled` | `true` | 결정론적 JSON 복구 계층 활성화 여부 |
| `repair.toolNames` | `[]` | `tools/post-execute` 자동 복구 허용 도구 목록(기본값 빈 배열) |
| `repair.maxSteps` | `6` | 단일 복구 시 허용되는 최대 단계 수 |
| `diffMaxChars` | `4000` | 차이 요약 출력 최대 문자 수 |
| `registerCommand` | `true` | `/translate` 명령 등록 여부 |
| `registerTool` | `true` | `fix_json` 도구 등록 여부 |

## 보안 경계, 권한 및 알려진 제한

- **선언 권한**: `fs:read`, `session:append`, `network:none`, `native-code:none`.
- **데이터 조작 금지**: 구문 복구와 nullable 필드 보완만 수행하며 비즈니스 값을 추측하거나 생성하지 않습니다.
- **기본 비간섭**: `repair.toolNames` 기본값이 `[]`이므로 명시적으로 등록하지 않은 도구 출력은 수정하지 않습니다.

## 호환성

- **DeepSeek Harness**: `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지명 변경**: `1.0.0`부터 기존 `dsh-translate`(`0.2.x`)에서 `dsh-param-repair`로 이름이 변경되었습니다.

## 확장 및 고급 사용법

- `dsh-param-repair/silent-repair`를 직접 임포트해 커스텀 파이프라인에서 재사용할 수 있습니다.
- 잘린 JSON이 자주 발생하는 도구만 `repair.toolNames`에 등록해 불필요한 오버헤드를 줄이세요.

## FAQ

- **설치 후 도구 결과가 자동으로 복구되지 않는 이유는 무엇인가요?** 안전한 기본값으로 `repair.toolNames`가 `[]`입니다. 대상 도구 이름을 추가하거나 `fix_json`을 직접 호출하세요.
- **복구에 실패하면 원본 데이터를 덮어쓰나요?** 아니요. `repair.maxSteps` 내에서 검증을 통과하지 못하면 값을 지어내지 않고 실패를 그대로 반환합니다.

## 생태계 및 상호운용성

`dsh-param-repair`는 PerryLink DeepSeek Harness 플러그인 패밀리의 일부입니다. 전체 플러그인 목록은 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

라이선스: [Apache-2.0](LICENSE).
