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
- **ChannelSidebarCollapse** — collapses Phoenix's channel sidebar.
- **HideNitroUpsells** — hides Nitro, Shop, and Quests rows.
- **CopyIds** — adds copy-ID actions to message, user, channel, and server menus.
- **CopyMessageLink** — adds a message-menu action for jump links.
- **ViewRaw** — opens a native sheet with raw message data and a copy action.
- **ViewFullImages** — enables copy and save actions in Phoenix's avatar viewer.
- **Hide request counts** — hides friend-request and message-request counts while leaving requests visible.
- **KeywordAlerts** — notifies when another user sends a message containing a configured phrase.
- **MessageLogger** — logs edited and deleted messages locally, with an optional deleted-message hold and an in-app log page.
- **CustomFont** — selects Phoenix's Discord, system, or imported font.

## Vanta settings entry

The Phoenix edition adds **Vanta Settings** to the server-list sidebar and a shortcut beside the account controls. Its native pages cover Vanta, Plugins, Themes, Updater, Plugin Store, Backup & Restore, Message Search, and Message Log, with Privacy, Chat, Appearance, and Utility feature groups. Sunbird also provides the plugin's own settings page for multiline rules and detailed options.

This is an ongoing Phoenix port, not full feature parity yet. Features that depend on Electron, Discord's web page, React, or Webpack need Phoenix-specific implementations before they can run here. The Plugin Store page explains this distinction; Vanta's Electron plugins cannot be imported unchanged.
