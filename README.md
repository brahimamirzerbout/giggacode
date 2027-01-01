<p align="center">
  <a href="#readme-top">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="GiggaCode logo">
    </picture>
  </a>
</p>
<p align="center">The open source AI coding agent.</p>
<p align="center">
  <a href="https://github.com/brahimamirzerbout/giggacode/blob/main/LICENSE"><img alt="License" src="https://img.shields.io/badge/license-see%20LICENSE-blue?style=flat-square" /></a>
  <a href="https://github.com/brahimamirzerbout/giggacode/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/brahimamirzerbout/giggacode?style=flat-square" /></a>
  <a href="https://github.com/brahimamirzerbout/giggacode/actions/workflows/check.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/brahimamirzerbout/giggacode/check.yml?style=flat-square&branch=main" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a> |
  <a href="README.vi.md">Tiếng Việt</a>
</p>

> GiggaCode is an AI-powered coding agent: it runs agent sessions in your terminal, edits your code with tools you approve, and connects to the models you already pay for.

---

### Installation

```bash
# YOLO
# no live installer yet — use the source build:
git clone https://github.com/brahimamirzerbout/giggacode && cd giggacode && bun install && bun run --cwd packages/cli build

# Package managers
npm i -g @giggacode/cli@latest      # or bun/pnpm/yarn
<!-- brew tap not set up yet — use the source or prebuilt binaries in releases -->
brew install giggacode              # macOS and Linux (official brew formula, updated less)
sudo pacman -S giggacode            # Arch Linux (Stable)
paru -S giggacode-beta              # Arch Linux (Latest from AUR)
mise use -g giggacode               # Any OS
<!-- nix flake hosting not set up yet -->
```

> [!TIP]
> Remove versions older than 0.1.x before installing.

### Desktop App (BETA)

GiggaCode is also available as a desktop application. Download it from this repository (build from source, see below).

| Platform              | Download                           |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `giggacode-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `giggacode-desktop-mac-x64.dmg`     |
| Windows               | `giggacode-desktop-win-x64.exe`     |
| Linux                 | `.deb`, `.rpm`, or `.AppImage`     |

```bash
# macOS (Homebrew)
brew install --cask giggacode-desktop
```

To build GiggaCode (Rune) from source or try `dev` desktop builds, see [`packages/desktop`](./packages/desktop).

#### Installation Directory

The install script installs GiggaCode to `$HOME/.giggacode/bin`.

### Agents

GiggaCode includes two built-in agents you can switch between with the `Tab` key.

- **build** - Default, full-access agent for development work
- **plan** - Read-only agent for analysis and code exploration
  - Denies file edits by default
  - Asks permission before running bash commands
  - Ideal for exploring unfamiliar codebases or planning changes

Also included is a **general** subagent for complex searches and multistep tasks.
This is used internally and can be invoked using `@general` in messages.

Learn more about agents in the docs directory.

### Documentation

For more info on how to configure GiggaCode, the [docs directory](.giggacode).

### Contributing

If you're interested in contributing to GiggaCode, please read our [contributing docs](./CONTRIBUTING.md) before submitting a pull request.

### Building on GiggaCode

If you are working on a project that's related to GiggaCode and is using "giggacode" as part of its name, for example "giggacode-dashboard" or "giggacode-mobile", please add a note to your README to clarify that it is not built by the GiggaCode team and is not affiliated with us in any way.

---

**Join our community** [Discord](https://discord.gg/giggacode) | [X.com](https://x.com/giggacode)
