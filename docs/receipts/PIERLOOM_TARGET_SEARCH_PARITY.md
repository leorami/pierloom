# Historical target search across both route views

Canonical base `96740e2a2f4726410fe11ed77df6bc27fed83bd9`. The same exact Local and Tunnel status search now identifies the same report evidence in Applications and Config files. The query persists on view switch. Exact status tokens no longer use partial numeric coercion, and literal host:port upstream search still works. Normalize canonical three-digit strings only for exact inventory routes so both views interpret the same HTTP observation. Unowned observation handling and existing Config files custom targets remain separate.

Reproduced the mismatch in a report with the same code on different targets. The final 39 browser tests and 14 evidence, trust and design checks passed. QA-I independently passed target matching and unowned observation cases. Designer-I and COO-I inspected desktop and compact captures showing the exact route and both historical readings. The compact capture is from a Chromium viewport at 320px. Candidate Status SHA-256 `10a6b035893daa3bcb66a41e425d0266021412a9d6bd9197d37e7a98524125f6`.

Desktop fixture SHA-256 `7757d2d09f571fd6438e969d901bd9e3521d40ba1d070adcf3f8155696367740`. Compact fixture SHA-256 `d638906e95c95843a89c7641d57c716c35f8d9915d4e099be7262c899e038a3d`. Canonical qualification follows before development acceptance. Pilot invites and wider release remain held.

## Development acceptance and canonical runtime

**Development accepted, owner review pending** at `7c6a4250dba3716d45260fd6285dfbc02b8cc77a`. Signed-in desktop and 320px Chromium loaded the exact served Status HTML and actual canonical report. A target-qualified search kept the same query through the view switch and showed the exact route's historical status in Config files. There were zero browser writes. Health and anonymous protections passed, and the Dashboard and existing configuration API were preserved. The stopped rollback `dev-proxy-hold-target-search-7c6a425` holds the preceding owner-accepted local revision. Protected main remains at `92f60ca01730b708a59ef66f2cd7e148bd8f22aa`.

The accepted child-route assignment remains closed at its exact revision. This new scope has no owner UAT pass. Any merge or rollout remains a separate gate.
