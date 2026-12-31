<p align="center">
  <a href="https://giggacode.ai">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="شعار GiggaCode">
    </picture>
  </a>
</p>
<p align="center">وكيل برمجة بالذكاء الاصطناعي مفتوح المصدر.</p>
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

### التثبيت

```bash
# YOLO
curl -fsSL https://giggacode.ai/v2/install | bash

# مديري الحزم
npm i -g @giggacode/cli@latest      # او bun/pnpm/yarn
brew install anomalyco/tap/giggacode-v2 # macOS و Linux (موصى به، دائما محدث)
brew install giggacode              # macOS و Linux (صيغة brew الرسمية، تحديث اقل)
sudo pacman -S giggacode            # Arch Linux (Stable)
paru -S giggacode-beta              # Arch Linux (Latest from AUR)
mise use -g giggacode               # اي نظام
nix run github:anomalyco/giggacode  # Nix
```

> [!TIP]
> احذف الاصدارات الاقدم من 0.1.x قبل التثبيت.

### تطبيق سطح المكتب (BETA)

يتوفر GiggaCode ايضا كتطبيق سطح مكتب. قم بالتنزيل من [giggacode.ai/download](https://giggacode.ai/download).

| المنصة                | التنزيل                            |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `giggacode-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `giggacode-desktop-mac-x64.dmg`     |
| Windows               | `giggacode-desktop-win-x64.exe`     |
| Linux                 | `.deb` او `.rpm` او AppImage       |

```bash
# macOS (Homebrew)
brew install --cask giggacode-desktop
```

#### مجلد التثبيت

يثبت سكربت التثبيت GiggaCode في `$HOME/.giggacode/bin`.

### Agents

يتضمن GiggaCode وكيليْن (Agents) مدمجين يمكنك التبديل بينهما باستخدام زر `Tab`.

- **build** - الافتراضي، وكيل بصلاحيات كاملة لاعمال التطوير
- **plan** - وكيل للقراءة فقط للتحليل واستكشاف الكود
  - يرفض تعديل الملفات افتراضيا
  - يطلب الاذن قبل تشغيل اوامر bash
  - مثالي لاستكشاف قواعد كود غير مألوفة او لتخطيط التغييرات

بالاضافة الى ذلك يوجد وكيل فرعي **general** للبحث المعقد والمهام متعددة الخطوات.
يستخدم داخليا ويمكن استدعاؤه بكتابة `@general` في الرسائل.

تعرف على المزيد حول [agents](https://giggacode.ai/docs/agents).

### التوثيق

لمزيد من المعلومات حول كيفية ضبط GiggaCode، [**راجع التوثيق**](https://giggacode.ai/docs).

### المساهمة

اذا كنت مهتما بالمساهمة في GiggaCode، يرجى قراءة [contributing docs](./CONTRIBUTING.md) قبل ارسال pull request.

### البناء فوق GiggaCode

اذا كنت تعمل على مشروع مرتبط بـ GiggaCode ويستخدم "giggacode" كجزء من اسمه (مثل "giggacode-dashboard" او "giggacode-mobile")، يرجى اضافة ملاحظة في README توضح انه ليس مبنيا بواسطة فريق GiggaCode ولا يرتبط بنا بأي شكل.

---

**انضم الى مجتمعنا** [Discord](https://discord.gg/giggacode) | [X.com](https://x.com/giggacode)
