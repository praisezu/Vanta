# Vanta for Discord Phoenix

This is Vanta's Phoenix edition. Phoenix is a native client, so Vanta's existing Electron injector cannot load there. This edition runs as a Sunbird plugin and ports Vanta features onto Phoenix's plugin API.

## Install

1. Install Sunbird for Discord Phoenix and launch Phoenix through Sunbird.
2. In **Settings → Sunbird**, choose **Install plugin from file**.
3. Select `phoenix/Vanta.js` from the Vanta source folder or release archive, then enable **Vanta**.
4. Open Vanta's plugin settings to choose which features to turn on.

Vanta requests the Discord API interception permission because some features adjust outgoing Discord requests. Sunbird shows that permission when the plugin is installed.

## Ported features

- **ClearURLs** — strips common tracking parameters from links you send; accepts extra parameter names.
- **TextReplace** — applies literal or regular-expression rules; can leave code spans unchanged.
- **SmartPunctuation** — expands common ASCII shortcuts to typographic punctuation.
- **AutoCapitalize** — capitalizes single-line message starts, with optional periods.
- **SafeMentions** — filters accidental `@everyone`, `@here`, and role pings.
- **SuppressEmbeds** — suppresses link previews in sent messages.
- **NoReplyMention** — prevents reply notifications from pinging the original author.
- **SilentTyping** — blocks typing indicator requests.
- **NoTrack** — blocks Discord's `science` and `metrics` analytics endpoints.
- **Vantablack** — applies Vanta's near-black and violet palette.

This is the start of the Phoenix port, not the full Vanta feature set. Features that depend on Electron, Discord's web page, React, or Webpack need Phoenix-specific implementations before they can run here. The current port does not include Vanta's Electron settings, plugin store, imported Vanta plugins, or every built-in plugin.
