## v2.18.182 — Show the Home Assistant battery reading
- Show the last battery percentage Home Assistant returned even if the reading is old or has no timestamp. Label it clearly and keep alerts paused until a fresh reading qualifies.
- Distinguish a missing sensor, an unavailable reading and a connection error. Load the first reading when the app opens instead of waiting for the next background check.
- No changes to greetings, curfews, the reminder interval or flap controls.

## v2.18.181 — Personal greetings and battery reminder intervals
- The Home greeting in standalone Pet HQ uses the signed-in household member’s first name and UK time of day.
- Choose how many days to wait between low-battery reminders, from daily to weekly. Existing choices migrate to the same daily interval. This does not delay the first low-battery alert.
- No changes to flap controls, curfews or cat tracking.

## v2.18.180 — My Flap battery notifications
- Add a collapsible battery monitor with current reading and 7-, 28- and 90-day history where readings exist.
- Add opt-in phone notifications through Home Assistant, using each signed-in account’s own linked phone. The default warning threshold is 20%.
- Wait for a sustained low reading and a fresh sensor report; optionally repeat every 24 hours until sustained recovery. Alerts run while Pet HQ is closed.
- Add a test notification button and a Home warning that appears only when low. No changes to flap controls, curfews or cat tracking.

## v2.18.179 — Theme-matched profile status and update notices
- Change individual pet profile In badge from green to the light/dark aqua-teal palette; Out remains visually distinct.
- Match the installed-update confirmation and new-update prompt to Holiday Companion-inspired light and dark palettes, including their dismiss/update buttons.
- Remove the update confirmation's hardcoded inline green background so it responds to System / Light / Dark changes.
- No changes to update timing, service worker behaviour, cat status, Sure Petcare, Home Assistant or flap controls.
- Static source/syntax checks passed; mobile visual verification pending.

## v2.18.178 — Finish dark and light theme consistency
- Replace the hard-coded white Live Sure Petcare status panel with a theme-aware surface, without changing its data source or refresh logic.
- Style Archive and Edit buttons for both light and dark themes.
- Use Holiday Companion aqua/teal for In, Not locked in and live connection badges, keeping Out and restricted states visually distinct.
- Match home pet-card actions to the dark theme and retain existing photographs, status meanings, controls and layout.
- Presentation-only CSS plus one live-panel class/style change; Home Assistant device validation pending.

## v2.18.177 — Consistent light and dark styling
- Match Holiday Companion-inspired teal and navy palettes across pet profile, profile text, activity counters, live connection indicators and household status cards.
- Harmonise buttons, input fields, cat card action buttons, shadows and readable status labels in both themes.
- Preserve cat photo prominence, control wording, access status semantics and all operational JavaScript/server behaviour.
- CSS-only appearance changes plus version/changelog. Home Assistant/mobile visual validation pending.

## v2.18.176 — Holiday Companion colours and automatic theme
- Add System / Light / Dark appearance choice in Pet HQ Settings; System follows the phone's colour-scheme changes automatically.
- Apply Holiday Companion-inspired teal and warm-white light colours, midnight navy/aqua dark colours, raised cards and coral accents.
- Hide archived and remembered cats, including Rosie, from the read-only individual flap permission check without changing Sure Petcare records or permissions.
- Leave all Sure Petcare, Home Assistant, pet controls, curfews, photos, authentication and historical data untouched.
- Source checks completed; live mobile and Home Assistant visual verification pending.

## v2.18.175 — Coordinated cloud refresh and manual-location follow-up
- Share a single in-flight Sure Petcare activity fetch across simultaneous Pet HQ clients, rather than queueing duplicate cloud calls.
- Shorten the successful server activity cache from 30 to 20 seconds while retaining the existing cloud rate limiter and login cache.
- Start activity cloud-request timeouts only when each queued network request begins; allow the browser up to 30 seconds for a queued refresh.
- Invalidate the server activity snapshot after Sure Petcare accepts a manual cat location change, and request a new activity read without delaying the existing Home Assistant status refresh.
- Preserve confirmed In/Out reconciliation, manual override expiry, all flap/curfew commands, photos, access and stored history. This cannot accelerate an event not yet available from Sure Petcare.
- Source-level checks only until installed and observed in Home Assistant.

## v2.18.174 — Timeline refresh responsiveness
- Refresh read-only Sure Petcare activity every 10 seconds instead of 20 seconds, without increasing concurrent requests.
- Bound browser activity requests to 12 seconds; keep the last confirmed history visible on failure.
- Correct the v2.18.173 fallback status polling line break so the intended 2.5-second fallback actually runs when the live stream disconnects.
- No changes to flap commands, access permissions, curfews, stored history or personal photos. Sure Petcare cloud delays may still affect event arrival.

