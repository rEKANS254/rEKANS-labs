# PK Music Player README

PK Music Player is an Android music player published by rEKANS Labs. It plays
audio files stored locally on the device and includes playlist management,
playback controls and a user-confirmed update checker.

## Current release

| Item | Value |
|---|---|
| App name | PK Music Player |
| Version | 2.0.1 |
| Version code | 8 |
| Package | `com.rekans.pk` |
| Platform | Android |
| Minimum Android | 6.0 (API 23) |
| Target Android | 14 (API 34) |
| Built with | Android SDK 36 |
| APK size | 3,840,636 bytes (approximately 3.8 MB) |

## What it does

The app reads music already present on the device and provides a local library
experience. It does not stream music from a remote service and does not require
an account.

## Features

- Browse and play local audio files.
- Create and manage playlists and favourites.
- Playback queue with shuffle and repeat modes.
- Album artwork from the device media library.
- Built-in equalizer.
- Sleep timer.
- Search across the music library.
- Mini player and media notification with playback controls.
- Checks GitHub Releases for newer versions.

## Permissions

| Permission | Why it is used |
|---|---|
| `READ_MEDIA_AUDIO` / `READ_EXTERNAL_STORAGE` | Find and read local music files. `READ_EXTERNAL_STORAGE` is limited to older Android versions. |
| `POST_NOTIFICATIONS` and foreground service | Show the playback notification and keep local audio playing in the background. |
| `INTERNET` and `ACCESS_NETWORK_STATE` | Check GitHub Releases for app updates. |
| `REQUEST_INSTALL_PACKAGES` | Used only when you choose to install a verified update. Android still displays its own install confirmation. |

## Updates

The app checks the GitHub Releases API for the `rEKANS254/pK--music-player`
project, at most about once every six hours in the background. Opening **App
Update** from the menu can force a check, but repeated checks within 30 seconds
reuse the cached result.

When a newer version is found:

1. The app shows the new version and release notes.
2. You choose whether to download it.
3. The APK checksum is verified before installation is offered.
4. Android’s package installer asks you to confirm the install.

No silent or automatic installation is performed. Android may require
**Settings → Apps → PK Music Player → Install unknown apps → Allow** before the
user-confirmed install can proceed.

## Download and verification

- Detail page: <https://rekans254.github.io/rEKANS-labs/apps/pk-music-player.html>
- APK: <https://rekans254.github.io/rEKANS-labs/apps/downloads/pk-music-player-v2.0.1.apk>

### SHA-256 checksum

```text
07bec56507b7f1368d37b82f525a561b7cf5da9e222ce948490b28ff749a31f8
```

### Release signer certificate SHA-256 digest

```text
3d79c5954abe85f68488dcf4b9fa5f6e3b2bf8a8e29a7311c08f8ddecb69982d
```

Verify both values before installing an APK from outside the Play Store.

## Installation

1. Download the APK to your Android device.
2. Open the downloaded file.
3. If Android asks, allow installation from that source.
4. Review the installation prompt and install the app.

A release-signed APK cannot be installed over a debug-signed build because the
signing certificates differ. Use a clean install if you are moving from a debug
build.

## Privacy

- Music playback is local to the device.
- No analytics, tracking or advertising SDK is included.
- Internet access is used only for update checks.
- The app does not collect or upload your music library.

## Website files

- Catalogue entry: `apps/apps.json`
- Detail page: `apps/pk-music-player.html`
- APK: `apps/downloads/pk-music-player-v2.0.1.apk`
- Icon: `apps/icons/pk-music-player.png`
- Sitemap entry: `sitemap.xml`

The homepage renders the app card from `apps/apps.json`; application details are
not hardcoded in `index.html`.
