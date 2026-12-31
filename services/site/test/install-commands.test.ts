import { describe, expect, test } from "bun:test"
import path from "node:path"
import { Glob } from "bun"
import { desktopInstall, docsInstalls, installs, sdkInstalls } from "../src/lib/install-commands"

// The site shows GiggaCode 2. These names install GiggaCode 1 (see src/lib/install-commands.ts):
// the giggacode-ai npm package, the unversioned install script, the tap's giggacode formula and the
// giggacode-bin AUR package. Scoped @giggacode-ai/... packages are code samples, not installs.
const v1 = [
  { name: "the giggacode-ai npm package", pattern: /(?<![@\w/-])giggacode-ai(?![\w/-])/ },
  { name: "the GiggaCode 1 install script", pattern: /giggacode\.ai\/install\b/ },
  { name: "the tap's GiggaCode 1 formula", pattern: /anomalyco\/tap\/giggacode(?![\w-])/ },
  { name: "the giggacode-bin AUR package", pattern: /\bopencode-bin\b/ },
  { name: "the AUR giggacode package", pattern: /\b(paru|yay|pacman) -S giggacode(?![\w-])/ },
]

const app = path.join(import.meta.dir, "..")
// Site copy and the sources of every generated text file (llms.txt, llms-full.txt, the .md pages,
// the view-source comment, voice answers). Not .output: a stale build would fail the test.
const roots = ["src", "public", "script"]
const text = /\.(tsx?|jsx?|css|md|mdx|txt|json|html|xml|webmanifest)$/
// Stored GitHub data (script/github-snapshot.ts): past release notes may name GiggaCode 1 packages
// as history, not as an install command. The V1 docs are GiggaCode 1's, so they install it.
const exempt = (file: string) => file === "src/lib/github-snapshot.json" || file.startsWith("src/docs/v1/")
// `giggacode-ai` is also the Rust crate on crates.io (packages/ai-rs). Allow crate mentions in the
// @giggacode/ai docs and explicit Rust/Cargo lines while still blocking V1 npm/CLI installs.
const rustCrate = (file: string, line: string) =>
  file.startsWith("src/docs/content/build/ai/") ||
  /(?:cargo add giggacode-ai|giggacode-ai\s*=|(?:crates\.io\/crates|docs\.rs)\/giggacode-ai|@giggacode\/ai and giggacode-ai)/.test(
    line,
  )

async function files() {
  const found = await Promise.all(
    roots.map((root) =>
      Array.fromAsync(new Glob(`${root}/**/*`).scan({ cwd: app, onlyFiles: true, dot: true })).then(
        (files) => files.map((file) => file.replaceAll("\\", "/")),
        () => [],
      ),
    ),
  )
  return found.flat().filter((file) => text.test(file) && !exempt(file) && !file.includes("node_modules"))
}

describe("install commands", () => {
  test("every command installs GiggaCode 2", () => {
    const commands = [
      ...installs.map((item) => item.command),
      ...docsInstalls.map((item) => item.code),
      ...sdkInstalls.map((item) => item.command),
      desktopInstall.command,
    ]
    commands.forEach((command) => v1.forEach((item) => expect(command).not.toMatch(item.pattern)))
    expect(installs.map((item) => item.command)).toEqual([
      "curl -fsSL https://giggacode.ai/v2/install | bash",
      "npm install -g @giggacode/cli",
      "bun install -g --trust @giggacode/cli",
      "brew install anomalyco/tap/giggacode-v2",
      "paru -S giggacode-beta",
    ])
  })

  test("site copy and generated text name no GiggaCode 1 install", async () => {
    const list = await files()
    expect(list.length).toBeGreaterThan(100)
    const hits = (
      await Promise.all(
        list.map(async (file) =>
          (await Bun.file(path.join(app, file)).text()).split("\n").flatMap((line, index) =>
            // Comments may name the GiggaCode 1 packages to explain why the site doesn't.
            /^\s*(\/\/|\*|\/\*)/.test(line)
              ? []
              : v1
                  .filter(
                    (item) =>
                      item.pattern.test(line) &&
                      !(item.name === "the giggacode-ai npm package" && rustCrate(file, line)),
                  )
                  .map((item) => `${file}:${index + 1} ${item.name}`),
          ),
        ),
      )
    ).flat()
    expect(hits).toEqual([])
  })
})
