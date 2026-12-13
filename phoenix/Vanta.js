// @description Vanta features for Discord Phoenix through Sunbird.
// @version 0.6.9.1
// @author Vanta
// @platform desktop
// @permissions discord, gateway
// @enabled false

let settings;
settings = phoenix.settings.define({
  clearUrls: {
    type: "switch",
    title: "ClearURLs",
    description: "Remove common tracking parameters from links you send.",
    default: true,
    onChange: installHooks,
  },
  extraParams: {
    type: "text",
    title: "Extra tracking parameters",
    description: "Comma separated parameter names to remove, such as ref, source.",
    default: "",
    onChange: installHooks,
  },
  textReplace: {
    type: "switch",
    title: "TextReplace",
    description: "Apply your replacement rules to messages you send.",
    default: false,
    onChange: installHooks,
  },
  replaceRules: {
    type: "text",
    title: "TextReplace rules",
    description: "One rule per line: find -> replace. Use /pattern/flags for regular expressions.",
    multiline: true,
    default: "teh -> the\n:shrug: -> ¯\\_(ツ)_/¯",
    onChange: installHooks,
  },
  skipCode: {
    type: "switch",
    title: "Skip code spans",
    description: "TextReplace and SmartPunctuation leave inline and fenced code unchanged.",
    default: true,
    onChange: installHooks,
  },
  smartPunctuation: {
    type: "switch",
    title: "SmartPunctuation",
    description: "Convert common punctuation shortcuts to typographic characters.",
    default: false,
    onChange: installHooks,
  },
  autoCapitalize: {
    type: "switch",
    title: "AutoCapitalize",
    description: "Capitalize the first letter of a message you send.",
    default: false,
    onChange: installHooks,
  },
  addPeriod: {
    type: "switch",
    title: "Add a full stop",
    description: "Add a period to single-line messages that end with a letter.",
    default: false,
    onChange: installHooks,
  },
  safeMentions: {
    type: "switch",
    title: "SafeMentions",
    description: "Prevent accidental @everyone, @here, and role pings.",
    default: false,
    onChange: installHooks,
  },
  blockEveryone: {
    type: "switch",
    title: "Block @everyone and @here",
    default: true,
    onChange: installHooks,
  },
  blockRoles: {
    type: "switch",
    title: "Block role mentions",
    default: false,
    onChange: installHooks,
  },
  suppressEmbeds: {
    type: "switch",
    title: "SuppressEmbeds",
    description: "Send link messages without Discord's embed previews.",
    default: false,
    onChange: installHooks,
  },
  noReplyMention: {
    type: "switch",
    title: "NoReplyMention",
    description: "Do not ping the author when you reply to a message.",
    default: false,
    onChange: installHooks,
  },
  silentTyping: {
    type: "switch",
    title: "SilentTyping",
    description: "Block typing indicator requests from this client.",
    default: false,
    onChange: installHooks,
  },
  noTrack: {
    type: "switch",
    title: "NoTrack",
    description: "Block Discord analytics requests to its science and metrics endpoints.",
    default: true,
    onChange: installHooks,
  },
  vantablack: {
    type: "switch",
    title: "Vantablack",
    description: "Use Vanta's near-black background and violet accent colors.",
    default: false,
    onChange: installHooks,
  },
  collapseChannels: {
    type: "switch",
    title: "ChannelSidebarCollapse",
    description: "Collapse the channel list to the server rail.",
    default: false,
    onChange: installHooks,
  },
  hideUpsells: {
    type: "switch",
    title: "HideNitroUpsells",
    description: "Hide Nitro, Shop, and Quests rows in the DM list.",
    default: false,
    onChange: installHooks,
  },
  copyIds: {
    type: "switch",
    title: "CopyIds",
    description: "Add copy-ID actions to user, channel, server, and message menus.",
    default: true,
    onChange: installHooks,
  },
  copyMessageLink: {
    type: "switch",
    title: "CopyMessageLink",
    description: "Add a native message-menu action to copy a jump link.",
    default: true,
    onChange: installHooks,
  },
  viewRaw: {
    type: "switch",
    title: "ViewRaw",
    description: "Add a message-menu action to inspect the raw message data and copy its text.",
    default: false,
    onChange: installHooks,
  },
  unlockAvatarViewer: {
    type: "switch",
    title: "ViewFullImages",
    description: "Allow Phoenix's avatar viewer to copy and save opened avatars.",
    default: false,
    onChange: installHooks,
  },
  hideFriendRequests: {
    type: "switch",
    title: "Hide friend-request count",
    description: "Hide the count while keeping friend requests listed.",
    default: false,
    onChange: installHooks,
  },
  hideMessageRequests: {
    type: "switch",
    title: "Hide message-request count",
    description: "Hide the count while keeping message requests listed.",
    default: false,
    onChange: installHooks,
  },
  keywordAlerts: {
    type: "switch",
    title: "KeywordAlerts",
    description: "Notify when a new message contains one of your keywords.",
    default: false,
    onChange: installHooks,
  },
  keywords: {
    type: "text",
    title: "Alert keywords",
    description: "One phrase per line. Matching ignores letter case.",
    multiline: true,
    default: "",
    onChange: installHooks,
  },
  messageLogger: {
    type: "switch",
    title: "MessageLogger",
    description: "Keep a local log of edited and deleted messages.",
    default: false,
    onChange: installHooks,
  },
  keepDeleted: {
    type: "switch",
    title: "Keep deleted messages in chat",
    description: "Prevent Phoenix from removing deleted messages during this session.",
    default: true,
    onChange: installHooks,
  },
  maxLog: {
    type: "number",
    title: "Maximum log entries",
    description: "Oldest entries are removed when the local log reaches this size.",
    default: 500,
    onChange: installHooks,
  },
  font: {
    type: "select",
    title: "CustomFont",
    description: "Use Phoenix's Discord font, system font, or imported font.",
    options: [
      { value: "discord", label: "Discord" },
      { value: "system", label: "System" },
      { value: "imported", label: "Imported" },
    ],
    default: "discord",
    onChange: installHooks,
  },
  searchQuery: {
    type: "text",
    title: "Search the local message log",
    description: "Enter text here, then open Vanta Settings → Message Search.",
    default: "",
  },
  restoreJson: {
    type: "text",
    title: "Restore a Vanta settings backup",
    description: "Paste a Vanta Phoenix backup JSON here. Switches and font selection are restored; text fields can be copied from the backup manually.",
    multiline: true,
    default: "",
    onChange: importBackup,
  },
});

