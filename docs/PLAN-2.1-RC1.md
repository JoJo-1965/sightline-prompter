# Sightline v2.1 RC1 roadmap

**Draft scope for the next milestone.** RC17 is in v2 release acceptance.
Use the same priority numbers and value bands as the
[main roadmap](../ROADMAP.md#roadmap-highlights). The two tracks can proceed
in parallel. Fix any reproducible v2 blocker on the v2 release line and carry
the fix forward to v2.1. Base the first v2.1 candidate on the accepted v2 build.

**First candidate outcome.** Prepare the room, framing and sound for a local
recording in one workflow. After Finish, Sightline can prepare a local audio
review for the editor if the operator has opted in. Use repeatable Voice and
recorder cases to verify both ends of the workflow.

| Sequence | Existing priority | Value and size | Scope | Evidence to move on |
| --- | --- | --- | --- | --- |
| Before the RC1 build | V2 release acceptance | UAT | Run the short Voice, OBS, microphone, display and controller checks. Resolve reproducible blockers and establish the v2 baseline. | Short real recording with the expected takes and output files. Use the existing production evidence for full sessions. |
| 1 | **1 · Voice and commands** | ★★★ / S for this slice | Add a small recorded regression set for Next section, Retake and Finish. Capture a fresh repro if a case lacks usable audio and compare the intended action with what the recogniser does. | Known examples replay through the recogniser. Check action, section and timing, and check that ordinary script speech does not start or stop the recorder. |
| 2 | **2 · Match takes to files** | Dependency | Reuse the existing recording associations for the automation trigger and test late Stop, restart and uncertain continuity. | Analysis starts for the finished session with its own finalised scratch audio and take log. A late event cannot point it at the next session. |
| 3 | **RC1 prep · Local recording readiness** | ★★★ / M | Capture a 15-second empty-room clip alongside the existing room noise, voice, head position and test recording steps. | Review the clip from the selected source and confirm that the edit pack identifies it as the background plate for that setup. |
| 4 | **3 · Edit-pack timings** | ★★★ / M | Add opt-in local analysis after Finish. Reuse the existing worker, comparisons and exports, and expose progress and recovery through Recording review. | A normal take and a false start produce separate comparisons. Timing, command ranges and any missing-word suggestions remain reviewable. Check the exported timing source and original live evidence. |
| Next candidate | **4 · Measured sync** | ★★★ / M | Plan per-file visual sync review around the existing audio offset. Let the editor record which clap or flash was verified in each master. | Main and clean-camera files have separate offsets. Picture sync remains unverified until someone checks a visible cue in that file. |
| Design in parallel | **5 · Accessible command training** | ★★★ / L for the full workflow | Mock a rerunnable Voice setup exercise with a wake word and a few core commands. Carry the first buildable slice into the next candidate after review. | The exercise supports repeat, skip and cancel, tests fresh utterances and lets the operator accept a local correction explicitly. Practice does not operate OBS. |
| After higher-value work | **6–7 · MCP and diagnostics** | ★★ / S–M | Extend client examples or diagnostics where actual acceptance testing reveals a gap. | Existing clients, permissions, profiles and tools continue to work. |
| Later | **8–9 · Demo capture and Demo mode** | ★★ / M then L | Prove separate OBS screen and camera files, named steps and a two-pass handover before building editable mouse effects, zooms and key overlays. | One real product demo produces both masters and an edit that can be revised without recording again. |

Rust/Tauri and licensing remain separate research topics. See the
[longer-term roadmap](../ROADMAP.md#longer-term-exploration-platform-and-commercial-model).

## Local recording setup

Extend the existing [Prepare to record workflow](guide/16-prepare-to-record.md).
Record **15 seconds of clean empty-room video** as a separate background plate
for the assembler. Use the camera framing, crop, exposure and lighting intended
for the performance.

1. Select the camera or clean OBS scene that matches the recording. Start a
   short countdown so there is time to step out of frame before capture starts.
   Stay out of frame while Sightline records 15 seconds, then play the clip back
   and retake it if needed.
2. Run the quiet room-noise check. Return to the marked position, align your
   head and eyes with the shared guide, and run the voice check using the
   production microphone. Keep the room and voice measurements distinct.
3. Review the existing short picture and sound test, then save the recording
   reference with the accepted background clip, head position, audio baseline
   and test result.

Capture from the selected clean feed, free of prompter text and guide overlays.
Keep the clip local and tied to that setup. A deliberate edit-pack export
includes the accepted clip as a separate media file and identifies it as the
background plate with its duration and source. The assembler can locate it
through the pack even if transcription was skipped. The production recorder
starts through its usual controls. If the camera, scene, crop or lighting
changes, prompt for a fresh clip. Show when a reference is missing, skipped
or needs a refresh. Cancelling a retry keeps the last accepted clip.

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
2. Capture a background plate on the actual camera. Play it back and verify
   15 seconds of clean empty-room footage with the intended crop and lighting.
   Check the room noise, voice level, head position and separate test clip.
   Restore the setup after a break, change the source or crop, and verify the
   refresh prompt. Confirm that capture leaves the production recorder stopped.
3. Run one short physical OBS session with a false start and a complete take.
   Pause, resume, finish, and start a second recording. Confirm one review for
   each opted-in finished session, with the correct file and take identities.
4. Check queued, running, complete, cancelled and unavailable states. Cover a
   missing model, an external recorder restart, and a new recording while
   analysis is running. Confirm the previous review remains usable and that
   manual transcription and timed-transcript import still work.
5. Verify export with a known recording. Open the background plate from the
   edit pack and check that its role, duration and source are clear. Compare
   the transcript and timing warnings against the audio. Check that all nine
   slots, saved settings and controller assignments carry forward. Update help,
   samples and the feature reference when the candidate has passed the checks.

References for the work are the [v2 recording retest](uat/1.3.0-RC15.md),
[recorded Voice review](uat/VOICE-RELIABILITY-2026-11-12.md),
[existing Recording review guide](guide/19-post-record-review.md), and
[Voice training design](design/VOICE-TRAINING-ONBOARDING.md).
