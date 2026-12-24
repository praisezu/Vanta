import { definePlugin, watchElements, messageFromElement, managedStyle, native, onDomReady, webpack, patcher, saveSettings, ui } from "@api";
import { francAll } from "franc-min";

const CONTENT = '[id^="message-content-"]';
const BOX = ".vanta-auto-translation";
const COMPOSER = '[class*="channelTextArea_"]';
const ATTACH_WRAPPER = '[class*="attachWrapper_"]';
const ATTACH_BUTTON = '[class*="attachButton_"], button[aria-label="Add Attachment"]';
const LANGUAGE_PICKER = ".vanta-send-lang";
type Translation = { text: string; from: string };

// Mentions, custom emoji, links and code must be sent exactly as typed.
const KEEP = /(```[\s\S]*?```|`[^`\n]*`|https?:\/\/\S+|<[^>\s]+>|@everyone|@here)/g;

async function translateOutgoing(text: string, lang: string) {
    const parts = await Promise.all(text.split(KEEP).map(async (part, i) => {
        if (i % 2 || !/\p{L}/u.test(part)) return part;
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(part.trim())}`;
        const data = JSON.parse(await native.fetchText(url));
        const out = data[0].map((p: any) => p?.[0] ?? "").join("");
        return part.match(/^\s*/)![0] + out + part.match(/\s*$/)![0];
    }));
    return parts.join("");
}

