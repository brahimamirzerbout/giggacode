import { redirect } from "@solidjs/router"

// The Customer Agreement incorporates the DPA "as set forth at https://giggacode.ai/legal/dpa", so this
// address must keep answering. The Console hosts that DPA PDF.
export async function GET() {
  return redirect("https://giggacode.ai/console/legal/giggacode-data-processing-agreement.pdf")
}
