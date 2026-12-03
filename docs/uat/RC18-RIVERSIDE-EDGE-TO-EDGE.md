# RC18 Riverside edge-to-edge preview

**Accepted on 3 December 2026.** Joanne confirmed that Riverside cameras
stayed visible in both maximise and fullscreen and the bright border was gone.
This result covers the live camera preview on her Windows setup. Keep the
edge-to-edge fix for release and retain the inset build for fallback.

Open Riverside with its camera preview visible. Close any other Sightline
window and run **Launch Riverside Edge-to-Edge Preview.cmd**. About shows
version 1.3.0-rc.18.

1. Maximise Sightline and watch the cameras for 30 seconds. The window should
   reach the edges of the usable desktop without the bright strip.
2. Restore the window and repeat in fullscreen with F11. Check the camera
   preview, the outer border and the readability of the text and controls.
3. If either mode turns the cameras black, switch back to the inset preview
   and note which mode failed.

Windows native window opacity is 99.6% in the two expanded modes and returns
to 100% in normal mode. The Background slider still controls script backing.