// Skip clear English locally. Let Google identify short or uncertain messages.
function isConfidentEnglish(text: string) {
    const plain = text.replace(/```[\s\S]*?```|`[^`\n]*`|https?:\/\/\S+|<[^>]+>/gi, " ").trim();
    if (/^(hi|hello|hey|thanks|thank you|good morning|good night|how are you|yes|okay|ok)[\s!?.]*$/i.test(plain)) return true;
    const letters = plain.match(/\p{L}/gu) ?? [];
    if (letters.length < 18 || letters.some(letter => !/\p{Script=Latin}/u.test(letter))) return false;
    const [first, second] = francAll(plain.slice(0, 1000), { minLength: 18 });
    return first?.[0] === "eng" && (!second || first[1] - second[1] >= 0.12);
}

export default definePlugin({
    name: "AutoTranslate",
    description: "Shows English translations below messages and can send yours in another language. Message text is sent to Google Translate to detect and translate its language.",
    authors: ["Vanta"], category: "Chat",
    options: {
        showLanguage: { type: "boolean", default: true, label: "Show detected language" },
        sendLanguage: { type: "select", default: "off", label: "Send messages in", options: [
            { value: "off", label: "Off (send as typed)" },
            { value: "es", label: "Spanish" },
            { value: "fr", label: "French" },
            { value: "de", label: "German" },
            { value: "it", label: "Italian" },
            { value: "pt", label: "Portuguese" },
            { value: "nl", label: "Dutch" },
            { value: "pl", label: "Polish" },
            { value: "ru", label: "Russian" },
            { value: "tr", label: "Turkish" },
            { value: "ar", label: "Arabic" },
            { value: "hi", label: "Hindi" },
            { value: "ja", label: "Japanese" },
            { value: "ko", label: "Korean" },
            { value: "zh-CN", label: "Chinese (Simplified)" },
        ] },
    },
    onSettingChange(key: string) {
        if (key !== "sendLanguage") return;
        document.querySelectorAll<HTMLSelectElement>(LANGUAGE_PICKER).forEach(select => {
            select.value = String(this.settings.sendLanguage);
        });
    },
    start() {
        let active = true;
        let running = false;
        const cache = new Map<string, Translation>();
        const pending = new Map<HTMLElement, string>();
        const style = managedStyle("vanta-auto-translate");
        style.set(`.vanta-send-lang {
  flex: 0 0 auto; align-self: flex-start; height: 28px; margin: 8px 8px 0 0; max-width: 90px; cursor: pointer;
  border: 1px solid #7659bc; border-radius: 6px; background: #211936; color: #f6f2ff; font-size: 12px;
  color-scheme: dark;
}
.vanta-auto-translation {
  margin: 6px 0; padding: 8px 12px; border-radius: 8px;
  border: 1px solid #7659bc !important; border-left: 3px solid #ad91ff !important;
  background: #211936 !important; color: #f6f2ff !important;
  color-scheme: dark; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere;
}
.vanta-auto-translation small {
  display: table; margin: 0 0 5px; padding: 2px 7px; border-radius: 4px;
  background: #40305f !important; color: #e6d9ff !important;
  font-size: 11px; font-weight: 700; line-height: 1.4;
}`);

        // Translate what you send. A queue keeps messages in the order you sent them.
        let queue: Promise<unknown> = Promise.resolve();
        let unpatch: (() => void) | undefined;
        void webpack.ready.then(async () => {
            const actions = await webpack.waitFor(m => typeof m?.sendMessage === "function" && typeof m?.editMessage === "function", 30000);
            if (!active || !actions) return;
            unpatch = patcher.instead(actions, "sendMessage", (args: any[], original: any) => {
                const lang = String(this.settings.sendLanguage);
                const message = args[1];
                const send = () => original(...args);
                const translated = queue.then(async () => {
                    if (lang !== "off" && message?.content) {
                        try { message.content = await translateOutgoing(message.content, lang); }
                        catch { ui.toast("Translation failed, sent as typed"); }
                    }
                });
                const result = translated.then(send);
                queue = result.catch(() => {});
                return result;
            });
        });

        // Language picker next to the + in the message bar.
        const unwatchBar = watchElements(`${COMPOSER} :is(${ATTACH_WRAPPER}, ${ATTACH_BUTTON})`, attachment => {
            const anchor = attachment.closest(ATTACH_WRAPPER) ?? attachment;
            if (!active || !anchor.isConnected || anchor.nextElementSibling?.matches(LANGUAGE_PICKER)) return;
            const select = document.createElement("select");
            select.className = "vanta-send-lang";
            select.title = "Send messages in";
            select.setAttribute("aria-label", "Send messages in");
            for (const { value, label } of this.options.sendLanguage.options)
                select.add(new Option(value === "off" ? "Off" : label, value));
            select.value = String(this.settings.sendLanguage);
            select.addEventListener("change", () => {
                this.settings.sendLanguage = select.value;
                saveSettings();
                this.onSettingChange("sendLanguage");
            });
            anchor.after(select);
        });

        const render = (el: HTMLElement, original: string, result: Translation) => {
            if (!active || !el.isConnected || messageFromElement(el)?.content !== original) return;
            const existing = el.nextElementSibling;
            if (existing?.matches(BOX)) existing.remove();
            if (/^en(?:-|$)/i.test(result.from) || !result.text.trim() || result.text.trim() === original.trim()) return;
            const box = document.createElement("div");
            box.className = "vanta-auto-translation";
            const label = document.createElement("small");
            label.textContent = this.settings.showLanguage && result.from !== "?" ? `Translated from ${result.from}` : "English translation";
            box.append(label, document.createTextNode(result.text));
            el.after(box);
        };

        const drain = async () => {
            if (running) return;
            running = true;
            try {
                while (active && pending.size) {
                    const [el, original] = pending.entries().next().value!;
                    pending.delete(el);
                    if (!el.isConnected || messageFromElement(el)?.content !== original) continue;
                    try {
                        let result = cache.get(original);
                        if (!result) {
                            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(original)}`;
                            const data = JSON.parse(await native.fetchText(url));
                            if (!active) break;
                            if (!Array.isArray(data[0])) continue;
                            result = { text: data[0].map((part: any) => part?.[0] ?? "").join(""), from: String(data[2] || "?") };
                            if (cache.size >= 500) cache.delete(cache.keys().next().value!);
                            cache.set(original, result);
                        }
                        render(el, original, result);
                    } catch { /* Leave the original message visible if translation fails. */ }
                }
            } finally { running = false; }
        };

        const schedule = (el: HTMLElement) => {
            if (!active) return;
            const old = el.nextElementSibling;
            if (old?.matches(BOX)) old.remove();
            const original = messageFromElement(el)?.content;
            if (typeof original !== "string" || !/\p{L}/u.test(original) || isConfidentEnglish(original)) return;
            pending.set(el, original);
            void drain();
        };
        const unwatch = watchElements(CONTENT, schedule);
        // Discord can edit text inside an existing message element.
        const observer = new MutationObserver(records => {
            const changed = new Set<HTMLElement>();
            for (const record of records) {
                const target = record.target instanceof Element ? record.target : record.target.parentElement;
                const el = target?.closest<HTMLElement>(CONTENT);
                if (el) changed.add(el);
            }
            changed.forEach(schedule);
        });
        onDomReady(() => {
            if (active) observer.observe(document.body, { subtree: true, childList: true, characterData: true });
        });
        this.cleanup = () => {
            active = false;
            unpatch?.();
            unwatchBar();
            document.querySelectorAll(LANGUAGE_PICKER).forEach(el => el.remove());
            observer.disconnect();
            unwatch();
            pending.clear();
            cache.clear();
            document.querySelectorAll(BOX).forEach(el => el.remove());
            style.remove();
        };
    },
    stop() { this.cleanup?.(); },
});
