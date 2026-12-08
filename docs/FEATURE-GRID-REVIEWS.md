# Feature-matrix review record

## 8 December 2026 — Capture warning in short windows

The capture warning uses less vertical padding in very short windows.
The compact native check covers the visible toolbar, capture warning and
head-guide controls together. The API check measures the MCP controls with
the disclosure open. The feature rows still describe the same controls.

## 7 December 2026 — About layout

Improved spacing between the About sections, buttons and supporting text.
The startup check keeps its download explanation, and coffee reminder help
explains the per-version preference. The feature grid already describes
About, credits and support.

## 7 December 2026 — Phone remote loading fix

The phone page can load its bundled controller module after pairing. The
existing controls, pairing requirements and feature-grid rows still apply.
The regression test follows the phone page's imports through the HTTP server
and checks that status and commands still require the pairing key.

## 3 December 2026 — RC18 Riverside overlay fix

Packaged Windows checks verified bounds, opacity, monitor selection and window
restore. Joanne confirmed that Riverside camera previews stayed visible with
no bright border in maximise and fullscreen. Accepted for release as a fix
to existing display modes. The feature grid keeps its RC18 scope.

## 3 December 2026 — Local RC18 Riverside inset experiment

Reviewed maximise, fullscreen, monitor selection and display-change geometry.
The Windows-only preview adds a two-logical-pixel inset; no new controls,
directives, controller actions, permissions or supported capabilities. The
RC18 feature rows and version metadata remain unchanged. Joanne verified
camera visibility in both modes and reported a bright border. The accepted
edge-to-edge fix supersedes this preview, which remains available as a fallback.

## 15 November 2026 — RC16 toolbar/session-row correction

Reviewed Toolbar hiding and Current-section status: top docking while hidden,
full-height clearance on reveal, stable pointer access and review text position.
Native checks cover four widths, hidden resize, quick edit, pin and Clean view.
No new capability, controller action or permission: 276 rows remain. Layout
help, cumulative notes, screenshots and the JL preview reference are updated
for the new candidate. RC15 remains frozen; no stable/live publication implied.

## RC15 acceptance clarification — no capability change

The existing 22-section production recording and recorded reliability review
already count as real-world evidence. The remaining RC15 operator check is a
short regression of subsequent changes, not a requirement to rerecord the whole
film. Updated roadmap/checklist only; the frozen RC15 package, 276-row reference,
controller contracts and published claims remain unchanged.

## 14 November 2026 — roadmap structure and priority highlights

Restored a top-level ranked highlights table using the standing value-first,
effort-second rules. Separated current release acceptance, remaining development,
unranked later candidates and completed/preview history; retained the detailed
scope and acceptance evidence. Planning scores/sizes do not promise a release.
This is navigation and planning only: no supported capability, runtime, frozen
RC14 package, 275-row feature reference or live website claim changes.


## Product-demo roadmap proposal — no current feature impact

Added a phased Demo mode track after the core release stabilises: OBS-based
capture/event logging, editable presentation effects, then script-directed
production. Native recording and framework migration are separate decisions.
Restored the existing value-first/effort-second classification: proposed ★★/L
for the complete module and ★★/M for the first proof of concept, with explicit
ordering behind core reliability/onboarding and smaller ready ★★ work.
Clarified that the first demo phase needs independent camera and screen/app
masters through OBS/per-source recording, identified audio and verified file
offsets. Existing clean-camera documentation is reusable; dual-source demo
association and mouse-event capture remain proposed work.
Added an optional two-pass workflow: record/review the demonstration first,
then camera/narration over playback. Pass-specific originals, stable step IDs
and source-to-edit mappings keep separate retakes usable. The first proof of
concept covers data/manual handover; linked playback/edit coordination remains
within the larger proposed module. Value/effort and queue position are unchanged.
Added optional scripted Pass A sources: a reviewed Playwright CLI browser flow
or a desktop automation adapter. Runner step/event logs feed the same proposed
contract, with explicit cursor rendering and coordinate mapping. This is a
future integration, not existing Sightline automation or a bundled dependency.
This is proposed work with no committed delivery version/date. The RC14
275-row reference and frozen packages remain unchanged; no app, companion,
website or Marketplace publication is part of this roadmap edit.

## 12 November 2026 — RC14 controller/API/MCP consistency

Reviewed existing mode, display, pad/operator, companion and local MCP rows.
On top and Clean view are shared optional controls; the operator uses three
modes, and MCP has eight tools with explicit display values. Existing rows
retain 275 capabilities. Companion 0.2.1.7 adds two Display options and 25
optional call imports, preserving legacy IDs and older archive bytes.
Help, kit/agent instructions, profiles and JL candidate archive are reviewed
together; no stable app/plugin or live website publication is implied.


