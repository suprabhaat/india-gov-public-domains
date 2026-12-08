

<div align="center">

# 🇮🇳 INDIA GOV PUBLIC DOMAINS

### A public web directory dataset of India's government and institutional web presence.

**Discover · Map · Research · Document**

[![Source](https://img.shields.io/badge/Source-IGOD-2447C5?style=for-the-badge)](https://igod.gov.in/)
[![Status](https://img.shields.io/badge/Crawler-Experimental-orange?style=for-the-badge)](#-crawler-status)
[![Purpose](https://img.shields.io/badge/Purpose-Research%20Only-green?style=for-the-badge)](#-responsible-use)
[![License](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey?style=for-the-badge)](https://creativecommons.org/licenses/by/4.0/)

[Dataset](#-dataset) · [Crawler](#-crawler) · [Disclaimer](DISCLAIMER.md) · [Responsible Use](#-responsible-use)

</div>

---

> [!WARNING]
> **PUBLIC DATA DOES NOT MEAN AUTHORIZED TESTING.**
>
> This repository contains URLs and domain names extracted from publicly accessible directory pages. It is intended for legitimate research and educational purposes.
>
> Do not use this dataset for unauthorized scanning, penetration testing, exploitation, disruption, or attempts to access restricted systems.

## 📌 About

`india-gov-public-domains` is an independent research project that collects and organizes publicly listed web resources from India's **Integrated Government Online Directory (IGOD)**.

The project aims to provide a structured dataset for:

- Open-source intelligence (OSINT).
- Academic and educational research.
- Public internet infrastructure mapping.
- Government web presence analysis.
- Authorized cybersecurity research.
- Internet measurement and data analysis.

**Primary source:** [Integrated Government Online Directory](https://igod.gov.in/)

This project is not affiliated with, endorsed by, or officially maintained by the Government of India or IGOD.

## 📂 Dataset

The repository contains the following extracted resources:

| File | Description |
|---|---|
| `all-urls.txt` | All discovered URLs |
| `internal-urls.txt` | URLs belonging to IGOD |
| `external-urls.txt` | External URLs linked from IGOD |
| `external-hosts.txt` | Unique external hostnames |
| `indian-gov-domains.txt` | Hostnames matching selected Indian institutional domain suffixes |
| `visited-pages.txt` | IGOD pages visited during collection |

### Domain Classification

The current extraction identifies hostnames matching these suffixes:

- `.gov.in`
- `.nic.in`
- `.mil.in`
- `.ac.in`
- `.edu.in`
- `.res.in`

**Note:** These suffixes are used for dataset classification. Their presence alone does not establish government ownership, institutional affiliation, or current operational status.

## 🕷️ Crawler

An experimental crawler written in TypeScript using [Bun](https://bun.sh/) and [linkedom](https://github.com/WebReflection/linkedom).

It recursively follows links within IGOD and records discovered internal and external URLs.

### Features

- Recursive internal-link discovery.
- URL normalization and deduplication.
- External hostname extraction.
- Institutional domain classification.
- Concurrent page processing.
- Periodic checkpointing.
- Graceful Ctrl+C handling.
- Basic HTTP error and retry handling.
- Configurable page limits and timeouts.

### Requirements

- [Bun](https://bun.sh/)
- Internet connectivity

### Installation

```bash
git clone https://github.com/suprabhaat/india-gov-public-domains.git

cd india-gov-public-domains/crawler

bun install
```

### Execution

```bash
bun run igod-fast.ts
```

If you encounter certificate verification errors, the crawler has an optional insecure TLS mode:

```bash
IGOD_INSECURE_TLS=1 bun run igod-fast.ts
```

> [!CAUTION]
> Insecure TLS mode disables certificate verification. It should not be used by default. Prefer fixing the local certificate trust configuration.

### Configuration

The current crawler configuration includes:

| Variable | Current default | Purpose |
|---|---:|---|
| `CONCURRENCY` | `24` | Concurrent page requests |
| `MAX_PAGES` | `12000` | Maximum pages |
| `TIMEOUT` | `12000` ms | Request timeout |
| `RETRIES` | `2` | Retry attempts |
| `CHECKPOINT_EVERY` | `100` | Checkpoint interval |
| `IGOD_INSECURE_TLS` | `0` | Optional insecure TLS mode |

These values are currently defined in the source code.

## ⚠️ Crawler Status

<kbd>EXPERIMENTAL</kbd> <kbd>UNSTABLE</kbd>

The crawler is still under development and has not undergone extensive reliability or load testing.

### Known limitations

- **Rate limiting:** The current default concurrency is 24. This may generate more traffic than the target server can comfortably handle.
- **Retry behavior:** HTTP 429 and 503 responses are handled with basic delays, but the implementation is not guaranteed to respect all server rate limits or policies.
- **Dynamic content:** JavaScript-generated links may not be extracted.
- **Incomplete coverage:** The maximum page limit and crawl failures can result in missing URLs.
- **Network reliability:** Timeouts, redirects, certificate errors, and server-side restrictions can affect results.
- **TLS configuration:** An optional insecure mode exists and should be avoided unless necessary.

### Future improvements

Further improvements may include:

- Adaptive rate limiting.
- Conservative and configurable concurrency.
- Improved retry and backoff mechanisms.
- Better dynamic-link extraction.
- More robust error handling.
- Additional testing and performance improvements.

There is no guarantee that all planned improvements will be implemented.

**Recommendation:** Read and understand the crawler source code before executing it. Do not assume that its current configuration is appropriate for every server.

## 🛡️ Responsible Use

This repository is provided for:

- Educational research.
- Academic projects.
- OSINT and public web mapping.
- Defensive security research.
- Authorized security assessments.

### Strictly prohibited

Do not use this repository or its crawler to:

- Perform unauthorized vulnerability scans.
- Conduct unauthorized penetration tests.
- Exploit vulnerabilities or gain unauthorized access.
- Launch denial-of-service attacks.
- Conduct phishing or social engineering.
- Harvest credentials, tokens, or sensitive personal information.
- Circumvent authentication or access controls.
- Disrupt government or institutional services.

### Authorization matters

A publicly listed domain does not grant permission to test its infrastructure.

Always obtain explicit authorization from the relevant system owner or follow an applicable vulnerability disclosure or bug bounty policy before conducting security testing.

## 📜 Disclaimer

The dataset is provided **AS IS**, without guarantees of accuracy, completeness, availability, or suitability for any particular purpose.

URLs may be outdated, redirected, inaccessible, or incorrectly classified.

The presence of a domain in this repository does not imply that it is vulnerable, compromised, or an authorized security-testing target.

The maintainers are not responsible for misuse of this repository, its crawler, or its dataset. Users are solely responsible for complying with applicable laws and policies.

Read the complete [DISCLAIMER.md](DISCLAIMER.md).

## 📄 Licensing

This project distinguishes between original software and collected data.

| Component | License |
|---|---|
| Extracted dataset | CC BY 4.0, where rights permit |
| Crawler source code | MIT, if separately licensed |
| Third-party websites and content | Remain subject to their respective owners' rights and terms |

- [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)
- [MIT License](https://opensource.org/license/mit)

The dataset license does not grant rights to third-party website content or override applicable source terms.

## 🤝 Contributions

Contributions that improve the project's transparency, reliability, documentation, and responsible data collection are welcome.

Before submitting changes:

1. Read the crawler source code.
2. Understand the project's collection scope.
3. Avoid introducing aggressive crawling behavior.
4. Do not add credentials, secrets, or sensitive information.
5. Document significant changes.

## 🔗 Links

- **Repository:** https://github.com/suprabhaat/india-gov-public-domains
- **Data source:** https://igod.gov.in/
- **Crawler runtime:** https://bun.sh/
- **DOM parser:** https://github.com/WebReflection/linkedom

---

<div align="center">

### Built for research. Shared for transparency.

**Use responsibly. Respect infrastructure. Obtain authorization.**

</div>