## v2.18.173 — Faster cat-card status fallback
- Preserve immediate Home Assistant WebSocket-to-SSE cat status updates.
- When the live event stream is disconnected, reduce the read-only Home Assistant status fallback interval from 5 to 2.5 seconds and reconnect delay from 5 to 3 seconds.
- Keep the existing in-flight request guard, hidden-page guard and read-only status reconciliation; no changes to access, locking, curfews, photo storage or Sure Petcare commands.
- Improvement applies to stream interruptions; upstream Sure Petcare reporting delays remain outside Pet HQ control.

## v2.18.172 — Reliable update notice on each phone
- Show a persistent, dismissible update confirmation on each device, even when the previous version did not save an update marker.
- Remember the last loaded and dismissed versions locally on each device; keep the notice until Close is tapped.
- Keep automatic add-on version detection, curfews, pet photos and controls unchanged.
- Preserve v2.18.171 as backup/pet-hq-v2.18.171-working.

## v2.18.171 — Keep update confirmation visible
- After an automatic version refresh, show a readable update confirmation that stays visible until dismissed.
- Retain the existing automatic refresh and editing safeguards.
- Preserve v2.18.170 in backup/pet-hq-v2.18.170-working.

## v2.18.170 — Restore automatic refresh after Home Assistant updates
- Check the Home Assistant add-on's installed release on app launch, foreground return and reopening.
- Automatically reload the app once if the installed release differs from the version stamped into the page by the server.
- Defer automatic reload during input editing or an open dialog, and prevent repeated reload attempts against a stale upstream page.
- Prevent stale HTML/JavaScript caching; remove the outdated service-worker v2.18.143 cache identifier.
- Preserve pet photos, cat permissions, curfew schedules and Home Assistant controls unchanged.
- Preserve v2.18.168 and v2.18.169 in separate GitHub backup branches.

## v2.18.169 — Pet curfew profile navigation
- Fix Back to pet profile from individual curfews returning to a blank Choose a pet from Home screen.
- Preserve the selected pet when opening curfews from a pet card or profile, and return to that pet's profile.
- Fall back to the main curfews screen for an invalid or archived pet selection.
- No changes to Sure Petcare controls, curfew schedules, Home Assistant integration, photos or account handling.
- v2.18.168 preserved in GitHub branch backup/pet-hq-v2.18.168-working.

## v2.18.168 — Show signed-in Cloudflare account
- Add a collapsed-by-default Settings panel showing the actual Cloudflare-verified account email for the current session, distinct from the household member list.
- Refresh account identity from the existing authenticated family endpoint on opening the panel or tapping Refresh; no stored credentials, account changes, photo changes or cat-control changes.

## v2.18.167 — Photo account comparison and hideable tools
- Add an anonymous, truncated SHA-256 account identifier to the read-only photo diagnostic so the installed app and Chrome can be compared without displaying account emails.
- Place Photo Recovery and Photo Diagnostic inside collapsible Show / Hide panels, closed by default.
- Preserve existing photo files, Home Assistant /data storage, cat controls, curfews, permissions and Sure Petcare operations.

## v2.18.166 — Safe mobile photo recovery
- Add an opt-in Recover photos from this device action in Settings, for the mobile app where the chosen JPEG photos still appear.
- Verify the signed-in account and copy only missing personal photos from device storage using the server's migration-only, no-overwrite protection.
- Ask for confirmation, preserve device originals, protect existing photos and intentional removals, and show individual recovery results.
- If no locally stored JPEGs are found, report this without changing anything.
- No changes to cat controls, curfews, household permissions or Sure Petcare operations.

## v2.18.165 — Read-only web photo diagnostic
- Add a Photo diagnostic in Settings with Run and Copy results buttons.
- Report photo index and image HTTP status, selected source, visible image source, browser load status and local cache state for Jessie, Henry and Violet.
- No photo uploads, deletions, permission changes or flap commands. Diagnostic excludes account emails and tokens.
- Keep existing cat controls, curfews and personal photo storage unchanged.

## v2.18.164 — Stable personal photos in web browser
- Preload the signed-in member's JPEG photos from Home Assistant into stable browser image URLs before refreshing cat cards.
- Reuse the loaded images during live status redraws to avoid repeated network requests and stock-photo flicker.
- Refresh the cached images when a personal photo changes or is removed, without modifying saved originals.
- No changes to Sure Petcare commands, cat access, curfews, family accounts or photo storage.

## v2.18.163 — Web photo and read-only access display repair
- Use the authenticated personal-photo endpoint directly when browser metadata loading fails; retain a stock fallback only when no personal photo exists.
- Refresh personal photo metadata when returning to the browser.
- Show confirmed Sure Petcare access status in fresh web profiles by unique official cat name when the local pet ID is absent. This is display-only; no access commands or flap settings are changed.
- Preserve all personal photo files, curfews, family accounts and existing access controls.

