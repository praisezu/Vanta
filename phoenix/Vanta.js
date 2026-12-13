// @description Vanta features for Discord Phoenix through Sunbird.
// @version 0.6.9.1
// @author Vanta
// @platform desktop
// @permissions discord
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

installHooks();
phoenix.onUnload(() => {
  while (removers.length) removers.pop()();
  if (themeApplied) phoenix.themes?.clear();
});
