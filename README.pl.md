<p align="center">
  <a href="https://giggacode.ai">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="GiggaCode logo">
    </picture>
  </a>
</p>
<p align="center">Otwartoźródłowy agent kodujący AI.</p>
<p align="center">
  <a href="https://giggacode.ai/discord"><img alt="Discord" src="https://img.shields.io/discord/1391832426048651334?style=flat-square&label=discord" /></a>
  <a href="https://www.npmjs.com/package/@giggacode/cli"><img alt="npm" src="https://img.shields.io/npm/v/@giggacode/cli?style=flat-square" /></a>
  <a href="https://github.com/anomalyco/giggacode/actions/workflows/release.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/anomalyco/giggacode/release.yml?style=flat-square&branch=dev" /></a>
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

[![GiggaCode Terminal UI](services/site/public/v1/docs/assets/lander/screenshot.png)](https://giggacode.ai)

---

### Instalacja

```bash
# YOLO
curl -fsSL https://giggacode.ai/v2/install | bash

# Menedżery pakietów
npm i -g @giggacode/cli@latest      # albo bun/pnpm/yarn
brew install anomalyco/tap/giggacode-v2 # macOS i Linux (polecane, zawsze aktualne)
brew install giggacode              # macOS i Linux (oficjalna formuła brew, rzadziej aktualizowana)
sudo pacman -S giggacode            # Arch Linux (Stable)
paru -S giggacode-beta              # Arch Linux (Latest from AUR)
mise use -g giggacode               # dowolny system
nix run github:anomalyco/giggacode  # Nix
```

> [!TIP]
> Przed instalacją usuń wersje starsze niż 0.1.x.

### Aplikacja desktopowa (BETA)

GiggaCode jest także dostępny jako aplikacja desktopowa. Pobierz ją z [giggacode.ai/download](https://giggacode.ai/download).

| Platforma             | Pobieranie                         |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `giggacode-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `giggacode-desktop-mac-x64.dmg`     |
| Windows               | `giggacode-desktop-win-x64.exe`     |
| Linux                 | `.deb`, `.rpm` lub AppImage        |

```bash
# macOS (Homebrew)
brew install --cask giggacode-desktop
```

#### Katalog instalacji

Skrypt instalacyjny instaluje GiggaCode w `$HOME/.giggacode/bin`.

### Agents

GiggaCode zawiera dwóch wbudowanych agentów, między którymi możesz przełączać się klawiszem `Tab`.

- **build** - Domyślny agent z pełnym dostępem do pracy developerskiej
- **plan** - Agent tylko do odczytu do analizy i eksploracji kodu
  - Domyślnie odmawia edycji plików
  - Pyta o zgodę przed uruchomieniem komend bash
  - Idealny do poznawania nieznanych baz kodu lub planowania zmian

Dodatkowo jest subagent **general** do złożonych wyszukiwań i wieloetapowych zadań.
Jest używany wewnętrznie i można go wywołać w wiadomościach przez `@general`.

Dowiedz się więcej o [agents](https://giggacode.ai/docs/agents).

### Dokumentacja

Więcej informacji o konfiguracji GiggaCode znajdziesz w [**dokumentacji**](https://giggacode.ai/docs).

### Współtworzenie

Jeśli chcesz współtworzyć GiggaCode, przeczytaj [contributing docs](./CONTRIBUTING.md) przed wysłaniem pull requesta.

### Budowanie na GiggaCode

Jeśli pracujesz nad projektem związanym z GiggaCode i używasz "giggacode" jako części nazwy (na przykład "giggacode-dashboard" lub "giggacode-mobile"), dodaj proszę notatkę do swojego README, aby wyjaśnić, że projekt nie jest tworzony przez zespół GiggaCode i nie jest z nami w żaden sposób powiązany.

---

**Dołącz do naszej społeczności** [Discord](https://discord.gg/giggacode) | [X.com](https://x.com/giggacode)