## v2.18.162 — Personal cat photos for each household member
- Keep Jessie, Henry and Violet photos separate for each verified Cloudflare household account, persisted in Home Assistant /data.
- Each member's chosen pictures follow their sign-in across their devices; one member's changes do not affect others.
- Import existing local mobile photos only for the first account using that browser, without overwriting existing personal photos.
- Do not expose the previous v161 shared photo files to other members. Preserve those files on disk without deleting them.
- No changes to cat access, curfews, movement data, Cloudflare policy or family management.

## v2.18.161 — Shared household cat photographs
- Store selected Jessie, Henry and Violet photographs in protected Home Assistant /data so household devices display the same photos.
- Automatically import existing device photos only if no shared photo has been saved or removed; do not overwrite an existing shared photo during migration.
- Save and remove photos across devices; preserve existing device copies if a network save fails.
- No changes to Cloudflare Access, household users, cat access, curfews or movement history.

## v2.18.160 — Cloudflare connection result formatting
- Display Cloudflare check results on separate lines instead of literal backslash-n characters.
- No changes to user management, Cloudflare API calls, family records, cat controls or curfews.

## v2.18.159 — Fix family email edit being mistaken for no change
- Correct the edit no-op comparison to use the requested email, not the already-saved email.
- A changed email with an unchanged name now reaches the existing Cloudflare update and save verification process.
- No changes to primary household safeguards, Cloudflare settings, pet controls, curfews or archives.

## v2.18.158 — Family email save transaction diagnosis
- Trace the last family update through request receipt, Cloudflare write and local family save/verification using a read-only authenticated status endpoint.
- When the email-save response does not contain the requested change, display the last transaction stage directly in the app instead of asking for add-on logs.
- Reject unchanged edit requests rather than returning a misleading successful save.
- No changes to pet controls, curfews, Cloudflare policy rules, account credentials or existing family membership.

## v2.18.157 — Cloudflare check toggle and clearer email-save feedback
- Cloudflare connection results now expand and collapse using the same button, with readable line breaks.
- Clarifies that successful policy read access does not prove permission to write changes.
- Improves the message when an email-save response fails to confirm the requested update.
- No changes to family membership, Cloudflare policy, server routes, cat access, curfews, or archives.

## v2.18.156 — Read-only Cloudflare connection check
- Settings now includes a Check Cloudflare Connection button for signed-in household users.
- Read-only request verifies Cloudflare policy access and shows HTTP status and numeric error codes, without exposing API tokens, email addresses, policy contents or raw API responses.
- Shows whether the existing Cloudflare email list matches Pet HQ's saved family register, with counts only.
- Does not modify household members, Cloudflare policies, pet access, curfews, activity or archive data.

## v2.18.155 — Cloudflare safe API diagnostics
- Record Cloudflare HTTP status and numeric error codes when policy read or update fails, without logging tokens, email addresses, policy contents, or raw API responses.
- No changes to Cloudflare policy, family membership, pet access, curfews, or activity calculations.
- After installation, reproduce the Test User email edit once and check the Home Assistant add-on log for the numeric Cloudflare code.

## v2.18.154 — Household email verification and activity improvements
- Fail closed if Cloudflare API credentials are missing.
- Refuse policy updates when existing email rules differ from Pet HQ family membership or non-email inclusion rules are present.
- Verify Cloudflare's update response before committing Pet HQ membership changes.
- Protect primary-account email changes pending verification and block changes to the currently signed-in account.
- Report local registry write failures explicitly and preserve in-memory state.
- Verify the family registry from disk after a membership change, and require a fresh family read in the app before reporting an email edit successful.
- Reject false-positive success messages if the requested email was not returned or the previous email remains present.
- Email-change behaviour requires a live Home Assistant/Cloudflare confirmation after installation; code checks cannot independently confirm the remote service.
- Increase the existing pet-card In/Out label by 5% without altering the photo, card dimensions or shadow.
- Brighten the connected Live Feed dot without changing stream/polling status detection.
- Add Time inside to Cat activity using only complete confirmed entry-to-exit intervals; do not infer missing time from outside totals. Include indoor interval details when tapping a bar.
- No changes to Cloudflare configuration or existing pet access and curfew logic.

## v2.18.153 — Family display-name save
- Edit a family member's display name without changing their email or contacting Cloudflare Access.
- Email changes, additions and removals still require the existing Cloudflare policy synchronisation and do not bypass security.
- No changes to cat controls, curfews, stored access rules or Cloudflare configuration.

# Changelog