## 12 November 2026 — RC13 combined queue

Shipped in the local RC13 preview: Insert templates, plain-text Auto format,
Voice/Page/Scroll selection and paragraph pages, recoverable Clean view/native
guide suppression, Click-through and On top toolbar toggles. Reviewed the
existing editor, mode, navigation, window and controller rows; added three
capability rows (275 total). Existing controller IDs remain; the separate
plugin candidate and stable Marketplace package are unchanged. Synced the JL
review snapshot and versioned archive; no live website deployment. See
[queue review and UAT](uat/1.3.0-RC13.md).


## Toolbar overlay and Auto format — prepared after RC12

Reviewed three-mode choice/Notes overrides, paragraph pages, native click-through
exceptions, recoverable clean chrome/guide suppression, optional shared action,
On top, and exact-word plain-text formatting. Dedicated source/native checks
pass. Add Clean view and Auto format capability rows with Insert tools when
packaging the next combined candidate; update existing mode, page, window and
controller rows then. Frozen RC12 exports remain 272 rows for its actual binary.

## Editor Insert menu — prepared after RC12

Source/native checks pass for 41 authoring templates covering all existing
directives, notes/headings and presenter-relative pointing. Syntax is unchanged.
Add a capability row when this joins the next combined RC. The frozen RC12
272-row exports and versioned JL archive continue to describe the shipped
RC12 binary; they do not advertise this pending feature.

## Recorded Voice regression fixes — 12 November 2026

Prepared exact Retake fallbacks, heading-aware boundary targets and bounded
within-section ordered recovery after reviewing a completed 22-section take.
Recorded-chunk replay recovers 7/7 observed command misses; three tracking
windows move about three seconds sooner. Native heading/body, Go, Retake and
quick-edit checks pass. These are pending-source corrections, not a changed
RC11 binary or new capability count. The full combined RC must update version
metadata, current guide screenshots and JL references together. Private clinical
script/media/transcript evidence is kept outside this public repository.

## Heading-alignment inconsistency — 12 November 2026

Confirmed that Joanne's heading-start preference is already enabled, while
RC11 automatic Voice boundaries target body text regardless. Queued consistent
heading-aware targets for advance, Go and restored boundaries, with both option
states and Retake identity in acceptance. Running RC11 remains undisturbed;
review the existing first-spoken-line descriptions with the combined correction.

## Microphone-gain source correction — 12 November 2026

Prepared explicit AGC-off capture for speech/wake and the selected-mic meter,
with actual opener tests using fake devices. Existing room/voice measurement
and scratch streams already disable AGC. The running RC11 binary remains
unchanged while recording; no claim that the reported 71-to-62 change has been
reproduced or attributed. Current capability exports retain their RC11 basis;
review capture-policy wording and physical levels with the next combined RC.

## Sightline wake-word request — 12 November 2026

Queued Sightline as another selectable wake word for the next combined RC,
with current-selection retention, consistent labels and tests against false
commands during product-name narration. No current wake-word option or RC11
capability claim changed; update the grid when the candidate implements it.

## RC11 contextual voice and audio-check feedback — 12 November 2026

Queued speakable active-dialog button labels while already in attention mode,
including audio-check Continue/Check again, and a speech-triggered voice sample
ending on sustained silence or a ten-second cap. Foreground scope, ordinary
speech exclusions, existing button prerequisites and native-dialog limits are
explicit. These are next-candidate requirements; RC11 runtime and the current
270-row capability exports are unchanged by this queue entry.

## RC11 window-placement feedback — 12 November 2026

Queued parent-monitor first placement and independent saved placement for
Settings and app-owned dialogs, with restart persistence and visible-screen
fallbacks. Native-dialog ownership and OS placement limits are explicit.
This records acceptance requirements for the next combined candidate;
no new behaviour is claimed for RC11 or its current feature exports.

## RC11 editor exit-label feedback — 12 November 2026

Queued dynamic Close/Cancel labels according to whether the full editor has
unsaved changes. Save/Undo transitions and failed-save retention are part of
acceptance. This is feedback for the next combined candidate, not an RC11
runtime or capability change; current feature exports remain valid.

## RC11 toolbar feedback queue — 12 November 2026

Recorded narrow-window Help/Settings orphaning and wide-window misalignment
as one toolbar utility-group correction for the next combined RC. The queue
requires actual rendered checks alongside geometry assertions. No runtime,
binary, settings, capability or current screenshot changes are claimed;
RC11 and its 270-row feature reference remain unchanged during UAT.

## Bookmark visibility preference — 11 November 2026

