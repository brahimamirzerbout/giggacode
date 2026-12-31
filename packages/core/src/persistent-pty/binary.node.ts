export const available = true

export async function resolveBinary() {
  return process.env.GIGGACODE_PTY_BIN || "giggacode-pty"
}
