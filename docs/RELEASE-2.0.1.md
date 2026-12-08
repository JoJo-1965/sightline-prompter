# Sightline Prompter 2.0.1

## Hotfix · 7 December 2026

- **Phone remote.** The remote now loads its controls after you scan the QR
  code or open the pairing link. Use Start, Pause, Next and Previous from a
  phone on the same Wi-Fi as Sightline. If Windows prompts, allow Sightline
  on private networks.
- **About Sightline.** Updates, support and credits have clearer spacing.
  The startup update checkbox has its own explanation, and the coffee
  reminder setting fits on one line at desktop and compact Settings widths.
- **Compact prompter windows.** The capture warning uses less space in
  very short windows, leaving room for the head-guide controls below it.

[Phone remote guide](guide/06-remotes-and-screens.md#the-phone-remote) ·
[2.0.0 release notes](RELEASE-2.0.0.md)

## RC1 · 7 December 2026

The phone remote now loads its buttons when you open the link from the
pairing QR code. Sightline serves the bundled JavaScript module the browser
needs. The pairing key is still required to open the remote, read the
prompter state and send commands.

For the Windows acceptance check, run the RC with its separate profile.
Open **Settings › Connections › Phone remote**, enable it and select
**Apply**. Scan the QR code from a phone on the same Wi-Fi. Tap **Start**,
**Pause**, **Next** and **Previous** and check that the phone and prompter
agree after each action.
