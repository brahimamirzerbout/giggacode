//! MCP's host adapter; shared controls and dialog chrome live in giggacode-ui.

use rune::{Cx, El};
use giggacode_ui::palette::Pal;
use giggacode_ui::widgets::{DialogSize, Fit};
use crate::McpHost;
pub(crate) use giggacode_ui::widgets::{BODY, LABEL, DIALOG_CLOSE, button, status_row, modal};
pub use giggacode_ui::widgets::{status_ink, status_dot};
pub(crate) use giggacode_ui::dialog::TITLE;

pub(crate) fn dialog_window<H: McpHost + 'static>(s: &H, cx: &Cx<H>) -> [f32; 2] {
    giggacode_ui::widgets::dialog_window(cx, s.zoom())
}

pub(crate) fn fixed_modal(key: &str, p: &Pal, size: DialogSize, win: [f32; 2], card: El) -> Vec<El> {
    giggacode_ui::widgets::sized_modal(key, p, size, Fit::Fixed, win, card)
}