## v2.18.152 — Household user save gateway handling
- Bound Cloudflare Access policy synchronisation to a single eight-second deadline to avoid prolonged stalled user saves.
- Report synchronisation failures as JSON without committing proposed Pet HQ family changes.
- Display readable error messages when a gateway returns HTML instead of JSON.
- No changes to pet access, curfews, Cloudflare policy settings, or stored family data.

## v2.18.151 — Complete server recovery
- Restore the last intact server.js from 14 November before the accidental truncation.
- Restore Sure Petcare permission reads, cat access and curfew endpoints, live status, movement history, diagnostics and family management handlers.
- Preserve the existing web interface, Home Assistant persistent /data storage, and USB archive paths.
- Retain the corrected Dockerfile and HTTP method handling.

## v2.18.150 — v146 recovery hotfix
- Restore v2.18.146 application snapshot after repository damage.
- Correct Dockerfile to copy existing web/live.js through web/ rather than nonexistent root live.js.
- Fix Open Web UI HTTP 405 by checking req.method instead of url.method.
- No changes to Pet HQ data, curfew controls or user records.

## v2.18.145
- Added self-healing session and connection checks in live.js to recover seamlessly from mobile cache clearing.
- Enhanced server.js family/user update endpoints to guarantee clean JSON error responses instead of HTML page fallbacks.
- Improved WebSocket and SSE automatic background reconnection listeners.

## v2.18.144 - Household User Editor & Cloudflare Access Sync
- Added an **Edit** button to every household user card (including primary accounts) so display names and email addresses can be corrected directly in the Users tab.
- Added automatic Cloudflare Access policy synchronization when adding, editing, or removing household users.
- Removed the temporary one-time email migration script now that user records are editable from the UI.

## v2.18.143 — 13 November 2026
- Replace HTTP polling loops with a persistent Home Assistant WebSocket listener and real-time Server-Sent Events stream (`/live/stream`).
- Fix manual In/Out location overrides on pet profiles to use the stored Sure Petcare pet ID directly.
- Add a live connection status indicator to the Home screen header while preserving curfews, USB archive, and Cloudflare Access controls.

## v2.18.142 — 11 November 2026
- Show the installed Home Assistant add-on version dynamically in Pet HQ Settings, with no hard-coded version in the interface.
- Show the matching release notes from the bundled changelog in Pet HQ Settings.
- Retain the v2.18.141 household email correction and existing curfews, In/Out, locking and USB archive.


## v2.18.141 — 11 November 2026
- Correct the locked primary household email for Nicky from the previous address to the authorised address on add-on startup.
- Preserve the existing household account and permissions, and avoid duplicate accounts if the corrected email is already registered.
- Keep the existing Home Assistant add-on identity, configuration, curfews, locking, In/Out updates and USB archive unchanged.


## v2.18.140 — 11 November 2026
- Stop unsupported GET position reads before they enter the cloud queue; preserve manual POST position updates.
- Cache Activity household lookup for five minutes to reduce redundant requests.
- Prioritise interactive Activity over archive backfill.
- Preserve curfews, locking, USB archive and In/Out reconciliation.


## v2.18.139 — 11 November 2026
- Reconcile the latest confirmed In/Out event in the Sure Petcare timeline with the Home Assistant pet presence timestamp. If the movement is newer, show it on the card immediately rather than waiting for a stale HA entity.
- Preserve newer HA transitions, and never use looking-outside events to change location. Limit reconciliation to confirmed movements within the last 24 hours.
- Repaint pet cards when fresh Activity arrives. Preserve manual location overrides, curfews, access controls and USB archive.


## v2.18.138 — 10 November 2026
- Suppress repeated Sure Petcare individual-position GET calls for 30 minutes after HTTP 405, preventing unsupported reads from filling the cloud request queue. Manual location writes remain unchanged.
- Refresh visible Activity every 20 seconds and reduce the server-side Activity cache lifetime from 120 to 30 seconds.
- Preserve locking, curfews, diagnostics and USB archive operation.


## v2.18.137 — 10 November 2026
- Display USB archive connection and last successful copy/check automatically when Settings opens and refresh it every minute while Settings is visible.
- Retain manual Refresh USB status control; no new Sure Petcare cloud polling and no change to archive storage or access controls.


## v2.18.136 — 10 November 2026
- Add read/write access to the Home Assistant shared storage folder for optional Pet_HQ_Logs USB archiving.
- Copy existing Sure Petcare movement history, archive progress and bounded reliability diagnostics to Pet_HQ_Logs/Pet_HQ_Archive once per minute, without changing the live internal source files.
- Do not create the USB mount directory when missing; failure to write to the USB never blocks live access controls or movement history.
- Add Settings → Check USB archive to verify that the disk is writable and show archive status; no new Sure Petcare requests.


