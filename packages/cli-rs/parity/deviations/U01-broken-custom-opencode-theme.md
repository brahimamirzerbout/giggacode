# U01: a broken custom `giggacode` theme falls back to the built-in one

**TypeScript.** A custom theme file named `giggacode` replaces the built-in `giggacode` theme
(`packages/tui/src/theme/index.ts:42-52`), and `giggacode` is the theme every failed theme falls back to. When the
custom `giggacode` is malformed, that fallback fails too: the `selected` memo rethrows for `giggacode`
(`packages/tui/src/context/theme.tsx:298-308`), so the TUI stops. For example, `setCustomThemes({ giggacode: { base:
{} } })` makes `parseTheme(allThemes().giggacode)` throw `Invalid theme: giggacode value is an invalid value`.

**Rust.** `ThemeState` (`crates/ui/src/theme/state.rs`) shows the failed theme's error toast as for any broken
theme, then loads the built-in `giggacode` theme and logs `custom theme giggacode: <message>; using the built-in
giggacode theme`. This holds whether the broken custom `giggacode` was selected or was the fallback of another theme
(a broken custom theme, or `system` without a terminal palette).

**Reason.** Defects the TypeScript client shares are fixed in Rust and recorded as deviations. A broken theme file should not stop the client.
