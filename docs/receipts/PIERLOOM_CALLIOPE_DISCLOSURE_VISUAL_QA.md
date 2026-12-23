# Calliope disclosure and visual QA

Source base: `eea62babf8ef6df8f9f8ca9aa3082e7bdee80092`.

Applications, Health and Reports leave the description of local model inputs
collapsed behind **What gets sent?**. The checkbox remains visible and unchecked
by default. Opening the description neither opts in nor sends a request.
The phone layouts keep the composer within the drawer without narrowing the
page behind it to a desktop side gutter.

Applications marks stale readings as older evidence with a neutral badge.
Historical failure readings remain available. A conflict count without usable
route details explicitly says it cannot confirm a current conflict.

During the signed-in check, Calliope reported that the latest scan came from
November 3, 2026 and was not live health. No route changes or model opt-in
were performed. The visual regression tests render the candidate against
intercepted responses; they are not evidence that the candidate was deployed.