## v2.18.135 — 10 November 2026
- Make View diagnostics a toggle: tap once to open, again to collapse, matching other expandable controls.
- Keep independent diagnostic download and existing background collection unchanged.


## v2.18.134 — 10 November 2026
- Show a single View diagnostics button and a separate Download diagnostic report button; downloading never requires opening the diagnostics view or making new Sure Petcare requests.
- Collect cat-specific In/Out movement observations from existing activity fetches and Home Assistant status transitions in the background, with observed timestamps and source event times.
- Keep existing request timing and error details, bounded persistence and unchanged access controls. Cat-specific records identify only known household pets; no credentials or raw cloud payloads are logged.
- First observed events and status changes are not proof of exact physical-to-screen latency; no extra cloud polling is introduced.


## v2.18.133 — 10 November 2026
- Measure Sure Petcare queue wait separately from actual network response time using existing requests only.
- Classify cloud failures as timeout, network, HTTP, authentication or rate limiting without exposing credentials.
- Record when movement events are first observed in a session; event age is not a verified physical-to-screen delay.
- Improve Reliability Check with UK times, readable labels, averages, and an exportable JSON report.
- Keep a bounded 240-record diagnostic history in Home Assistant /data across restarts (approximately tens of kilobytes); existing pet history, lock commands, curfews and request frequency unchanged.
- Keep v2.18.129 protected in backup/pet-hq-v2.18.129-pre-reliability-2026-11-10.

## v2.18.132 — 10 November 2026
- Fix a silent Reliability Check button by using a direct click handler in the main Pet HQ page rather than relying on a separate script file loading.
- Display a loading message immediately, and always display either results, an empty-state message or a clear error.
- No changes to cat access, curfews, cloud polling or retained history.

## v2.18.131 — 10 November 2026
- Fix app startup: include reliability-diagnostics.js in the Docker image. The previous v2.18.130 release imported this module but did not copy it into the image, causing a Node.js MODULE_NOT_FOUND error.
- Preserve all existing app data, settings, curfews and history; no changes to the locking algorithms.
- Retain the v2.18.129 backup branch for rollback.

## v2.18.130 — 10 November 2026
- Added a read-only reliability check in Settings, with bounded timing and error records from existing Home Assistant and Sure Petcare requests.
- Added response-time records for existing lock and individual access commands without sending extra requests.
- No new cloud polling or changes to curfew and lock behaviour.

## v2.18.85
- Added a user-controlled PWA update notification and refresh mechanism for future Android home-screen installs.
- Service worker now precaches the app shell and live.js, checks for updates when the app is reopened or focused, and activates a new version only after confirmation.
- Kept Ingress and authentication boundary unchanged; no external port or unauthenticated endpoint exposed. Curfew and Sure Petcare logic unchanged.


## v2.18.84
- Corrected the misleading individual curfew subtitle to describe live automatic schedules.
- Added dimensional card shadows, raised buttons, layered gradients, and richer navigation styling without changing application logic.


## v2.18.83
- Renamed app branding to Hinchliffe Pet HQ, with a friendlier tagline and updated installable web app manifest.
- Improved visual contrast, colourful cards, gradients, buttons and navigation. No scheduler or permission changes.
- Corrected outdated Settings wording: individual curfews and manual access controls are live; household invitations remain incomplete.


## v2.18.82
- Refreshed colours, pet cards, status pills, navigation and activity presentation without modifying server-side commands or scheduling.
- Added per-cat daily inward entry counts on the home cards using existing cached Sure Petcare activity; no extra API requests.


## 2.18.81 — 7 November 2026
- Correct the scheduler Sure Petcare request timeout: its 12-second countdown now begins when the queued network request starts, not when it joins the rate-limited queue.
- Preserve three-second request pacing and existing 429 cooldown.
- No automatic retry of an uncertain write; curfews remain disabled pending controlled testing.

## 2.18.80 — 7 November 2026
- Curfew event history opens with five recent events, with a button to show five more at a time. Existing history is retained.
- Permission write errors now identify uncertain timeouts and elapsed time rather than implying a rejected command.
- No automatic retry added for uncertain write outcomes; individual curfews should remain disabled pending controlled verification.

## 2.18.79 — 7 November 2026
- Preserve curfew ownership through uncertain Indoor Only cloud readbacks so the release obligation is not silently lost.
- Read a new Sure Petcare dashboard snapshot for each cat instead of sharing a potentially stale snapshot across overlapping transitions.
- Explicitly log cloud-reported Free Access separately from physical flap verification; avoid calling cloud readback a physical success.
- Pace release retries at 30 seconds, retain errors and manual override precedence.
- Individual curfews remain unverified at the physical flap; leave disabled pending controlled tests.

