// Speaker icon next to people who are in a voice channel. Same idea as Vencord's UserVoiceShow, written for Vanta.
import { definePlugin, common, webpack, onFlux, watchElements, managedStyle, messageFromElement, discord, ui } from "@api";

const VIEW_CHANNEL = 1n << 10n;
const CONNECT = 1n << 20n;

const PATH = {
    speaker: "M11.38 3.08a1 1 0 0 1 .62.92v16a1 1 0 0 1-1.7.7L6.58 17H4a2 2 0 0 1-2-2V9c0-1.1.9-2 2-2h2.59l3.7-3.7a1 1 0 0 1 1.1-.22ZM15.1 7.3a1 1 0 0 1 1.4.04 6.97 6.97 0 0 1 0 9.32 1 1 0 1 1-1.46-1.36 4.97 4.97 0 0 0 0-6.6 1 1 0 0 1 .05-1.4Zm2.83-2.83a1 1 0 0 1 1.41.02 10.96 10.96 0 0 1 0 15.02 1 1 0 0 1-1.43-1.4 8.96 8.96 0 0 0 0-12.22 1 1 0 0 1 .02-1.42Z",
    muted: "M11.38 3.08a1 1 0 0 1 .62.92v16a1 1 0 0 1-1.7.7L6.58 17H4a2 2 0 0 1-2-2V9c0-1.1.9-2 2-2h2.59l3.7-3.7a1 1 0 0 1 1.1-.22ZM15.3 8.3a1 1 0 0 1 1.4 0l1.8 1.79 1.8-1.8a1 1 0 1 1 1.4 1.42L19.92 11.5l1.8 1.8a1 1 0 0 1-1.42 1.4l-1.8-1.79-1.8 1.8a1 1 0 0 1-1.4-1.42l1.79-1.79-1.8-1.8a1 1 0 0 1 0-1.4Z",
    deafened: "M12 3a9 9 0 0 0-9 9v5a3 3 0 0 0 3 3h1a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H5a7 7 0 0 1 12.4-4.45l1.42-1.42A8.98 8.98 0 0 0 12 3Zm8.7-.7a1 1 0 0 1 0 1.4l-17 17a1 1 0 0 1-1.4-1.4l17-17a1 1 0 0 1 1.4 0ZM21 12v5a3 3 0 0 1-3 3h-1a2 2 0 0 1-2-2v-1.59L19.6 11c.03-.02.06 0 .06.03L21 12Z",
    locked: "M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm3 8V7a3 3 0 1 0-6 0v3h6Z",
};

