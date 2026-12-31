//! Thin adapter binding `giggacode_runtime::machines::rewind` to [`SavedDraft`].

use super::SavedDraft;

pub use giggacode_runtime::machines::rewind::{DOUBT_SECS, TIMEOUT_SECS};

pub type Rollback = giggacode_runtime::machines::rewind::Rollback<SavedDraft>;
pub type Operation = giggacode_runtime::machines::rewind::Operation<SavedDraft>;
pub type Doubt = giggacode_runtime::machines::rewind::Doubt<SavedDraft>;
pub type State = giggacode_runtime::machines::rewind::State<SavedDraft>;
pub type SessionRevert = giggacode_runtime::machines::rewind::SessionRevert<SavedDraft>;
pub type Event = giggacode_runtime::machines::rewind::Event<SavedDraft>;
pub type Effect = giggacode_runtime::machines::rewind::Effect<SavedDraft>;