## 2.18.78 — 7 November 2026
- Classify failed individual permission reads as rate-limited, timed out, network error, or other request error instead of hiding all failures behind one generic message.
- This is a diagnostic release; no claim of performance improvement or automatic curfew reliability.

## 2.18.77 — 7 November 2026
- Reuse a successful read-only cat-permissions snapshot for 20 seconds, reducing duplicate Sure cloud requests when navigating between cats.
- Invalidate cached permission snapshots after successful cloud writes.
- Defer optional historical archive backfill while a user has recently inspected or changed pet permissions.
- Preserve central Sure request spacing and HTTP 429 protection. Curfew automation remains unverified.

## 2.18.76 — 7 November 2026
- Correct shared Sure Petcare session caching to use a consistent X-Device-Id across all server requests instead of new device identities for each route.
- Display a specific cooldown message when a read-only permission check is blocked by the rate limiter.
- Keep individual curfews disabled during investigation; no permission changes in this release.

## 2.18.75 — 7 November 2026
- Route Sure Petcare requests from all server endpoints and archive backfill through one global serialised request limiter (minimum three seconds between requests).
- Reuse authenticated Sure Petcare responses for ten minutes, deduplicating concurrent logins, with hashed credential cache keys.
- Briefly cache dashboard snapshots, invalidating on permission/location writes.
- Respect HTTP 429 Retry-After or pause outbound requests for five minutes by default; clear cached sessions on rate limiting or unauthorised responses.
- Existing frontend polling remains but no longer causes a fresh cloud login on each read.
- This is a protective change; physical flap permission propagation and overlapping curfew reliability still require validation.

## 2.18.74 — 7 November 2026
- Individual curfew release no longer blocks on an immediate Sure Petcare read-after-write check.
- Confirm Free Access from later cloud snapshots; retry an unconfirmed release no more frequently than every 20 seconds.
- Retain scheduler ownership and a visible pending confirmation message until the cloud reports Free Access.
- No changes to manual holds or whole-house curfews.

## 2.18.73 — 7 November 2026
- Trigger an immediate Home Assistant presence refresh whenever the Home tab is selected, in addition to existing five-second polling and foreground refresh.
- Add a 12-second timeout to presence polling so a stalled request cannot block subsequent refreshes indefinitely.
- Keep the shared Home/Away display logic from v2.18.72; no access-control or curfew changes.

## 2.18.72 — 7 November 2026
- Home cards now use the same effective Home Assistant presence status as the live refresh and pet detail, rather than rebuilding from a separate raw value during unrelated rerenders.
- Preserve any pending manual location display override consistently until Home Assistant confirms or it expires.
- No changes to cat access commands or curfew scheduling.

## 2.18.71 — 7 November 2026
- Curfew diagnostics and event-history buttons now toggle their respective expanded results closed on a second tap.
- No changes to automatic access scheduling or Home Assistant presence sensors in this release; both are under investigation after the overlapping-curfew test.

## 2.18.70 — 7 November 2026
- Prevent the individual curfew scheduler from surrendering ownership immediately when Sure Petcare briefly reports the pre-write Free Access state after an Indoor Only command.
- Allow up to 60 seconds for cloud status propagation before treating Free Access as an external change; preserve explicit manual overrides.
- Record an external-access-detected event when ownership is relinquished after the grace period.
- Maintain owned restrictions for automatic release and retry at curfew end.

## 2.18.69 — 7 November 2026
- Fix Edit times after the already-passed individual curfew warning: retain the selected day and unsaved time edits instead of reloading the previous server schedule and unchecking the day.
- Return to the existing editor without sending the draft to Sure Petcare until the user makes a subsequent change or confirms saving.

## 2.18.68 — 7 November 2026
- Add a save confirmation when an enabled individual curfew for today has already finished; display the next occurrence next week.
- Apply the same check to individual-day, same-all-week and copied schedules via the common save path.
- Provide Save schedule and Edit times options; editing restores the server's last saved schedule before making further changes.
- Do not warn for future weekdays, active windows or overnight schedules that finish the following day.

## 2.18.67 — 7 November 2026
- Match whole-house curfew time editing to individual curfews: editing a start time automatically sets its end one minute later, including midnight wrap.
- Keep end times editable and preserve previously saved whole-house ranges unless their start is changed.
- Initialise additional whole-house ranges with 22:00–22:01 rather than an overnight default.
- Keep all existing whole-house and individual curfew scheduling rules unchanged.

## 2.18.66 — 7 November 2026
- Correct misleading edit-pet warning that described all Sure Petcare lookup failures as an unmatched flap tag.
- Distinguish connection/authentication failures from genuine tag matching failures, displaying the server-provided explanation.
- Do not change cat access or curfew settings.