export default definePlugin({
    name: "UserVoiceShow",
    description: "Shows a speaker icon next to people who are in a voice channel: in chat, the member list, DMs and profiles. Hover it to see the channel and who's in it, click to open the channel, double-click to join.",
    authors: ["Vanta"],
    category: "Utility",
    since: "0.6.9.1",
    needsWebpack: true,
    options: {
        messages: { type: "boolean", default: true, label: "In chat (next to names on messages)" },
        members: { type: "boolean", default: true, label: "In the member list" },
        dms: { type: "boolean", default: true, label: "In the DM list" },
        profiles: { type: "boolean", default: true, label: "In profiles (next to the name)" },
    },

    /** Where someone is in voice, if it's a channel you're allowed to see */
    where(userId: string) {
        const state = this.Voice?.getVoiceStateForUser?.(userId);
        const channel = state?.channelId ? common.ChannelStore?.getChannel?.(state.channelId) : null;
        if (!channel) return null;
        const isDM = channel.type === 1 || channel.type === 3;
        if (!isDM && !this.Perms?.can?.(VIEW_CHANNEL, channel)) return null;
        return {
            channel, isDM,
            locked: !isDM && !this.Perms?.can?.(CONNECT, channel),
            muted: !!(state.mute || state.selfMute),
            deafened: !!(state.deaf || state.selfDeaf),
        };
    },

    /** Adds, updates or removes the icon inside `host` for this person */
    render(host: HTMLElement, userId: string) {
        let icon = host.querySelector<HTMLElement>(":scope > .vanta-uvs");
        const w = this.where(userId);
        if (!w) { icon?.remove(); return; }
        if (!icon) {
            icon = document.createElement("span");
            icon.className = "vanta-uvs";
            icon.setAttribute("role", "button");
            icon.tabIndex = 0;
            host.append(icon);
        }
        icon.dataset.userId = userId;
        const kind = w.locked ? "locked" : w.deafened ? "deafened" : w.muted ? "muted" : "speaker";
        icon.className = "vanta-uvs " + kind;
        if (icon.dataset.kind !== kind) {
            icon.dataset.kind = kind;
            icon.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${PATH[kind]}"/></svg>`;
        }
        icon.setAttribute("aria-label", `In voice: ${w.channel.name || "a call"}`);
    },

    renderAll() {
        for (const el of document.querySelectorAll<HTMLElement>(".vanta-uvs")) {
            if (el.parentElement && el.dataset.userId) this.render(el.parentElement, el.dataset.userId);
        }
        this.rescan?.();
    },

    /** The hover card: the channel, and everyone in it */
    showCard(icon: HTMLElement) {
        const w = this.where(icon.dataset.userId!);
        if (!w) return;
        const guild = w.channel.guild_id ? common.GuildStore?.getGuild?.(w.channel.guild_id)?.name : null;
        const people = Object.values<any>(this.Voice?.getVoiceStatesForChannel?.(w.channel.id) ?? {})
            .map(s => common.UserStore?.getUser?.(s.userId)).filter(Boolean);
        const card = this.card ??= Object.assign(document.createElement("div"), { className: "vanta-uvs-card" });
        const title = document.createElement("b");
        title.textContent = w.isDM ? "In a call" : "In voice";
        const where = document.createElement("div");
        where.className = "where";
        where.textContent = w.isDM ? (w.channel.name || "Direct message call") : `🔊 ${w.channel.name}${guild ? " · " + guild : ""}`;
        const faces = document.createElement("div");
        faces.className = "faces";
        for (const u of people.slice(0, 12)) {
            const img = document.createElement("img");
            img.src = u.getAvatarURL?.(w.channel.guild_id, 32) ?? "https://cdn.discordapp.com/embed/avatars/0.png";
            img.alt = "";
            img.title = u.globalName || u.username;
            faces.append(img);
        }
        if (people.length > 12) faces.append(Object.assign(document.createElement("span"), { textContent: `+${people.length - 12}` }));
        const hint = document.createElement("small");
        hint.textContent = w.locked ? "You can't join this channel" : "Click to open · double-click to join";
        card.replaceChildren(title, where, faces, hint);
        if (!card.isConnected) document.body.append(card);
        card.hidden = false;
        const r = icon.getBoundingClientRect();
        const cw = card.offsetWidth;
        card.style.left = Math.max(8, Math.min(innerWidth - cw - 8, r.left + r.width / 2 - cw / 2)) + "px";
        const above = r.top - card.offsetHeight - 8;
        card.style.top = (above > 8 ? above : r.bottom + 8) + "px";
    },

    start() {
        this.Voice = webpack.findStore("VoiceStateStore");
        this.Perms = webpack.findStore("PermissionStore");
        if (!this.Voice?.getVoiceStateForUser) throw new Error("Discord's voice store wasn't found");
        const voiceActions = webpack.findByProps("selectVoiceChannel", "selectChannel");

        this.css = managedStyle("vanta-uvs");
        this.css.set(`
.vanta-uvs { display: inline-flex; align-items: center; justify-content: center; vertical-align: middle; margin-left: 6px; width: 20px; height: 20px; border-radius: 50%;
  color: var(--interactive-normal, #b5bac1); background: var(--background-mod-subtle, rgba(150,150,160,.12)); cursor: pointer; flex: none; }
.vanta-uvs:hover { color: var(--interactive-hover, #fff); background: var(--background-mod-normal, rgba(150,150,160,.22)); }
.vanta-uvs.muted, .vanta-uvs.deafened { color: var(--status-danger, #f23f43); }
.vanta-uvs.locked { color: var(--text-muted, #949ba4); }
.vanta-uvs-card { position: fixed; z-index: 1001; pointer-events: none; display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-radius: 8px; max-width: 300px;
  background: var(--background-floating, #111214); color: var(--text-normal, #dbdee1); box-shadow: 0 8px 16px rgba(0,0,0,.35); font: 13px var(--font-primary, sans-serif); }
.vanta-uvs-card[hidden] { display: none; }
.vanta-uvs-card b { font-size: 12px; text-transform: uppercase; color: var(--text-muted, #949ba4); }
.vanta-uvs-card .where { font-weight: 600; }
.vanta-uvs-card .faces { display: flex; flex-wrap: wrap; gap: 3px; align-items: center; }
.vanta-uvs-card .faces img { width: 22px; height: 22px; border-radius: 50%; }
.vanta-uvs-card .faces span, .vanta-uvs-card small { color: var(--text-muted, #949ba4); font-size: 11.5px; }`);

        const watches: (() => void)[] = [];
        const avatarId = (el: Element) => el.querySelector<HTMLImageElement>('img[src*="/avatars/"]')?.src.match(/\/avatars\/(\d+)\//)?.[1];
        const rescans: (() => void)[] = [];
        const watch = (selector: string, fn: (el: HTMLElement) => void) => {
            watches.push(watchElements(selector, fn));
            rescans.push(() => document.querySelectorAll<HTMLElement>(selector).forEach(fn));
        };
        if (this.settings.messages) watch('[id^="message-username-"]', el => {
            const id = messageFromElement(el)?.author?.id;
            if (id) this.render(el, id);
        });
        if (this.settings.members) watch('[class*="membersWrap_"] [class*="member_"]', el => {
            const id = avatarId(el);
            if (id) this.render(el.querySelector<HTMLElement>('[class*="name_"]') ?? el, id);
        });
        if (this.settings.dms) watch('[class*="privateChannels_"] a[href^="/channels/@me/"]', el => {
            const ch = common.ChannelStore?.getChannel?.(el.getAttribute("href")!.split("/").pop());
            const id = ch?.recipients?.length === 1 ? ch.recipients[0] : null;
            if (id) this.render(el.querySelector<HTMLElement>('[class*="name_"]') ?? el, id);
        });
        // Profiles (popouts, the side panel and the full profile): the display name next to the profile picture
        if (this.settings.profiles) watch('[class*="userPopout"] [class*="nickname_"], [class*="userProfile"] [class*="nickname_"], [class*="userPanelInner_"] [class*="nickname_"], [class*="profilePanel_"] [class*="nickname_"]', el => {
            const root = el.closest('[class*="userPopout"], [class*="userProfile"], [class*="userPanelInner_"], [class*="profilePanel_"]');
            const id = root && avatarId(root);
            if (id) this.render(el, id);
        });
        this.unwatch = () => watches.forEach(u => u());
        this.rescan = () => rescans.forEach(r => r());

        // Live: someone joins, leaves, mutes or moves
        let t: any;
        this.off = onFlux("VOICE_STATE_UPDATES", () => { clearTimeout(t); t = setTimeout(() => this.renderAll(), 300); });

        // Hover card, click to open, double-click to join
        this.onOver = (e: MouseEvent) => {
            const icon = (e.target as Element)?.closest?.(".vanta-uvs") as HTMLElement | null;
            if (icon) this.showCard(icon); else if (this.card && !this.card.hidden) this.card.hidden = true;
        };
        this.onClick = (e: MouseEvent) => {
            const icon = (e.target as Element)?.closest?.(".vanta-uvs") as HTMLElement | null;
            if (!icon) return;
            e.preventDefault(); e.stopImmediatePropagation();
            const w = this.where(icon.dataset.userId!);
            if (!w) return;
            clearTimeout(this.clickTimer);
            if (e.detail > 1) {
                if (w.locked) { ui.toast("You can't join that voice channel.", { type: "danger" }); return; }
                voiceActions?.selectVoiceChannel?.(w.channel.id);
            } else {
                this.clickTimer = setTimeout(() => discord.jumpTo(w.channel.id), 250);
            }
        };
        document.addEventListener("mouseover", this.onOver, true);
        document.addEventListener("click", this.onClick, true);
    },
    stop() {
        this.unwatch?.();
        this.off?.();
        document.removeEventListener("mouseover", this.onOver, true);
        document.removeEventListener("click", this.onClick, true);
        clearTimeout(this.clickTimer);
        this.card?.remove();
        this.card = null;
        this.css?.remove();
        document.querySelectorAll(".vanta-uvs").forEach(e => e.remove());
    },
});
