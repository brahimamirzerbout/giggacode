//! Thin adapter binding `giggacode_runtime::machines::fork` to [`crate::rewind::SavedDraft`].

use crate::rewind::SavedDraft;

pub use giggacode_runtime::machines::fork::{Surface, TIMEOUT_SECS, Target};

pub type Boundary = giggacode_runtime::machines::fork::Boundary<SavedDraft>;
pub type State = giggacode_runtime::machines::fork::State<SavedDraft>;
pub type Fork = giggacode_runtime::machines::fork::Fork<SavedDraft>;
pub type Event = giggacode_runtime::machines::fork::Event<SavedDraft>;
pub type Effect = giggacode_runtime::machines::fork::Effect<SavedDraft>;
