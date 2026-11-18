# Sightline v2.1 RC1 roadmap

**Draft scope for the next milestone.** RC17 is in v2 release acceptance.
Use the same priority numbers and value bands as the
[main roadmap](../ROADMAP.md#roadmap-highlights). The two tracks can proceed
in parallel. Fix any reproducible v2 blocker on the v2 release line and carry
the fix forward to v2.1. Base the first v2.1 candidate on the accepted v2 build.

**First candidate outcome.** Finish a recording and have Sightline prepare a
local audio review for the editor, when the operator has opted in. Start by
making the known Voice and recorder cases repeatable so the new workflow can
be measured against them.

| Sequence | Existing priority | Value and size | Scope | Evidence to move on |
| --- | --- | --- | --- | --- |
| Before the RC1 build | V2 release acceptance | UAT | Run the short Voice, OBS, microphone, display and controller checks. Resolve reproducible blockers and establish the v2 baseline. | Short real recording with the expected takes and output files. Use the existing production evidence for full sessions. |
| 1 | **1 · Voice and commands** | ★★★ / S for this slice | Add a small recorded regression set for Next section, Retake and Finish. Capture a fresh repro if a case lacks usable audio and compare the intended action with what the recogniser does. | Known examples replay through the recogniser. Check action, section and timing, and check that ordinary script speech does not start or stop the recorder. |
| 2 | **2 · Match takes to files** | Dependency | Reuse the existing recording associations for the automation trigger and test late Stop, restart and uncertain continuity. | Analysis starts for the finished session with its own finalised scratch audio and take log. A late event cannot point it at the next session. |
| 3 | **3 · Edit-pack timings** | ★★★ / M | Add opt-in local analysis after Finish. Reuse the existing worker, comparisons and exports, and expose progress and recovery through Recording review. | A normal take and a false start produce separate comparisons. Timing, command ranges and any missing-word suggestions remain reviewable. Check the exported timing source and original live evidence. |
| Next candidate | **4 · Measured sync** | ★★★ / M | Plan per-file visual sync review around the existing audio offset. Let the editor record which clap or flash was verified in each master. | Main and clean-camera files have separate offsets. Picture sync remains unverified until someone checks a visible cue in that file. |
| Design in parallel | **5 · Accessible command training** | ★★★ / L for the full workflow | Mock a rerunnable Voice setup exercise with a wake word and a few core commands. Carry the first buildable slice into the next candidate after review. | The exercise supports repeat, skip and cancel, tests fresh utterances and lets the operator accept a local correction explicitly. Practice does not operate OBS. |
| After higher-value work | **6–7 · MCP and diagnostics** | ★★ / S–M | Extend client examples or diagnostics where actual acceptance testing reveals a gap. | Existing clients, permissions, profiles and tools continue to work. |
| Later | **8–9 · Demo capture and Demo mode** | ★★ / M then L | Prove separate OBS screen and camera files, named steps and a two-pass handover before building editable mouse effects, zooms and key overlays. | One real product demo produces both masters and an edit that can be revised without recording again. |

Rust/Tauri and licensing remain separate research topics. See the
[longer-term roadmap](../ROADMAP.md#longer-term-exploration-platform-and-commercial-model).

## RC1 recording review scope

- Add an off-by-default option to run local analysis after a session finishes.
  Start with sessions that already have a completed Sightline scratch track
  and an installed local transcription runtime and model. Use the existing
  setup and manual review for any other source.
- Queue once per finished session and use the recorded session's own file and
  time reference. A pause, retake, unconfirmed stop or recorder disconnect
  does not start analysis. A missing source or runtime leaves an actionable
  status in Recording review.
- Keep prompting responsive. Cancel or yield to a new recording, allow a
  manual retry, and retain the last complete review if a job fails. Write new
  evidence only when the job finishes and the source still matches the session.
- Retain recorder masters, saved scripts, original take logs, keepers and live
  timings. Use recorded-audio timings in reviewed exports with their origin
  and uncertainty. Keep candidate omissions and command ranges available for
  listening and confirmation by the editor.

## RC1 acceptance

1. Replay a representative set of known Voice cases. Use the Frimley logs
   for Retake and the slot-04 evidence for repeated openings, late live
   timings, section commands and possible misreads. Treat those misreads as
   listening cases until reviewed.
2. Run one short physical OBS session with a false start and a complete take.
   Pause, resume, finish, and start a second recording. Confirm one review for
   each opted-in finished session, with the correct file and take identities.
3. Check queued, running, complete, cancelled and unavailable states. Cover a
   missing model, an external recorder restart, and a new recording while
   analysis is running. Confirm the previous review remains usable and that
   manual transcription and timed-transcript import still work.
4. Verify export with a known recording. Compare the transcript and timing
   warnings against the audio. Check that all nine slots, saved settings and
   controller assignments carry forward. Update help, samples and the feature
   reference when the candidate has passed the relevant checks.

References for the work are the [v2 recording retest](uat/1.3.0-RC15.md),
[recorded Voice review](uat/VOICE-RELIABILITY-2026-11-12.md),
[existing Recording review guide](guide/19-post-record-review.md), and
[Voice training design](design/VOICE-TRAINING-ONBOARDING.md).