const TRACKER_KEYS = [
  /^utm_/i, /^fbclid$/i, /^gclid$/i, /^dclid$/i, /^msclkid$/i,
  /^mc_(eid|cid)$/i, /^igshid$/i, /^igsh$/i, /^si$/i, /^ref_src$/i,
  /^ref_url$/i, /^s$/i, /^t$/i, /^_hsenc$/i, /^_hsmi$/i, /^yclid$/i,
  /^twclid$/i, /^feature$/i, /^pp$/i, /^spm$/i, /^share_id$/i, /^__s$/i,
];
const SHORT_PARAM_HOSTS = /(^|\.)(twitter\.com|x\.com|youtube\.com|youtu\.be|spotify\.com|instagram\.com|tiktok\.com)$/i;

function decodeParamName(raw) {
  try { return decodeURIComponent(raw.replace(/\+/g, " ")); }
  catch { return raw; }
}

function cleanUrl(raw, extraParams) {
  const match = raw.match(/^(https?:\/\/[^/?#]+)([^?#]*)(\?[^#]*)?(#.*)?$/i);
  if (!match || !match[3]) return raw;

  const host = match[1].slice(match[1].indexOf("://") + 3).toLowerCase();
  const shortParamsAllowed = SHORT_PARAM_HOSTS.test(host);
  const parts = match[3].slice(1).split("&");
  let changed = false;
  const kept = parts.filter(part => {
    const rawKey = part.split("=", 1)[0];
    const key = decodeParamName(rawKey);
    const lower = key.toLowerCase();
    const isShort = /^(s|t|si|feature|pp)$/.test(lower);
    if (isShort && !shortParamsAllowed) return true;
    if (lower === "t" && /(^|\.)youtu(be\.com|\.be)$/.test(host)) return true;
    const remove = extraParams.some(p => p.toLowerCase() === lower) || TRACKER_KEYS.some(pattern => pattern.test(key));
    if (remove) changed = true;
    return !remove;
  });

  if (!changed) return raw;
  const query = kept.length ? `?${kept.join("&")}` : "";
  return `${match[1]}${match[2]}${query}${match[4] || ""}`;
}

function cleanText(text) {
  const extraParams = String(settings.extraParams || "").split(",").map(value => value.trim()).filter(Boolean);
  return text.replace(/https?:\/\/[^\s<>()]+/gi, url => cleanUrl(url, extraParams));
}

function outsideCode(text, transform) {
  if (!settings.skipCode) return transform(text);
  return text.split(/(```[\s\S]*?```|`[^`\n]*`)/g).map((part, i) => i % 2 ? part : transform(part)).join("");
}

function applyTextReplace(text) {
  const rules = [];
  for (const line of String(settings.replaceRules || "").split("\n")) {
    const split = line.indexOf(" -> ");
    if (split < 1) continue;
    const find = line.slice(0, split);
    const replacement = line.slice(split + 4).replace(/\\n/g, "\n");
    const regex = find.match(/^\/(.+)\/([a-z]*)$/i);
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    try {
      const pattern = regex
        ? new RegExp(regex[1], regex[2].includes("g") ? regex[2] : regex[2] + "g")
        : new RegExp(/^\w+$/.test(find) ? `\\b${escaped}\\b` : escaped, "g");
      rules.push([pattern, regex ? replacement : replacement.replace(/\$/g, "$$$$")]);
    } catch { /* Ignore an invalid user rule without interrupting message sending. */ }
  }
  return outsideCode(text, plain => rules.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), plain));
}

function transformMessage(text, newMessage) {
  let result = text;
  if (settings.clearUrls) result = cleanText(result);
  if (settings.textReplace) result = applyTextReplace(result);
  if (settings.smartPunctuation) {
    result = outsideCode(result, plain => plain
      .replace(/(^|[^-])--(?!-)/g, "$1—")
      .replace(/\.\.\.(?!\.)/g, "…")
      .replace(/->/g, "→")
      .replace(/<-(?!>)/g, "←")
      .replace(/=>/g, "⇒"));
  }
  if (newMessage && settings.autoCapitalize && result && !/^(https?:\/\/|<|`|\/|:|!|>)/.test(result)) {
    result = result.replace(/^\p{Ll}/u, character => character.toUpperCase());
    if (settings.addPeriod && /\p{L}$/u.test(result) && !result.includes("\n")) result += ".";
  }
  return result;
}

const removers = [];
let themeApplied = false;
let collapseChannelsRemover = null;
let hiddenUpsellRemovers = [];
let hiddenCountRemovers = [];
let avatarViewerRemover = null;
let copyIdRemovers = [];
let messageAccessoryRemover = null;
let openPageHandle = null;
let appliedFont = null;
const messageCache = new Map();
const deletedMessages = new Set();
const editHistory = new Map();
let messageLog = phoenix.storage.get("messageLogger") || [];
if (!Array.isArray(messageLog)) messageLog = [];
let currentUserId = null;

function saveMessageLog(entry) {
  messageLog.unshift({ ...entry, at: new Date().toISOString() });
  const max = Math.max(10, Number(settings.maxLog) || 500);
  if (messageLog.length > max) messageLog.length = max;
  phoenix.storage.set("messageLogger", messageLog);
}

function importBackup(raw) {
  if (!raw?.trim()) return;
  try {
    const backup = JSON.parse(raw);
    if (backup?.format !== "vanta-phoenix-settings-v1" || !backup.settings || typeof backup.settings !== "object") {
      phoenix.ui.toast("That isn't a Vanta Phoenix settings backup");
      return;
    }
    const switches = ["clearUrls", "textReplace", "skipCode", "smartPunctuation", "autoCapitalize", "addPeriod", "safeMentions", "blockEveryone", "blockRoles", "suppressEmbeds", "noReplyMention", "silentTyping", "noTrack", "vantablack", "collapseChannels", "hideUpsells", "copyIds", "copyMessageLink", "viewRaw", "unlockAvatarViewer", "hideFriendRequests", "hideMessageRequests", "keywordAlerts", "messageLogger", "keepDeleted"];
    for (const key of switches) if (typeof backup.settings[key] === "boolean") settings[key] = backup.settings[key];
    if (["discord", "system", "imported"].includes(backup.settings.font)) settings.font = backup.settings.font;
    installHooks();
    phoenix.ui.toast("Vanta switches restored; re-enter text settings from the backup");
  } catch {
    phoenix.ui.toast("Couldn't read that Vanta settings backup");
  }
}

function messageKey(channelId, messageId) { return `${channelId}:${messageId}`; }

function setupMessageFeatures() {
  if (phoenix.gateway.ready) {
    phoenix.on(phoenix.gateway.ready, payload => { currentUserId = payload.user?.id || null; });
  }
  phoenix.discord.me().then(user => { currentUserId = user?.id || currentUserId; }).catch(() => {});

  if (phoenix.gateway.messageCreate) {
    phoenix.on(phoenix.gateway.messageCreate, message => {
      if (settings.messageLogger || settings.keywordAlerts) {
        const key = messageKey(message.channel_id, message.id);
        messageCache.set(key, message);
        if (messageCache.size > 3000) messageCache.delete(messageCache.keys().next().value);
      }
      if (!settings.keywordAlerts || !message.content || message.author?.bot || message.author?.id === currentUserId) return;
      const words = String(settings.keywords || "").split("\n").map(value => value.trim()).filter(Boolean);
      const match = words.find(word => message.content.toLowerCase().includes(word.toLowerCase()));
      if (match) phoenix.ui.notify({ title: `Vanta keyword: ${match}`, body: message.content.slice(0, 180) });
    });
  }

  if (phoenix.gateway.messageUpdate) {
    phoenix.on(phoenix.gateway.messageUpdate, message => {
      if (!settings.messageLogger) return;
      const key = messageKey(message.channel_id, message.id);
      const previous = messageCache.get(key);
      if (previous && previous.content !== message.content) {
        const edits = editHistory.get(key) || [];
        edits.unshift(previous.content || "(empty)");
        if (edits.length > 10) edits.length = 10;
        editHistory.set(key, edits);
        saveMessageLog({ kind: "edited", messageId: message.id, channelId: message.channel_id,
          author: previous.author?.global_name || previous.author?.username || "Unknown",
          before: previous.content, after: message.content });
        messageAccessoryRemover?.update?.(message.id);
      }
      messageCache.set(key, message);
    });
  }

  if (phoenix.gateway.messageDelete) {
    phoenix.hook(phoenix.gateway.messageDelete, {
      before(payload) {
        if (!settings.messageLogger) return;
        const key = messageKey(payload.channel_id, payload.id);
        const message = messageCache.get(key);
        if (!message) return;
        if (message.author?.id !== currentUserId && !(message.flags & (1 << 6))) {
          saveMessageLog({ kind: "deleted", messageId: payload.id, channelId: payload.channel_id,
            author: message.author?.global_name || message.author?.username || "Unknown",
            content: message.content || "(attachment or empty message)" });
          deletedMessages.add(key);
          messageAccessoryRemover?.update?.(payload.id);
        }
        if (settings.keepDeleted && deletedMessages.has(key)) return false;
      },
    });
  }

  if (phoenix.gateway.messageDeleteBulk) {
    phoenix.hook(phoenix.gateway.messageDeleteBulk, {
      before(payload) {
        if (!settings.messageLogger) return;
        const pass = [];
        for (const id of payload.ids || []) {
          const key = messageKey(payload.channel_id, id);
          const message = messageCache.get(key);
          if (message && message.author?.id !== currentUserId && !(message.flags & (1 << 6))) {
            saveMessageLog({ kind: "deleted", messageId: id, channelId: payload.channel_id,
              author: message.author?.global_name || message.author?.username || "Unknown",
              content: message.content || "(attachment or empty message)" });
            deletedMessages.add(key);
            messageAccessoryRemover?.update?.(id);
          }
          if (!settings.keepDeleted || !deletedMessages.has(key)) pass.push(id);
        }
        if (pass.length === payload.ids.length) return;
        if (!pass.length) return false;
        return { ...payload, ids: pass };
      },
    });
  }
}

function installCopyIdActions() {
  while (copyIdRemovers.length) copyIdRemovers.pop()();
  const copy = (id, type) => { phoenix.copy(id); phoenix.ui.toast(`Copied ${type} ID`); };
  if (settings.copyIds && phoenix.ui.addMenuAction) {
    copyIdRemovers.push(phoenix.ui.addMenuAction({ target: "user", label: "Copy user ID", onPress: ctx => copy(ctx.id, "user") }));
    copyIdRemovers.push(phoenix.ui.addMenuAction({ target: "channel", label: "Copy channel ID", onPress: ctx => copy(ctx.id, "channel") }));
    copyIdRemovers.push(phoenix.ui.addMenuAction({ target: "guild", label: "Copy server ID", onPress: ctx => copy(ctx.id, "server") }));
  }
  if (settings.copyIds && phoenix.ui.addMessageAction) {
    copyIdRemovers.push(phoenix.ui.addMessageAction({ label: "Copy message ID", onPress: ctx => copy(ctx.messageId, "message") }));
  }
  if (settings.copyMessageLink && phoenix.ui.addMessageAction) {
    copyIdRemovers.push(phoenix.ui.addMessageAction({ label: "Copy message link", onPress: ctx => {
      const guildId = ctx.message?.guild_id || "@me";
      const channelId = ctx.channelId || ctx.message?.channel_id;
      if (channelId) { phoenix.copy(`https://discord.com/channels/${guildId}/${channelId}/${ctx.messageId}`); phoenix.ui.toast("Copied message link"); }
    } }));
  }
  if (settings.viewRaw && phoenix.ui.addMessageAction) {
    copyIdRemovers.push(phoenix.ui.addMessageAction({ label: "View raw message", onPress: async ctx => {
      const message = ctx.message || {};
      const content = String(message.content || "");
      const details = JSON.stringify(message, null, 2) || "{}";
      const picked = await phoenix.ui.showSheet({ title: "Raw message", text: `${content}\n\n${details}`, monospace: true, highlight: true, options: ["Copy content", "Close"] });
      if (picked === 0) { phoenix.copy(content); phoenix.ui.toast("Copied message text"); }
    } }));
  }
}

function openMessageLog() {
  const text = messageLog.slice(0, 500).map(entry =>
    `[${entry.at}] ${entry.kind}: ${entry.author} in ${entry.channelId}\n${entry.content || entry.before || ""}${entry.after ? `\n→ ${entry.after}` : ""}`
  ).join("\n\n") || "No edited or deleted messages have been logged.";
  openPageHandle?.close();
  openPageHandle = phoenix.ui.openPage({ title: "Vanta Message Log", sections: [
    { type: "text", text: "Stored in this Sunbird plugin's local data on this device." },
    { type: "code", text },
    { type: "buttons", buttons: [{ label: "Clear log", danger: true, onPress: () => {
      messageLog = [];
      phoenix.storage.delete("messageLogger");
      openPageHandle?.close();
      openMessageLog();
    } }] },
  ] });
}

const groups = {
  Privacy: ["clearUrls", "noTrack", "silentTyping", "safeMentions", "blockEveryone", "blockRoles", "keywordAlerts"],
  Chat: ["textReplace", "smartPunctuation", "autoCapitalize", "addPeriod", "suppressEmbeds", "noReplyMention", "keywordAlerts", "messageLogger", "keepDeleted"],
  Appearance: ["vantablack", "hideUpsells", "hideFriendRequests", "hideMessageRequests", "font"],
  Utility: ["copyIds", "copyMessageLink", "viewRaw", "unlockAvatarViewer", "collapseChannels"],
};
const featureLabels = {
  clearUrls: "ClearURLs", noTrack: "NoTrack", silentTyping: "SilentTyping", safeMentions: "SafeMentions",
  blockEveryone: "Block @everyone / @here", blockRoles: "Block role pings", textReplace: "TextReplace",
  smartPunctuation: "SmartPunctuation", autoCapitalize: "AutoCapitalize", addPeriod: "Add a full stop",
  suppressEmbeds: "SuppressEmbeds", noReplyMention: "NoReplyMention", keywordAlerts: "KeywordAlerts",
  messageLogger: "MessageLogger", keepDeleted: "Keep deleted messages", vantablack: "Vantablack",
  hideUpsells: "HideNitroUpsells", copyIds: "CopyIds", collapseChannels: "Collapse channel sidebar",
  font: "CustomFont",
  copyMessageLink: "CopyMessageLink", viewRaw: "ViewRaw", unlockAvatarViewer: "ViewFullImages",
  hideFriendRequests: "Hide friend-request count", hideMessageRequests: "Hide message-request count",
};

function openFeatureGroup(name) {
  const buttons = groups[name].map(key => ({
    label: `${featureLabels[key]}: ${key === "font" ? settings.font : settings[key] ? "On" : "Off"}`,
    onPress() {
      settings[key] = key === "font"
        ? ({ discord: "system", system: "imported", imported: "discord" }[settings.font] || "discord")
        : !settings[key];
      installHooks();
      openPageHandle?.close();
      openFeatureGroup(name);
    },
  }));
  if (name === "Chat") buttons.push({ label: "Open message log", onPress: openMessageLog });
  openPageHandle?.close();
  openPageHandle = phoenix.ui.openPage({ title: `Vanta · ${name}`, sections: [
    { type: "text", text: "Choose a feature to turn it on or off. Text rules and extra settings are in Settings → Sunbird → Vanta." },
    { type: "buttons", buttons },
  ] });
}

function openVantaSettings() {
  openPageHandle?.close();
  openPageHandle = phoenix.ui.openPage({ title: "Vanta Settings", sections: [
    { type: "text", title: "Vanta for Phoenix", text: "Phoenix edition · Vanta 0.6.9.1\nChoose a group to manage Vanta features." },
    { type: "buttons", title: "Vanta", buttons: [
      { label: "Plugins", onPress: openPluginsPage },
      { label: "Themes", onPress: openThemesPage },
      { label: "Updater", onPress: openUpdaterPage },
      { label: "Plugin Store", onPress: openStorePage },
      { label: "Backup & Restore", onPress: openBackupPage },
      { label: "Message Search", onPress: openSearchPage },
      { label: "Message Log", onPress: openMessageLog },
    ] },
  ] });
}

function openPluginsPage() {
  openPageHandle?.close();
  openPageHandle = phoenix.ui.openPage({ title: "Vanta Plugins", sections: [
    { type: "text", text: "Turn individual features on or off. Select a category for controls and options." },
    { type: "buttons", buttons: Object.keys(groups).map(name => ({ label: name, onPress: () => openFeatureGroup(name) })) },
    { type: "text", title: "Plugin Editor", text: "Sunbird's plugin editor can edit this Vanta Phoenix add-on. Vanta's Electron plugin files need a Phoenix port before they can run here." },
  ] });
}

function openThemesPage() {
  openPageHandle?.close();
  openPageHandle = phoenix.ui.openPage({ title: "Vanta Themes", sections: [
    { type: "text", text: "Phoenix supports its own theme API. Vanta's Vantablack palette is available here; Electron CSS themes need to be adapted for Phoenix." },
    { type: "buttons", buttons: [{
      label: `Vantablack: ${settings.vantablack ? "On" : "Off"}`,
      onPress() { settings.vantablack = !settings.vantablack; installHooks(); openThemesPage(); },
    }] },
  ] });
}

function openUpdaterPage() {
  openPageHandle?.close();
  openPageHandle = phoenix.ui.openPage({ title: "Vanta Updater", sections: [
    { type: "text", text: "Sunbird manages Phoenix and compatible plugin updates. For a local Vanta.js install, install the newer Vanta.js file through Settings → Sunbird → Plugins. The Phoenix add-on version is 0.6.9.1." },
  ] });
}

function openStorePage() {
  openPageHandle?.close();
  openPageHandle = phoenix.ui.openPage({ title: "Vanta Plugin Store", sections: [
    { type: "text", text: "Vanta's Electron plugin store packages use Vanta's web client API and cannot load in Phoenix. Sunbird's plugin catalog contains Phoenix-compatible plugins. Vanta features will appear here as they are ported." },
    { type: "code", title: "Ported in this edition", text: Object.values(featureLabels).join("\n") },
    { type: "text", title: "Similar Phoenix add-ons in Sunbird", text: "Read all notifications: read-all · Hide Nitro upsells: no-ads · Hide request counts: no-pending-count · MessageLogger: message-logger · TextReplace: text-replace · ViewFullImages: view-icons · ViewRaw: view-raw · DoubleClickActions: taptap" },
  ] });
}

function openBackupPage() {
  const backupKeys = ["clearUrls", "extraParams", "textReplace", "replaceRules", "skipCode", "smartPunctuation", "autoCapitalize", "addPeriod", "safeMentions", "blockEveryone", "blockRoles", "suppressEmbeds", "noReplyMention", "silentTyping", "noTrack", "vantablack", "collapseChannels", "hideUpsells", "copyIds", "keywordAlerts", "keywords", "messageLogger", "keepDeleted", "maxLog", "font"];
  const backup = {
    format: "vanta-phoenix-settings-v1",
    version: "0.6.9.1",
    settings: Object.fromEntries(backupKeys.map(key => [key, settings[key]])),
  };
  openPageHandle?.close();
  openPageHandle = phoenix.ui.openPage({ title: "Vanta Backup & Restore", sections: [
    { type: "text", text: "Copy a JSON backup of Vanta Phoenix feature settings. To restore switches and font, paste it into Settings → Sunbird → Vanta → Restore a Vanta settings backup. Copy text settings such as replacement rules from the JSON back into their fields." },
    { type: "buttons", buttons: [{ label: "Copy settings backup", onPress() {
      phoenix.copy(JSON.stringify(backup, null, 2));
      phoenix.ui.toast("Vanta settings backup copied");
    } }] },
  ] });
}

function openSearchPage() {
  const query = String(settings.searchQuery || "").trim().toLowerCase();
  const matches = query ? messageLog.filter(entry =>
    [entry.author, entry.content, entry.before, entry.after, entry.channelId].some(value => String(value || "").toLowerCase().includes(query))
  ).slice(0, 100) : [];
  const text = matches.map(entry => `[${entry.at}] ${entry.kind}: ${entry.author}\n${entry.content || entry.before || ""}${entry.after ? `\n→ ${entry.after}` : ""}`).join("\n\n");
  openPageHandle?.close();
  openPageHandle = phoenix.ui.openPage({ title: "Vanta Message Search", sections: [
    { type: "text", text: query ? `${matches.length} matching local log entr${matches.length === 1 ? "y" : "ies"}.` : "Enter a phrase in Settings → Sunbird → Vanta → Search the local message log, then open this page again." },
    ...(text ? [{ type: "code", text }] : []),
  ] });
}

const sidebarRemovers = [];
if (phoenix.ui.addServerListButton) {
  sidebarRemovers.push(phoenix.ui.addServerListButton({ label: "Vanta Settings", onPress: openVantaSettings }));
}
if (phoenix.ui.addAccountButton) {
  sidebarRemovers.push(phoenix.ui.addAccountButton({
    label: "Vanta Settings",
    icon: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm0 14a7 7 0 0 1-5.6-2.8c.1-1.9 3.7-3 5.6-3s5.5 1.1 5.6 3A7 7 0 0 1 12 19Z"/></svg>',
    onPress: openVantaSettings,
  }));
}

function installHooks() {
  if (!settings) return;
  while (removers.length) removers.pop()();

  if (settings.noTrack) {
    removers.push(phoenix.discord.onRequest({ pathIncludes: "science" }, request =>
      /(^|\/)science(?:\/|$)/i.test(request.path) ? false : undefined));
    removers.push(phoenix.discord.onRequest({ pathIncludes: "metrics" }, request =>
      /(^|\/)metrics(?:\/|$)/i.test(request.path) ? false : undefined));
  }

  if (settings.silentTyping) {
    removers.push(phoenix.discord.onRequest({ method: "POST", pathSuffix: "/typing" }, () => false));
  }

  if (settings.collapseChannels) {
    if (!collapseChannelsRemover) collapseChannelsRemover = phoenix.ui.collapseChannels?.() || null;
  } else if (collapseChannelsRemover) {
    collapseChannelsRemover();
    collapseChannelsRemover = null;
  }

  while (hiddenUpsellRemovers.length) hiddenUpsellRemovers.pop()();
  if (settings.hideUpsells) {
    for (const id of ["dm.nitro", "dm.shop", "dm.quests"]) {
      try { hiddenUpsellRemovers.push(phoenix.ui.hide(id)); } catch { }
    }
  }

  while (hiddenCountRemovers.length) hiddenCountRemovers.pop()();
  if (settings.hideFriendRequests && phoenix.ui.hideCount) hiddenCountRemovers.push(phoenix.ui.hideCount("friendRequests"));
  if (settings.hideMessageRequests && phoenix.ui.hideCount) hiddenCountRemovers.push(phoenix.ui.hideCount("messageRequests"));

  if (settings.unlockAvatarViewer && !avatarViewerRemover) avatarViewerRemover = phoenix.ui.unlockAvatarViewer?.() || null;
  else if (!settings.unlockAvatarViewer && avatarViewerRemover) { avatarViewerRemover(); avatarViewerRemover = null; }

  installCopyIdActions();

  if (settings.messageLogger && !messageAccessoryRemover && phoenix.ui.addMessageAccessory) {
    messageAccessoryRemover = phoenix.ui.addMessageAccessory({
      render(ctx) {
        const key = messageKey(ctx.channelId || "", ctx.messageId);
        if (deletedMessages.has(key)) return { text: "Deleted", color: 0xff6969 };
        const previous = editHistory.get(key);
        if (previous?.length) return { text: `Edited from: ${previous[0]}`, color: 0xffcc66 };
      },
    });
  } else if (!settings.messageLogger && messageAccessoryRemover) {
    messageAccessoryRemover();
    messageAccessoryRemover = null;
  }

  if (phoenix.ui.setDefaultFont && settings.font !== appliedFont) {
    const font = settings.font;
    appliedFont = font;
    phoenix.ui.setDefaultFont(font).then(ok => { if (!ok && appliedFont === font) appliedFont = null; })
      .catch(() => { if (appliedFont === font) appliedFont = null; });
  }

  if (settings.clearUrls || settings.textReplace || settings.smartPunctuation || settings.autoCapitalize ||
      settings.safeMentions || settings.suppressEmbeds || settings.noReplyMention) {
    removers.push(phoenix.discord.onRequest({ pathIncludes: "/messages" }, request => {
      if (request.method !== "POST" && request.method !== "PATCH") return;
      if (!/^\/channels\/\d+\/messages(?:\/\d+)?$/.test(request.path)) return;
      const body = request.json();
      if (!body || typeof body !== "object") return;

      let changed = false;
      const next = { ...body };
      if (typeof next.content === "string" &&
          (settings.clearUrls || settings.textReplace || settings.smartPunctuation || (request.method === "POST" && settings.autoCapitalize))) {
        const content = transformMessage(next.content, request.method === "POST");
        if (content !== next.content) { next.content = content; changed = true; }
      }
      if (settings.safeMentions && request.method === "POST" && typeof next.content === "string") {
        const blockEveryone = settings.blockEveryone && /@(everyone|here)\b/.test(next.content);
        const blockRoles = settings.blockRoles && /<@&\d+>/.test(next.content);
        if (blockEveryone || blockRoles) {
          const mentions = { parse: ["users", "roles", "everyone"], ...(next.allowed_mentions || {}) };
          mentions.parse = mentions.parse.filter(kind => !(kind === "everyone" && settings.blockEveryone) && !(kind === "roles" && settings.blockRoles));
          if (next.message_reference && mentions.replied_user === undefined) mentions.replied_user = true;
          next.allowed_mentions = mentions;
          changed = true;
        }
      }
      if (settings.suppressEmbeds && request.method === "POST" && typeof next.content === "string" && /https?:\/\//.test(next.content)) {
        next.flags = (Number(next.flags) || 0) | 4;
        changed = true;
      }
      if (settings.noReplyMention && request.method === "POST" && next.message_reference) {
        next.allowed_mentions = {
          parse: ["users", "roles", "everyone"],
          ...(next.allowed_mentions || {}),
          replied_user: false,
        };
        changed = true;
      }
      return changed ? { body: next } : undefined;
    }));
  }

  const themes = phoenix.themes;
  if (settings.vantablack && themes?.supported()) {
    themeApplied = themes.setCss(`:root {
      --bg-primary: #040405;
      --bg-secondary: #060608;
      --bg-tertiary: #030304;
      --bg-elevated: #0b0b0e;
      --accent-color: #8b5cf6;
      --text-normal: #f2f0f7;
      --text-muted: #a6a1b2;
      --ui-border-color: rgba(255, 255, 255, 0.08);
      --radius-scale: 0.9;
    }`);
  } else if (themeApplied && themes?.supported()) {
    themes.clear();
    themeApplied = false;
  }
}

setupMessageFeatures();
installHooks();
phoenix.onUnload(() => {
  while (removers.length) removers.pop()();
  if (themeApplied) phoenix.themes?.clear();
  if (collapseChannelsRemover) collapseChannelsRemover();
  while (hiddenUpsellRemovers.length) hiddenUpsellRemovers.pop()();
  while (hiddenCountRemovers.length) hiddenCountRemovers.pop()();
  if (avatarViewerRemover) avatarViewerRemover();
  while (copyIdRemovers.length) copyIdRemovers.pop()();
  messageAccessoryRemover?.();
  while (sidebarRemovers.length) sidebarRemovers.pop()();
  openPageHandle?.close();
});