## 2.18.65 — 7 November 2026
- When changing an individual day or all-week curfew start, automatically initialise the end time to one minute later.
- Handle midnight wrap (23:59 to 00:00); the end time remains editable for longer curfews.
- Do not alter existing saved curfew times unless the start time is edited.

## 2.18.64 — 7 November 2026
- Prevent incomplete or unsuccessful Sure Petcare permission responses from clearing previously confirmed individual access states.
- Merge only valid confirmed cat permissions into the displayed cache and do not mark an empty response as freshly checked.
- Show 'Access not yet confirmed' when no confirmed reading exists and distinguish last-confirmed timestamps from live readings.
- Leave curfew control and manual access priorities unchanged.

## 2.18.63 — 7 November 2026
- Reduce individual curfew scheduler checks from every 15 seconds to every 5 seconds.
- Reduce on-screen scheduler status polling from every 10 seconds to every 3 seconds.
- Preserve cloud confirmation and manual Keep indoors priority; actual cloud response latency remains outside app control.

## 2.18.62 — 7 November 2026
- Poll lightweight server curfew status every ten seconds and synchronise confirmed per-cat access with Home and pet profile displays.
- Show Updating access during scheduled transitions and the last confirmed check time.
- Keep the last confirmed cloud value visible while the next status is pending; do not label a requested command as confirmed.
- Preserve all curfew and manual access rules; no scheduler behaviour changes.

## 2.18.61 — 7 November 2026
- Persist a rolling history of individual curfew start, release, manual access and scheduler error events in the add-on data folder.
- Show read-only event history alongside curfew diagnostics for evidence-based troubleshooting.
- Keep existing access priority and automatic scheduler behaviour unchanged pending a verified release test.

## 2.18.60 — 7 November 2026
- Add read-only Individual curfew diagnostics panel showing each cat's schedule status, active phase, ownership, manual hold, observed cloud profile, last check and last error.
- Clarify that enabled individual curfews are live, not local preferences.
- No automated permission changes in this diagnostic release.

## 2.18.59 — 7 November 2026
- Keep ownership of automatic Indoor Only restriction until Sure Petcare confirms the automatic Free Access release; retry failed or unconfirmed releases.
- Record last scheduler check, observed profile, active phase, transition and errors for diagnosis.
- Preserve manual Keep indoors priority and never automatically release manual restrictions.

## 2.18.58 — 7 November 2026
- Fix root cause of individual curfew save failures: incorrectly escaped time-validation regular expressions in the server and web schedule normaliser rejected valid HH:mm values.
- Preserve existing schedules and manual access permissions; no automatic reset of cats.

## 2.18.57 — 7 November 2026
- Correct legacy individual curfew days without explicit enabled flags being treated as checked.
- Require an explicit checked day before its schedule is active; disable legacy equal-time days on load.
- Allow weekly curfew to be enabled first, then choose only the desired days.

## 2.18.56 — 7 November 2026
- Show last confirmed per-cat access immediately from session cache while refreshing in the background; retain it on cloud timeouts and label stale results.
- Throttle repeated permission lookups and prefetch on startup and return to the app.
- Clarify that whole-house Free Access does not imply every individual cat can exit.
- Force a fresh permission lookup following manual per-cat changes.

## 2.18.55 — 7 November 2026
- Fix rejection when enabling an individual curfew while other unchecked days contain incomplete or identical times.
- Validate times only for enabled individual days; leave disabled days unconfigured without blocking the schedule.
- Default newly migrated weekly curfew days to unchecked until deliberately selected.

## 2.18.54 — 7 November 2026
- Fix Home screen cat cards to display confirmed individual Sure Petcare flap access rather than stale local preference.
- Refresh individual permission information when Home opens and update cards after the result arrives.
- Show Checking while loading, and keep Home and pet profile access labels consistent.
- No changes to actual cat flap permissions.

## 2.18.53 — 7 November 2026
- Display actual confirmed Sure Petcare individual tag permission (Indoor Only / Free Access) on each cat profile rather than stale local preference.
- Refresh permission on opening a cat profile and after manual access updates; show Checking or unavailable when not confirmed.
- Do not change flap access while correcting the display.

## 2.18.52 — 7 November 2026
- Clearly state that individual curfews and manual restrictions remain in place when changing whole-house settings.
- Show manual holds and curfews together with optional guided review.
- Separately confirmed bulk disable of individual curfews retains manual Keep indoors restrictions and saved weekly times.
- Add bulk curfew administration under Settings, separate from whole-house access controls.

## 2.18.51 — 7 November 2026
- Replace alarming whole-house warning with a friendly reassurance that individual settings remain unchanged.
- Make Continue the primary action, with optional Review Jessie / Review cats and Cancel.
- Continue now performs the original whole-house action directly without a second confirmation; guided review remains available.

