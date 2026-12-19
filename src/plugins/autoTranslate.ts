import { definePlugin, watchElements, messageFromElement, managedStyle, native, onDomReady } from "@api";

const CONTENT = '[id^="message-content-"]';
const BOX = ".vanta-auto-translation";
type Translation = { text: string; from: string };

export default definePlugin({
    name: "AutoTranslate",
    description: "Automatically shows English translations below messages. Message text is sent to Google Translate to detect and translate its language.",
    authors: ["Vanta"], category: "Chat", needsWebpack: true,
    options: {
        showLanguage: { type: "boolean", default: true, label: "Show detected language" },
    },
    start() {
        let active = true;
        let running = false;
        const cache = new Map<string, Translation>();
        const pending = new Map<HTMLElement, string>();
        const style = managedStyle("vanta-auto-translate");
        style.set(`.vanta-auto-translation { margin: 4px 0; padding: 6px 10px; border-radius: 6px; border-left: 2px solid #8b5cf6; background: color-mix(in srgb, #8b5cf6 8%, transparent); white-space: pre-wrap; overflow-wrap: anywhere; }
.vanta-auto-translation small { display: block; margin-bottom: 2px; font-size: 11px; font-weight: 600; color: var(--text-muted); }`);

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
            if (typeof original !== "string" || !/\p{L}/u.test(original)) return;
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