Queued optional on-screen bookmark flags, off during delivery, while keeping
navigation and editing/retake metadata. The current numbered-section restart
path avoids adding a flag; Again/Retake still drops one in RC8. No running
package, active recording or shipped feature-grid claims changed.
Joanne explicitly wants enabled OBS chapter markers retained: removing the
reading-view flags must not disable marker sending or take-log entries.
Final preference: remove visual flags in every mode, without adding another
setting or retaining a review-only display. Marker navigation remains available.

## Configurable paragraph spacing — roadmap, 11 November 2026

Recorded adjustable paragraph gaps separately from the existing independent
line-spacing controls. Planned acceptance includes appearance preview, saved
settings/themes and correct reading alignment when comments are hidden.
No runtime or RC8 package change; the current matrix's paragraph-gap limitation
remains accurate. This is planned work, not a shipped capability.

## Voice-training onboarding proposal — 11 November 2026

Added a roadmap/design proposal for internal onboarding that teaches commands
and adapts recognition to natural speech through prompt/listen/compare/fix
iterations until consistent. The proposed `{training}` syntax is not supported
by RC8. No runtime, settings, samples, package, shipped capability row, generated
feature export or live website changes; the existing feature grid remains valid.

## RC8 voice and recording workflow — 11 November 2026

Updated existing command, Record take and linked-recording rows, retaining
268 capabilities. Voice practice bypasses output controls without changing
saved preferences. Recording aliases use the existing permission/confirmation
route. Gold feedback appears in the script and local utility windows; OBS
setup explains stage requirements. Reviewed help, authoring notes, demo
comments and preview marketing references together. Native regression uses
synthetic speech/audio and simulated OBS; physical voice recognition remains
human UAT. Existing completed recordings and promo snapshots are retained.
The packaged check also covers queued wake-listener shutdown before delivery,
avoiding two listeners during a practice-to-record transition.

## RC7 OBS setup correction — 11 November 2026

Reproduced OBS response 604, "Replay buffer is not available.", on Joanne's
running OBS. Source inspection no longer fails for this disabled optional
output. Other request failures and active recording/stream/replay guards
remain blocking. Reviewed the OBS setup guide, release notes, roadmap and
268-entry matrix; no new capability, control, profile or script directive.
The approved Settings layout, promo/demo scripts and controller profiles need
no change. Capture the corrected source picker in local validation; live JL
and Marketplace resources remain on their published versions.

## RC6 combined correction batch — 9 November 2026

Promoted the two queued runtime fixes into the 1.3.0 RC6 reference, revision
22: Scroll-only pause directives and reachable opening comments in paused
review. Updated the existing comment/stop/pause rows and retained 268 entries.
Help, authoring instructions, demos, screenshots, release notes and roadmap
are reviewed together. The Marketplace 0.2 publication remains distinct from
the optional companion candidate 0.2.1.6. No stable app publication is implied.

## Marketplace publication — 9 November 2026