## 2.18.50 — 7 November 2026
- Warn about individual cat restrictions and curfews before changing whole-house access or enabling/disabling whole-house curfews.
- Guide users through affected cats with previous/next controls and return links from access and curfew settings.
- Preserve individual schedules and manual holds; require final confirmation of the original whole-house change.

## 2.18.49 — 7 November 2026
- Connect seven-day per-cat curfews to a persistent Home Assistant add-on scheduler, running without the phone open.
- Apply individual Sure Petcare tag permissions (Indoor Only / Free Access), independently for each cat.
- Preserve explicit manual Keep indoors until manually restored; never release a manually held cat when a curfew ends.
- Synchronise saved and copied weekly schedules to the add-on and load its authoritative settings when the app opens.
- Preserve the existing whole-house curfew implementation unchanged.
- Temporary override controls remain local-only and are not yet enforced.

## 2.18.48 — 7 November 2026
- Prevent the mobile keyboard appearing automatically after changing a cat's individual access.
- Keep the pet name field editable when deliberately tapped.

## 2.18.47 — 7 November 2026
- Show only Restore Free Access when a cat is currently Indoor Only.
- Show only Keep indoors when a cat is currently on Free Access.
- Wait for verified Sure Petcare permission before offering an access action.

## 2.18.46 — 7 November 2026
- Restore manual per-cat access controls in Edit Pet: Keep indoors and Restore Free Access.
- Read current individual access from Sure Petcare, apply changes to the selected flap tag, and verify the reported result.
- Keep individual curfew settings separate from temporary indoor restrictions.

## 2.18.45 — 7 November 2026
- Make the individual flap permission check expandable and collapsible.
- Allow read-only results to be hidden after checking.
- Remove the obsolete Jessie-only test button from the Curfews page.

## 2.18.44 — 7 November 2026
- Fix curfew cancellation so an explicit Off command attempts to restore Free Access even when an earlier lock confirmation was incomplete.
- Record ownership before issuing the timed lock command, allowing the end-of-curfew retry to recover after a partial success.
- Restore availability of the manual flap control when the curfew is disabled.

## 2.18.43 — 7 November 2026
- Reject curfew ranges with identical start and end times before saving.
- Warn when a daytime curfew range has already finished today, and require confirmation to save it for tomorrow's daily run.
- Preserve overnight curfew ranges that cross midnight.

## 2.18.42 — 7 November 2026
- Fix the date-selection bug that skipped upcoming curfew times.
- Replace one-off scheduling with a daily whole-house schedule supporting up to 12 time ranges, including overnight ranges.
- Move time editing into a popup with Add another range and Save times.
- Keep Home screen compact, show live status and support immediate cancellation.
- Preserve manual flap lock ownership so disabling a curfew does not unlock a pre-existing manual lock.

## 2.18.41 — 7 November 2026
- Add a one-off whole-house curfew with start and end time fields beside the existing Indoor-only control.
- Run curfew from the Home Assistant add-on, even with the app closed.
- Allow curfew cancellation at any time, restoring Free Access when the curfew owns the lock.
- Show scheduled, active and error states; retain manual flap control when curfew is off.

## 2.18.40 — 7 November 2026
- Show a manually changed cat location immediately after Sure Petcare accepts it.
- Display a synchronising message until Home Assistant confirms the new location.
- Preserve automatic tracking and revert to tracked status if confirmation is delayed beyond three minutes.

## 2.18.39 — 7 November 2026
- Added release notes for Home Assistant's add-on update screen.
- No changes to pet tracking, flap permissions or curfews.

## 2.18.38 — 7 November 2026
- Show only the relevant manual location action on a cat's profile.
- Replace browser-style confirmation and error popups with in-app messages.

## 2.18.37 — 7 November 2026
- Restore Home Assistant's automatic cat-location tracking.
- Correct pet-ID validation for manual Sure Petcare location requests.

## 2.18.36 — 7 November 2026
- Add manual Inside/Outside location controls to cat profiles.
- Add direct Sure Petcare location checks; manual update still requires live confirmation.

## 2.18.35 — 7 November 2026
- Match spacing below the live flap lock panel to other cards.

## 2.18.34 — 7 November 2026
- Move whole-house live lock status directly beneath the Indoor-only switch.
- Clarify that whole-house status does not represent individual curfews.

## 2.18.33 — 7 November 2026
- Remove inactive exit-permission preferences from Edit Pet.
- Link each pet's editing screen to its curfew settings.

## 2.18.32 — 6 November 2026
- Increase cat photo sizes and show photos in Curfews.

## 2.18.31 — 6 November 2026
- Add per-pet photos stored locally on the current device.

## 2.18.30 — 6 November 2026
- Add Sync Pets from Sure Petcare and link existing pet profiles.
