# Sightline Prompter feature grid

**Review basis: Sightline 1.3.0 RC18 preview, documentation revision 34, 21 November 2026.**
**Build version:** `1.3.0-rc.18` · **Publication status:** Preview

**Maintained source:** [Feature grid](https://github.com/JoJo-1965/sightline-prompter/blob/codex/pointing-production-cues/docs/FEATURE-GRID.md)

This grid describes the RC18 preview, including tagged update and Ko-fi links
and the RC17 Page mode corrections built from `2d8068f`, with companion Stream
Deck plugin **0.2.1.7** candidate. The build manifest records the RC18 packaging details.
The public app release remains **1.2.0**; this document
does not certify an individual recording setup.

**RC6 corrections:** bare and timed `{pause}` directives apply only to Scroll;
Voice follows naturally, including linked recording. RC10 supersedes the former Voice `{stop}` hold; Scroll still holds. Paused review leaves opening comments clear of the floating
session controls, including wrapped rows. Delivery keeps its reading-line layout.
These fixes do not add capabilities or change earlier frozen packages.

**RC7 correction:** guided OBS setup accepts an unavailable optional replay
buffer and loads configured sources. Active outputs and unknown connection
states still block changes. No capability or controller action is added.

**RC8 changes:** record/start recording/begin starts confirmed recording and
prompting; go/practice/start practice leaves OBS unchanged. Gold acknowledgements
also appear over Settings. Setup explains missing choices and enables its top
Review plan action when ready. The capabilities remain grouped below.

**RC9 changes:** independent paragraph spacing persists in settings and reading
themes, with the established gap as default. Nearby ordered speech improves
common-word continuity. Scroll catch-up speed controls movement, not recognition.
Bookmark flags are removed while anchors, logs and enabled OBS chapters remain.
The 270 capabilities are grouped below.

**RC10 Voice boundaries:** `{stop}` prepares the next spoken passage without
holding Voice. Retake returns to the completed section until you speak the next
passage; no extra Go is needed. Stops and timed pauses still control Scroll.
Use an explicit spoken Pause for a deliberate Voice hold, and finish recording
explicitly after the final passage. Off-script and sound-check holds remain.

**RC11 preview:** paused double-click paragraph editing with Save/Cancel,
visible line breaks and source preservation. Small windows use a slot picker;
window controls stay top right on the first row. Native checks cover editing,
conflicts, held Voice resume and compact layouts. Human microphone UAT remains.

Use the [searchable grid](FEATURE-GRID.html) to browse by subject or support
level. The [CSV comparison sheet](FEATURE-GRID.csv) includes a blank reviewer
notes column. Each section links to the detailed instructions and limitations.

**Availability:** **Included** is part of the app; **Optional** needs enabling,
configuration or an optional download; **Dependent** needs external software,
hardware or a service; **Limited** has a material qualification; **Not included**
is outside the current product. These labels describe capability, not a test
result. Options marked “RC1 preview” require this candidate and are not part
of the stable 1.2.0 installer. Published and preview versions remain distinct.

**RC13 additions:** direct Voice / Page / Scroll buttons and paragraph pages;
recoverable Clean view with native guide suppression; visible Click-through and
On top toggles; editor Insert templates and previewed plain-text Auto format.
Three new rows bring this reference to 275 capabilities. Existing RC12 packages
and their archives stay unchanged.

**RC14 consistency:** On top, Clean view and mode selection are shared across
operator/controller/API routes; MCP has eight tools and bounded explicit
display states. Optional Call overlay presets and companion 0.2.1.7 retain
legacy IDs/exports. Existing rows are updated; the count remains 275.

## 01 · Product, platform and installation

Reference: [Getting started](guide/01-getting-started.md) and [Policies](POLICIES.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Product type | Included | Desktop teleprompter with a translucent script overlay, voice control and production metadata. | A separate recording application or camera supplies the production video. |
| Price and account | Included | Sightline Prompter is free to download and use, with no required Sightline account or subscription. | Optional third-party services can have their own charges and accounts. |
| App source and licence | Included | Public GitHub source under the MIT licence; adapted from Electron Teleprompter. | Preserve applicable copyright and licence notices when redistributing. |
| Desktop platforms | Included | Windows, macOS Apple silicon and Intel, and Linux distribution targets. | Physical hardware validation varies by platform; macOS hardware and VoiceOver checks remain outstanding. |
| Local desktop operation | Included | Ordinary reading, editing and steady prompting run on the computer. | First downloads, updates, linked documents and online services require connectivity. |
| Packaged installation | Included | Downloadable desktop packages; Windows installer and app branding. | Signing and operating-system security prompts are described in the installation guide. |
| Windows process identity | Included | Short Sightline Prompter name in packaged Windows metadata. | Existing installed releases need an updated build to change their process description. |
| Optional components | Optional | Component checks and setup for the offline speech model, AI agent kit and external integrations. | Detecting a component does not validate its hardware, permissions or complete configuration. |
| Missing dependency feedback | Included | Dependent controls explain missing components and offer the relevant setup route. | Available functions still depend on connection and permission state. |
| Update and compatibility checks | Included | Version information, app/plugin compatibility feedback and a campaign-tagged link to the download page when a newer app version is detected. | Updates require a manual download. Website analytics depend on browser consent. |

## 02 · Prompting, pace and navigation

Reference: [Scrolling and voice](guide/03-scrolling-and-voice.md) and [Recording a take](guide/05-recording-a-take.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Mode selection | Included | Visible Voice / Page / Scroll toolbar buttons plus Mode and pace; relevant controls follow the selected mode. | Pause delivery before switching; held Voice can change mode. Explicit operator choice overrides an authored Notes default for the open script; Voice requires enabled speech and microphone input. |
| Steady scrolling | Included | Automatic scrolling at a chosen words-per-minute pace. | Timings are estimates and depend on the script and delivery. |
| Voice following | Optional | Advances through the script as recognised speech matches the words being read. | Requires microphone access and a configured local or online speech engine. |
| Page and talking-point mode | Included | Notes/Page displays talking points divided by headings, explicit page breaks or plain paragraphs in unstructured scripts. Toolbar Previous/Next disable at the ends. The opening words follow the saved sightline when the page fits. | Silent `[NEXT: Page title]` previews remain inline during delivery with Normal or Dimmed inline directions. |
| Start, pause and resume | Included | Toolbar, keyboard, voice and enabled remote controls. | Recorder behaviour is separately configured in the OBS section. |
| Current-section status | Included | Yellow section/total pill on the persistent recorder row; RC16 docks that row near the top while the toolbar hides. | Explicitly paged Notes shows page/total. Follows navigation and retakes. Toolbar visibility does not move the reading text. |
| On air reading view | Included | A separate On air state changes the operator/reading presentation and configured backing. | On air describes the prompter view; use the confirmed recording pill to check the recorder. |
| Restart and return to top | Included | Return to the beginning; reset can also restore normal pace and clear the pacing clock. | Returning to top and starting a fresh timed run are distinct actions. |
| Section navigation | Included | Previous, next and numbered section jumps; section retakes. RC5 adds an optional Voice-only Start from section heading preference for a spoken lead-in. | Off by default; first body line remains the default. Headings retain their section identity for editorial trimming; no automatic verified cut boundary. |
| Speed and responsiveness | Included | Change steady WPM or Scroll catch-up speed during use; 100% is normal. | Catch-up speed affects display movement, not recognition. RC9 accepts ordered nearby common phrases; RC10 confines unordered automatic matching to the current section. Explicit Resync can search the whole script. |
| Start countdown | Optional | Set a countdown before Scroll mode starts moving. | Does not delay Voice or Notes/page mode, and does not itself start an external recorder. |
| Section targets | Optional | Per-section WPM and target duration, plus script-wide pacing instructions. | Targets guide delivery; they do not guarantee the final running time. |
| Pace feedback | Included | Pacing light, elapsed time, progress and estimated time remaining. | Speech-derived figures require useful recognition data. |
| Sentence and reading position | Optional | Reading-line marker, sentence highlight and focus band. | These are reading aids rather than a measure of eye contact. |
| First spoken line at start | Included | Long preparation notes hide for delivery. Position the first body line, or optionally the section heading in RC5 Voice mode. | Use production comments for setup. The Voice-only heading preference is retained but unused in Scroll/Notes. |

## 03 · Speech recognition and voice commands

Reference: [Speech engines and command phrases](guide/03-scrolling-and-voice.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Offline speech recognition | Optional | On-computer recognition with a downloadable local model. | Initial component download and microphone permission are required; results depend on voice and environment. |
| Recognition language | Limited | The supplied offline Zipformer model and current recognition configuration use English. | Do not assume multilingual recognition because the external provider offers other languages. |
| Online speech recognition | Dependent | Optional Deepgram engine with the user's API key. | Requires internet access, a Deepgram account and its service terms; audio leaves the computer. |
| Microphone choice | Included | Select the input used for voice following and command recognition. | Device availability, drivers and operating-system permissions apply. AGC is requested off; actual input/processing flags enter the local support log, without hardware-gain changes. |
| Listening modes | Optional | In voice mode, Always listening, or Off. | Always listening keeps microphone recognition active while prompting is stopped. |
| Wake word | Optional | Sightline, Prompter, Computer, Teleprompter or Director. Saved choice is retained. | Wake-word recognition is speech recognition, not guaranteed keyword detection. |
| Reading and display commands | Optional | Go, pause, slower, faster, bigger, smaller, back, next and return to top. | Enable command listening; several phrases have documented aliases. |
| Retake and edit commands | Optional | Again/Retake, marker, back to marker, keeper and scrap that; exact wake-prefixed V take/VE take, A RETAKE, VO TAKE, PTAKE and VOTE recognition fallbacks. No bookmark flags are drawn. | Ratings and markers describe the take log; they do not cut video automatically. |
| Spoken section selection | Optional | Select numbered sections, including natural spoken numbers. | A section number can act as a spoken slate and a retake instruction. |
| Explicit recording commands | Dependent | RC8: record, start recording, begin and record take confirm OBS before delivery; finish recording, and record on, off, pause or resume remain. | OBS integration and recording-control permission must be enabled. Go, practice and start practice run the prompter with OBS unchanged. |
| Head-guide voice commands | Optional | Guide on and guide off request a definite visible or hidden state. | Controls the manual guide; it does not detect a face. |
| Voice recovery and resync | Included | Listener health/recovery events and a resync command to find the reading position. | Noise, silence, paraphrasing and lost recognition can still require intervention. |
| Recognition corrections | Optional | Personal word corrections and sound-alike handling for script alignment. | Corrections do not retrain the speech engine or guarantee command recognition. |
| Heard report and tracing | Optional | Inspect recognised words for troubleshooting; separate optional command-word tracing. | Tracing can capture nearby conversation while listening; it is off by default. |
| Command help | Included | Grouped What can I say window and contextual help. | Recording commands are shown only when the relevant OBS controls are enabled. |

## 04 · Script files, editor and library

Reference: [Writing scripts](guide/02-scripts.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Markdown and plain text | Included | Open `.md`, `.markdown` and `.txt` scripts. | Markdown structure provides the richest control over sections and directions. |
| Word and rich text | Included | Import `.docx` and `.rtf` documents. | Conversion creates a reading script; it is not a full word-processing layout editor. |
| PDF import | Included | Extract readable text from PDF files. | Image-only scans need OCR elsewhere; complex columns and layouts can require cleanup. |
| HTML import | Included | Open `.html` and `.htm` script files. | Imported content is for prompting, not a complete browser application. |
| Google Docs links | Dependent | Import accessible Google Docs content. | Sharing and internet access must permit retrieval; private account access is not implied. |
| Built-in Markdown editor | Included | CodeMirror editor, preview toggle, save, Save as and unsaved-change prompts. | The app does not replace a full collaborative document suite. |
| Editor insertion tools | Included | RC13: Ctrl+E > Insert… offers 41 templates in six visible groups for directions, pointing, notes/headings, pacing, recording/audio and app codes. Insert at cursor or replace selection; values remain selected; Undo and Save work normally. | Uses existing directive syntax. Protected samples need Save a copy. Inserting/saving codes does not execute them or enable interfaces. |
| Plain-text Auto format | Included | RC13: preview whole script or selected plain passage, add an opening heading and short paragraphs; optional sections/pages, breathing cue, sound checks and pace. | Preserves original words, punctuation and order. Existing markup is protected. Apply changes the editor; Undo and Save remain explicit. No recorder command or forced pause is added. |
| Quick paragraph edit | Included | RC11 preview: double-click a spoken paragraph while paused. Enter inserts a visible break; Ctrl+Enter saves; Escape cancels. Source formatting and reading position are retained. | Saved Markdown/text only; samples need Save a copy. External conflicts block Save and preserve the draft. Use the full editor for other blocks or larger changes. |
| External editing | Included | Watch an opened file and refresh when it changes externally. | Watching pauses during built-in editing to avoid conflicting edits. |
| Script slots | Included | Nine quick-access slots, recent files and switching controls. RC11 uses a compact Slot 1–9 picker at 1100 pixels wide or less; wide windows retain numbered buttons. Ctrl+1…9 works in both layouts. | A slot points to its script; clearing a slot is separately confirmed. |
| Slot clearing protection | Included | Confirmation before clearing an occupied slot. | Keep source files backed up independently of slot assignments. |
| Sample scripts | Included | Nineteen shipped samples; Start here is a core/RC feature tour, with focused RC12 audio/dialog and RC13 authoring/overlay and RC14 controller/MCP plus RC15 recording/setup rehearsals. Focused voice, framing, recording, Notes and handover demos use separate setup comments and short cues. | Protected originals: save a copy to edit. Recording actions are opt-in exercises. The formatting diagnostic intentionally contains one unknown tag. See [Demo guide](DEMO-SCRIPTS.md). |
| Recording preview sample | Included | Preparation, Continuous and linked recording, explicit commands and handover walkthrough. | Exercise recorder controls only with the intended test setup connected. |
| Exact recording script | Included | Preserve the source actually used, including section IDs, slide cues and directions, in the edit pack. | The export is the recording snapshot, which can differ from a later file edit. |

## 05 · Script directions and production notes

Reference: [Script directives](SCRIPT-DIRECTIVES.md) and [AI script brief](AI-SCRIPT-BRIEF.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Ordinary scripts | Included | Read a script without adding compulsory application directives. | Optional directions add workflow control when needed. |
| Sections and IDs | Included | Structured headings organise navigation, takes, targets and handover. | Stable section identity helps an editor match the recording script. |
| Short delivery cues | Included | Square-bracket notes such as `[smile]`, `[think]` or `[point]` remain available inline. | Unquoted direction words are excluded from spoken word counts and alignment. |
| Pointing and graphic intent | Included | RC3 preview: `[point left: graphic-label]`, right/up/down, diagonals and centre. Uses existing inline appearance controls; optional labels remain silent even in quotes. | Directions mean the presenter's own sides. Section-body cues are captured with the script and take; the editor verifies gesture and recorded orientation. No automatic asset insertion or gesture detection. |
| Quoted spoken cues | Included | `[Say: "Section one"]` distinguishes words intended to be spoken. | Quoted words are included in the spoken script; do not use this form for silent instructions. |
| Long production comments | Included | HTML comments hold preparation instructions; visible while paused and hidden during delivery. RC6 leaves opening comments clear of floating session controls, including wrapped rows. | All comment contents, including quoted words and directive examples, are excluded from speech tracking and command execution. |
| Direction display | Optional | Normal, dimmed or hidden bracket directions; quoted spoken words remain visible. | RC3 pointing labels stay silent, including quotes. Long production comments follow the separate paused/delivering rule. |
| Manual script stops | Included | Scroll honours `{stop}`. RC10 Voice positions the next spoken passage and continues listening; Retake remains on the completed section until next delivery. | Explicit spoken Pause, off-script holds and sound checks retain deliberate controls. Finish recording explicitly. |
| Timed pauses | Included | `{pause: 3s}` provides a countdown in Scroll mode. | Voice treats the timed tag as a visible beat cue; it does not hold, count down or pause linked recording. |
| Named markers | Included | `{marker}` or `{marker: Setup}` creates a navigation and edit reference. | Navigation/log anchors remain without on-screen bookmark flags. Timing references are not verified frame-accurate cuts. |
| Off-script passages | Optional | `{listen: off}` and `{listen: on}` hold following and voice commands during ad-libs; manual continuation is required. | Enabled scratch audio and production recording can continue independently; this is not a whole-microphone privacy switch. |
| Script sound checks | Optional | `{soundcheck: room}` and `{soundcheck: voice}` request the appropriate check. | Measurement uses the selected input and the current acoustic conditions. |
| Script control commands | Optional | `{prompter: ...}` supports documented display, pace and marker actions. | Only documented commands are supported. |
| Script recording commands | Dependent | Optional `{record: on}`, `{record: off}`, `{record: pause}` and `{record: resume}`. | Require enabled OBS recording controls; loading a script never executes them. |
| Pace, notes and page directives | Optional | Section WPM/targets, script pacing, `{mode: notes}` and `{page}`. | The script checker documents supported values and catches unknown directives. |

| Floating HUD cues | Optional | RC10: a gold short-cue pill above the active reading line during delivery; compact on short windows. Paused Review restores inline bracket directions. | No cue-induced script reflow. In Page mode, silent Next previews stay inline, leaving the HUD for delivery cues. |
| Head-relative pointing targets | Optional | RC4: centres bisect each saved head-edge/prompter-edge gap, at a shared below-eye height; words render above fixed markers. | Local reference geometry, not live gesture detection. Actual camera, mirror and multi-screen placement require UAT. |
| HUD controller visibility | Optional | RC4: one optional action across pad, phone and mapped inputs; companion 0.2.1.6 adds a Display function with its own icon. | Capability-gated; no per-direction keys, recorder action or automatic profile replacement. |

## 06 · Theme, typography and reading aids

Reference: [Layout and display](guide/04-layout-and-display.md) and [Settings](guide/07-settings.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Theme settings | Included | Reading > Theme and background contains four built-in palettes and named custom reading themes. | Soft cream has a configurable light backing; existing cream profiles retain their prior colours until changed. |
| Colours and themes | Included | Independent script, heading, inline-direction, production-note and background colour pickers; per-item Use theme reset. | Palette changes preserve custom colours; Use theme restores inheritance. Colour is separate from opacity and brightness. |
| Script view preview | Included | Dedicated right column with Paused/Reading examples; compact windows use a Preview dialog. | Example controls never start prompting, microphone capture or recording. |
| Portable reading themes | Optional | Save current appearance under a name; restore, import or export reading-theme JSON. | Stores typography and reading background only, excluding controllers, recordings, windows, scripts and credentials. |
| Text and heading fonts | Included | Four complete text targets: Segoe UI, Atkinson Hyperlegible, OpenDyslexic and Verdana, with Follow script for non-script text. | Fonts are installed/bundled locally; preference is not an accessibility certification. |
| Script text size | Included | Toolbar and settings adjustment, with remote and voice size actions. | Available reading area depends on window dimensions and margins. |
| Heading size | Included | Heading scale independent of the body text. | Long headings can require rewording or a smaller scale. |
| Inline direction appearance | Included | Independent font, size, colour, bold, italic and line spacing; Normal/Dimmed/Hidden visibility. | Visibility no longer changes size. Explicit spoken quotations retain script styling and tracking. |
| Production note appearance | Included | Independent font, size, colour, bold, italic and line spacing for HTML production notes. | Notes remain silent, show paused and hide during delivery. Existing note size remains independent of heading containers. |
| Script paragraph spacing | Included | RC9: 0–300% in five-point steps under Spoken script; previews live and persists in settings and reading themes. | 100% preserves the existing one-em gap; older themes default to 100%. Heading and production-note block margins retain existing rules. |
| Independent line spacing | Included | Separate script, heading, inline-direction and production-note spacing from 100–250%. | Each percentage is relative to that text type’s font height; paragraph spacing is independent. |
| Alignment and margins | Included | Left or centred text; side, top and bottom margin controls. | Extreme settings can reduce the usable reading area. |
| Background and text visibility | Included | Editable backing colour, off-air/on-air opacity, text opacity and brightness. | The appearance preview does not change the content behind the prompter. |
| Text edge | Optional | None, outline or shadow to separate words from a busy background. | Preview against the intended slides, call or camera picture. |
| Focus band | Optional | Dim spoken text away from the reading line; adjustable strength. Production comments and inline directions keep their own appearance; included in the reading workflow. | Strength appears only while enabled and is retained when off. Margin fading still applies to comments. No text is removed from the script or edit pack. |
| Reading marker and progress | Optional | Reading-line position and marker, sentence highlight, progress and time-left display. | Display aids can be configured separately from the script content. |

## 07 · Windows, screens and capture

Reference: [Layout and display](guide/04-layout-and-display.md) and [Remotes and screens](guide/06-remotes-and-screens.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Transparent content overlay | Included | Read over a video call, slides, camera/projector preview or other desktop content. | Sightline does not supply or embed the underlying call or presentation. |
| Always on top | Optional | On top On/Off on the toolbar, operator window, shared pad/phone/mappings and API; companion 0.2.1.7 adds a Display function. Keeps the prompter above ordinary application windows. | Operating-system window rules and other topmost windows can affect stacking. |
| Windowed and fullscreen use | Included | Size and position the prompter, or use a fullscreen reading view. RC12 keeps Help, Settings and minimise/maximise/fullscreen/close together at the top right on the first toolbar row; other groups wrap below. | Multi-window arrangements need checking on the intended display. |
| Horizontal and vertical mirror | Included | Separate mirror controls, including toolbar icons. | Set the flips appropriate to the physical teleprompter glass or monitor. |
| Prompter monitor | Optional | Explicit display selection opens full screen. A manual cross-screen drag restores a centred normal window at 75% of the destination work area; included in the reading workflow. | Windows drag handling clears eye-line mode and the pinned monitor choice. Same-display moves retain the chosen size. Requires a connected display. |
| Eye-line strip | Optional | Compact reading strip with configurable screen height and reading-line position. | Lens alignment is a manual setup task. |
| Click-through | Optional | Toolbar On/Off passes script clicks to the content beneath while toolbar, session actions and recovery controls accept input. Editing retains input. | Ctrl+Shift+X toggles globally; turning it off restores clean-view controls. Uses the existing saved preference. |
| Clean call overlay | Optional | RC13: transient Clean view hides prompter chrome and the native head guide, preserving text appearance, reading position, guide reference and recorder state. | Hover the small top-edge Show controls tab, use Escape while focused, or turn click-through off globally to recover. Clean view starts off on launch; shared pad/phone/mapping/API action; companion 0.2.1.7 Display key. MCP uses explicit on/off. |
| Operator window | Optional | Separate upright controls and script/session status while the reading window is mirrored; RC14 adds three reading modes and shared Clean view/Click-through/On top controls. | A second monitor is useful but not required. |
| Toolbar hiding | Included | RC16: the persistent section/recorder row docks near the top while the toolbar hides and returns below it on reveal. Buttons keep their position and visible pointer on hover; the script stays in place. | Pinned controls and quick editing retain toolbar clearance. Clean view still hides session controls. Review notes retain clearance after a hidden resize. |
| Pointer visibility | Included | Mouse pointer stays visible when the toolbar hides. | Click-through remains an independent preference. |
| Utility windows | Included | Separate Settings, help and command windows, with movable positioning. | Window stacking must still be checked in the user's chosen fullscreen arrangement. |
| Capture protection | Limited | Request that supported capture paths exclude Sightline utility/reading windows. | Platform, capture method and compositor determine the result; verify the actual recording. |
| Capture override for testing | Optional | Debug control allows capture of Sightline windows for demonstrations and diagnostics. | This intentionally removes protection; inspect every captured output before recording. |
| Small-screen layout | Included | Expanding area list, fixed named sections and compact Area/Section selectors with Preview action; no automatic pagination. Getting started alone scrolls its guidance in the centre pane. | Native checks cover 560 × 500 content and larger frames. Physical display/zoom and fullscreen stacking still require acceptance checks. |

## 08 · Head positioning and framing reference

Reference: [Prepare to record](guide/16-prepare-to-record.md), [Head guide and controls](guide/06-remotes-and-screens.md) and [Production handover](guide/12-production-handover.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Floating head guide | Optional | Separate transparent framing window above a camera/projector view and below the prompter. | The underlying camera picture comes from another application. |
| Ideal and Actual outlines | Included | Distinct target framing and manually aligned actual framing. | Actual is a user-set reference, not a camera measurement. |
| Eye-line anchoring | Included | Set centre and eye level before adjusting the shape around the eyes. | Manual alignment must be repeated if camera framing changes. |
| Head-edge adjustment | Included | Adjust top, bottom, left and right independently. | Changes the outline, not the camera crop or the person's image. |
| Move and scale | Included | Horizontal/vertical position, overall size, width and height controls. | Shape adjustments are separate from moving the guide window itself. |
| Guide visibility | Included | Stateful Show/Hide; bottom toolbar with hover-recoverable Head guide tab, Pin controls, lock/unlock, fullscreen, Move guide, Adjust and Guide off. Colour, opacity and Show Ideal remain in guide settings. | Small toolbar surface stays above the prompter while the outline retains its bounds. Guide off removes the controls and releases a hidden picture feed. Appearance and eye lock use Apply. |
| Session framing reference | Included | Keep the guide pose, appearance and saved Ideal across scripts. Preparation and Ctrl+Shift+H share draft adjustments, optional detection and the recording position. | Target stays fixed as the person moves. Guide window/projector placement is manual; no automatic window fitting is claimed. |
| Guide placements | Included | Centred and beside-prompter saved placements, plus window positioning and sizing; accessible from Settings and adjustments. | Placement/fullscreen actions act immediately; beside prompter means alongside the reading area. |
| Fullscreen and chromeless guide | Included | Toggle the guide into and out of fullscreen; lock the adjustment view when ready. | Test stacking with the OBS projector and prompter on the chosen monitor. |
| Adjustment panel | Included | Movable controls; bottom placement avoids the main top toolbar by default; preview refinement. | Dense small-screen combinations still have the separate known toolbar issue. |
| Save Ideal | Included | Save the preferred target outline for repeatable framing. | This is distinct from saving an Actual reference for a recording. |
| Save and restore recording reference | Included | Save Actual position, dimensions and eye lock from Settings or adjustments; restore without overwriting Ideal. | Restoring the shape does not restore the physical camera, body or guide window. |
| Guide export metadata | Included | Record Ideal/Actual information, recording reference and guide window geometry in the edit pack. | Metadata describes the configured guide, not proof that it was absent from the video. |
| Keep guide out of output | Limited | Capture protection and a camera-source recording workflow keep the guide on the operator's screen. | No universal automatic guarantee; verify the recorded file and chosen capture source. |
| Local position feedback | Optional | Bundled local face/eye detection, fixed target and red/amber/green feedback in preparation and Ctrl+Shift+H. Distance includes overall Size, Width and both side adjustments, with a live target-size percentage and consistent mirrored arrows. | One well-lit face; grey means unavailable. Apparent width is not physical distance. Same scene/crop and manually matched guide bounds are required. No identity or gaze correction. |
| OBS calibration scene | Dependent | Choose an actual scene from the connected OBS instance and read its preview frames for local detection. No programme-scene switch or recording command. | OBS integration must be enabled and available; camera choices remain when disabled. Sampled, centred 16:9 preview; does not test the production recording encoder or lip sync. |
| Temporary calibration feed | Dependent | Explicitly start an OBS virtual camera for calibration, stopping it afterwards only when Sightline started it. | An existing virtual-camera session is retained. Connection loss may require manual confirmation/cleanup in OBS. Does not reconfigure the output or recording route. |
| Pre-record workflow | Optional | Camera alignment, manual fallback, audio check, actual short test recording and reviewed reference save. Calibration in Guide adjustments starts its shared service invisibly; only the explicit Prepare to record action opens the workflow. Inputs and retry remain available. | Explicit camera/microphone enable. Changing an input while capture is off keeps it off. A busy physical camera may require a virtual feed. Does not start OBS or production recording. |
| Lock current framing | Optional | Use detected eye centre and apparent size as a draft target while preserving custom guide proportions. | Does not replace the recording reference until the reviewed setup is explicitly saved. Out-of-range positions require guide adjustment before locking. |
| Return after a break | Optional | Restore the fixed target, match framing and recheck audio. | Same camera and resolution; original target/test retained. No silent recalibration. |
| Local test recording | Optional | Up to eight seconds of selected camera/microphone, actual WebM playback and picture/sound confirmation. | Local profile storage; manual review and hardware UAT required. No guide is burned into the camera clip. |
| Persistent test outcomes | Included | Settings and the main prompter retain recording, review-required, passed, failed or check-again status. | Saving a clip alone is not a pass; the user must review picture and sound. A saved earlier pass is labelled as previous. |

## 09 · Keyboard, clickers and controllers

Reference: [Remotes and screens](guide/06-remotes-and-screens.md) and [Shortcuts](guide/08-shortcuts-and-troubleshooting.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Keyboard control | Included | Start/pause, sections, markers, display actions and documented shortcuts. | Some shortcuts depend on focused windows; documented global shortcuts cover specific actions. |
| Presentation clickers | Dependent | Navigate using compatible keyboard-like presentation remotes. | Button codes vary by device and may need mapping. |
| Pedals and gamepads | Dependent | Map supported input events to prompter actions. | Hardware, drivers and device-event support vary. |
| Learn and customise input | Optional | All keyboard/clicker and game-controller assignments appear in scrollable lists, with editable action and Remove on each row. | Driver/device support varies. No assignment is hidden solely by the selected row or window height. |
| Editing input safeguards | Included | Reading-oriented mappings are suspended where editing requires ordinary input. | Check unusual remotes against the editor before live use. |
| Common action model | Included | Navigation, display, take and framing actions are shared across applicable control surfaces. | Available buttons and feedback depend on the surface and enabled features. |

## 10 · Floating pad and phone remote

Reference: [Pad and phone setup](guide/06-remotes-and-screens.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Floating control pad | Optional | Separate touch/mouse window with configurable buttons. Settings shows the complete ordered list with drag, Earlier/Later and Remove. | Enable under Connections > Pad and phone. Longer lists scroll within Settings; presets replace the draft selection only when chosen. RC14 adds an optional eight-button Call overlay preset. |
| Interface enable switches | Included | Speech, microphone, pad, phone, custom keys, game controller, Stream Deck, OBS and local API each have an enable switch. | Off hides configuration, preserves saved values and omits disabled actions/help. Dependencies remain a separate readiness check. |
| Separate input mappings | Optional | Keyboard/clickers and game controllers have distinct setup homes and enable switches. | Disabling custom mappings retains core shortcuts. Resetting one type preserves the other type. |
| Select and reorder actions | Included | Choose the supported actions and drag to arrange their order. | The layout uses a defined action catalogue, not arbitrary third-party plugins. |
| Pad column count | Included | Two, three, four or six columns. | Choose a count suitable for the available pad width. |
| Layout presets | Included | Compact, Reading, Studio, and Framing & checks presets. | Applying a preset replaces the current selected layout. |
| Reading buttons | Included | Start/pause, top, previous/next, pace, text and other supported reading actions. | State and button availability reflect the current session. |
| Production buttons | Dependent | Marker, keeper, scrap, sound check and recorder controls. | OBS actions need OBS permission; other actions follow their own microphone/session requirements. |
| Framing and listening buttons | Included | Guide visibility, fullscreen, available framing adjustments and listening controls. | No dial hardware is required to use equivalent button actions. |
| Phone browser remote | Optional | Open the supplied local-network URL or scan the QR code. | Phone and computer need network reachability; this is a browser controller, not a native phone app. |
| Shared phone/pad layout | Included | Phone uses the same selected actions and order as the desktop pad. | Change the shared configuration in Sightline. |
| Portrait and landscape | Included | Responsive button layout for phone orientation and screen size. | Long layouts can need scrolling; browser chrome reduces the usable height. |
| Live state and reconnect | Included | Prompting, section/progress and confirmed recorder status; connection recovery feedback. | A disconnected client cannot confirm current state; network delays can affect response. |
| Finish recording safeguard | Optional | Hold Finish recording for one second on pad and phone. | This safeguard applies to those surfaces, not every external control route. |
| Remote access security | Included | Token-based local-network access rather than an open public control page. | Treat a pairing URL/token as a control credential; this is not an internet relay service. |

## 11 · Stream Deck companion

Reference: [Stream Deck installation, permissions and profiles](guide/06-remotes-and-screens.md#stream-deck).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Companion plugin | Dependent | RC2 preview companion 0.2.1.1, paired with the app's supported control contract; stable companion remains 0.2.0. | Requires Elgato Stream Deck software; the companion is an optional installation. |
| Grouped controller functions | Optional | RC2 preview: related new assignments use a Function selector and function-specific key artwork; all 34 published key/dial UUIDs remain registered. Companion 0.2.1.7 extends Display with Clean view/On top and adds 25 separate Call Overlay RC14 imports. | No compulsory conversion or automatic profile switch; legacy settings, states and custom images retain their rules. |
| Controller preparation workflow | Optional | RC2 preview: Prepare, combined room/voice check, test start/stop/play, detected draft lock, recording-reference restore/save and return after a break. | Explicit input enablement and existing framing/audio/test acceptance still apply; no automatic pass. Available from Stream Deck and shared pad/phone/mapped inputs. |
| Explicit controller reading modes | Optional | RC2 preview: Notes, Voice or Scroll; cycle skips disabled voice interfaces. Again reuses the current-section retake operation. | Pause before changing mode. Authored Notes supplies the initial choice; explicit mode controls can override it for the open script. Existing action IDs are retained; the legacy two-mode action uses the shared Voice/Scroll selector. |
| Configurable Adjustment dial | Optional | RC2 preview: pace, text size, manual scroll, sections or backing, with visible press/tap behaviour. | Existing six dial UUIDs retain behaviour. New Sections turns move once per event; pace/size repeat up to five steps. Requires a dial-capable device. |
| Workflow status and review keys | Optional | RC2 preview: recorder/framing/preparation display, optional press, open current logged review and export a reviewed edit pack. | New displays default to no press. Export requires matching analysis and destination selection; no automatic transcription/model download. |
| Virtual RC profiles | Optional | RC2 preview: separate on-screen Virtual 8 × 5 and Plus layouts; existing standard/OBS profiles remain available. | Import explicitly. Virtual device type 11 is separate from MCP Deck type 14. |
| Explicit recorder utilities | Dependent | RC2 preview: separate OBS pause and resume functions with confirmed-state feedback. | OBS enabled, connected and recording controls permitted; ordinary prompting pause retains its configured behaviour. |
| Supported desktop hosts | Dependent | Plugin host support for Windows and macOS. | The Linux app does not imply an official Elgato Linux host. |
| Keys, Mobile and Pedal | Included | Ready-made profiles for supported Stream Deck models, including Mobile and Pedal. | Requires the corresponding Elgato hardware/software entitlement where applicable. |
| Stream Deck + dials | Included | Dial-based controls for supported reading and framing adjustments. | Requires Stream Deck + and the appropriate action configuration. |
| Prompting and slots | Included | Play/pause, navigation, script slots, speed and display actions. | The companion controls loaded scripts; its restricted key does not grant script-file access. |
| Take and recording keys | Dependent | Record take and Finish recording, markers and take ratings. | OBS recording keys require app integration plus explicit recording-control permission. |
| Head-guide controls | Included | Show/hide, fullscreen and supported position/size/reference actions. | Adjusts the manual guide rather than a camera source. |
| Session listening controls | Included | Supported command-listening actions from assigned keys. | Microphone permissions and selected engine remain app responsibilities. |
| State on the keys | Included | Play/pause, On air, selected slot, section/time and confirmed recording state. | Unknown/disconnected recording state must not be treated as stopped. |
| Recording profiles | Included | Separate OBS recording layouts alongside ordinary prompting profiles. | The Pedal recording layout's last pedal finishes the whole recording file. |
| Discovery and pairing | Included | Enable once under Controls > Stream Deck; local discovery avoids manual token entry. | Preview pairing is separate from the normal installed app's discovery. |
| Permission separation | Included | Dedicated restricted companion credential, separate from general AI/API access. | No arbitrary settings, recording-file access or broad AI permission is granted. |
| Version compatibility | Included | App/plugin version reporting and required-feature compatibility feedback. | Use a matched app/plugin pair; successful installation is not hardware validation. |
| Distribution and source | Limited | [Published on Elgato Marketplace](https://marketplace.elgato.com/product/sightline-prompter-34676f28-e2e5-422d-9b48-e03dfd80bebe) as version 0.2; direct 0.2.0 installer also available with the app release. Source repository remains private. | Publication verified 9 November 2026. The 0.2.1 candidate is separate and not published; device, app and permission requirements still apply. |

## 12 · OBS connection, recording and setup

Reference: [Recording with OBS](guide/11-obs.md) and [OBS setup assistant](guide/15-obs-setup.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Standalone OBS connection | Dependent | Connect through OBS WebSocket with address, port and password. | Requires OBS with a compatible WebSocket server, enabled and reachable. |
| OBS connection test feedback | Included | Separate connection and recorder status; retained running/pass/fail test result in Settings and on the prompter. | Apply connection changes before testing. A connection pass is not a picture/sound recording pass. |
| Optional integration | Optional | OBS support is off until enabled; dependent help and controls follow that state. | Ordinary prompting works without OBS. |
| Credentials | Included | Save the OBS password using supported operating-system protection; remove it from settings. | Operating-system credential protection availability and user profile apply. |
| Status versus control permission | Included | Observe recorder state separately from permission to start, stop, pause and resume. | Connecting alone does not authorise recorder commands. |
| Confirmed recording pill | Included | OFF green, RECORDING red, PAUSED orange and UNKNOWN grey; persistent included in 1.2.0. | Text accompanies colour; OBS-disabled mode hides it. |
| Record take | Included | Confirm OBS recording before starting the prompter. RC8 voice aliases: record, start recording and begin. | Needs a healthy connection and recording-control permission. Gold command feedback also appears in Settings. |
| Finish recording | Included | Finish the prompter session and request the end of the OBS recording. | Verify the acknowledged state and resolved file before handover. |
| Continuous recording | Included | Keep one OBS recording running through prompting holds, section stops and retakes. | Default behaviour; a prompter pause is not an OBS pause. |
| Linked recording | Optional | Link recording to prompting: confirmed start/resume, pauses with holds, finish at final stop/end. | Enable with OBS stopped; requires recording permission and a pause-capable format. RC8 voice practice/go bypasses coupling, recorder directives, recorded slates and chapters without changing the saved preference. |
| Explicit recorder actions | Included | Record on, off, pause and resume through supported controls, voice or optional directives. | OBS/format limitations apply; script loading alone cannot trigger recording. |
| Recording reminder | Included | Visible recording state and start/finish controls help distinguish prompting from recording. | A reminder or On air display is not proof of a running recorder. |
| Recording file and clock | Included | Log OBS recording starts/stops, pause/resume/restart events, file identity and reported time references. | File names and offsets remain unknown where OBS has not supplied enough information. |
| Take-to-file references | Included | RC15: late Stop replies retain the old identity; reconnect gaps, clock resets and split files are explicit. Recording review and recording-links.json show per-take observed files and estimated clocks. | Unknown files or continuity require review; no automatic discovery/bundling of every external master or verified picture sync. |
| OBS chapters | Optional | Send section starts and named markers as recording chapters. | Requires support from the OBS version, output format and recording state. |
| Recorded slate source | Optional | Prepare a browser-source picture/tone route for a reference in the recorded output. | Add it to the recorded scene and include the routed audio track; confirm it in a test file. |
| Setup assistant | Optional | Review and apply a separate OBS profile/scene collection using selected existing camera, mic and presentation sources. | Does not guess hardware; source types must be supported and configured first. |
| Output presets | Optional | Choose a 1080p or 3840 × 2160 4K canvas/output at 30 fps and an output folder. | A 4K canvas does not prove native 4K capture or adequate encoding performance. |
| Generated scene layout | Included | Camera and presentation layouts with selected microphone routed to tracks 1 and 2. | No head-guide/prompter capture source is added; track 2 in MKV is not a separate WAV. |
| Preserve existing OBS setup | Included | Review named changes, use a separate profile/collection and check setup results. | Restoration and recording quality must still be verified on the actual workstation. |
| Simultaneous clean-camera master | Dependent | Documented separate camera/microphone route using the Source Record filter. | Requires an additional OBS plugin and configuration; separate filenames are not discovered automatically. |
| Unprocessed mic master | Dependent | Preserve the mic before processing using the documented separate route; extract PCM to WAV as appropriate. | A composed OBS track or Sightline scratch WAV is not automatically an unprocessed production master. |

## 13 · Audio measurement and sync

Reference: [Sound check and scratch audio](guide/05-recording-a-take.md) and [Production handover](guide/12-production-handover.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Microphone level display | Optional | Live sound-level information during applicable microphone use. | Measures the input as Sightline receives it, before another tool's later processing. |
| Room and voice checks | Optional | Quiet room baseline followed by voice-onset sampling; speech ends after sustained silence or ten seconds. The meter appears automatically. | No speech is incomplete. Retry has a settling interval. Previous meter visibility returns afterwards; preparation relays its existing measurements. |
| Advisory low-level handling | Included | Explain quiet/noisy/clipping conditions and allow Continue anyway. | Increasing gain can also increase background noise; the user decides the compromise. |
| Per-take loudness | Optional | Voice-mode-only, Always during prompting, or Off. | Always mode opens the microphone during prompting; monitoring is not a mastering process. |
| Logged audio measures | Included | Loudness LUFS, peak dBFS, noise, voice-above-noise and warnings. Takes below 1.5 seconds say Too short to assess, retaining raw readings/warnings and clipping alerts. | Available only when measured; accepted warnings are retained with the session. |
| Scratch recording | Optional | Independent local microphone WAVs for timing and edit checks. | Scratch audio is a reference, not a guarantee of production quality or a replacement for the clean mic master. |
| Local take slate | Optional | Off, Flash and beep, or Flash only; visible choices. | A flash seen only on the operator display does not prove recorded camera/audio sync. |
| Recorded sync reference | Dependent | Slate IDs and known picture/tone routing into OBS, logged against takes. | The selected recorded scene and audio track must actually contain the reference. |
| Physical camera lip sync | Limited | Use visible/audible claps and inspect camera/mic recordings; compare later references for drift. | No automatic verified camera latency estimate or universal sync correction is claimed. |
| Sync adjustment | Dependent | Apply verified offsets in OBS or in the external edit workflow. | Sightline metadata is a timing aid; validate the result by looking and listening. |

| Measured file offsets | Optional | RC1 preview: compare three audio windows for each master/clean-camera file; record method, scores, drift, source hashes and a session offset. | Optional local Python runtime. Ambiguous matches remain uncertain; audio alignment does not establish picture sync. |
| Recorder-start sync reminder | Optional | RC1 preview: remind after confirmed recording when a recorded slate route is unavailable. | No automatic clap verification or picture-sync pass. Prompter and recorder state remain separate. |

## 14 · Takes, logs and production handover

Reference: [Take log and edit pack](guide/05-recording-a-take.md) and [Production handover](guide/12-production-handover.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Session and section log | Included | Section/take IDs, start/end times, durations, UTC times and completion state. | Keep the recording media alongside the matching session export. |
| Retakes and restarts | Included | Record reruns, section restarts, skipped or stopped takes and edit markers. | A logged restart is not automatically the point an editor should cut. |
| Keeper and scrap choices | Included | Rate takes and preserve a preferred-use choice per section. | Choices are reviewable metadata, not destructive edits to media. |
| Take summary | Included | Review pace, target difference, completion and available sound/recognition feedback. | Results depend on the information captured for that take. |
| Saved recording browser | Included | Revisit saved sessions and export reports/edit packs. | The log browser is not a video editor or media-management system. |
| Core log exports | Included | `take-log.json` and `takes.csv`. | Field availability can differ between older and newer sessions. |
| Timing qualifications | Included | timing-quality.json and TIMING-NOTES.md distinguish live estimates from recorded transcripts; RC15 adds shared-start, zero-duration, overlap and low-confidence diagnostics. | Listening remains required; unreliable pace is withheld and audio offsets do not prove camera picture sync. |
| Word and sentence detail | Optional | `words.csv` and `sentences.csv` retain live voice-following estimates. | Word times can lag or bunch; unmatched words do not prove an omission. Use recorded-audio transcription for cuts and captions. |
| Edit marks | Included | `edit-marks.csv` and `edit-marks.json`, including markers, pauses and rereads where available. | Suggestions and recognition-derived boundaries need editorial review. |
| Draft captions | Optional | `captions.srt` and `captions.vtt`, built from available aligned speech/script data. | Review text and timing before publication; not a guaranteed verbatim transcript. |
| Script snapshot files | Included | `script-snapshots.json` plus numbered source snapshots tie words, IDs and cues to the recording. | Later edits to the source file do not replace the captured version. |
| Production cue files | Included | RC3 preview: `production-cues.json`, CSV and human instructions retain authored cues plus per-take occurrences and keeper selection, with nearby spoken anchors. | Only exported for captured structured cues. Reviewed transcript anchors take priority; live estimates require review, unavailable time is null. Timing does not prove a gesture. |
| Recorded sync export | Included | `recorded-sync.json` preserves reference IDs, routing and take/recording links. | Reference metadata does not certify the physical camera/microphone path. |
| Head-guide export | Included | `head-guide.json` includes Ideal, Actual, saved reference and window geometry. | Reference save/restore is included in 1.2.0. |
| Rehearsal export | Included | `rehearsal-coach.json` provides the available coaching report. | No performance score or automatic keeper reassignment is produced. |
| Scratch WAV handover | Optional | Include available independent mic recordings with their session/timing references. | Audio exists only when scratch capture was enabled and succeeded. |
| External recording collection | Limited | Main OBS filename is resolved when reported; collect video, clean camera and clean mic masters separately. | The edit pack does not automatically locate or bundle every external recording file. |
| Automatic finished video | Not included | Logs and edit packs support a human or an external editing agent. | Sightline does not render a finished promotional film or automatically edit the production master. |

| Local post-record transcript | Optional | RC1 preview: explicitly transcribe the selected reference audio with local faster-whisper small.en; progress, cancellation and recording guard. | Separate Python environment and cached English model; about 500 MB model download. No automatic post-stop job or cloud upload. |
| Timed transcript import | Optional | RC1 preview: import word/start/end or w/s/e JSON; choose session clock or provide a file offset. | Ordered finite word times required. No Python needed; an imported transcript still needs review. |
| Recorded delivery comparison | Optional | RC15: separate adjacent take windows, explicit unavailable transcript coverage and Recompare saved transcript, retaining substitutions/insertions/omission candidates and listening links. | No later-take borrowing, confirmed misread or automatic keeper changes. Requires timed words; recompare does not download models or retranscribe. |
| Command cut ranges | Optional | RC1 preview: post-record start/end ranges for recognised or missed attempts, with available live callback outcomes. | Review before cutting quoted commands. Legacy execution may be unknown; live callback times remain estimates and raw speech tracing stays opt-in. |

## 15 · Script review and rehearsal coaching

Reference: [Script health](guide/02-scripts.md#script-health-before-you-read) and [Rehearsal coaching](guide/05-recording-a-take.md#rehearsal-coaching).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Script review | Included | Local review of script structure, reading load and supported directions before recording. | Rule-based feedback; no external generative AI is required. |
| Directive checking | Included | Check known directives and values, including sample scripts and AI-generated drafts. | A syntactically valid script still needs a delivery rehearsal. |
| Non-destructive suggestions | Included | Inspect findings and make deliberate edits in the script editor. | Review does not silently rewrite the script. |
| Rehearsal pace | Included | Compare speaking pace, overall pace and section target times for finished takes. | Speaking and overall WPM include pauses differently. |
| Coverage and rereads | Optional | View matched, partly matched, not matched and outside-range text, plus logged rereads. | These are aligner findings, not confirmed mistakes; steady takes can lack alignment. |
| Filler/repetition feedback | Optional | Count recognised um, uh, erm, er and adjacent repeated-word candidates. | Explicit opt-in; recognition can omit fillers or count intentional/scripted repetition. |
| Coaching data minimisation | Included | Filler feedback saves aggregate counts without starting an extra listener. | The selected engine's local/online processing still applies. |
| Current and saved reports | Included | Open rehearsal reports from the current take summary or an earlier recording. | Reports identify the session; unavailable measurements are not invented. |
| Performance grading | Not included | Feedback assists the speaker's own judgement. | No emotion, confidence, acting-quality or universal delivery score is claimed. |

## 16 · AI assistance and local automation

Reference: [Working with AI and the local API](guide/09-working-with-ai.md) and [Setting up your AI](guide/10-setting-up-your-ai.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| AI-optional workflow | Included | Write and run scripts yourself or work with a preferred external AI assistant. | No built-in cloud AI account is required for ordinary prompting. |
| AI script brief | Included | Copy documented instructions for sections, targets, cues, stops and optional control directives. | The chosen assistant generates the script; check its output before use. |
| Assistant choice | Dependent | ChatGPT, Claude, Gemini, Copilot or another assistant can prepare a compatible script. | Assistant capabilities, costs and privacy terms are external. |
| Local control API | Optional | Enable token-protected local endpoints to load scripts, select slots and issue supported commands. | Off by default; intended for authorised local tools, not public web pages. |
| Local MCP connection | Optional | Eight stdio tools; RC15 adds active-profile JSON/Codex configuration, Copy, a read-only prerequisite/connection check and adapter --check. | Node.js 22.16+, installed AI kit and applied API/MCP settings. No token in copied setup; reconnect a real client to verify discovery. Read-only by default; separate grants. See [setup](guide/17-configure-mcp.md). |
| MCP permission grants | Optional | Script, prompting and OBS recording grants are enforced by the app; turning MCP off revokes active clients. | No settings edits, arbitrary file reads or recording deletion. Delivery commands require the recording grant when OBS controls are enabled; mode/display changes need only the control grant and never start capture. |
| Live automation feedback | Included | Status and event updates expose supported state and app/control-contract versions. | Clients need to handle connection loss, permissions and unsupported capabilities. |
| Configure through an agent | Optional | An authorised local agent can change supported settings and control prompting. | General API access is separate from the restricted Stream Deck credential. |
| Recording-data access | Optional | Authorised tools can retrieve saved-session and edit-pack information for editorial work. | Data access is not equivalent to an integrated video-editing engine. |
| Agent kit | Optional | Install the local command-line/helper kit and use its documented commands and reports. | Node.js is for the optional kit; packaged Sightline does not require a separate user Node installation. |
| Dependency checks | Included | Show whether required local components are available before offering dependent operations. | A detected runtime does not establish that an AI agent has been configured or authorised. |
| External AI edit assistance | Dependent | An editing agent can interpret takes, keeper choices, markers and timing exports. | Selecting or rendering a final edit depends on that external tool and human review. |
| Built-in generative AI/video editor | Not included | Sightline provides prompting, control and structured handover. | Script generation, synthetic narration and video rendering are external services/tools. |

## 17 · Settings, onboarding and help

Reference: [Settings](guide/07-settings.md), [Screenshot gallery](guide/settings-gallery.md) and [User guide](guide/README.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Grouped settings | Included | Top-level task groups and focused subtabs separate prompting, appearance, recording and controls. | The detailed settings guide describes the current placement of each tool. |
| Stable settings panel | Included | Eight task areas; 32 navigation homes with two additional OBS subviews. Controls and Components merge into Connections. | Approved navigation/control/sample composition is retained. Longer setup/result panels scroll centrally above a fixed footer; settings never migrate on resize. |
| Settings example preview | Included | Inline example when width permits; movable non-modal companion on narrow windows. Both follow the same draft. | Settings remains usable while the companion is open. Examples never start prompting, a microphone or a recorder; the guide diagram is manual. |
| Settings draft consistency | Included | Appearance previews; Apply persists, Save and close persists/closes, Cancel restores the last applied look. | Component installation, theme-library save/import, pairing reset, device tests and guide visibility/placement/reference saves are explicit actions. |
| Numeric controls | Included | Slider/number pairs share whole-number or five-point increments; fine readouts have at most two decimals; included in the reading workflow. | Display rounding preserves stored precision until the control is adjusted. |
| Named section navigation | Included | Sidebar search and visible button subtabs for Text, Screens, Reading aids, Head guide, add-ons and the single OBS entry. | OBS Connection, Recording control and Profile and scenes share one sidebar home. Disabled OBS/speech subviews remain unavailable. |
| Live Tools groups | Included | Prepare, Adjust and During take share saved values with Settings through separate controls. | Live changes are immediate; a short prompter uses a utility window instead of clipping the menu. |
| Contextual explanations | Included | Small question-mark pills beside options explain purpose and consequences on hover, keyboard focus or click. Both Reading aids groups have explanations for every control. | Escape closes the explanation. Help follows the selected mode and enabled components. |
| Apply, save and cancel | Included | Review changed settings, apply them and keep or cancel the dialog changes. | Some setup operations and permissions have their own explicit controls. |
| Onboarding and components | Included | First-use setup plus Getting started at the top of Settings, showing the current script, mode, text appearance and optional-tool guidance; included in the reading workflow. | Components remain optional. Opening guidance does not enable devices or integrations; changes use Apply. |
| Restore defaults | Included | Getting started > Restore defaults returns preferences to the initial setup after confirmation. | Does not uninstall add-ons or delete scripts and recording media. |
| Settings transfer | Optional | Import/export supported settings in JSON or XML, including structured pad layouts and word lists. | Secrets and sensitive opt-ins are not a way to bypass explicit permissions. |
| Foreground dialog speech | Optional | Say the exact enabled button label in an active Sightline dialog without another wake word; gold feedback confirms. | Command listening must be on. Hidden, disabled, background or ambiguous actions do not run; native OS prompts retain normal controls. |
| Remembered dialog placement | Included | App-owned Settings/help/tools, preparation, recording review, guide adjustments and user guide remember their monitor and bounds; first open follows the parent. | Removed monitors fall back to the parent work area. Native dialogs retain correct ownership and OS placement. |
| Settings access | Included | Toolbar settings control and a Settings item in the hamburger menu. | The menu remains an accessible route when toolbar icons are less obvious. |
| Grouped help | Included | Tabbed shortcuts and commands; relevant help follows enabled modes/features. | Disabled OBS features do not need to display unusable recording keys. |
| Built-in user guide | Included | Illustrated guide, settings screenshots, samples and recording acceptance walkthrough. | The shared source guide is canonical; a separate GitHub wiki is not enabled. |
| Credits and attribution | Included | Product credits and attribution grouped in About. | Third-party licence notices still accompany their relevant distributions. |
| Accessibility support | Limited | Keyboard access, readable fonts, contrast themes, contextual explanations and consistent panels. | Manual screen-reader/magnification checks remain; no full accessibility-conformance claim. |

| Guided coach marks | Optional | RC1 preview: first-use offer; rerun from Getting started or Help; Next/Back, Skip, Escape and Finish; skip disabled integrations. | Navigation only: no Apply, device activation or model download. Pause prompting and finish recording before the tour. |

## 18 · Privacy, diagnostics and review qualifications

Reference: [Privacy and accessibility policies](POLICIES.md) and [Acceptance walkthrough](guide/14-acceptance-test.md).

| Capability | Availability | Options and behaviour | Dependencies and limits |
| --- | --- | --- | --- |
| Local-first operation | Included | Scripts, settings and logs are held locally; local speech avoids a cloud recogniser. | Deepgram, document links and chosen external AI tools have their own network behaviour. |
| No required telemetry account | Included | No Sightline sign-in is required to prompt or create local take logs. | Elgato, online recognition and AI providers can have independent accounts/telemetry. |
| Local recording information | Included | Keep script snapshots, recognised timing, take choices and optional scratch audio for handover. | These files can contain personal or confidential content; manage them as production material. |
| Diagnostic logging | Optional | Debug > Status and recovery shows listening health, Restart listening and a speech-settings link. Recovery events help investigate failures. | Uses applied speech/microphone settings. Recognised-word tracing is separate and off by default. |
| Optional word tracing | Optional | Enable recognised command-word logging to investigate actual mishearings. | May include nearby speech; only enable it for the intended diagnostic period. |
| Session microphone/command/OBS diagnostics | Optional | RC15: Debug status shows actual input/processing, listening, recent resolved/missed command words/results and separate OBS states. Clear or ten-minute expiry removes recent command words. | Session-only; no new microphone/capture request, persistent command trace, support-log word inclusion or automatic upload. Ordinary script speech is not retained by this panel. |
| Recording-state honesty | Included | Confirmed stopped/recording/paused states are distinct from unknown/disconnected. | UI state cannot certify that the resulting picture/audio is usable. |
| Hardware acceptance | Limited | Walkthrough covers real camera, mic, controls, clean tracks, sync and output inspection. | Local automated tests do not replace camera/mic and physical-control testing. |
| Release and reference basis | Included | This grid describes the RC13 preview and companion 0.2.1.7 candidate, with maintained source and downloadable references; stable app 1.2.0 and published companion 0.2.0 remain distinct. | Platform/device acceptance and the listed feature limits still apply. Historical RC notes are archived separately. |
| Reviewer comparison scope | Included | Compare prompting, control, scripting, production handover, privacy and setup effort separately. | No competitor feature, price, performance ranking or endorsement is asserted here. |

## Maintaining this grid

The Markdown tables and metadata are the source for HTML, CSV and JSON. Rebuild them with
`node scripts/build-feature-grid.mjs` after editing a row. Check the guide and
the running build before changing a capability's availability. Keep the build
identifier above when this document is used as a review snapshot.

Review this matrix with all deployment documentation. Follow the
[deployment checklist](DEPLOYMENT-CHECKLIST.md), run the export check and sync
the JL page/downloads before publication. Generated copies are not edited by hand.

Reviewers should record their operating system, app/plugin versions, speech
engine, camera/microphone, recording format and tested control surfaces in
their notes. Measure recognition, latency and sync on that setup rather than
treating a feature tick as a measured result.
