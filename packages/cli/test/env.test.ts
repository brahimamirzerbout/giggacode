import { expect, test } from "bun:test"
import { Env } from "../src/env"

test("session environment omits server credentials", () => {
  const previousPassword = process.env.GIGGACODE_PASSWORD
  const previousLegacyPassword = process.env.GIGGACODE_SERVER_PASSWORD
  const previousValue = process.env.GIGGACODE_SESSION_ENV_TEST
  process.env.GIGGACODE_PASSWORD = "password"
  process.env.GIGGACODE_SERVER_PASSWORD = "legacy"
  process.env.GIGGACODE_SESSION_ENV_TEST = "included"

  const environment = Env.session()

  if (previousPassword === undefined) delete process.env.GIGGACODE_PASSWORD
  else process.env.GIGGACODE_PASSWORD = previousPassword
  if (previousLegacyPassword === undefined) delete process.env.GIGGACODE_SERVER_PASSWORD
  else process.env.GIGGACODE_SERVER_PASSWORD = previousLegacyPassword
  if (previousValue === undefined) delete process.env.GIGGACODE_SESSION_ENV_TEST
  else process.env.GIGGACODE_SESSION_ENV_TEST = previousValue

  expect(environment.GIGGACODE_PASSWORD).toBeUndefined()
  expect(environment.GIGGACODE_SERVER_PASSWORD).toBeUndefined()
  expect(environment.GIGGACODE_SESSION_ENV_TEST).toBe("included")
})
