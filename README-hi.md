# dsh-param-repair

> हर प्रदाता पर एक ही अनुरोध चलाएँ—और बिना मान गढ़े तुरंत ख़राब JSON की मरम्मत करें।

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-param-repair?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-param-repair) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-param-repair/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-param-repair/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-param-repair?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-param-repair) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-param-repair?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-param-repair?ref=badge)

```sh
dsh plugin --profile web add dsh-param-repair
```

> कम्युनिटी प्लगइन, DeepSeek से संबद्ध नहीं। आधिकारिक रिपॉजिटरी: [PerryLink/dsh-param-repair](https://github.com/PerryLink/dsh-param-repair) ([Gitee मिरर](https://gitee.com/perrylink/dsh-param-repair))।

![dsh-param-repair real screenshot: fix_json tool card and /translate deepseek openai 13-parameter mapping table in DSH Web UI](docs/assets/dsh-param-repair-tool-card-2026-12-13.png)

*वास्तविक कैप्चर (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `fix_json` कटे हुए JSON की मरम्मत करता है और स्कीमा सत्यापन पास करता है, जिसके बाद `/translate deepseek openai` 13-पैरामीटर विक्रेता मैपिंग तालिका दिखाता है।*

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **4,101** (2026-11-08 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-param-repair); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## परिचय

`dsh-param-repair` DeepSeek Harness के लिए एक ज़ीरो-बिल्ड, शुद्ध-ESM होस्ट प्लगइन है। यह दो निर्धारक उपयोगिताएँ प्रदान करता है: `/translate` (और `lib/rosetta.mjs`) 11 प्रदाताओं में 13 मानक LLM अनुरोध पैरामीटर मैप करता है, जबकि `tools/post-execute` हुक और `fix_json` टूल सफल टूल परिणामों में ख़राब JSON की निर्धारक मरम्मत करते हैं जब तक कि वे सीमित स्कीमा सत्यापन पास न कर लें—बिना डेटा गढ़े।

> पैकेज नाम परिवर्तन सूचना: पहले `dsh-translate` (`0.2.x`) के रूप में प्रकाशित, यह पैकेज `1.0.0` में `dsh-param-repair` बन गया। `dsh-translate` npm नाम अब [फ़ुल-पेज अनुवाद प्लगइन](https://github.com/PerryLink/dsh-translate) का है। `/translate`, `fix_json`, `translate/fix` इवेंट और सभी कॉन्फ़िगरेशन कुंजियाँ अपरिवर्तित हैं—बस अपने प्रोफ़ाइल में पैकेज का नाम बदलें।

## त्वरित शुरुआत

1. अपने लक्ष्य प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-param-repair
```

2. DSH प्रोफ़ाइल को पुनः प्रारंभ करें।
3. क्रॉस-विक्रेता पैरामीटर मैपिंग देखने के लिए `/translate deepseek openai` चलाएँ, टूटे हुए JSON पर सीधे `fix_json` कॉल करें, या स्वचालित पोस्ट-एक्ज़ीक्यूट मरम्मत के लिए `repair.toolNames` कॉन्फ़िगर करें।

## मुख्य क्षमताएँ

- **13 मानक पैरामीटर × 11 प्रदाता**: `/translate` और प्रोग्रामेटिक `transformRequest` के माध्यम से OpenAI, ERNIE, Qwen, Anthropic, Google, DeepSeek, Mistral, Cohere, xAI, Groq और Azure को कवर करता है।
- **निर्धारक JSON मरम्मत पाइपलाइन**: सीमित चरणों में फ़ेंस निष्कर्षण, `escapeRepair`, `trailingComma` सफ़ाई, `truncationClosure` और केवल-नलेबल `fieldCompletion` लागू करता है।
- **बिना गढ़े सीमित स्कीमा सत्यापन**: सीमित JSON Schema उपसमूह के विरुद्ध सत्यापन करता है, कभी गैर-नल मान नहीं गढ़ता, और कभी विफल टूल परिणामों को सफलता में नहीं बदलता।
- **पोस्ट-एक्ज़ीक्यूट हुक और ऑडिट ट्रेल**: `tools/post-execute` के माध्यम से अनुमत टूल आउटपुट को स्वतः इंटरसेप्ट करता है और सीमित `translate/fix` डिफ़ (`diffMaxChars`) लॉग करता है।

## कार्यप्रणाली

![dsh-param-repair workflow: /translate maps parameters across 11 providers while tools/post-execute and fix_json deterministically repair malformed JSON and validate against bounded schemas](docs/assets/dsh-param-repair-flow-v5-light.svg)

पैरामीटर लुकअप पूरी तरह ऑफ़लाइन बंडल की गई Rosetta तालिका पर चलते हैं। JSON मरम्मत `repair.maxSteps` तक निर्धारक रूप से चलती है और आउटपुट को केवल तभी बदलती है जब पार्सिंग और स्कीमा सत्यापन दोनों सफल हों, साथ ही `translate/fix` सेशन इवेंट रिकॉर्ड करती है।

## कमांड, टूल्स और UI

| सतह | प्रकार | उद्देश्य |
|---|---|---|
| `/translate` | स्लैश कमांड | 11 प्रदाताओं में 13 मानक LLM पैरामीटर की तुलना और मैपिंग करें |
| `fix_json` | टूल | वैकल्पिक स्कीमा सत्यापन के साथ ख़राब या कटे हुए JSON की निर्धारक मरम्मत करें |
| `tools/post-execute` | पोस्ट-एक्ज़ीक्यूट हुक | `repair.toolNames` में सूचीबद्ध टूल्स के JSON आउटपुट की स्वतः मरम्मत करें |
| `lib/rosetta.mjs` | ESM मॉड्यूल | प्रोग्रामेटिक अनुरोध अनुवाद के लिए `transformRequest` एक्सपोर्ट करता है |

## कॉन्फ़िगरेशन

सबसे सामान्य 7 कॉन्फ़िगरेशन कुंजियाँ नीचे सूचीबद्ध हैं। सभी 13 कुंजियों, प्रकारों और डिफ़ॉल्ट के लिए [docs/configuration.md](docs/configuration.md) देखें।

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
|---|---|---|---|
| `enabled` | `boolean` | `true` | प्लगइन के लिए मास्टर टॉगल |
| `repair.enabled` | `boolean` | `true` | स्वचालित `tools/post-execute` JSON मरम्मत सक्षम करें |
| `repair.toolNames` | `string[]` | `[]` | स्वचालित पोस्ट-एक्ज़ीक्यूट मरम्मत के योग्य टूल नामों की अनुमति सूची |
| `repair.maxSteps` | `number` | `6` | प्रति पेलोड अधिकतम निर्धारक मरम्मत चरण |
| `diffMaxChars` | `number` | `2000` | `translate/fix` सेशन इवेंट में रिकॉर्ड अधिकतम डिफ़ लंबाई |
| `registerCommand` | `boolean` | `true` | `/translate` स्लैश कमांड पंजीकृत करें |
| `registerTool` | `boolean` | `true` | मॉडल कॉल के लिए `fix_json` टूल पंजीकृत करें |

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **घोषित अनुमतियाँ**: `fs:read`, `session:append`, `network:none`, `native-code:none`।
- **विफलता शब्दार्थ सुरक्षित रखता है**: कभी भी विफल टूल निष्पादन को सफल परिणाम में नहीं बदलता।
- **शून्य मान निर्माण**: `fieldCompletion` केवल स्कीमा में स्पष्ट रूप से nullable चिह्नित अनुपस्थित फ़ील्ड भरता है और वास्तव में कटे हुए डेटा को पुनर्प्राप्त नहीं कर सकता।

## संगतता

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## विस्तार और उन्नत उपयोग

- **लक्षित ऑटो-मरम्मत**: कटे हुए JSON के प्रति संवेदनशील संरचित-निष्कर्षण टूल्स को `repair.toolNames` में जोड़ें और बाकी सभी टूल्स को अछूता छोड़ें।
- **स्टैंडअलोन Rosetta इम्पोर्ट**: 11-प्रदाता मैपिंग तालिका का पुनः उपयोग करने के लिए बाहरी Node ESM स्क्रिप्ट्स में `lib/rosetta.mjs` से `transformRequest` इम्पोर्ट करें।

## सामान्य प्रश्न

**प्र: क्या `dsh-translate` 0.2.x से माइग्रेट करते समय मुझे अपना कॉन्फ़िग बदलना होगा?**
नहीं। अपने प्रोफ़ाइल में पैकेज का नाम बदलकर `dsh-param-repair` करें; `/translate`, `fix_json` और सभी कॉन्फ़िग कुंजियाँ संगत रहती हैं।

**प्र: यदि JSON निर्धारक रूप से मरम्मत करने के लिए बहुत अधिक ख़राब है तो क्या होता है?**
मूल पेलोड को स्पष्ट सत्यापन विफलता कारण के साथ सुरक्षित रखा जाता है—कोई भी फ़ील्ड अनुमानित या गढ़ा नहीं जाता।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-param-repair` PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-data-quality` तथा `dsh-translate` के साथ सहजता से काम करता है। संपूर्ण 99-प्लगइन कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