Verified the public [Sightline Prompter listing](https://marketplace.elgato.com/product/sightline-prompter-34676f28-e2e5-422d-9b48-e03dfd80bebe):
Elgato displays version 0.2 for the released 0.2.0 companion. Updated its
distribution row, README, guide, current marketing instructions and roadmap;
regenerated HTML/CSV/JSON. Stable JL references use the 1.2.0 matrix; RC5
keeps its separate preview rows. Capability counts, app/plugin packages,
settings, profiles, screenshot artwork and promo video remain unchanged.
The newer 0.2.1 candidate still needs its own review and submission.

## Review comments scroll clearance — 9 November 2026

Source correction queued after RC5: opening production comments can reach a
clear position below fixed session controls in paused/review mode. The space
follows wrapped control rows; delivery removes it with the existing note and
reading-line transition. Native regression checks cover wheel-to-top, compact
layout, comment visibility and pause/delivery changes. No new capability or
controller action; the frozen 268-row RC5 matrix still describes its package.
Guide and generated grid preamble identify the pending fix. No installer,
website, marketing screenshot, promo script or published resource is changed.

RC5 promo review, 7 November: the demo/recording scripts already contain the
heading lead-in. A video refresh brief identifies current HUD/setup captures,
selective performance pickups and reuse of suitable existing media. The
versioned Stream Deck 0.2.0 evidence remains separate. This is production
guidance only: no runtime, capability count, candidate binary or live-site change.

## RC5 heading lead-in — 7 November 2026

The 268-row preview matrix updates existing section-navigation and initial
positioning rows for the optional Voice-only heading start. No new directive,
controller action, editing guarantee or feature-count row is added. Review
help, Voice settings screenshot, natural-start sample, authoring brief and
versioned JL guidance together. Default first-body positioning, Scroll/Notes,
structured section titles and existing captures remain intact. Public versions
remain 1.2.0/0.2.0; companion candidate 0.2.1.6 needs no code/profile change.

## RC4 HUD batch — 6 November 2026

The preview reference advances to 268 capabilities: delivery HUD directions,
saved-reference pointing targets and one optional controller visibility action.
Review retains inline cues; Say quotations, production comments and operational
directives keep their distinct meanings. Native checks cover geometry, layering,
mode transitions and bounded Settings scrolling. Physical gesture/voice/camera
acceptance remains part of Joanne's UAT. About consolidation and version-scoped
coffee opt-out update existing guidance rather than adding feature-count rows.
Help, screenshots, sample/promo drafts and the JL preview section are reviewed
with this candidate; published app/plugin references remain 1.2.0/0.2.0.

## Companion core layouts and palettes — 5 November 2026

Companion 0.2.1.5 adds fifteen opt-in Core Pages imports: four native linked
layouts, a deliberately reduced six-key set and styled key backgrounds with
state colours preserved. CORE-PAGES.md owns their current options/requirements
table alongside DEVICE-SUPPORT.md. Native Virtual folder/return checks pass;
the original Virtual profile was restored. Source/SDK colour checks and archive
guards retain all 84 previous exports. Updated the controller wiki, companion
help, preview screenshot, notes, roadmap and unpublished JL copy together.
These are new companion navigation/appearance features; no app binary, script
syntax or approved Settings layout change is made. Preserve the frozen app
RC2 matrix/installer pairing and use the separately versioned companion matrix
for this follow-up. Advance the combined app/JL snapshot at publication review;
stable website/downloads remain unchanged. Physical/Mac acceptance is qualified.

## Companion help and release-note refresh — 5 November 2026

Companion 0.2.1.4 retains .3 control/profile behaviour. Consolidated listing
release notes and roadmap, corrected current setup paths and canonical help,
and separated legacy/RC2 requirements, manual guide adjustments from optional
detection, and test clips from production recording. Updated controller wiki
and unpublished JL review. No app capability, matrix row, script, artwork or
layout contract changes; preserve the frozen app RC2 snapshot and installer.
Companion inspector captures and validation accompany its separate refresh.

## Companion current-device follow-up — 4 November 2026

Companion 0.2.1.3 adds Galleon layered dial profiles, MK.2/Scissor exports,
fitting Mobile/Virtual grids and inspector guidance for all public SDK families.
The 44 prior definitions and all published action UUIDs are preserved. Manual
macro/Studio/other hardware support remains qualified, pending physical UAT.
The companion's DEVICE-SUPPORT.md is the maintained current-device matrix;
its guide, changelog, roadmap and unpublished JL copy were reviewed together.
No app function, Settings, script syntax, promo/demo flow or screenshot-layout
change is introduced. Keep the frozen app RC2/grid snapshot and original
0.2.1.1 pairing intact; the separate follow-up has its own index/checksums.
Stable JL, release downloads and Marketplace remain unchanged.

## Companion profile coverage follow-up — 4 November 2026

Companion 0.2.1.2 adds separate RC2 Standard/OBS starters for every supported
device, plus Guide layouts for both dial models. All functions already exist
in the 0.2.1.1 runtime; the original 24 profile definitions remain unchanged.
This adds starter-layout coverage, with no new app function or settings change.
The frozen app RC2/grid snapshot still identifies its original paired 0.2.1.1
artifact. The follow-up pack carries its own per-device table, requirements,
checksums and physical-UAT limits; the original app ZIP/installer are retained.

## 1.3.0 RC2 controller candidate — 4 November 2026

Added seven qualified companion/workflow rows; reviewed preparation, mode and
OBS guards, migration, dials, Virtual profiles and optional review/export.
Generated Markdown/HTML/CSV/JSON together. Windows tests do not certify physical
camera/audio or Mac/Linux behaviour. Stable JL remains on the released 1.2.0
snapshot; preview marketing copy is supplied separately for release sign-off.

## Next companion 0.2.1 planning — 4 November 2026

On-screen Virtual Stream Deck standard/OBS starter profiles are being prepared
in the companion repository. They reuse 0.2.0 actions and do not add an app
control or change the frozen RC1 installer. The app roadmap records this next
companion work. No released feature-grid row or version is changed by that plan;
review the exact profile and JL/guide claims when publishing the companion.

## 1.3.0 RC1 preview — 4 November 2026

Reviewed 256 entries in 18 groups. Seven explicit candidate rows describe
post-record transcription/import, delivery candidates, command ranges,
per-file offsets, recorder-start reminder and optional guided coach marks.
Stable remains 1.2.0 with unchanged companion 0.2.0. Native source checks cover
the review window, cancellation, stale evidence and tour geometry/keyboard
paths; recorded audio supplies ASR, correlation and command-replay evidence.
The final candidate manifest records exact packaged validation separately.
No public stable or Marketplace capability change is implied by this preview.
4 November 2026, stable documentation erratum: removed leftover preview wording
from the availability explanation and four already-published options. The 249
capabilities, dependencies, functional source and installer versions are unchanged.
The immutable v1.2.0 tag/installers remain the frozen release; current reference
exports and JL copy receive this editorial clarification.

## Stable 1.2.0 review — 4 November 2026

Promoted the approved RC5 functions to the 1.2.0 reference, documentation
revision 16. Reviewed all 249 entries across 18 groups with the built-in wiki,
grouped release notes, roadmap, demo scripts and current packaged screenshots.
Connections, OBS and Stream Deck retain separate capability groups. Local
position feedback uses a fixed target and manual fallback; MCP permission
gates and estimated live timings are explicit. Download approval illustrations
and corrected built-in reference navigation add help, not new product claims.
JL receives this same reviewed Markdown/HTML/CSV/JSON snapshot.

## Earlier reviews

4 November 2026, feedback after RC 5: remove the redundant guide footer message.
The reveal tab, shortcuts, controls and framing geometry remain unchanged.
This cosmetic correction changes no capability, requirement or limit in RC 5's
249-row matrix. Queue it for the next combined package; frozen exports and JL
snapshot stay tied to RC 5 until that packaging review.

4 November 2026, RC 5 packaging review: Joanne requested the combined build.
The 249-row grid now describes 1.2.0-rc.5/docs 15 and source 29e32a8. Existing
guide visibility, position feedback, Lock current and preparation rows cover
the corrected dimensions, hover toolbar and guide-only calibration. Help,
screenshots, samples, release notes and generated exports agree. The JL review
branch receives the same snapshot; public versions remain 1.1.0/0.2.0.

4 November 2026, further guide feedback after RC 4: calibration now initialises
its shared renderer in the background and opens the workflow only on request.
The guide toolbar docks at the bottom with a hover-recoverable tab, pin option
and its own small window layer above the prompter. Lock/unlock, fullscreen and
Guide off remain reachable; turning the guide off removes the toolbar. Native
tests cover these states, cold input choices and unclipped 920/560/320px layouts.
This changes the existing guide visibility/control behaviour, not the row count.
Help and actual captures are updated in source. Frozen RC 4/JL exports stay tied
to that package; update their existing visibility/placement options and snapshot
provenance with the next combined RC. No website deployment occurred here.

4 November 2026, feedback after RC 4: corrected existing local position feedback
to account for the guide's Width and independent side adjustments, and preserve
those proportions on Lock current. Distance hints expose the existing measured
size ratio; mirrored arrows now agree. No new integration, mode or capability
row is introduced. The native regression reproduces the old mismatch and tests
actual local inference on a face growing/shrinking against the fixed target.
RC 4's 249-row exports and JL snapshot remain the record of that frozen package.
The fix, help and review evidence are queued for the next combined candidate;
refresh generated provenance and affected help/JL captures at that packaging
point rather than relabelling RC 4's existing ZIP as fixed.

3 November 2026, next-preview support reminder: Joanne requested reuse of the
existing coffee note, repeating at a saved random 10–15 launch interval.
Only scheduling changes; the support link, appearance, dismissal, delay and
reading/on-air guards are retained. Unit checks cover repeated cycles, legacy
profiles, busy deferral and unavailable storage. There is no new comparison
capability, price, account requirement or integration. The 241-row UAT 09 grid
and JL snapshot remain accurate for that immutable package; no exports or
website claims change until the next combined preview is built.

3 November 2026, UAT Preview 09: reviewed the full PC feedback batch. Updated
existing rows for current setup guidance, nine Settings areas, listening
health/recovery, Guide off, focus-band annotation exclusions and manual
cross-screen placement. The 241 capabilities across 18 groups remain unchanged.
Getting started intentionally scrolls guidance in the centre pane; configuration
controls retain fixed sections. Documentation revision 10 remains preview-only.
Help, affected captures, generated exports and the pending JL snapshot follow
the same batch. No live publication or hardware acceptance is implied.

2 November 2026, Elgato demonstration extension: exercised existing MCP Deck
virtual keys through official Elgato MCP Server 0.1.8, installed Stream Deck
7.6 and the unchanged released plugin/app. Play/Pause, Marker, pace and On air
were exercised; the video distinguishes configured action icons from confirmed
app state because MCP action-list state readback remained unchanged. This is
validation of an existing Stream Deck input route, not a new native Sightline
MCP server or physical-controller acceptance. No app binary or matrix rows
change; native MCP remains planned for the next candidate.

2 November 2026, next-candidate MCP request: added optional MCP server support
to ROADMAP.md, wrapping the existing local API with discovery, connection and
version checks, script/control tools and authorised recording-data access.
This is planned scope, not an implemented UAT 08 feature. No capability rows,
help, screenshots, supported marketing claims or JL exports change; revision 9
remains the current validated snapshot. Update those references together when
the adapter is implemented and tested.

2 November 2026, UAT Preview 08: optional local head-position feedback,
manual fallback, real audio measurement, reviewed local test recording and
explicit fixed framing-reference save/restore are implemented using the
approved mock composition. Four net capability rows are added (241 across
18 groups). Revision 9 preserves the published app/plugin versions and marks
all additions as preview-only. Help, samples, exports and the JL draft follow
this UAT; physical camera/recorder/controller acceptance remains outstanding.

2 November 2026, pre-record design approval: Joanne confirmed that the mock
meets expectations. Recorded the approved source and interaction contract in
design/PRE-RECORD-POC.md. This is design approval, with no new implemented
capability, package, help or JL claim. The supported-feature matrix remains on
Preview 07, documentation revision 8, until a real implementation is validated.

2 November 2026, pre-record PoC: a separate browser mock explores optional
head-position feedback alongside manual fitting, audio checks, a test clip and
saved framing for returning after a break. Tracking, camera, audio and clips
are simulated; only mock reference data is saved in the browser. No installed
feature, help, matrix row, release or JL capability claim changes. Preview 07
and its revision-8 feature snapshot remain the validated app basis.

2 November 2026, phone review access: a separate browser layout and native
screenshot gallery expose the current Preview 07 for read-only review on the
same network. The layout includes Prompter layout naming, visible subtabs and
compact toolbar-icon mirror buttons; the gallery preserves exact app captures.
This changes no installed feature or publication claim. The binary, revision-8
matrix, help and JL snapshot remain unchanged; no new package/deploy is needed.

2 November 2026, requested combined Preview 07: compact mirror buttons join
all approved Preview 06 fixes in one package. No capability rows or directive,
theme, permission, OBS or Stream Deck behaviour changes. Revision 8 advances
the exact preview/source metadata, refreshes the Screens screenshot and keeps
the remaining identical gallery views. Guide, feature exports, marketing copy
and JL review snapshot are checked together; published versions remain fixed.

2 November 2026, full queued mirror card received after Preview 06 handover:
the earlier truncated card also requested smaller buttons. Source now uses
content-sized mirror buttons with the standard 32px minimum height and existing
toolbar icons, rather than stretching each button across half the panel.
This is a cosmetic correction for the next combined build, with no capability,
permission, theme, script or matrix-row change. The packaged Preview 06 and its
gallery/JL snapshot remain the reviewed revision-7 baseline until that build.

2 November 2026, final conversation-queue review: the four visible queued
cards are covered by Prompter layout naming, visible group tabs, toolbar SVG
reuse for both mirror axes and one combined Preview 06. The old Guide/OBS
collision is included and checked at three prompter sizes. No new directive,
permission, integration capability, pricing or marketing claim is introduced.
Revision 7 retains distinct OBS/Stream Deck sections and qualified hardware,
capture and synchronization limits. The gallery, offline help, promo preparation
guide and JL review snapshot accompany this batch; published versions stay put.

2 November 2026, approved combined batch: Joanne approved the review layout.
Implemented visible tabs for Screens, Reading aids and Installed components,
the three-mode selector, Head guide controls/reference actions and matching
manual preview, width-based third-column placement, non-modal companion,
inset focus, mirror spacing and standard eye-line controls with enable gating.
All 34 sections and all subtabs fit five native sizes, including Focus band on.
Mode/guide save/restore, actual pointer interaction, native/Escape close and
capture checks pass. Unit and recorder/head-guide regression fixtures pass.
Revision 7 and Preview 06 are the new unpublished basis; pin the final code
hash and regenerate/sync references before packaging. No script syntax or
marketing-positioning change is introduced. Hardware limits remain qualified.

2 November 2026, focus follow-up: the actual app source now uses an inset focus
cue instead of the detached outer halo, including the floating preview. Native
rendering confirms that focus remains visible and does not paint outside the
control; Settings checks pass at five sizes. Captured the actual app result.
This is a cosmetic correction for the combined batch, with no capability,
matrix, script, JL or marketing claim change. The earlier package is unchanged.

2 November 2026, combined Settings feedback review: compact preview is a
non-modal utility window in source, sharing the live Settings draft and normal
control fonts. Native checks cover real Settings interaction while open,
Escape/native X, minimum size and inherited capture policy. The full unit
suite passes. The combined layout mock also covers visible groups, mode gates,
focus treatment, Head guide setup and width-based preview placement; these
remaining layout proposals require sign-off before final wiring. Mock captures
are distinct from the actual native preview capture. The matrix remains based
on the packaged Reading aids patch. Advance dependency/preview rows, generated
exports, help/gallery and JL copies together when the approved batch is built.
No script format, sample, recorder workflow, USP or marketing change is made.

2 November 2026, next feedback batch: implemented a single Notes/page, Voice or
Scroll selector in source. Mode and pace now hides/disables unrelated controls
without erasing their values: response for Voice; WPM, script pacing and
countdown for Scroll; page guidance for Notes. Native checks cover component
gates, transitions, save/reopen, Apply/Cancel and all five window sizes. Draft
screenshots and guide notes are prepared. This is not in the running package;
advance the matrix dependency rows, generated exports and JL snapshot when the
combined batch is packaged. No current public marketing claim is changed.

2 November 2026, spacing follow-up for the next feedback batch: restored the
mirror group's vertical layout after its move to Screens and mirroring, with
12px above the group and 8px between the label and buttons. The native Settings
check passes at all five window sizes. Applied the same CSS to the open preview
without restarting or changing preferences; the persistent package and refreshed
gallery will accompany the next batch. No capability, help, matrix, JL or
marketing claim changes are needed; the matrix still describes the packaged
Reading aids patch.

2 November 2026, Reading aids patch: Focus strength is shown/enabled only with
Focus band on and retains its value when off. Reviewed every control in both
Reading aids groups and added missing contextual explanations. Refreshed the
off/on, help and cue-file screenshots; kept Browse/Clear labels unbroken.
Matrix dependency/help rows and documentation revision 6 describe this patch.
JL downloads use the same reviewed snapshot. Landing, FAQ, promo scripts,
marketing and positioning require no claim changes; no publication is implied.

2 November 2026, numeric patch: reviewed Settings, Tools, toolbar, head-guide
and pad/phone numeric readouts. Added the numeric-controls row and revision 5.
Help and changelog explain steps and retained stored precision. The current
gallery's whole-number examples retain the same appearance; no layout, icon,
marketing-positioning or release-status change is introduced.

Review the matrix with help, guides, screenshots, changelog, roadmap and JL
copy for every app or companion deployment. Update rows when behaviour,
options, controls, requirements or limits change. Otherwise record the
no-feature-impact decision here; an old unchanged entry is not a new review.

| Date | Change reviewed | Matrix outcome |
| --- | --- | --- |
| 1 November 2026 | Deployment guards, generated metadata and website sync | No product capability change. The reference remains Preview 02; Preview 03 defects and the proposed redesign remain excluded as supported additions. |
| 1 November 2026 | Design mock theme chooser and colour-reset clarification | Prototype only; no installed app or supported feature change. The matrix remains based on Preview 02. Updated the design findings and screenshot gallery; no live help or website capability update is needed. |
| 1 November 2026 | Named custom themes and editable backing in the browser design mock | Prototype-only appearance save/restore, background colour/opacity and portable theme JSON. This is not whole-UI configuration export. The installed app has no new custom-theme capability. Matrix, live help and JL claims remain on the validated Preview 02 baseline; updated the design guide and gallery instead. |
| 1 November 2026 | Optional-interface and help review in the design mock | OBS moves to Controls, game controller gets a separate home, optional interfaces reveal configuration only when enabled, and mock help follows enabled features. These are proposed UI behaviours, not installed-app additions; the matrix/public help/site remain on the tested baseline. |
| 2 November 2026 | Approved Settings/Tools design implemented in native Preview 04 | Matrix advanced from Preview 02 to Preview 04: complete four-target typography, custom backing and portable reading themes; permanent named sections and consistent drafts; interface/runtime/help gates; separate controller homes and live Tools. Native checks cover compact windows, input learning, pad arrangement, theme files, window/capture policy and recorder/head-guide fixtures. Physical recording and accessibility limits remain qualified; final source hash is pinned before packaging. |

Preview 04 packaging review, 2 November: runtime hints now use the new Settings
paths and the native harness also runs against the packaged executable. These
are copy/validation corrections to the same capabilities; no matrix row changes.

Automated guards check consistency. They cannot prove a capability or hardware
claim; review the exact build before publication.

RC3 authoring follow-up, 6 November: script writing and production/session
instructions now share graphic labels, presenter directions and spoken anchors
between a direction plan and the final script. Added a complete new promo
rehearsal draft and an explicit Academy source-comment conversion check.
This changes authoring guidance and AI-kit contents, not runtime capabilities
or supported matrix rows. The 265-entry RC3 reference and frozen installer
remain unchanged; local installed skills/project handoff are updated separately.

UAT 08 handover verification, 2 November 2026: recorded final executable/archive
hashes, controlled-fixture versus physical acceptance limits, retained-profile
checks and installed Stream Deck compatibility. This supplemental evidence and
the updated promo recording guide change no product capabilities or matrix
rows; the revision 9 snapshot stays pinned to implementation `228b4f8` and
packaging source `67c9060`. Elgato evidence separately uses released binaries.

Future exploration, 8 November 2026: added a Sightline 2.0 roadmap item for a
bounded Rust/Tauri feasibility study and a separate commercial/licensing
review. Neither is implemented or committed for release. No current runtime,
price, licence, supported capability, feature-grid export, help screenshot or
JL website claim changes. RC5's package and feature reference remain unchanged.

Pause-mode correction, 8 November 2026: source now treats both bare and timed
pause directives as Scroll-only, including when OBS recording is linked.
Explicit stops, off-script holds, sound checks and spoken pause commands keep
their meaning. Help, script schema/authoring brief and mode-comparison samples
describe the correction. A clearly labelled pending note accompanies the RC5
grid; its capability rows and frozen build reference remain unchanged until a
new preview is packaged. No live JL claim or approved promo changes are needed.
Review the manual-stop/timed-pause rows and remove the pending note when the
corrected package becomes the reference. This is not a no-feature-impact claim.


RC9 batch, 11 November 2026: reviewed paragraph spacing, common-phrase alignment,
bookmark visibility and the catch-up-speed label. Added one capability row (269
in total); retained the existing line-height, marker/OBS and voice limits. Updated
Settings/voice guides, F1 descriptions, welcome tour, versioned screenshot,
release notes and roadmap. Stable marketing/promo claims and approved HUD layout
remain applicable; add the spacing example to the next promo capture rather
than recutting the approved film solely for this control. Command training stays
planned. The JL snapshot is staged as a versioned candidate, not deployed.

RC10, 11 November: changed existing stop/mode/retake/tracking rows; the count
remains 269. Voice soft boundaries prepare the next spoken passage; retake and
take identity remain on the completed section until new speech. Scroll holds
remain. Native tests and recorded recognition replay cover this correction.
Reviewed help, authoring/schema, demos, roadmap and JL candidate archive together.
The previous RC documents remain historical snapshots. Quick inline editing is
planned; no new editor capability is claimed. Existing recordings are untouched.

RC10 queued follow-up, 11 November: Joanne moved the gold HUD cue above the
active sightline; only that pill's placement changes. Native compact captures
and unit tests preserve pointing-target geometry and control clearance. Added
exact wake-prefixed V take/VE take fallback aliases from the recorded trace,
with ordinary-speech negative checks. The count remains 269; no training
feature or speech-model adaptation is claimed.

## RC11 quick editing and toolbar — 11 November 2026

Added paused source-preserving paragraph editing and reviewed slot/window
controls, increasing the candidate grid to 270 capabilities. Checked help,
guide, screenshots, welcome tour, grouped release notes, roadmap and promo
copy together. JL uses a versioned candidate archive; stable 1.2.0 references
and the published 0.2.0 plugin remain separate. No directive syntax changed.

## RC11 UAT script and cumulative notes — 11 November 2026

Added a separate editable human-UAT script for paragraph Save/Cancel, Voice
resume and compact slots. Consolidated complete 1.3.0 notes into RC1–RC11
sections, with superseded behaviour flagged. No runtime, capability, setting,
controller or directive changes; the 270-row exports remain valid. The running
RC11 binary is retained while standalone notes and JL preview archives update.

## 12 November 2026 — RC12

Reviewed toolbar, editor exit, dialog placement/voice actions, speech sampling,
wake choice, applied-input diagnostics and short-take assessment together.
Two capability rows added: foreground dialog speech and remembered placement.
Existing microphone, wake, Retake, toolbar and measurement rows updated.
272 capabilities in 18 groups; stable 1.2.0 snapshot remains 249.

## 14 November 2026 — RC15 requested recording/setup batch

Reviewed roadmap items 2, 3, 6 and 7 together. Extended take/file references,
recorded comparison/timing qualifications and local MCP setup/checking. Added
session diagnostics as one capability: 276 entries, with old controllers and
eight MCP tools unchanged. Meter-only room/voice checks also report their opened
input to the same session panel, without a second capture stream. Existing
help, built-in reference, UAT, sample/promo capture
guidance and JL candidate archive are reviewed together. No current stable
release, Marketplace submission or live website deployment is implied.

## 18 November 2026 — RC17 Page layout and live navigation cues

Updated the Page and HUD rows, help, Notes example and layout guides. The
276-capability total and companion contract are retained. Verified live Page
mode at desktop and 1024 by 600 sizes.

## v2.1 RC1 planning

The ranked roadmap now links to the proposed v2.1 RC1 scope and acceptance
cases. This is a planning update with no capability change. The RC17 feature
grid and its exports remain the reference for the built candidate.
