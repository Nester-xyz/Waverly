# Waverly — modern DeSo companion extension

Waverly is a Manifest V3 Chrome extension for lightweight DeSo discovery. The rebuilt popup is a vertical, dark-first companion UI designed for narrow extension widths instead of the old wide embedded workflow.

## What works now

- Read-only DeSo profile lookup through `node.deso.org`.
- Recent post previews for a configured DeSo profile.
- Quick links into Focus, Diamond, or Openfund.
- Active-tab scanning for DeSo links via a small content script.
- Local settings for preferred DeSo app and default profile.
- Install welcome page and MV3 background service worker.

## Install dependencies

```bash
yarn install
```

## Development

```bash
yarn watch
```

## Build the extension

```bash
yarn build
```

The production extension is emitted to `dist/`.

## Load in Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this repository's `dist/` directory after running `yarn build`.

## Modernization summary

- Replaced the old iframe/embed-centered workflow with a native popup experience.
- Kept the extension on Manifest V3 with an explicit popup, service worker, and content script.
- Moved DeSo reads into a small API service with error handling.
- Added settings and app-link modules so Focus, Diamond, Openfund, and future apps can be configured cleanly.
- Removed unsafe transaction-signing behavior from the background worker; auth/write actions should be rebuilt around a current DeSo Identity integration before being re-enabled.

## Planned next steps

- Connect a current DeSo Identity auth flow without storing private keys or seed phrases.
- Add signed actions such as diamonds, likes, posting, and cross-posting after auth is in place.
- Add notification and portable-message modules.
- Expand content-script detection for richer profile and post context.
