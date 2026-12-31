//! Row lookup and family costs for a large session catalog.

pub use giggacode_runtime::catalog::*;

pub(crate) static CATALOG: giggacode_kernel::Slot<Catalog> = giggacode_kernel::Slot::new();
