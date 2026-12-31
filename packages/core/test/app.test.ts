import { expect, test } from "bun:test"
import { App } from "@giggacode/core/app"

test("formats app metadata as a user agent", () => {
  expect(App.useragent(App.make({ name: "sdk", version: "1.2.3", channel: "beta" }))).toBe("giggacode/beta/1.2.3/sdk")
})
