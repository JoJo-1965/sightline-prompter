# RC18 Riverside inset preview

Joanne confirmed that Riverside cameras stayed visible in both maximise and
fullscreen. The exposed edge appeared as a bright border. Keep this preview
as a fallback for the accepted edge-to-edge fix.

Local experiment, 3 December 2026. About retains 1.3.0-rc.18; launch this
preview with its dedicated launcher, not the original RC18 launcher.

1. Close the original Sightline before the Riverside test so two overlays and
   their microphone/controller connections do not interfere.
2. Open Riverside with its camera preview visible, then launch the inset build.
3. Maximise Sightline. Confirm a narrow gap on every edge and watch the camera
   for at least 30 seconds. Restore and repeat in fullscreen (F11).
4. Toggle each mode twice, confirming the original window size returns. Check
   that the text, toolbar and Page mode remain usable.
5. Select the actual prompter monitor and repeat, including a display/scaling
   change if practical. The gap should remain after geometry recalculation.
6. Make a disposable Riverside recording to check preview and recorded output
   separately. Record browser, monitor scaling and which modes passed or failed.

Expect two logical pixels on each edge on Windows in maximise, fullscreen
and selected-monitor placement.
