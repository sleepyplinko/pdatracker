(() => {
  "use strict";

  const ROOT = document.baseURI.replace(/[#?].*$/, "").replace(/index\.html$/, "");
  const ROOT_PATH = new URL(ROOT).pathname;
  const entryURL = id => { const e = byId.get(id); const t = (e && e.card && e.card.entry) ? e.card.entry.id : (e && e.trackId) || id; return `${ROOT}e/${h5(t)}/`; };
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const KEY_PROF  = "pda-profiles-v1";
  const PROF = Object.assign({ active: "Main", list: ["Main"] }, load(KEY_PROF, {}));
  if (!PROF.list.includes(PROF.active)) PROF.active = "Main";
  const pk = k => PROF.active === "Main" ? k : `${k}@${PROF.active}`;
  const KEY_FOUND = pk("pda-found-v1");
  const KEY_SET   = "pda-settings-v1";
  const KEY_UI    = "pda-ui-v1";
  const KEY_USER  = pk("pda-user-v1");
  const KEY_NOTES = pk("pda-notes-v1");
  const KEY_LOG   = pk("pda-log-v1");
  const KEY_SEEN  = "pda-seen-v1";
  const KEY_FRIEND= pk("pda-friend-v1");
  const KEY_SINCE = pk("pda-since-backup-v1");
  const KEY_PROG  = pk("pda-progress-v1");
  const KEY_LOAD  = pk("pda-loadout-v2");
  const REPO = "https://github.com/sleepyplinko/pdatracker";

  let found    = load(KEY_FOUND, {});
  let settings = Object.assign({ bootAnim: true, pageAnim: true, lockedNames: false, missingPics: true, hideFound: false, confirmUnmark: false, crt: false, sound: true, hoverSound: true, volume: 70 }, load(KEY_SET, {}));
  delete settings.light;
  const savedUI = (u => u && typeof u === "object" && !Array.isArray(u) ? Object.fromEntries(Object.entries(u).filter(([, v]) => v != null)) : {})(load(KEY_UI, {}));
  const UI_DEF = () => ({ tab: "tools", cat: 0, bio: 0, docs: 0, view: "grid", filter: "all", stype: "all", btab: "desc",
                                sort: "found", compact: false, hideDone: false, tmin: "", tmax: "", tierMin: "", tsort: "", cal: "", cmp: [], scroll: {}, detail: null });
  let ui       = Object.assign(UI_DEF(), savedUI);
  if (!Array.isArray(ui.cmp)) ui.cmp = [];
  if (!ui.scroll || typeof ui.scroll !== "object") ui.scroll = {};
  if (!("filter" in savedUI) && settings.hideFound) ui.filter = "missing";
  try { localStorage.removeItem(pk("pda-fav-v1")); } catch {}
  let notes    = load(KEY_NOTES, {});

  const MOVED = { "d|notes|???4": "d|notes|evacuation day", "d|locations|???22": "d|locations|restaurant", "b|miscellaneous|wc emissary": "b|wc|wc emissary", "b|miscellaneous|wc speedster": "b|wc|wc speedster" };
  const migrateIds = (obj, key) => {
    let ch = false;
    Object.entries(MOVED).forEach(([o, n]) => { if (obj && o in obj) { if (!(n in obj)) obj[n] = obj[o]; delete obj[o]; ch = true; } });
    if (ch) save(key, obj);
    return obj;
  };
  migrateIds(found, KEY_FOUND); migrateIds(notes, KEY_NOTES);
  let history_ = load(KEY_LOG, []);
  let friend   = load(KEY_FRIEND, null);
  let sinceBackup = load(KEY_SINCE, 0);
  let progress = load(KEY_PROG, {});
  let loadout  = load(KEY_LOAD, null);
  if (!loadout || !Array.isArray(loadout.items)) loadout = { items: [], base: "" };
  const BASE_CARRY = 5;
  const baseCarry = () => { const n = parseFloat(loadout.base); return isNaN(n) ? BASE_CARRY : n; };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  let sessionStart = null;
  try { sessionStart = JSON.parse(sessionStorage.getItem("pda-session-" + PROF.active)); } catch {}
  let viewOnly = null;
  const undoStack = [];
  let lastStar = null;
  let user     = load(KEY_USER, "");
  let detail   = null;
  let query    = "";
  let pendingTier = null;
  let pendingTimer = 0;

  const SFX = (typeof PDA_SOUNDS === "object" && PDA_SOUNDS) || {};
  const pools = {};
  const AC = window.AudioContext || window.webkitAudioContext;
  const actx = AC ? (() => { try { return new AC(); } catch { return null; } })() : null;
  const bufs = {};
  if (actx) {
    const files = [...new Set(Object.values(SFX).map(d => d && d.file).filter(Boolean))];
    files.forEach(f => fetch(f).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => actx.decodeAudioData(b, ok, no))).then(buf => { bufs[f] = buf; }).catch(() => {}));
    const wake = () => { if (actx.state !== "running") actx.resume().catch(() => {}); };
    ["pointerdown", "keydown", "touchstart", "touchend", "click"].forEach(t => addEventListener(t, wake, { capture: true, passive: true }));
  }
  function play(name) {
    if (!settings.sound) return;
    if (name.startsWith("hover") && !settings.hoverSound) return;
    const def = SFX[name];
    if (!def || !def.file) return;
    if (actx && actx.state === "running" && bufs[def.file]) {
      try {
        const src = actx.createBufferSource(), g = actx.createGain();
        src.buffer = bufs[def.file]; g.gain.value = Math.max(0, Math.min(1, (def.volume ?? 1) * settings.volume / 100));
        src.connect(g).connect(actx.destination); src.start();
        return;
      } catch {}
    }
    let pool = pools[name];
    if (!pool) {
      pool = pools[name] = { i: 0, list: [] };
      for (let n = 0; n < (name.startsWith("hover") ? 6 : 3); n++) {
        const a = new Audio(def.file); a.preload = "auto"; pool.list.push(a);
      }
    }
    const a = pool.list[pool.i++ % pool.list.length];
    try {
      a.volume = Math.max(0, Math.min(1, (def.volume ?? 1) * settings.volume / 100));
      a.currentTime = 0;
      const p = a.play(); if (p && p.catch) p.catch(() => {});
    } catch {}
  }

  (() => {
    let done = false;
    const go = () => { if (done || !settings.sound) return; done = true; play("pdaOpen"); };
    try { const d = SFX.pdaOpen; if (d && d.file && settings.sound) { const a = new Audio(d.file); a.volume = Math.max(0, Math.min(1, (d.volume ?? 1) * settings.volume / 100)); a.play().then(() => { done = true; }).catch(() => {}); } } catch {}
    ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, go, { once: true, capture: true }));
  })();

  const preloadSfx = () => { ["pointerdown", "keydown", "mousemove", "touchstart"].forEach(t => removeEventListener(t, preloadSfx, true)); Object.keys(SFX).forEach(k => { if (SFX[k].file) { const x = new Audio(); x.preload = "auto"; x.src = SFX[k].file; } }); };
  ["pointerdown", "keydown", "mousemove", "touchstart"].forEach(t => addEventListener(t, preloadSfx, { capture: true, passive: true }));

  const HOVERABLE = "[data-hidedone], .pg-hit, .hbtn, .mini-btn, .xbtn, .lbnav, .cmpbar button, .zoomable, .btab, .chip-btn, .viewtools button, .sres-ic, .tabbtn, .tab, .cat, .tile, .card, .doc, .subtab, .pbtn, .return, .star, .estar, .hstar, .arrow, .linkish, .tier-btn, .tier-yes, .tier-no, .onoff button, .sres-main, .sres-star, .mtab, .clear-search";
  let lastHover = null, lastHoverAt = 0;
  let overX = -1, overY = -1;
  document.addEventListener("pointerover", e => {
    if (e.pointerType && e.pointerType !== "mouse") return;

    const still = e.clientX === overX && e.clientY === overY; overX = e.clientX; overY = e.clientY;
    if (still) { lastHover = e.target.closest(HOVERABLE); return; }
    const el = e.target.closest(HOVERABLE);
    if (!el || el === lastHover) return;
    lastHover = el;
    const now = performance.now();
    if (now - lastHoverAt < 35) return;
    lastHoverAt = now;
    play(el.matches(".card") ? "hoverPerson" : el.matches(".tile, .doc, .cat") ? "hoverTool" : el.matches(".tab, .subtab, .mtab") ? "hoverTab" : "hover");
  });
  document.addEventListener("pointerout", e => {
    const el = e.target.closest(HOVERABLE);
    if (el && !el.contains(e.relatedTarget)) lastHover = null;
  });

  const slug = s => String(s).toLowerCase().replace(/\s+/g, " ").trim();
  const entries = [];
  const byId = new Map();
  const add = e => { entries.push(e); byId.set(e.id, e); return e; };
  const norm = raw => Array.isArray(raw) ? { name: raw[0], ...(raw[1] || {}) }
                    : typeof raw === "string" ? { name: raw } : { ...raw };

  const OV_CACHE = (typeof PDA_CLOUD === "object" && PDA_CLOUD && PDA_CLOUD.api) ? load("pda-overrides-v1", {}) : {};
  const isStructId = id => /^[tbd]\|@(cat|tab|ren)\|/.test(id);
  const addedSig = ov => JSON.stringify(Object.entries(ov || {}).filter(([id, o]) => o && (o.add || isStructId(id))).map(([id, o]) => [id, o.add || o.stats]).sort());
  const okColor = c => /^#[0-9a-f]{6}$/i.test(c || "") ? c.toLowerCase() : "";
  const mixHex = (c, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
  const DOC_KINDS = ["location", "note", "misc"];
  const CUSTOM_TABS = [];
  Object.entries(OV_CACHE).forEach(([id, o]) => {
    const m = id.match(/^d\|@tab\|(.+)$/), st = (o && o.stats) || {}; if (!m || !st._NAME) return;
    CUSTOM_TABS.push({ key: m[1], id, name: st._NAME, color: okColor(st._COLOR) || "#d0d0d0" });
  });
  Object.entries(OV_CACHE).forEach(([id, o]) => {
    const m = id.match(/^([tbd])\|@cat\|(.+)$/), st = (o && o.stats) || {}; if (!m || !st._NAME) return;
    const name = st._NAME, col = okColor(st._COLOR);
    const list = { t: PDA_DATA.tools, b: PDA_DATA.biography, d: PDA_DATA.documents }[m[1]];
    if (list.some(g => slug(g.name) === slug(name))) return;
    if (m[1] === "t") list.push({ name, tiers: {}, custom: id });
    else if (m[1] === "b") list.push({ name, color: col || "#dddddd", bg: mixHex(col || "#dddddd", 0.12), entries: [], custom: id });
    else list.push({ name, kind: DOC_KINDS.includes(st._KIND) ? st._KIND : "misc", color: col, tab: CUSTOM_TABS.some(t => t.key === st._TAB) ? st._TAB : "", entries: [], custom: id });
  });
  const ADDED_SIG = addedSig(OV_CACHE);
  const SEC_DATA = { tools: () => PDA_DATA.tools, bio: () => PDA_DATA.biography, docs: () => PDA_DATA.documents };
  const SEC_LETTER = { tools: "t", bio: "b", docs: "d" };
  Object.values(OV_CACHE).forEach(o => {
    const a = o && o.add; if (!a || !SEC_DATA[a.section]) return;
    const g = SEC_DATA[a.section]().find(x => slug(x.name) === slug(a.group)); if (!g) return;
    const all = a.section === "tools" ? Object.values(g.tiers).flat() : g.entries;
    if (all.some(r => slug(norm(r).name) === slug(a.name))) return;
    const raw = [a.name, { added: true }];
    const newId = `${SEC_LETTER[a.section]}|${slug(g.name)}|${slug(a.name)}`;
    const m = a.replace && a.replace.match(/^[tbd]\|[^|]+\|(?:(\d+)\|)?\?\?\?(\d+)$/);
    let list = a.section === "tools" ? (g.tiers[m && m[1] ? m[1] : a.tier] = g.tiers[m && m[1] ? m[1] : a.tier] || []) : g.entries;
    if (m && list[+m[2]] !== undefined && norm(list[+m[2]]).name === "???") {
      list[+m[2]] = raw;
      if (found[a.replace] && !found[newId]) { found[newId] = 1; save(KEY_FOUND, found); }
    } else list.push(raw);
  });

  PDA_DATA.tools.forEach((cat, ci) => {
    cat.items = [];
    Object.keys(cat.tiers).sort((a, b) => a - b).forEach(tier => {
      cat.tiers[tier].forEach((raw, i) => {
        const r = norm(raw);
        const unknown = r.name === "???";
        const id = unknown ? `t|${slug(cat.name)}|${tier}|???${i}` : `t|${slug(cat.name)}|${slug(r.idName || r.name)}`;
        cat.items.push(add({ ...r, id, section: "tools", group: cat.name, catIndex: ci, tier: +tier, unknown }));
      });
    });
  });

  const people = [];
  PDA_DATA.biography.forEach((g, gi) => {
    g.cards = g.entries.map((raw, i) => {
      const r = norm(raw);
      const unknown = r.name === "???";
      const cardId = `b|${slug(g.name)}|${unknown ? "???" + i : slug(r.name)}`;
      if (Array.isArray(r.members)) {
        const card = { kind: "group", name: r.name, img: r.img, desc: r.desc, members: [] };

        card.entry = add({ name: r.name, id: cardId, section: "bio", group: g.name, groupIndex: gi, card, isCard: true, ...(r.hidden ? { hidden: true } : {}) });

        card.members = r.members.map(m => {
          const v = { ...norm(m), ...(r.hidden ? { hidden: true } : {}), id: `${cardId}|${slug(norm(m).name)}`, trackId: cardId,
                      section: "bio", group: g.name, groupIndex: gi, card };
          byId.set(v.id, v); people.push(v);
          return v;
        });
        return card;
      }
      const card = { kind: "single", name: r.name, img: r.img };
      card.entry = add({ ...r, id: cardId, section: "bio", group: g.name, groupIndex: gi, unknown, card });
      card.members = [card.entry];
      people.push(card.entry);
      return card;
    });
    if (g.hidden) g.cards.forEach(c => { c.entry.hidden = true; c.members.forEach(m => { m.hidden = true; }); });
    g.items = g.cards.map(c => c.entry);
  });

  PDA_DATA.documents.forEach((g, gi) => {
    g.items = g.entries.map((raw, i) => {
      const r = norm(raw);
      const unknown = r.name === "???";
      return add({ ...r, id: `d|${slug(g.name)}|${unknown ? "???" + i : slug(r.name)}`,
                   section: "docs", group: g.name, groupIndex: gi, kind: g.kind, unknown });
    });
  });

  entries.concat(people).forEach(e => { e.gkey = e.group; });
  [["t", PDA_DATA.tools], ["b", PDA_DATA.biography], ["d", PDA_DATA.documents]].forEach(([L, list]) => list.forEach(g => {
    g.key = g.name; g.origColor = g.color; g.origBg = g.bg;
    const o = OV_CACHE[`${L}|@ren|${slug(g.name)}`], st = (o && o.stats) || {};
    const col = okColor(st._COLOR);
    if (col && L !== "t") { g.color = col; if (L === "b") g.bg = mixHex(col, 0.12); }
    const nm = (st._NAME || "").trim();
    if (nm && nm !== g.name) { const old = g.name, sec = { t: "tools", b: "bio", d: "docs" }[L]; g.name = nm; entries.concat(people).forEach(e => { if (e.section === sec && e.group === old) e.group = nm; }); }
  }));
  const trackOf   = id => { const e = byId.get(id); return (e && e.trackId) || id; };
  const isFound   = id => !!(viewOnly ? viewOnly.set : found)[trackOf(id)];
  const cardFound = c => isFound(c.entry.id);

  people.forEach(v => { if (v.trackId) { const old = `${v.trackId.replace(/\|[^|]*$/, "")}|${slug(v.card.name)}|${slug(v.name)}`; if (found[old]) { found[v.trackId] = 1; delete found[old]; } } });
  const countOf   = list => { list = list.filter(e => !e.hidden); return [list.filter(e => isFound(e.id)).length, list.length]; };
  const label     = e => e.unknown ? "???" : e.name;

  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

  function foundAt(id) {
    if (!isFound(id)) return 0;
    const t = trackOf(id);
    const h = history_.find(x => x.id === t);
    return h && h.on ? h.t : 1;
  }
  function sortBy(list, isOn, nameOf, idOf) {
    return list.slice().sort((a, b) => {
      if (ui.sort === "recent" && idOf) {
        const ta = foundAt(idOf(a)), tb = foundAt(idOf(b));
        if (ta !== tb) return tb - ta;
      } else if (ui.sort === "rare" && idOf && rarity) {
        const ra = rarityOf(idOf(a)), rb = rarityOf(idOf(b));
        if (ra !== rb) return (ra == null ? 2 : ra) - (rb == null ? 2 : rb);
      } else if (ui.sort !== "az") {
        const fa = isOn(a), fb = isOn(b);
        if (fa !== fb) return fa ? -1 : 1;
      }
      const na = nameOf(a), nb = nameOf(b);
      const ua = na === "???", ub = nb === "???";
      if (ua !== ub) return ua ? 1 : -1;
      return collator.compare(na, nb);
    });
  }
  const sortEntries = list => sortBy(list, e => isFound(e.id), label, e => e.id);
  const sortCards   = list => sortBy(list, cardFound, c => c.name, c => c.entry.id);

  const passFilter = on => ui.filter === "all" || (ui.filter === "missing" ? !on : on);

  function change(ids, on, what) {
    if (viewOnly) { play("warn"); toast("This is someone else's PDA. Press EXIT at the top to go back to yours."); return false; }
    const before = { ...found };
    const changed = [];
    ids.forEach(id => { const t = trackOf(id); if (!!found[t] !== on) { if (on) found[t] = 1; else delete found[t]; changed.push(t); } });
    if (!changed.length) return false;
    save(KEY_FOUND, found); updateCount(); scheduleSync();
    undoStack.push(before); if (undoStack.length > 30) undoStack.shift();
    const now = Date.now();
    if (changed.length <= 3) changed.forEach(id => history_.unshift({ id, on, t: now }));
    else history_.unshift({ bulk: what || "several entries", n: changed.length, on, t: now });
    history_ = history_.slice(0, 60); save(KEY_LOG, history_);
    sinceBackup += changed.length; save(KEY_SINCE, sinceBackup);
    snapProgress();
    const nm = changed.length === 1 ? (byId.get(changed[0]) || {}).name : `${changed.length} entries`;
    toast(`${on ? "Marked" : "Unmarked"} ${nm}${on ? " as found" : ""}`, { undo: true });
    backupNag();
    return true;
  }
  function undo() {
    if (viewOnly || !undoStack.length) { toast("Nothing to undo."); return; }
    found = undoStack.pop();
    save(KEY_FOUND, found); updateCount(); scheduleSync();
    history_.unshift({ undo: true, t: Date.now() }); save(KEY_LOG, history_.slice(0, 60));
    play("back"); toast("Undone.");
    keepScroll(render); renderTabs();
  }
  function toggle(id) {
    const on = !isFound(id);
    if (change([id], on)) play(on ? "marked" : "unmarked");
    return on;
  }

  const I = {
    profile: '<img class="tabimg" src="images/icons/profile.png" alt="" draggable="false">',
    cloud:   '<img class="tabimg" src="images/icons/cloud.png" alt="" draggable="false">',
    manual:  '<img class="tabimg" src="images/icons/manual.png" alt="" draggable="false">',
    settings:'<img class="tabimg" src="images/icons/settings.png" alt="" draggable="false">',
    community: '<svg viewBox="0 0 24 24" fill="#111"><path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2M6 9h12v2H6m8 3H6v-2h8m4-4H6V6h12"/></svg>',
    effects: '<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M2 12h4l2.5-6 4 12 2.5-6H22"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="#111"><path d="M15 5.1 9 3 3 5v16l6-2.1 6 2.1 6-2V3l-6 2.1zM10 5.5l4 1.4v11.6l-4-1.4V5.5zM5 6.4l3-1v11.7l-3 1V6.4zm14 11.2-3 1V6.9l3-1v11.7z"/></svg>',
    damage: '<svg viewBox="0 0 24 24" fill="#111"><path d="M12 8a4 4 0 0 1 4 4 4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1 4-4m-8.95 5H1v-2h2.05C3.5 6.83 6.83 3.5 11 3.05V1h2v2.05c4.17.45 7.5 3.78 7.95 7.95H23v2h-2.05c-.45 4.17-3.78 7.5-7.95 7.95V23h-2v-2.05C6.83 20.5 3.5 17.17 3.05 13M12 5a7 7 0 0 0-7 7 7 7 0 0 0 7 7 7 7 0 0 0 7-7 7 7 0 0 0-7-7"/></svg>',
    players: '<svg viewBox="0 0 24 24" fill="#111"><path d="M12 5.5A3.5 3.5 0 0 1 15.5 9a3.5 3.5 0 0 1-3.5 3.5A3.5 3.5 0 0 1 8.5 9 3.5 3.5 0 0 1 12 5.5M5 8c.56 0 1.08.15 1.53.42-.15 1.43.27 2.85 1.13 3.96C7.16 13.34 6.16 14 5 14a3 3 0 0 1-3-3 3 3 0 0 1 3-3m14 0a3 3 0 0 1 3 3 3 3 0 0 1-3 3c-1.16 0-2.16-.66-2.66-1.62a5.54 5.54 0 0 0 1.13-3.96c.45-.27.97-.42 1.53-.42M5.5 18.25c0-2.07 2.91-3.75 6.5-3.75s6.5 1.68 6.5 3.75V20h-13zM0 20v-1.5c0-1.39 1.89-2.56 4.45-2.9-.59.68-.95 1.62-.95 2.65V20zm24 0h-3.5v-1.75c0-1.03-.36-1.97-.95-2.65 2.56.34 4.45 1.51 4.45 2.9z"/></svg>',
    admin: '<svg viewBox="0 0 24 24" fill="#111"><path d="m12 1 9 4v6c0 5.55-3.84 10.74-9 12-5.16-1.26-9-6.45-9-12V5zm4 13H8v1.5c0 .27.19.46.47.5h6.96c.31 0 .52-.16.57-.41V14m1-6-2.67 2.67L12 8.34l-2.33 2.33L7 8l1 5h8z"/></svg>',
    loadout: '<svg viewBox="0 0 24 24" fill="#111"><path d="M10 3 8 5v2H5C3.85 7 3.12 8 3 9L2 19c-.12 1 .54 2 2 2h16c1.46 0 2.12-1 2-2L21 9c-.12-1-.94-2-2-2h-3V5l-2-2zm0 2h4v2h-4zm1 5h2v3h3v2h-3v3h-2v-3H8v-2h3z"/></svg>',
    missing: '<svg viewBox="0 0 24 24" fill="#111"><path d="M7 5h14v2H7zm0 8v-2h14v2zM4 4.5A1.5 1.5 0 0 1 5.5 6 1.5 1.5 0 0 1 4 7.5 1.5 1.5 0 0 1 2.5 6 1.5 1.5 0 0 1 4 4.5m0 6A1.5 1.5 0 0 1 5.5 12 1.5 1.5 0 0 1 4 13.5 1.5 1.5 0 0 1 2.5 12 1.5 1.5 0 0 1 4 10.5M7 19v-2h14v2zm-3-2.5A1.5 1.5 0 0 1 5.5 18 1.5 1.5 0 0 1 4 19.5 1.5 1.5 0 0 1 2.5 18 1.5 1.5 0 0 1 4 16.5"/></svg>',
    heart: on => `<svg viewBox="0 0 24 24" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>`,
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    tools: '<img class="tabimg" src="images/icons/tools.png" alt="" draggable="false">',
    biography:'<img class="tabimg" src="images/icons/biography.png" alt="" draggable="false">',
    locations:'<svg viewBox="0 0 24 24" fill="#2b2b2b"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7m0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5"/></svg>',
    documents:'<svg viewBox="0 0 24 24" fill="#2b2b2b"><path d="M13 9h5.5L13 3.5zM6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4c0-1.11.89-2 2-2m9 16v-2H6v2zm3-4v-2H6v2z"/></svg>',
    docTile: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 9h5.5L13 3.5zM6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4c0-1.11.89-2 2-2m9 16v-2H6v2zm3-4v-2H6v2z"/></svg>',
    lock:    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.5v12h-13V10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z"/><circle cx="12" cy="15.5" r="1.6" fill="#000"/><rect x="11.3" y="16" width="1.4" height="3" fill="#000"/></svg>',
    check:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    question:'<svg viewBox="0 0 100 100" fill="none" stroke="currentColor"><circle cx="50" cy="50" r="44" stroke-width="5"/><path d="M36 38a14 14 0 1 1 20 12.6c-4 2-6 4.6-6 9.4v4" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="76" r="4.5" fill="currentColor" stroke="none"/></svg>',
    person:  '<svg viewBox="0 0 100 100" fill="#e9e9e9"><circle cx="50" cy="34" r="20"/><path d="M12 92c4-22 20-34 38-34s34 12 38 34z"/></svg>',
    people:  '<svg viewBox="0 0 100 100" fill="#e9e9e9"><circle cx="34" cy="38" r="14"/><circle cx="66" cy="38" r="14"/><path d="M4 88c3-17 15-26 30-26s27 9 30 26z"/><path d="M36 88c3-17 15-26 30-26s27 9 30 26z" opacity=".75"/></svg>',
    wifi:    '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"><path d="M18 74a56 56 0 0 1 56-56"/><path d="M34 74a40 40 0 0 1 40-40"/><path d="M50 74a24 24 0 0 1 24-24"/><circle cx="72" cy="72" r="6" fill="currentColor" stroke="none"/></svg>',
    note:    '<svg viewBox="0 0 100 100"><path d="M18 6h44l22 22v66H18z" fill="currentColor"/><path d="M62 6v22h22" fill="#000" opacity=".25"/><path d="M30 46h40M30 58h40M30 70h40M30 34h24" stroke="#111" stroke-width="7" stroke-linecap="round"/></svg>',
    star:    on => `<svg viewBox="0 0 24 24" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z"/></svg>`,
    gun:     '<svg viewBox="0 0 100 70" fill="currentColor"><path d="M4 10h82v14H58l-6 8H40l-6 34H14l8-34H4z"/></svg>',
    search:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg>',
    download:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/></svg>',
    upload:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 15V3M7 8l5-5 5 5M4 20h16"/></svg>'
  };

  const SI = {
    heart: { vb: "0 0 24 24", b: '<path d="m12 21.35-1.45-1.32C5.4 15.36 2 12.27 2 8.5 2 5.41 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.08C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.41 22 8.5c0 3.77-3.4 6.86-8.55 11.53z"/>' },
    run: { vb: "0 0 24 24", b: '<path d="M16.5 5.5a2 2 0 0 0 2-2 2 2 0 0 0-2-2 2 2 0 0 0-2 2 2 2 0 0 0 2 2m-3.6 13.9 1-4.4 2.1 2v6h2v-7.5l-2.1-2 .6-3A7.3 7.3 0 0 0 22 13v-2c-1.76.03-3.4-.89-4.3-2.4l-1-1.6c-.36-.6-1-1-1.7-1-.3 0-.5.1-.8.1L9 8.3V13h2V9.6l1.8-.7-1.6 8.1-4.9-1-.4 2zM4 9a1 1 0 0 1-1-1 1 1 0 0 1 1-1h3v2zm1-4a1 1 0 0 1-1-1 1 1 0 0 1 1-1h5v2zm-2 8a1 1 0 0 1-1-1 1 1 0 0 1 1-1h4v2z"/>' },
    shieldO: { vb: "0 0 24 24", b: '<path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5z"/>' },
    shieldP: { vb: "0 0 24 24", b: '<path d="M12 12h7c-.53 4.11-3.28 7.78-7 8.92zH5V6.3l7-3.11M12 1 3 5v6c0 5.55 3.84 10.73 9 12 5.16-1.27 9-6.45 9-12V5z"/>' },
    flame: { vb: "0 0 24 24", b: '<path d="M17.66 11.2c-.23-.3-.51-.56-.77-.82-.67-.6-1.43-1.03-2.07-1.66C13.33 7.26 13 4.85 13.95 3c-.95.23-1.78.75-2.49 1.32-2.59 2.08-3.61 5.75-2.39 8.9.04.1.08.2.08.33 0 .22-.15.42-.35.5-.23.1-.47.04-.66-.12a.6.6 0 0 1-.14-.17c-1.13-1.43-1.31-3.48-.55-5.12C5.78 10 4.87 12.3 5 14.47c.06.5.12 1 .29 1.5.14.6.41 1.2.71 1.73 1.08 1.73 2.95 2.97 4.96 3.22 2.14.27 4.43-.12 6.07-1.6 1.83-1.66 2.47-4.32 1.53-6.6l-.13-.26c-.21-.46-.77-1.26-.77-1.26m-3.16 6.3c-.28.24-.74.5-1.1.6-1.12.4-2.24-.16-2.9-.82 1.19-.28 1.9-1.16 2.11-2.05.17-.8-.15-1.46-.28-2.23-.12-.74-.1-1.37.17-2.06.19.38.39.76.63 1.06.77 1 1.98 1.44 2.24 2.8.04.14.06.28.06.43.03.82-.33 1.72-.93 2.27"/>' },
    drop: { vb: "0 0 24 24", b: '<path d="M12 20a6 6 0 0 1-6-6c0-4 6-10.75 6-10.75S18 10 18 14a6 6 0 0 1-6 6"/>' },
    blast: { vb: "0 0 512 512", b: '<path d="M37.6 4.2C28-2.3 15.2-1.1 7 7S-2.3 28 4.2 37.6l112 163.3-99.6 32.3C6.7 236.4 0 245.6 0 256s6.7 19.6 16.6 22.8l103.1 33.4-52.9 100.6c-4.9 9.3-3.2 20.7 4.3 28.1s18.8 9.2 28.1 4.3l100.6-52.9 33.4 103.1c3.2 9.9 12.4 16.6 22.8 16.6s19.6-6.7 22.8-16.6l33.4-103.1 100.6 52.9c9.3 4.9 20.7 3.2 28.1-4.3s9.2-18.8 4.3-28.1l-52.9-100.6 103.1-33.4c9.9-3.2 16.6-12.4 16.6-22.8s-6.7-19.6-16.6-22.8l-106.5-34.5 25.7-70.4c3.2-8.8 1-18.6-5.6-25.2s-16.4-8.8-25.2-5.6l-70.4 25.7-34.5-106.5C275.6 6.7 266.4 0 256 0s-19.6 6.7-22.8 16.6L200.9 116.2 37.6 4.2z"/>' },
    bolt: { vb: "0 0 24 24", b: '<path d="M21.4 7.5c.8.8.8 2.1 0 2.8l-2.8 2.8-7.8-7.8 2.8-2.8c.8-.8 2.1-.8 2.8 0l1.8 1.8 3-3 1.4 1.4-3 3zm-5.8 5.8-1.4-1.4-2.8 2.8-2.1-2.1 2.8-2.8-1.4-1.4-2.8 2.8-1.5-1.4-2.8 2.8c-.8.8-.8 2.1 0 2.8l1.8 1.8-4 4 1.4 1.4 4-4 1.8 1.8c.8.8 2.1.8 2.8 0l2.8-2.8-1.4-1.4z"/>' },
    fist: { vb: "0 0 384 512", b: '<path d="M160 0c17.7 0 32 14.3 32 32l0 112-64 0 0-112c0-17.7 14.3-32 32-32zM32 64c0-17.7 14.3-32 32-32S96 46.3 96 64l0 80-64 0 0-80zm192 0c0-17.7 14.3-32 32-32s32 14.3 32 32l0 96c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-96zm96 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 64c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-64zm-96 88l0-.6c9.4 5.4 20.3 8.6 32 8.6 13.2 0 25.4-4 35.6-10.8 8.7 24.9 32.5 42.8 60.4 42.8 11.7 0 22.6-3.1 32-8.6l0 8.6c0 52.3-25.1 98.8-64 128l0 96c0 17.7-14.3 32-32 32l-160 0c-17.7 0-32-14.3-32-32l0-78.4c-17.3-7.9-33.2-18.8-46.9-32.5L37.5 357.5C13.5 333.5 0 300.9 0 267l0-27c0-35.3 28.7-64 64-64l88 0c22.1 0 40 17.9 40 40s-17.9 40-40 40l-56 0c-8.8 0-16 7.2-16 16s7.2 16 16 16l56 0c39.8 0 72-32.2 72-72z"/>' },
    eye: { vb: "0 0 24 24", b: '<path d="M12 9a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3m0 8a5 5 0 0 1-5-5 5 5 0 0 1 5-5 5 5 0 0 1 5 5 5 5 0 0 1-5 5m0-12.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5"/>' },
    reload: { vb: "0 0 24 24", b: '<path d="M12 18a6 6 0 0 1-6-6c0-1 .25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12a8 8 0 0 0 8 8v3l4-4-4-4m0-11V1L8 5l4 4V6a6 6 0 0 1 6 6c0 1-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12a8 8 0 0 0-8-8"/>' },
    ff: { vb: "0 0 24 24", b: '<path d="M13 6v12l8.5-6M4 18l8.5-6L4 6z"/>' },
    swing: { vb: "0 0 24 24", b: '<path d="M12 16c1.66 0 3-1.34 3-3 0-1.12-.61-2.1-1.5-2.61L3.79 4.77l5.53 9.58c.5.98 1.51 1.65 2.68 1.65m0-13c-1.81 0-3.5.5-4.97 1.32l2.1 1.21C10 5.19 11 5 12 5c4.42 0 8 3.58 8 8 0 2.21-.89 4.21-2.34 5.65h-.01a.996.996 0 0 0 0 1.41c.39.39 1.03.39 1.42.01A9.97 9.97 0 0 0 22 13c0-5.5-4.5-10-10-10M2 13c0 2.76 1.12 5.26 2.93 7.07.39.38 1.02.38 1.41-.01a.996.996 0 0 0 0-1.41A7.95 7.95 0 0 1 4 13c0-1 .19-2 .54-2.9L3.33 8C2.5 9.5 2 11.18 2 13"/>' },
    gun: { vb: "0 0 24 24", b: '<path d="M7 5h16v4h-1v1h-6a1 1 0 0 0-1 1v1a2 2 0 0 1-2 2H9.62c-.38 0-.73.22-.9.56l-2.45 4.89c-.17.34-.51.55-.89.55H2s-3 0 1-6c0 0 3-4-1-4V5h1l.5-1h3zm7 7v-1a1 1 0 0 0-1-1h-1s-1 1 0 2a2 2 0 0 1-2-2 1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1"/>' },
    mute: { vb: "0 0 24 24", b: '<circle cx="12" cy="12" r="10.4" fill="none" stroke="currentColor" stroke-width="1.8"/><g transform="translate(12 12) scale(.66) translate(-12 -12)"><path d="m20.84 22.73-1.67-1.67C17.7 22.85 15.5 24 13 24c-3.26 0-6.19-2-7.4-5l-3.03-7.63a1 1 0 0 1 1.24-1.32l.79.26c.56.19 1.02.61 1.24 1.16L7.25 15H8V9.89L1.11 3l1.28-1.27 19.72 19.73zM14 1.25a1.25 1.25 0 0 0-2.5 0V8.3l2.5 2.5zM21 16V5.75a1.25 1.25 0 0 0-2.5 0V12h-1V2.75a1.25 1.25 0 0 0-2.5 0v9.05l5.83 5.83c.11-.52.17-1.07.17-1.63M10.5 3.25a1.25 1.25 0 0 0-2.5 0V4.8l2.5 2.5z"/></g>' },
    aim: { vb: "0 0 24 24", b: '<path d="M3.05 13H1v-2h2.05C3.5 6.83 6.83 3.5 11 3.05V1h2v2.05c4.17.45 7.5 3.78 7.95 7.95H23v2h-2.05c-.45 4.17-3.78 7.5-7.95 7.95V23h-2v-2.05C6.83 20.5 3.5 17.17 3.05 13M12 5a7 7 0 0 0-7 7 7 7 0 0 0 7 7 7 7 0 0 0 7-7 7 7 0 0 0-7-7"/><circle cx="12" cy="12" r="1.3"/>' },
    bone: { vb: "0 0 24 24", b: '<path d="M6 3a3 3 0 0 0-1.5 5.6L15.4 19.5A3 3 0 1 0 19.5 15.4L8.6 4.5A3 3 0 0 0 6 3z"/>' },
    ammo: { vb: "0 0 24 24", b: '<path d="M6 3h4v18H6z"/><path d="M6 17h12v4H6z"/>' }
  };
  const STAT = {
    "Health":               { c: "#ff4848", i: "heart",   u: "HP", tip: "How much damage the entity can take." },
    "Speed":                { c: "#8ef0c8", i: "run",     u: "⇅",  tip: "Describes the enemie's speed. (Formula is their walk speed divided by 16)" },
    "Defense":              { c: "#8a8a8a", i: "shieldO", u: "%",  tip: "Subtracts the damage dealt with the enemy's defense percentage. May be subtract with some bludgeons or ammo types. Mostly bypassed with explosives." },
    "Shield":               { c: "#4fe3e8", i: "shieldO", u: "∴",  tip: "Subtracts the damage dealt and directs it to the shield health. Will no longer work once it runs out. Bypassed by explosives." },
    "Supershield":          { c: "#ffd23a", i: "shieldO", u: "⌅",  tip: "Completely negates all incoming damage but negates supershield by one point." },
    "Super Armour":         { c: "#7dff7d", i: "shieldP", u: "⌅",  tip: "Significantly punishes & reduces high damage count compared to lower damages. Any weapon that fires more than one pellet per blast counts as a single damage blast." },
    "Burn Resistance":      { c: "#ff8a2a", i: "flame",   u: "%",  tip: "Subtracts incoming fire damage by resistance's percentage." },
    "Bleed Resistance":     { c: "#ff4aa0", i: "drop",    u: "%",  tip: "Subtracts incoming bleed damage by resistance's percentage." },
    "Explosive Resistance": { c: "#ff5a3a", i: "blast",   u: "%",  tip: "Subtracts incoming explosive damage by resistance's percentage." },
    "Stun Resistance":      { c: "#ffd04a", i: "bolt",    u: "%",  tip: "Subtracts incoming stun by resistance's percentage." },
    "Fracture Immunity":    { c: "#ffe7b0", i: "bone",    u: "",   tip: "Can't have their bones fractured." },
    "Obsidian":             { c: "#7a5cff", i: "shieldP", u: "",   tip: "Immune to bullets." },

    "Suppressor":           { c: "#33c9ff", i: "mute",    u: "",   tip: "Entity will not cancel aim regardless of their target going back to cover." },
    "Pre-Aim":              { c: "#38f0a0", i: "aim",     u: " Range", tip: "How close you need to be before the entity starts aiming early." },
    "Strength":             { c: "#e01b1b", i: "fist",    u: "",   tip: "The damage multiplier for the entity's weapon." },
    "Aim Time Multiplier":  { c: "#3ad8ff", i: "eye",     u: "",   tip: "The multiplier for the entity's aim time." },
    "Reload Speed Multiplier": { c: "#a24dff", i: "reload", u: "", tip: "The multiplier for the entity's reload speed." },
    "Aim Slowdown":         { c: "#8a7dff", i: "ff",      u: "",   tip: "The multiplier for the entity's speed upon aiming down." },
    "Attack Slowdown":      { c: "#8a7dff", i: "swing",   u: "",   tip: "The multiplier for the entity's speed while attacking." },

    "Weapon":               { c: "#f3ee30", i: "gun",     u: "",   tip: "The primary or secondary the entity uses. If firearm is specified and no magazine & bullet type specified, then the magazine & ammo are random." },
    "Ammo Loaded":          { c: "#f0a050", i: "ammo",    u: "",   tip: "The bullet type the entity's weapon is loaded with." },
    "Magazine Loaded":      { c: "#f3ee30", i: "ammo",    u: "",   tip: "The magazine the entity's weapon is loaded with." },
    "Type":                 { c: "#45e3f0", i: "aim",     u: "",   tip: "" },
    "Category":             { c: "#f4ee3c", i: "ammo",    u: "",   tip: "" }
  };
  const TIPS = (typeof PDA_TIPS === "object" && PDA_TIPS) || { person: {}, weapon: {} };
  const DESC = (typeof PDA_DESC === "object" && PDA_DESC) || {};
  const DOC_DESC = (typeof PDA_DOC_DESC === "object" && PDA_DOC_DESC) || {};
  const TEXT_WIKI = (typeof PDA_TEXT_WIKI === "object" && PDA_TEXT_WIKI) || { bio: {}, docs: {} };
  const mhCredit = pg => `<p class="desccredit">TEXT: <a href="https://onceawiki.miraheze.org/wiki/${encodeURIComponent(pg.replace(/ /g, "_"))}" target="_blank" rel="noopener" title="Text from the OANC Miraheze Wiki">OANC MIRAHEZE WIKI</a></p>`;
  const wikiCredit = (sec, name) => { const pg = sec === "tools" ? name : (TEXT_WIKI[sec] || {})[name]; return pg ? `<p class="desccredit">TEXT: <a href="https://once-a-normal-city-roblox.fandom.com/wiki/${encodeURIComponent(pg.replace(/ /g, "_"))}" target="_blank" rel="noopener" title="Text from the Once A Normal City Wiki (Fandom)">OANC WIKI</a></p>` : ""; };
  Object.keys(STAT).forEach(k => { if (k in (TIPS.person || {})) STAT[k].tip = TIPS.person[k]; });
  const BASE_ORDER  = ["Health", "Speed", "Defense", "Shield", "Supershield", "Super Armour", "Burn Resistance", "Bleed Resistance", "Explosive Resistance", "Stun Resistance", "Fracture Immunity"];
  const SKILL_ORDER = ["Suppressor", "Pre-Aim", "Strength", "Aim Time Multiplier", "Reload Speed Multiplier", "Aim Slowdown", "Attack Slowdown"];
  const orderBy = (obj, order) => Object.keys(obj || {}).sort((a, b) => {
    const ia = order.indexOf(a), ib = order.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  function imagesOf(...objs) {
    if (objs[0] && objs[0].noPic) return [];
    const own = objs.find(o => o && (o.picCred || o.picTip)) || {};
    const fo = objs.find(o => o && (o.picFrame || o.frame));
    const frames = fo ? String(fo.picFrame || fo.frame).split("|") : [];
    for (const o of objs) {
      if (!o) continue;
      const list = o.imgs || (o.img ? [o.img] : null);
      if (list && list.length) return list.map(x => typeof x === "string" ? { src: x, caption: "" } : { src: x.src, caption: x.caption || "" }).map((x, k) => Object.assign(x, { credit: o.picCredit && x.src === o.img ? o.picCredit : "", cred: own.picCred || null, tip: own.picTip || "", frame: parseFrame(frames[k]) }));
    }
    return [];
  }
  function parseFrame(t) {
    const m = String(t || "").trim().split(/\s+/).map(Number);
    if (m.length < 2 || m.some(n => !isFinite(n))) return null;
    const f = { x: Math.max(0, Math.min(100, m[0])), y: Math.max(0, Math.min(100, m[1])), z: Math.max(1, Math.min(4, m[2] || 1)) };
    return f.x === 50 && f.y === 50 && f.z === 1 ? null : f;
  }
  const frameStyle = f => f ? ` style="object-position:${f.x}% ${f.y}%;transform:scale(${f.z});transform-origin:${f.x}% ${f.y}%"` : "";
  const frameStr = f => f ? [f.x, f.y, f.z].map(n => Math.round(n * 100) / 100).join(" ") : "";
  const PIC_CREDITS = { wiki: { name: "Once A Normal City Wiki", short: "OANC WIKI", url: "https://once-a-normal-city-roblox.fandom.com/wiki/Guns" } };
  const creditHTML = im => { if (im.cred) return im.cred.url ? `<a class="imgcredit" href="${esc(im.cred.url)}" target="_blank" rel="noopener" title="Picture: ${esc(im.cred.text)}">PIC: ${esc(im.cred.text.toUpperCase())}</a>` : `<span class="imgcredit" title="Picture: ${esc(im.cred.text)}">PIC: ${esc(im.cred.text.toUpperCase())}</span>`;
    const c = PIC_CREDITS[im.credit]; return c ? `<a class="imgcredit" href="${esc(c.url)}" target="_blank" rel="noopener" title="Picture from the ${esc(c.name)} (Fandom)">PIC: ${esc(c.short)}</a>` : ""; };
  let imgIndex = 0;
  let curImgs = [];
  function previewHTML(imgs, fallback) {
    curImgs = imgs;
    if (!imgs.length) return fallback;
    const i = ((imgIndex % imgs.length) + imgs.length) % imgs.length;
    const im = imgs[i];
    return `<img src="${esc(im.src)}" alt="" class="zoomable${im.frame ? " framed" : ""}" fetchpriority="high"${frameStyle(im.frame)} ${im.tip || im.caption ? `data-tip="${esc(im.tip || im.caption)}"` : `title="Click to enlarge"`}>` +
           (imgs.length > 1 ? `<span class="imgcount">${i + 1}/${imgs.length}</span>` : "") + creditHTML(im);
  }
  function arrowsHTML(imgs) {
    if (imgs.length < 2) return `<span class="arrows"><button class="arrow" disabled>&#9664;</button><button class="arrow" disabled>&#9654;</button></span>`;
    return `<span class="arrows"><button class="arrow" data-img="-1" title="Previous image">&#9664;</button><button class="arrow" data-img="1" title="Next image">&#9654;</button></span>`;
  }

  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fit = (name, base = 22) => {
    const n = name.length;
    const size = n <= 6 ? base : n <= 9 ? base * .86 : n <= 12 ? base * .7 : n <= 16 ? base * .58 : base * .48;
    return `font-size:${size.toFixed(1)}px`;
  };
  const screen = $("#screen");
  const persistUI = () => save(KEY_UI, ui);

  function updateCount() {
    const [f, t] = countOf(entries);
    $("#titleCount").textContent = `DATABANKS ${f} / ${t}`;
    if (typeof netBadge === "function") netBadge();
  }

  function netBadge() { try { netBadge_(); } catch {} }
  function netBadge_() {
    const el = $("#netBadge"); if (!el) return;
    const off = !navigator.onLine;
    el.hidden = !off; el.className = "netbadge off"; el.textContent = "OFFLINE";
    el.title = "No connection. Everything is still saved in this browser.";
  }
  window.addEventListener("online", () => netBadge());
  window.addEventListener("offline", () => netBadge());

  let installEvt = null;
  const isStandalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; installBtn(); if (ui.tab === "settings") keepScroll(render); });
  window.addEventListener("appinstalled", () => { installEvt = null; installBtn(); toast("Installed. Open Once A Normal Tracker from your home screen or apps."); });
  function installBtn() {
    const b = $("#installBtn"); if (!b) return;
    b.hidden = !installEvt || isStandalone() || settings.hideInstall;
  }
  async function doInstall() {
    if (installEvt) { play("click"); installEvt.prompt(); try { await installEvt.userChoice; } catch {} installEvt = null; installBtn(); return; }
    play("click");
    toast(isIOS ? "In Safari, tap the Share button, then \"Add to Home Screen\"." : "Use your browser's menu: \"Install app\" or \"Add to Home screen\".", { ms: 9000 });
  }
  document.addEventListener("click", e => { if (e.target.closest("#installBtn, [data-install]")) doInstall(); });

  const TABS = ["cloud", "manual", "settings", "tools", "biography", "documents", "missing", "loadout", "damage", "community", "admin"];
  const TAB_LABEL = { manual: "INFORMATION", locations: "LOCATIONS", effects: "EFFECTS", map: "MAP", missing: "CHECKLIST", community: "SUBMIT", damage: "CALCULATOR", admin: "ADMIN" };

  const TOP_TABS = ["tools", "biography", "documents", ...CUSTOM_TABS.map(t => "x:" + t.key), "damage", "locations"];
  const tabOf = key => CUSTOM_TABS.find(t => t.key === key);
  CUSTOM_TABS.forEach(t => { TAB_LABEL["x:" + t.key] = t.name.toUpperCase(); });
  if (/^x:/.test(ui.tab) && !tabOf(ui.tab.slice(2))) ui.tab = "documents";
  if (ui.tab === "loadout") ui.tab = "damage";
  if (ui.tab === "profile") ui.tab = "missing";
  const docTab = () => ui.tab === "documents" ? "" : ui.tab === "locations" ? "@loc" : /^x:/.test(ui.tab) ? ui.tab.slice(2) : null;
  const docTabName = g => g.tab ? "x:" + g.tab : "documents";
  const entryTab = e => e.section === "docs" ? (e.kind === "location" && amAdmin() && (e.nopda || ui.tab === "locations") ? "locations" : docTabName(PDA_DATA.documents[e.groupIndex])) : { tools: "tools", bio: "biography" }[e.section];
  const docGroups = tab => PDA_DATA.documents.map((g, i) => [g, i]).filter(([g]) => tab === "@loc" ? g.kind === "location" && !g.tab : (g.tab || "") === tab);
  let BOTTOM_TABS = ["missing", "cloud", "manual", "settings", "community"];
  const tabLocked = t => t === "locations" && !amAdmin();
  const tabBtn = t => `<button class="tab${tabLocked(t) ? " locked" : ""}" role="tab" data-tab="${esc(t)}"${tabLocked(t) ? ' aria-disabled="true" data-tip="LOCKED"' : ""} aria-selected="${!query && ui.tab === t}"${/^x:/.test(t) ? ` style="--tabc:${tabOf(t.slice(2)).color}"` : ""}>${I[t] || I.documents}<span>${esc(TAB_LABEL[t] || t.toUpperCase())}</span></button>`;
  function renderTabs() {
    [["#tabs", [...TOP_TABS, ...(effectsVisible() ? ["effects"] : [])]], ["#tabs2", BOTTOM_TABS]].forEach(([sel, list]) => {
      const el = $(sel), x = el.scrollLeft;
      el.innerHTML = list.map(tabBtn).join("");
      el.scrollLeft = x;
      const a = el.querySelector('[aria-selected="true"]'); if (a) revealInStrip(a);
    });
    tabArrows();
  }

  function tabArrows() {
    const el = $("#tabs"); if (!el) return;
    let w = el.parentElement;
    if (!w.classList.contains("tabwrap")) { w = document.createElement("div"); w.className = "tabwrap"; el.before(w); w.appendChild(el);
      w.insertAdjacentHTML("beforeend", '<button class="tabarr l" data-tabarr="-1" aria-label="Scroll tabs left">&#9664;&#xFE0E;</button><button class="tabarr r" data-tabarr="1" aria-label="Scroll tabs right">&#9654;&#xFE0E;</button>');
      w.addEventListener("click", ev => { const b = ev.target.closest("[data-tabarr]"); if (!b) return; play("click"); const t = el.querySelector(".tab"); el.scrollBy({ left: +b.dataset.tabarr * (t ? t.offsetWidth + 6 : 200), behavior: "smooth" }); });
      el.addEventListener("scroll", tabArrows, { passive: true }); window.addEventListener("resize", tabArrows); }
    w.classList.toggle("can-l", el.scrollLeft > 4);
    w.classList.toggle("can-r", el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }
  function revealInStrip(el) {
    const s = el.parentElement; if (!s || s.scrollWidth <= s.clientWidth) return;
    const l = el.offsetLeft - s.offsetLeft, r = l + el.offsetWidth;
    if (l < s.scrollLeft) s.scrollLeft = l - 8;
    else if (r > s.scrollLeft + s.clientWidth) s.scrollLeft = r - s.clientWidth + 8;
  }

  function revealInList(el) {
    const s = el.closest(SCROLLERS); if (!s) return;
    const er = el.getBoundingClientRect(), sr = s.getBoundingClientRect();
    if (er.top < sr.top) s.scrollTop -= sr.top - er.top + 6;
    else if (er.bottom > sr.bottom) s.scrollTop += er.bottom - sr.bottom + 6;
  }
  ["#tabs", "#tabs2"].forEach(sel => {
    $(sel).addEventListener("click", e => {
      const b = e.target.closest(".tab"); if (!b) return;
      if (b.classList.contains("locked")) { play("warn"); return; }
      play(b.dataset.tab === ui.tab && !detail ? "click" : "transition");
      ui.tab = b.dataset.tab; detail = null; sinceView = false; cancelTier(); persistUI();
      if (query) clearSearch(false);
      renderTabs(); render();
    });
    $(sel).addEventListener("wheel", e => {
      const el = e.currentTarget; if (el.scrollWidth <= el.clientWidth) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.scrollLeft += e.deltaY; e.preventDefault(); }
    }, { passive: false });
  });

  const searchBox = $("#search");
  const clearBtn  = $("#clearSearch");
  $("#searchIcon").innerHTML = I.search;
  let searchTimer = 0;
  searchBox.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const q = searchBox.value.trim();
      if (q === query) return;
      query = q; detail = null; cancelTier();
      clearBtn.hidden = !query;
      renderTabs(); render();
    }, 90);
  });

  searchBox.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    clearTimeout(searchTimer);
    const q = slug(searchBox.value.trim()); if (!q) return;
    const pool = [...entries, ...people.filter(v => v.trackId)].filter(x => !x.unknown && !x.isCard);
    const best = pool.map(x => [score(x.name, q), x]).filter(([sc]) => sc >= 0)
      .sort((a, b) => (isFound(a[1].id) - isFound(b[1].id)) || a[0] - b[0] || collator.compare(a[1].name, b[1].name))[0];
    if (!best) { play("warn"); toast("Nothing matches that."); return; }
    const x = best[1];
    if (e.shiftKey) { play("click"); clearSearch(false); openEntry(x); return; }
    if (isFound(x.id)) { play("warn"); toast(`${x.name} is already found.`); return; }
    if (change([x.id], true)) play("marked");
    searchBox.select();
    query = searchBox.value.trim(); renderTabs(); render();
  });
  function clearSearch(rerender = true) {
    searchBox.value = ""; query = ""; clearBtn.hidden = true;
    if (rerender) { detail = null; renderTabs(); render(); }
  }
  clearBtn.addEventListener("click", () => { play("back"); clearSearch(); searchBox.focus(); });
  document.addEventListener("keydown", e => {
    if (e.key === "/" && document.activeElement !== searchBox && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault(); searchBox.focus(); searchBox.select();
    } else if (e.key === "Escape") {
      if (pendingTier) { cancelTier(); render(); }
      else if (detail) { play(detail.type === "person" ? "bioClose" : "close"); detail = null; render(); }
      else if (query) { play("back"); clearSearch(); }
    }
  });

  const viewKey = () => detail ? `d:${detail.type}:${detail.id}` : query ? "" : `${ui.tab}:${ui.tab === "tools" ? ui.cat : ui.tab === "biography" ? ui.bio : docTab() !== null ? ui.docs : ""}`;
  let keeping = false;
  let lastVk = null;

  const navSig = () => query ? "search" : sinceView ? "since" : `${ui.tab}|${detail ? detail.type + ":" + detail.id : ""}`;
  let lastNav = null;
  function startTransition() {
    if (settings.pageAnim === false || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || !screen.firstChild) return null;
    const ghost = screen.cloneNode(true);
    ghost.removeAttribute("id"); ghost.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
    ghost.classList.add("pg-ghost"); ghost.setAttribute("aria-hidden", "true"); ghost.inert = true;
    Object.assign(ghost.style, { top: screen.offsetTop + "px", left: screen.offsetLeft + "px", width: screen.offsetWidth + "px", height: screen.offsetHeight + "px" });
    const from = [...screen.querySelectorAll(SCROLLERS)].map(el => el.scrollTop);
    screen.parentNode.insertBefore(ghost, screen);
    [...ghost.querySelectorAll(SCROLLERS)].forEach((el, i) => { if (from[i]) el.scrollTop = from[i]; });
    return ghost;
  }
  function finishTransition(ghost) {
    if (!ghost) return;
    screen.classList.remove("pg-in"); void screen.offsetWidth; screen.classList.add("pg-in");
    ghost.classList.add("pg-out");
    setTimeout(() => { ghost.remove(); screen.classList.remove("pg-in"); }, 340);
  }
  let softNav = false, softT = 0;
  const BASE_TITLE = document.title;
  function render() {
    const nav = navSig(), soft = softNav; softNav = false;
    const ghost = lastNav !== null && nav !== lastNav && !keeping && !soft ? startTransition() : null;
    lastNav = nav;
    renderAndRestore();
    finishTransition(ghost);
    if (soft && settings.pageAnim !== false) { screen.classList.remove("pg-soft"); void screen.offsetWidth; screen.classList.add("pg-soft"); clearTimeout(softT); softT = setTimeout(() => screen.classList.remove("pg-soft"), 220); }
    syncURL();
  }
  function syncURL() {
    if (viewOnly || /^#(get|v|u|dmg)=/.test(location.hash)) return;
    const e = detail && detail.type !== "compare" && byId.get(detail.id);
    const want = e && !e.nopda ? entryURL(e.id) : ROOT;
    if (location.href !== want) try { history.replaceState(null, "", want); } catch {}
  }
  function renderAndRestore() {
    const vkBefore = lastVk, wy = window.scrollY;
    const same = vkBefore !== null && vkBefore === viewKey();
    const before = same ? [...screen.querySelectorAll(SCROLLERS)].map(el => el.scrollTop) : null;
    const navEl = screen.querySelector(".cats, .subtabs"), navKey = navEl && navEl.className, navPos = navEl && [navEl.scrollTop, navEl.scrollLeft];
    renderInner();
    { const calc = ui.tab === "damage" && !detail && !query, t = $("#siteTitle"); if (t) { const w = query ? "Tracker" : calc ? "Calculator" : String(TAB_LABEL[ui.tab] || ui.tab).toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()); t.textContent = "Once A Normal " + w; } document.title = calc ? "Once A Normal Calculator · OANC damage calculator" : BASE_TITLE; }
    { const n = screen.querySelector(".cats, .subtabs"); if (n && navPos && n.className === navKey) { n.scrollTop = navPos[0]; n.scrollLeft = navPos[1]; } }
    ui.detail = detail && !viewOnly ? detail : null; persistUI();
    renderCmpBar();
    lastVk = viewKey();
    if (same) {
      [...screen.querySelectorAll(SCROLLERS)].forEach((el, i) => { if (before[i] != null) el.scrollTop = before[i]; });
      window.scrollTo(0, wy);
    } else if (!keeping) {
      const sc = screen.querySelector(SCROLLERS);
      if (sc && lastVk && ui.scroll[lastVk]) sc.scrollTop = ui.scroll[lastVk];
    }
    if (settings.kbMode && !detail && !query) {
      const el = (kbFocus && screen.querySelector(`[data-entry="${CSS.escape(kbFocus)}"]`)) || (!same && screen.querySelector("[data-entry]"));
      if (el && document.activeElement !== el && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) el.focus({ preventScroll: true });
    }
  }

  let swipe = null;
  screen.addEventListener("touchstart", e => {
    if (e.touches.length !== 1) { swipe = null; return; }
    const t = e.touches[0]; swipe = { x: t.clientX, y: t.clientY, at: Date.now(), el: e.target };
  }, { passive: true });
  screen.addEventListener("touchmove", e => { if (swipe && e.touches.length !== 1) swipe = null; }, { passive: true });
  screen.addEventListener("touchend", e => {
    const s = swipe; swipe = null; if (!s) return;
    const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (Math.abs(dx) < 55 || Math.abs(dy) > Math.abs(dx) * 0.6 || Date.now() - s.at > 700) return;
    if (s.el.closest("input, textarea, select, .cats, .subtabs, .chips, .tierjump, .lbbar, table, .admin, .settings, .dform, [contenteditable]")) return;
    if (detail || query || sinceView) return;
    const tile = s.el.closest("[data-entry]");
    if (tile && !viewOnly) {
      const st = tile.querySelector("[data-star]") || (tile.matches("[data-star]") ? tile : null); if (!st) return;
      const want = dx > 0;
      if (isFound(st.dataset.star) !== want) handleStar(st, false); else { play("click"); toast(want ? "Already found." : "Already not found."); }
      return;
    }
    const step = dx < 0 ? 1 : -1;
    const move = (cur, min, max) => Math.max(min, Math.min(max, cur + step));
    if (ui.tab === "tools") { const n = move(Math.max(0, ui.cat), 0, PDA_DATA.tools.length - 1); if (n === ui.cat) return; ui.cat = n; ui.cal = ""; }
    else if (ui.tab === "biography") { const n = move(ui.bio, -1, PDA_DATA.biography.length - 1); if (n === ui.bio) return; ui.bio = n; }
    else if (docTab() !== null) { const l = docGroups(docTab()).map(x => x[1]), at = l.indexOf(ui.docs), n = l[Math.max(0, Math.min(l.length - 1, at + step))]; if (n == null || n === ui.docs) return; ui.docs = n; }
    else return;
    play("switch"); persistUI(); render();
    screen.classList.remove("slide-l", "slide-r"); void screen.offsetWidth; screen.classList.add(step > 0 ? "slide-l" : "slide-r");
    const sel = screen.querySelector('.cat[aria-selected="true"], .subtab[aria-selected="true"]'); if (sel) sel.scrollIntoView({ block: "nearest", inline: "center" });
  });
  let kbFocus = null;
  screen.addEventListener("focusin", e => { const el = e.target.closest && e.target.closest("[data-entry]"); if (el) kbFocus = el.dataset.entry; });
  function applyScale() { document.documentElement.style.setProperty("--uiz", String((settings.textScale || 100) / 100)); }
  applyScale();

  const KEY_LAST = pk("pda-lastvisit-v1");
  let since = null, sinceView = false;
  function checkSince() {
    const prev = load(KEY_LAST, null);
    const ids = entries.filter(e => !e.unknown).map(e => e.id);
    if (prev && Array.isArray(prev.ids) && prev.ids.length) {
      const old = new Set(prev.ids.map(id => MOVED[id] || id));
      const newIds = ids.filter(id => !old.has(id));
      const nw = new Set(newIds);
      const updIds = Object.entries(overrides || {}).filter(([id, o]) => o && o.updated > prev.t && !nw.has(MOVED[id] || id) && findEntry(id)).map(([id]) => findEntry(id).id);
      if (newIds.length || updIds.length) since = { newIds, updIds: [...new Set(updIds)] };
    }
    save(KEY_LAST, { t: Math.floor(Date.now() / 1000), ids });
    sinceBar();
  }
  function noticeBar() {
    const el = $("#noticebar"); if (!el) return;
    if (ARCHIVED) {
      let shut = false; try { shut = sessionStorage.getItem("pda-archived-closed") === "1"; } catch {}
      el.hidden = shut;
      if (!shut) { el.className = "noticebar warn"; el.innerHTML = `<span>&#9888;&#xFE0E; This site is no longer updated (since ${esc(ARCHIVED)}). Some info may be out of date.</span><button class="mini-btn" data-archclose>CLOSE</button>`; }
      return;
    }
    const o = overrides && overrides["site|notice"], n = o && o.notice;
    const gone = load("pda-notice-closed", "");
    el.hidden = !n || gone === n.id;
    if (el.hidden) return;
    el.className = "noticebar " + (n.level || "info");
    el.innerHTML = `<span>${{ info: "&#9432;", update: "&#10022;", warn: "&#9888;&#xFE0E;" }[n.level] || "&#9432;"} ${esc(n.text)}</span><button class="mini-btn" data-noticeclose>CLOSE</button>`;
  }
  document.addEventListener("click", e => { if (e.target.closest("[data-archclose]")) { try { sessionStorage.setItem("pda-archived-closed", "1"); } catch {} play("back"); noticeBar(); } });
  document.addEventListener("click", e => { if (e.target.closest("[data-noticeclose]")) { const o = overrides["site|notice"]; if (o && o.notice) save("pda-notice-closed", o.notice.id); play("back"); noticeBar(); } });
  function sinceBar() {
    const el = $("#sincebar"); if (!el) return;
    el.hidden = !since || viewOnly;
    if (el.hidden) return;
    const n = since.newIds.length, u = since.updIds.length;
    el.innerHTML = `<span>&#9656; Since your last visit: ${[n ? `<b>${n}</b> new entr${n === 1 ? "y" : "ies"}` : "", u ? `<b>${u}</b> updated page${u === 1 ? "" : "s"}` : ""].filter(Boolean).join(" and ")}.</span><button class="mini-btn go" data-sinceshow>SHOW ME</button><button class="mini-btn" data-sinceclose>DISMISS</button>`;
  }
  function renderSince() {
    const list = (ids, why) => ids.map(id => findEntry(id)).filter(Boolean).map(e => resultHTML(e, `${why} · ${contextOf(e)}`)).join("");
    screen.innerHTML = `<div class="results"><div class="leftsum"><b>SINCE YOUR LAST VISIT</b><span class="leftbtns"><button class="mini-btn" data-sinceclose>DONE</button></span></div>
      ${since && since.newIds.length ? `<div class="sgroup"><div class="tier-head">NEW ENTRIES<small>${since.newIds.length}</small></div>${list(since.newIds, "NEW")}</div>` : ""}
      ${since && since.updIds.length ? `<div class="sgroup"><div class="tier-head">UPDATED PAGES<small>${since.updIds.length}</small></div>${list(since.updIds, "UPDATED")}</div>` : ""}
      ${!since ? '<div class="empty-cat"><b>NOTHING NEW</b>You\'re up to date.</div>' : ""}</div>`;
  }
  document.addEventListener("click", e => {
    if (e.target.closest("[data-sinceshow]")) { play("open"); sinceView = true; detail = null; if (query) clearSearch(false); $("#sincebar").hidden = true; render(); return; }
    if (e.target.closest("[data-sinceclose]")) { play("back"); since = null; sinceView = false; sinceBar(); render(); }
  });

  function renderInner() {
    syncLocs();
    if (ui.tab === "locations" && !amAdmin()) ui.tab = "documents";
    screen.classList.toggle("show-locked-names", !!settings.lockedNames);
    screen.classList.toggle("compact", !!ui.compact);
    document.body.classList.toggle("crt", !!settings.crt);
    document.body.classList.toggle("kbmode", !!settings.kbMode);
    document.body.classList.toggle("cb", !!settings.cbMode);
    document.body.classList.toggle("admintab", ui.tab === "admin");
    document.body.classList.toggle("loctab", ui.tab === "locations" || ui.tab === "manual");
    syncToolbar(); renderBanner();
    if (detail && detail.type === "compare") return renderCompare();
    if (detail && byId.has(detail.id)) {
      let e = byId.get(detail.id);
      if (e.isCard) e = e.card.members[0];
      return detail.type === "tool" ? renderToolDetail(e) : detail.type === "doc" ? renderDocDetail(e) : renderPersonDetail(e);
    }
    detail = null; stopTape();
    if (query) return renderSearch();
    if (sinceView) return renderSince();
    (({ cloud: renderCloud, manual: renderManual, settings: renderSettings,
       tools: renderTools, biography: renderBio, documents: () => renderDocs(""), locations: renderLocations, missing: renderMissing, damage: renderDamage, effects: renderEffects, community: renderCommunity, admin: renderAdmin })[ui.tab] || (() => renderDocs(ui.tab.slice(2))))();
  }

  function badges(e) {
    const t = trackOf(e.id);
    const out = [];
    if (friend && !viewOnly && friend.set[t] && !found[t]) out.push(`<b class="bfr" title="${esc(friend.name || "Your friend")} has this and you don't">${esc((friend.name || "F").charAt(0).toUpperCase())}✓</b>`);
    if (e.hidden) out.push('<b class="bhid" title="Doesn\'t count toward your PDA">HIDDEN</b>');
    if (e.update && e.update === latestUpdate) out.push(`<b class="bnew" title="New in ${esc(e.update)}">NEW</b>`);
    return out.length ? `<span class="badges">${out.join("")}</span>` : "";
  }
  const pbar = (f, t) => `<span class="pbar"><i style="width:${t ? Math.round(f / t * 100) : 0}%"></i></span>`;

  function hstar(id, name) {
    const on = isFound(id);
    return `<span class="hstar${on ? " on" : ""}" data-star="${esc(id)}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${on ? "Unmark" : "Mark"} ${esc(name)} as found" title="${on ? "Found: click to unmark" : "Click to mark as found"}">${I.star(on)}</span>`;
  }

  function tileLines(name) {
    const w = String(name).split(" ");
    if (name.length <= 12 || w.length < 2) return [name];
    let best = [name], bestLen = name.length;
    for (let i = 1; i < w.length; i++) {
      const a = w.slice(0, i).join(" "), b = w.slice(i).join(" "), m = Math.max(a.length, b.length);
      if (m < bestLen) { best = [a, b]; bestLen = m; }
    }
    return best;
  }
  function tileFont(name) {
    const lines = tileLines(name), n = Math.max(...lines.map(l => l.length), 3);
    return `--tn:${n};--tl:${lines.length}`;
  }
  const ecls = e => (e.ecolor ? " ecol" : "") + (e.eglow ? " eglow" : "");
  const eSty = (e, v = "--ec") => e.ecolor ? ` style="${v}:${e.ecolor}"` : "";
  const titleCol = (e, def) => e.special ? "var(--red)" : e.gold ? "#f0c060" : e.ecolor || def;
  const tileText = name => tileLines(name).map(esc).join("<br>");
  function tileHTML(e) {
    const got = isFound(e.id);
    const l = label(e);
    if (!got) {
      return `<button class="tile locked" data-open-tool="${esc(e.id)}" data-entry="${esc(e.id)}" title="${esc(l)}: not found">
        <span class="lock">${I.lock}</span><span class="lname">${esc(l)}</span>${hstar(e.id, l)}${badges(e)}</button>`;
    }
    return `<button class="tile${e.special ? " special" : ""}${e.gold ? " gold" : ""}${ecls(e)}"${eSty(e)} data-open-tool="${esc(e.id)}" data-entry="${esc(e.id)}" title="${esc(l)}">
      <span class="tname" style="${tileFont(l)}">${tileText(l)}</span>${hstar(e.id, l)}${badges(e)}</button>`;
  }

  function tierHeadHTML(ci, tier, items) {
    const [f, t] = countOf(items);
    const key = `${ci}|${tier}`;
    const allFound = f === t;
    if (pendingTier === key) {
      return `<div class="tier-head confirm" data-tierkey="${key}">
        <span>TIER ${tier} <b>// ARE YOU SURE?</b> ${allFound ? `LOCK ALL ${t}` : `UNLOCK ALL ${t - f} REMAINING`}</span>
        <span class="tier-actions"><button class="tier-yes" data-tier-yes="${key}">YES</button><button class="tier-no" data-tier-no>NO</button></span>
      </div>`;
    }
    return `<div class="tier-head clickable${allFound ? " complete" : ""}" data-tier="${key}" role="button" tabindex="0" title="Click anywhere on this bar to ${allFound ? "lock" : "unlock"} every entry in tier ${tier}"><span class="tier-btn">TIER ${tier}<span class="tier-hint">${allFound ? "click the bar to lock all" : "click the bar to unlock all"}</span></span><small>${f}/${t}</small>${pbar(f, t)}</div>`;
  }

  const NUM_STATS = ["DAMAGE", "DEFENSE BYPASS", "STRENGTH", "AIM TIME", "SWITCH TIME", "SWING TIME", "RPM", "ALERT RADIUS", "RANGE", "RELOAD MODIFIER", "MAX SPREAD", "MINIMUM SPREAD", "SPREAD INCREMENT", "SPREAD DECREASE", "AIM SLOWDOWN", "ATTACK SLOWDOWN", "EQUIP TIME", "SHIELD DURABILITY", "DEFENSE INCREASE", "CARRY WEIGHT INCREASE", "QUICK SLOT INCREASE", "SUPER SHIELD INCREASE", "WEIGHT"];
  const HIGHER_BETTER = new Set(["DAMAGE", "DEFENSE BYPASS", "STRENGTH", "RPM", "RANGE", "SPREAD DECREASE", "AIM SLOWDOWN", "ATTACK SLOWDOWN", "SHIELD DURABILITY", "DEFENSE INCREASE", "CARRY WEIGHT INCREASE", "QUICK SLOT INCREASE", "SUPER SHIELD INCREASE"]);
  const statNum = (e, k) => {
    const v = e.stats && e.stats[k]; if (v == null) return null;
    const m = String(v).match(/^\s*([\d.]+)\s*\/\s*([\d.]+)/);
    if (m) return parseFloat(m[1]) / parseFloat(m[2]);
    const n = parseFloat(String(v)); return isNaN(n) ? null : n;
  };
  const calibersOf = e => String((e.stats && e.stats["CALIBER TYPE"]) || "").split("|").map(x => x.trim()).filter(Boolean);
  const allTools = () => entries.filter(e => e.section === "tools");

  const typesOf = e => { const c = calibersOf(e); return c.length ? c : (e.stats && e.stats["GEAR TYPE"] ? [e.stats["GEAR TYPE"]] : []); };

  function statBarHTML(cat) {
    const cals = [...new Set(cat.items.flatMap(typesOf))].sort(collator.compare);
    const typeLabel = cat.items.some(e => e.stats && e.stats["GEAR TYPE"]) ? "GEAR TYPE" : "CALIBER";
    const hasStats = cat.items.some(e => e.stats);
    if (!hasStats) return "";
    const keys = NUM_STATS.filter(k => k === ui.tsort || cat.items.some(e => statNum(e, k) != null));
    return `<div class="statbar">
      <label>SORT BY <select data-tsort>${["", ...keys].map(k => `<option value="${k}"${ui.tsort === k ? " selected" : ""}>${k ? k + (HIGHER_BETTER.has(k) ? " (high first)" : " (low first)") : "TIER (default)"}</option>`).join("")}</select></label>
      ${cals.length ? `<label>${typeLabel} <select data-cal><option value="">ANY</option>${cals.map(c => `<option${ui.cal === c ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></label>` : ""}
      <label>TIER <select data-tiermin><option value="">ALL</option>${Object.keys(cat.tiers).sort((a, b) => a - b).map(t => `<option value="${t}"${String(ui.tierMin) === t ? " selected" : ""}>${t}+</option>`).join("")}</select></label>
      ${ui.tsort ? `<label>${esc(ui.tsort)} FROM <input data-tmin type="number" step="any" value="${esc(ui.tmin)}" placeholder="min"> TO <input data-tmax type="number" step="any" value="${esc(ui.tmax)}" placeholder="max"></label>` : ""}
      ${ui.tsort || ui.cal || ui.tierMin ? '<button class="mini-btn" data-tclear>RESET</button>' : ""}
    </div>`;
  }

  function renderCaliberIndex() {
    const map = new Map();
    allTools().forEach(e => calibersOf(e).forEach(c => { if (!map.has(c)) map.set(c, []); map.get(c).push(e); }));
    const keys = [...map.keys()].sort(collator.compare);
    return `<p class="cat-note">Every caliber, and the weapons that fire it. Built from the weapon stats, so it fills in as more weapons get stats.</p>` +
      (keys.map(c => {
        const list = sortEntries(map.get(c)).filter(e => passFilter(isFound(e.id)));
        const [f, t] = countOf(map.get(c));
        return `<div class="tier-head"><span>${esc(c)}</span><small>${f}/${t}</small>${pbar(f, t)}</div><div class="list">${list.map(e => resultHTML(e, `${e.group} · TIER ${e.tier}`)).join("") || '<p class="cat-note">None match the filter.</p>'}</div>`;
      }).join("") || '<div class="empty-cat"><b>NO CALIBERS YET</b>Add CALIBER TYPE to weapon stats in data.js.</div>');
  }

  function renderTools() {
    const cats = PDA_DATA.tools;
    if (ui.cat >= cats.length) ui.cat = 0;
    if (ui.cat === -1) {
      screen.innerHTML = `<div class="tools"><div class="cats" role="tablist" aria-label="Categories">${catButtons(cats)}</div><div class="grid-wrap" id="grid">${renderCaliberIndex()}</div></div>`;
      return;
    }
    const cat = cats[ui.cat];
    const catBtns = catButtons(cats);

    let body = "", hiddenDone = 0;
    const tiers = Object.keys(cat.tiers).sort((a, b) => a - b);
    if (tiers.length && (ui.tsort || ui.cal)) {
      let list = cat.items.filter(e => !e.unknown && passFilter(isFound(e.id)));
      if (ui.cal) list = list.filter(e => typesOf(e).includes(ui.cal));
      if (ui.tierMin) list = list.filter(e => e.tier >= +ui.tierMin);
      if (ui.tsort && (ui.tmin !== "" || ui.tmax !== "")) list = list.filter(e => { const n = statNum(e, ui.tsort); if (n == null) return false;
        return (ui.tmin === "" || n >= +ui.tmin) && (ui.tmax === "" || n <= +ui.tmax); });
      if (ui.tsort) {
        const dir = HIGHER_BETTER.has(ui.tsort) ? -1 : 1;
        list.sort((a, b) => { const x = statNum(a, ui.tsort), y = statNum(b, ui.tsort);
          if (x == null && y == null) return collator.compare(a.name, b.name); if (x == null) return 1; if (y == null) return -1;
          return (x - y) * dir || collator.compare(a.name, b.name); });
      } else list = sortEntries(list);
      body = statBarHTML(cat) + `<div class="list">${list.map(e => resultHTML(e, ui.tsort ? `${ui.tsort}: ${(e.stats && e.stats[ui.tsort]) || "—"}` : `TIER ${e.tier} · ${typesOf(e).join(" | ")}`)).join("") || '<p class="cat-note">Nothing matches.</p>'}</div>`;
    } else if (!tiers.length) {
      body = `<div class="empty-cat"><b>NO ENTRIES ON FILE</b>Nothing has been logged in this category yet.</div>`;
    } else {
      body += statBarHTML(cat);
      if (cat.note) body += `<p class="cat-note">${esc(cat.note)}</p>`;
      const shownTiers = tiers.filter(t => !ui.tierMin || +t >= +ui.tierMin);
      if (shownTiers.length > 2) body += `<div class="tierjump" role="navigation" aria-label="Jump to tier"><span>JUMP TO</span>${shownTiers.map(t => { const all = cat.items.filter(e => e.tier === +t), [f, n] = countOf(all); return `<button class="tj${f === n ? " done" : ""}" data-tierjump="${t}" title="Tier ${t}: ${f}/${n} found">T${t}</button>`; }).join("")}</div>`;
      if (!viewOnly) body += `<div class="howto">&#9656;&#xFE0E; Click a <b>TIER</b> bar to unlock the whole tier. Double-click <b>${esc(cat.name.toUpperCase())}</b> to unlock the whole category.</div>`;
      tiers.filter(t => !ui.tierMin || +t >= +ui.tierMin).forEach(tier => {
        const all = cat.items.filter(e => e.tier === +tier);
        if (ui.hideDone && all.length && all.every(e => isFound(e.id))) { hiddenDone++; return; }
        const items = sortEntries(all).filter(e => passFilter(isFound(e.id)));
        body += tierHeadHTML(ui.cat, tier, all);
        const none = `<div class="cat-note" style="grid-column:1/-1">${ui.filter === "found" ? "Nothing found here yet." : "All found."}</div>`;
        body += ui.view === "list"
          ? `<div class="list">${items.map(e => resultHTML(e)).join("") || none}</div>`
          : `<div class="tier-box">${items.map(tileHTML).join("") || none}</div>`;
      });
    }
    if (hiddenDone) body += `<p class="cat-note">${hiddenDone} finished tier${hiddenDone > 1 ? "s" : ""} hidden (turn off HIDE DONE to see ${hiddenDone > 1 ? "them" : "it"}).</p>`;
    screen.innerHTML = `<div class="tools"><div class="cats" role="tablist" aria-label="Categories">${catBtns}</div><div class="grid-wrap${body.includes('class="tierjump"') ? " hasjump" : ""}" id="grid">${tabBarHTML("tools", ui.cat, cat.items, cat.name)}${body}</div></div>`;
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-tierjump]"); if (!b) return;
    const grid = $("#grid"), h = grid && grid.querySelector(`.tier-head[data-tier$="|${b.dataset.tierjump}"], .tier-head[data-tierkey$="|${b.dataset.tierjump}"]`); if (!h) return;
    play("click");
    const jump = grid.querySelector(".tierjump");
    const nx = h.nextElementSibling, ref = nx ? nx.getBoundingClientRect().top - h.offsetHeight - (parseFloat(getComputedStyle(h).marginBottom) || 0) : h.getBoundingClientRect().top;
    const y = Math.max(0, grid.scrollTop + ref - grid.getBoundingClientRect().top - (jump ? jump.offsetHeight + 4 : 0));
    grid.scrollTo({ top: y, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  function catButtons(cats) {
    return cats.map((c, i) => {
      const [f, t] = countOf(c.items);
      if (ui.hideDone && t && f === t && i !== ui.cat) return "";
      return `<button class="cat${t && f === t ? " complete" : ""}" data-cat="${i}" aria-selected="${i === ui.cat}" style="--cn:${c.name.length}"><span class="cl">${esc(c.name)}</span>${t ? `<span class="mini">${f}/${t}</span>${pbar(f, t)}` : ""}</button>`;
    }).join("") + `<button class="cat calcat" data-cat="-1" aria-selected="${ui.cat === -1}" style="--cn:8"><span class="cl">CALIBERS</span></button>`;
  }

  function tabBarHTML(kind, idx, items, name) {
    const [f, t] = countOf(items);
    const key = `tab:${kind}:${idx}`;
    const all = f === t;
    if (pendingTier === key) {
      return `<div class="tabbar confirm"><span><b>// ARE YOU SURE?</b> ${all ? `LOCK ALL ${t}` : `UNLOCK ALL ${t - f} REMAINING`} IN ${esc(String(name).toUpperCase())}</span>
        <span class="tier-actions"><button class="tier-yes" data-tier-yes="${key}">YES</button><button class="tier-no" data-tier-no>NO</button></span></div>`;
    }
    return viewOnly || !t || kind === "tools" ? "" : `<div class="howto">&#9656;&#xFE0E; Click <b>${esc(String(name).toUpperCase())}</b> again to ${all ? "lock" : "unlock"} the whole section.</div>`;
  }

  let lastCatClick = 0;
  function cancelTier() { pendingTier = null; clearTimeout(pendingTimer); }
  function askTier(key) {
    pendingTier = key; play("warn");
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => { if (pendingTier === key) { pendingTier = null; keepScroll(render); } }, 7000);
  }
  function applyTier(key) {
    let items;
    if (key === "all") {
      items = entries.filter(e => !e.hidden && !e.unknown);
      if (change(items.filter(e => !isFound(e.id)).map(e => e.id), true, "everything")) play("confirm");
      cancelTier(); return;
    }
    if (key.startsWith("tab:")) {
      const [, kind, idx] = key.split(":");
      items = kind === "tools" ? PDA_DATA.tools[+idx].items : kind === "bio" && +idx === -1 ? PDA_DATA.biography.flatMap(x => x.items) : (kind === "bio" ? PDA_DATA.biography : PDA_DATA.documents)[+idx].items;
    } else {
      const [ci, tier] = key.split("|");
      items = PDA_DATA.tools[+ci].items.filter(e => e.tier === +tier);
    }
    const lockAll = items.every(e => isFound(e.id));
    const what = key.startsWith("tab:tools:") ? "a whole category" : key.startsWith("tab:") ? "a whole tab" : "a whole tier";
    if (change(items.map(e => e.id), !lockAll, what)) play(lockAll ? "unmarked" : "confirm");
    cancelTier();
  }

  const TOOL_STAT_COLORS = {
    "CALIBER TYPE": "#ff2a2a", "AUTO": "#ff8a3a", "BURST": "#ff8a3a", "BURST DELAY": "#ff8a3a",
    "BURST AMOUNT": "#ff8a3a", "BURST VOLLEY": "#ff8a3a", "STRENGTH": "#ff4fa0", "AIM TIME": "#35d6ff",
    "SWITCH TIME": "#ffa82a", "RPM": "#fff04a", "ALERT RADIUS": "#5a5aff", "RELOAD MODIFIER": "#2ae0e0",
    "WEAPON TYPE": "#d04aff", "MAX SPREAD": "#9a8aff", "MINIMUM SPREAD": "#9a8aff",
    "SPREAD INCREMENT": "#d8a0ff", "SPREAD DECREASE": "#d8a0ff", "EQUIP TIME": "#e8a070",
    "WEIGHT": "#2a2a2a", "TIER": "#fff89a",
    "MODE": "#8de08d", "DAMAGE": "#ff2a2a", "DEFENSE BYPASS": "#ff7a3a", "SWING TIME": "#ffa82a",
    "RANGE": "#a070ff", "AIM SLOWDOWN": "#d09a6a", "ATTACK SLOWDOWN": "#9a8a7a",
    "GEAR TYPE": "#8a8aff", "DEFENSE INCREASE": "#ff9a40", "SHIELD DURABILITY": "#35d6ff",
    "CARRY WEIGHT INCREASE": "#7ae07a", "QUICK SLOT INCREASE": "#ff4a5a", "SUPER SHIELD INCREASE": "#ff3a3a",
    "CAPACITY": "#e0e664", "RELOAD TIME": "#b168e2", "LOAD AMOUNT": "#de805b", "AMMO TYPE": "#66e565"
  };

  const gapsFor = s => s["CAPACITY"] ? new Set([s.WEIGHT != null ? "WEIGHT" : "TIER"])
    : s["GEAR TYPE"] ? new Set(["TIER"])
    : s["DAMAGE"] ? new Set(["WEIGHT"])
    : s["CALIBER TYPE"] ? new Set(["MAX SPREAD", "AIM SLOWDOWN", "ATTACK SLOWDOWN", "EQUIP TIME", "WEIGHT"])
    : new Set();

  function siblingsOf(e) {
    if (e.section === "tools") return PDA_DATA.tools[e.catIndex].items.slice().sort((a, b) => a.tier - b.tier || collator.compare(label(a), label(b)));
    if (e.section === "bio") return PDA_DATA.biography[e.groupIndex].cards.map(c => c.entry).sort((a, b) => collator.compare(a.name, b.name));
    return PDA_DATA.documents[e.groupIndex].items.slice().sort((a, b) => collator.compare(label(a), label(b)));
  }
  function nextMissing(e) {
    const base = e.card && e.card.entry ? e.card.entry : e;
    const list = siblingsOf(base), i = list.indexOf(base);
    for (let k = 1; k <= list.length; k++) {
      const x = list[(i + k) % list.length];
      if (x !== base && !x.unknown && !x.hidden && !isFound(x.id)) return x;
    }
    return null;
  }
  const typeOf = x => ({ tools: "tool", bio: "person", docs: "doc" }[x.section]);
  const flowBtns = e => {
    const base = e.card && e.card.entry ? e.card.entry : e;
    const got = isFound(base.id), nx = nextMissing(base);
    return `<span class="flow">${!got && !viewOnly ? `<button class="hbtn go" data-marknext="${esc(base.id)}" title="Mark this as found and open the next missing one (N)">&#9733; FOUND + NEXT</button>` : ""}${nx ? `<button class="hbtn" data-next="${esc(nx.id)}" title="Next missing: ${esc(nx.name)} (M)">NEXT MISSING &#9654;</button>` : '<span class="flowdone">ALL FOUND HERE</span>'}</span>`;
  };

  const moreMenu = inner => `<details class="more"><summary title="More: link, fix, compare...">⋯</summary><div class="morebox">${inner}</div></details>`;
  document.addEventListener("click", e => { document.querySelectorAll("details.more[open]").forEach(d => { if (!d.contains(e.target)) d.open = false; }); });
  const linkBtn = id => `<button class="hbtn" data-link="${esc(id)}" title="Copy a link straight to this page">LINK</button>`;
  const ARCHIVED = typeof PDA_CLOUD === "object" && PDA_CLOUD && PDA_CLOUD.archived ? String(PDA_CLOUD.archived) : "";
  const suggestBtn = id => ARCHIVED && !amAdmin() ? "" : `<button class="hbtn" data-suggest="${esc(id)}" title="Send a fix or missing info for this entry (no account needed)">FIX?</button>`;

  function bottomBox(first, textHTML, noteId, extra) {
    const nt = ui.btab === "notes", gt = !!(extra && extra.tab) && ui.btab === "guide";
    const has = !!(notes[noteId] || "").trim();
    return `<div class="dhead btabs"><button class="btab${nt || gt ? "" : " on"}" data-btab="desc">${first}</button>${extra && extra.tab ? extra.tab : ""}<button class="btab${nt ? " on" : ""}" data-btab="notes">My Notes${has ? " •" : ""}</button></div>
      ${nt ? `<textarea class="notes" data-note="${esc(noteId)}" placeholder="Your own notes, saved in this browser (where you found it, what it needs...)">${esc(notes[noteId] || "")}</textarea>` : gt ? extra.body() : `<div class="desc">${textHTML}</div>`}`;
  }
  const paras = t => esc(t).split(/\n\s*\n/).map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");

  let ammoCache = null;
  const ammoLinks = () => ammoCache || (ammoCache = (() => {
    const byName = new Map(entries.filter(x => x.section === "tools" && !x.unknown).map(x => [slug(x.name), x]));
    const magsOf = new Map(), gunsOf = new Map();
    const link = (mag, gun, how) => {
      if (!mag || !gun) return;
      if (!magsOf.has(gun.id)) magsOf.set(gun.id, new Map()); if (!gunsOf.has(mag.id)) gunsOf.set(mag.id, new Map());
      const a = magsOf.get(gun.id), b = gunsOf.get(mag.id);
      a.set(mag, a.get(mag) === "seen" ? "seen" : how); b.set(gun, b.get(gun) === "seen" ? "seen" : how);
    };
    Object.entries(typeof PDA_AMMO_LINKS === "object" ? PDA_AMMO_LINKS : {}).forEach(([m, gs]) => gs.forEach(g => link(byName.get(slug(m)), byName.get(slug(g)), "named")));
    people.forEach(p => {
      const l = p.loadout || [];
      const ws = l.filter(([k]) => k === "Weapon"), ms = l.filter(([k]) => k === "Magazine Loaded");
      if (ws.length === 1) ms.forEach(([, m]) => link(byName.get(loadName(m)), byName.get(loadName(ws[0][1])), "seen"));
    });
    return { magsOf, gunsOf };
  })());
  function ammoLinkHTML(e) {
    const L = ammoLinks(), m = L.magsOf.get(e.id) || L.gunsOf.get(e.id);
    if (!m || !m.size) return "";
    const isMag = L.gunsOf.has(e.id);
    const list = [...m].sort((a, b) => collator.compare(a[0].name, b[0].name)).map(([x, how]) =>
      `<button class="linkish" data-tool="${esc(x.id)}" title="${how === "seen" ? "Seen together in a person's loadout" : "Going by the name"}">${esc(x.name)}</button>${isFound(x.id) ? '<span class="egot"> ✓</span>' : ""}${how === "seen" ? "<sup>*</sup>" : ""}`).join(", ");
    const seen = [...m.values()].includes("seen");
    return `<div class="stat gap"><i style="color:#c8a0ff">${isMag ? "FOR" : "MAGAZINES"}</i>: ${list}</div><div class="ammonote">Going by the names${seen ? "; * = seen loaded together in someone's loadout" : ""}.</div>`;
  }
  function renderToolDetail(e) {
    const got = isFound(e.id);
    const l = label(e);
    const st = e.stats || {};
    const gaps = gapsFor(st);
    const line = (k, v, gap) => {
      const tip = (TIPS.weapon || {})[k];
      return `<div class="stat${gap ? " gap" : ""}"${tip ? ` data-tip="${esc(tip)}"` : ""}><i style="color:${TOOL_STAT_COLORS[k] || "#ddd"}${k === "WEIGHT" ? ";text-shadow:0 0 1px #888" : ""}">${esc(k)}</i>: ${esc(v)}</div>`;
    };
    const block = s => Object.entries(s).filter(([k]) => k !== "WEIGHT").map(([k, v]) => line(k, v, gaps.has(k))).join("");
    const dash = '<div class="stat">--------</div>';
    let statHTML = block(st);

    if (e.modes && e.modes.length) statHTML += dash + e.modes.map(block).join(dash) + dash;
    if (st.WEIGHT != null) statHTML += line("WEIGHT", st.WEIGHT, gaps.has("WEIGHT"));
    statHTML += line("TIER", `TIER ${e.tier}`, gaps.has("TIER") || !e.stats);
    const users = whoCarries(e.name);
    const imgs = imagesOf(e);
    screen.innerHTML = `
      <div class="detail">
        <div class="dbox"><div class="dhead">Preview${arrowsHTML(imgs)}</div>
          <div class="preview gunprev">${previewHTML(imgs, `<span class="ph">${I.gun}</span>`)}
            <button class="star" id="star" data-star="${esc(e.id)}" aria-pressed="${got}" title="${got ? "Found: click to unmark" : "Not found: click to mark"}">${I.star(got)}</button>
          </div></div>
        <div class="dbox"><div class="dhead">Statistics<span class="hright">${flowBtns(e)}${moreMenu((fireModes(e).some(m => m.melee || m.cals.length) ? `<button class="hbtn" data-dmgcalc="${esc(e.id)}" title="Work out its damage against anyone">DAMAGE CALC</button>` : "") + `<button class="hbtn${ui.cmp.includes(e.id) ? " on" : ""}" data-cmp="${esc(e.id)}" title="Add to the weapon comparison">${ui.cmp.includes(e.id) ? "COMPARING ✓" : "COMPARE +"}</button>` + linkBtn(e.id) + suggestBtn(e.id))}<span class="chip ${got ? "status-found" : "status-missing"}">${got ? "FOUND" : "MISSING"}</span><button class="return" id="ret">RETURN</button></span></div>
          <div class="stats"><h2 style="color:${titleCol(e, "#fff")}">// ${esc(l.toUpperCase())}</h2>
            ${statHTML}
            ${causesHTML(e)}
            ${(e.facts || []).map(f => `<div class="stat gap"><i class="fact">${esc(f)}</i></div>`).join("")}
            ${countHTML(e)}
            ${rarityHTML(e)}
            ${communityHTML(e)}
            ${ammoLinkHTML(e)}
            ${users.length ? `<div class="stat gap"><i style="color:#f3ee30">CARRIED BY</i>: ${users.map(u => `<button class="linkish" data-person="${esc(u.id)}">${esc(u.name)}</button>`).join(", ")}</div>` : ""}
          </div></div>
        <div class="dbox comment">${bottomBox("Comment", e.comment ? paras(e.comment) + (e.textWiki && e.comment === (origInfo.get(e) || e).comment ? wikiCredit("tools", e.textWiki) : "") : '<p class="none">No comment.</p>', e.id)}</div>
      </div>`;
  }

  function renderCompare() {
    const list = ui.cmp.map(id => byId.get(id)).filter(Boolean);
    if (!list.length) { detail = null; return render(); }
    const keys = [];
    list.forEach(e => Object.keys(e.stats || {}).forEach(k => { if (!keys.includes(k)) keys.push(k); }));
    keys.push("TIER");
    const val = (e, k) => k === "TIER" ? `TIER ${e.tier}` : ((e.stats || {})[k] ?? "—");
    const rows = keys.map(k => {
      let best = null, worst = null;
      if (NUM_STATS.includes(k) && list.length > 1) {
        const nums = list.map(e => statNum(e, k)).filter(n => n != null);
        if (nums.length > 1 && Math.max(...nums) !== Math.min(...nums)) {
          const hi = HIGHER_BETTER.has(k);
          best = hi ? Math.max(...nums) : Math.min(...nums);
          worst = hi ? Math.min(...nums) : Math.max(...nums);
        }
      }
      return `<tr><th style="color:${TOOL_STAT_COLORS[k] || "#ddd"}"${(TIPS.weapon || {})[k] ? ` data-tip="${esc(TIPS.weapon[k])}"` : ""}>${esc(k)}</th>${list.map(e => {
        const n = statNum(e, k);
        const cls = best != null && n === best ? "best" : worst != null && n === worst ? "worst" : "";
        return `<td class="${cls}">${esc(val(e, k))}</td>`;
      }).join("")}</tr>`;
    }).join("");
    screen.innerHTML = `
      <div class="dbox cmpwrap"><div class="dhead">Weapon Comparison<span class="hright"><button class="hbtn" data-cmpclear>CLEAR ALL</button><button class="return" id="ret">RETURN</button></span></div>
        <div class="cmpscroll"><table class="cmp">
          <thead><tr><th></th>${list.map(e => `<th><button class="linkish" data-tool="${esc(e.id)}">${esc(label(e).toUpperCase())}</button> <button class="xbtn" data-cmprm="${esc(e.id)}" title="Remove">×</button><div class="cmpstat ${isFound(e.id) ? "status-found" : "status-missing"}">${isFound(e.id) ? "FOUND" : "MISSING"}</div></th>`).join("")}</tr></thead>
          <tbody>${rows}<tr><th style="color:#f3ee30">CARRIED BY</th>${list.map(e => { const u = whoCarries(e.name);
            return `<td class="carried">${u.length ? u.map(p => `<button class="linkish" data-person="${esc(p.id)}">${esc(p.name)}</button>`).join(", ") : "—"}</td>`; }).join("")}</tr></tbody></table>
          <p class="cat-note">Green = best of the group, red = worst. Add up to 3 weapons with COMPARE + on their pages.</p>
        </div></div>`;
  }
  const cmpBar = document.createElement("div"); cmpBar.className = "cmpbar"; document.body.appendChild(cmpBar);
  function renderCmpBar() {
    if (!ui.cmp.length || (detail && detail.type === "compare")) { cmpBar.classList.remove("on"); return; }
    cmpBar.innerHTML = `<span>COMPARING ${ui.cmp.length}/3: ${ui.cmp.map(id => esc((byId.get(id) || {}).name || "?")).join(", ")}</span><button data-cb="view">VIEW</button><button data-cb="clear">×</button>`;
    cmpBar.classList.add("on");
  }
  cmpBar.addEventListener("click", e => {
    const b = e.target.closest("[data-cb]"); if (!b) return;
    play("click");
    if (b.dataset.cb === "view") { if (query) clearSearch(false); detail = { type: "compare", id: "" }; }
    else { ui.cmp = []; persistUI(); }
    render();
  });

  const loadName = s => slug(String(s).replace(/\s*\(Random\)\s*$/i, ""));
  function whoCarries(name) {
    const n = slug(name);
    return people.filter(e => (e.loadout || []).some(([k, v]) => k === "Weapon" && loadName(v) === n));
  }

  const ALL_BIO = { name: "Everyone", color: "#ffffff", bg: "#1a1a1a" };
  function renderBio() {
    const groups = PDA_DATA.biography;
    if (ui.bio >= groups.length) ui.bio = 0;
    const isAll = ui.bio === -1;
    const g = isAll ? Object.assign({}, ALL_BIO, { items: groups.flatMap(x => x.items), cards: groups.flatMap(x => x.cards) }) : groups[ui.bio];
    const [af, at] = countOf(groups.flatMap(x => x.items));
    const allTab = `<button class="subtab${af === at ? " complete" : ""}" data-bio="-1" aria-selected="${isAll}" style="--sc:#fff;--sbg:#1a1a1a" title="Everyone, A–Z${isAll ? " · click again to unlock everyone" : ""}">ALL<span class="n">${af}/${at}</span>${pbar(af, at)}</button>`;
    const tabs = allTab + groups.map((x, i) => {
      const [f, t] = countOf(x.items);
      if (ui.hideDone && f === t && i !== ui.bio) return "";
      return `<button class="subtab${f === t ? " complete" : ""}" data-bio="${i}" aria-selected="${i === ui.bio}" style="--sc:${x.color};--sbg:${x.bg}" title="${i === ui.bio ? "Click again to unlock the whole tab" : ""}">${esc(x.name)}<span class="n">${f}/${t}</span>${pbar(f, t)}</button>`;
    }).join("");
    const cards = sortCards(g.cards).filter(c => passFilter(cardFound(c)));
    const grpOf = c => groups[c.entry.groupIndex];
    const html = ui.view === "list" ? cards.map(c => resultHTML(c.entry)).join("") : cards.map(c => cardHTML(c, isAll ? grpOf(c) : g)).join("");
    const none = `<p class="cat-note">${ui.filter === "found" ? "Nothing found here yet." : "All found."}</p>`;
    screen.innerHTML = `<div class="subwrap"><div class="subtabs" role="tablist">${tabs}</div>${tabBarHTML("bio", ui.bio, g.items, g.name)}<div class="cards${ui.view === "list" ? " aslist" : ""}">${html || none}</div></div>`;
  }

  function cardHTML(c, g) {
    const got = cardFound(c);
    const isGroup = c.kind === "group";
    const first = c.members[0];
    const l = isGroup ? c.name : label(first);
    const ci = imagesOf(c.entry, c, first);
    const showPic = got || (settings.missingPics && ci.length);
    const pic = showPic ? (ci.length ? `<img src="${esc(ci[0].src)}" alt="" loading="lazy"${frameStyle(ci[0].frame)} class="${ci[0].frame ? "framed" : ""}${got ? "" : " dimpic"}">` : (isGroup ? I.people : I.person)) : I.question;
    const [f, t] = countOf(c.members);
    const tip = `${l}: ${got ? "found" : "not found"}${isGroup ? ` (${t} variants)` : ""}`;
    return `<button class="card${got ? "" : " missing"}${isGroup ? " group" : ""}${got ? ecls(c.entry) : ""}" data-open="${esc(first.id)}" data-entry="${esc(first.id)}" style="--c:${(got && c.entry.ecolor) || g.color}" title="${esc(tip)}">
      <span class="pic">${pic}</span>
      ${isGroup ? `<span class="count" title="${t} variants">×${t}</span>` : ""}${hstar(c.entry.id, l)}${badges(c.entry)}
      <span class="nm" style="${fit(l, 26)}">${esc(l)}</span></button>`;
  }

  function statRow(key, val) {
    const s = STAT[key] || { c: "#ddd", i: "", u: "", tip: "" };
    let v = String(val);
    if (s.u && v !== "true" && (!/[a-z%]$/i.test(v) || v === "inf")) v += s.u;
    const icon = s.i && SI[s.i] ? `<svg viewBox="${SI[s.i].vb}" fill="currentColor">${SI[s.i].b}</svg>` : "";
    return `<div class="erow" style="--rc:${s.c}" ${s.tip ? `data-tip="${esc(s.tip)}"` : ""}><span class="ei">${icon}</span><span class="ek">${esc(key)}:</span> <span class="ev">${esc(v)}</span></div>`;
  }

  const loadTool = (k, v) => (k === "Weapon" || k === "Magazine Loaded")
    ? entries.find(t => t.section === "tools" && !t.unknown && slug(t.name) === loadName(v)) : null;
  let loadPick = null;
  function loadoutParts(e) {
    const fixed = [], random = [];
    (e.loadout || []).forEach(([k, v]) => { const t = loadTool(k, v); if (!t) return;
      (/\(Random\)\s*$/i.test(v) ? random : fixed).push(t); });
    return { fixed: [...new Set(fixed)], random: [...new Set(random)].filter(t => !fixed.includes(t)) };
  }
  function loadoutMarkHTML(e) {
    const { fixed, random } = loadoutParts(e);
    if (!fixed.length && !random.length) return "";
    const left = fixed.filter(t => !isFound(t.id));
    if (loadPick === e.id && random.length) {
      return `<div class="lmark"><div class="lmark-h">WHICH RANDOM ONES DID YOU GET?</div>
        ${random.map(t => `<label><input type="checkbox" data-lpickid="${esc(t.id)}"${isFound(t.id) ? " checked disabled" : ""}> ${esc(t.name)}${isFound(t.id) ? " (already found)" : ""}</label>`).join("")}
        ${fixed.length ? `<div class="dim">Also marks: ${fixed.map(t => esc(t.name)).join(", ")}</div>` : ""}
        <div class="lmark-b"><button class="mini-btn go" data-lmarkgo="${esc(e.id)}">MARK FOUND</button><button class="mini-btn" data-lmarkcancel>CANCEL</button></div></div>`;
    }
    const all = left.length === 0 && random.every(t => isFound(t.id));
    return `<div class="lmark"><button class="mini-btn${all ? "" : " go"}" data-lmark="${esc(e.id)}"${all ? " disabled" : ""} title="Mark the weapons and magazines this person carries as found">${all ? "✓ ALL THEIR GEAR IS FOUND" : `★ MARK THEIR GEAR FOUND${random.length ? " …" : ` (${left.length})`}`}</button></div>`;
  }
  function renderPersonDetail(e) {
    if (wk.full && wk.full !== e.id) { wk.full = ""; wk.gedit = null; }
    if (wk.full === e.id) return renderGuidePage(e);
    const card = e.card;
    const g = PDA_DATA.biography[e.groupIndex];
    const got = isFound(e.id);
    const l = label(e);
    const base = orderBy(e.base, BASE_ORDER);
    const skills = orderBy(e.skills, SKILL_ORDER);
    const load = e.loadout || [];
    const rows = [
      ...base.map(k => statRow(k, e.base[k])),
      skills.length ? `<div class="esec">- SKILLS -</div>` : "",
      ...skills.map(k => statRow(k, e.skills[k])),
      load.length ? `<div class="esec">- LOADOUT -</div>` : "",
      ...load.map(([k, v]) => {
        const tool = loadTool(k, v);
        if (!tool) return statRow(k, v);
        return statRow(k, v).replace(/<span class="ev">(.*?)<\/span>/, `<button class="ev linkish" data-tool="${esc(tool.id)}" title="Open ${esc(tool.name)}">$1</button>${isFound(tool.id) ? ' <span class="egot" title="Found">✓</span>' : ""}`);
      }),
      loadoutMarkHTML(e),
      `<div class="erarity">${countHTML(card.entry)}${rarityHTML(card.entry)}${communityHTML(e) || communityHTML(card.entry)}</div>`
    ].join("");
    const empty = !base.length && !skills.length && !load.length;
    const members = card.kind === "group" ? card.members : [];
    const mtabs = members.length ? `<div class="mtabs" style="--n:${members.length}">${members.map(m => {
      return `<button class="mtab${m.id === e.id ? " on" : ""}${got ? " got" : ""}" data-member="${esc(m.id)}" title="${esc(m.name)}" style="${fit(m.name, 19)}">${esc(m.name)}</button>`;
    }).join("")}</div>` : "";
    const imgs = imagesOf(e, card.entry, card);
    const desc = e.desc || DESC[e.name] || card.desc || DESC[card.name];
    screen.innerHTML = `
      <div class="pdetail" style="--c:${g.color}">
        <div class="dbox pprev"><div class="dhead">Preview${arrowsHTML(imgs)}</div>
          <div class="preview">${got || settings.missingPics ? previewHTML(imgs, `<span class="ph big">${got ? I.person : I.question}</span>`) : `<span class="ph big">${I.question}</span>`}</div>
        </div>
        <div class="dbox edata"><div class="dhead">Enemy Data
            <span class="hright">${flowBtns(e)}${moreMenu(linkBtn(card.entry.id) + suggestBtn(card.entry.id))}<span class="chip ${got ? "status-found" : "status-missing"}">${got ? "FOUND" : "MISSING"}</span><button class="return" id="ret">RETURN</button></span></div>
          <div class="ename"><span${e.ecolor ? ` style="color:${e.ecolor}"` : ` class="egrad"`}>${esc(l)}</span></div>
          <div class="ebody">
            <div class="erows">${empty ? '<div class="esec" style="color:#888">NO DATA ON FILE</div>' : rows}</div>
            <button class="estar${got ? " on" : ""}" data-star="${esc(e.id)}" aria-pressed="${got}" title="${members.length ? `${got ? "Found" : "Not found"}: this star covers all ${members.length} ${esc(card.name)} variants` : got ? "Found: click to unmark" : "Click to mark as found"}">${I.star(got)}</button>
          </div>
          ${mtabs}
        </div>
        <div class="dbox pdesc">${bottomBox("Description", desc ? paras(desc) + (e.desc || card.desc ? ((e.descWiki || card.descWiki) && desc === ((origInfo.get(e) || e).desc || (origInfo.get(card) || card).desc) ? mhCredit(e.descWiki || card.descWiki) : "") : wikiCredit("bio", DESC[e.name] ? e.name : card.name)) : '<p class="none">No description on file.</p>', e.id, { tab: guideTabHTML(e), body: () => guideBoxHTML(e) })}</div>
      </div>`;
  }

  const DOC_LOOK = {
    "Creepy Glass": { t: "Illusions: Creepy Glass" }, "Metrostation": { t: "Epsilon Metro Station" }, "Swamp": { t: "The Swamp" },
    "Sons Apartment": { t: "Sons Apartments", bar: "rgba(255,190,0,.24)", tc: "#f5ebab" }, "The Lake": { t: "The Devious Lake", tc: "#f2f5c0", bc: "#c7b7a2" },
    "The City": { tc: "#eba882" }, "Civilian Outpost #4": { tc: "#e2676d" }, "Wooden Cottage": { t: "Cottage" }, "Awesome Apartments": { t: "Apartments" },
    "Restaurant": { t: "Unnamed Restaurant" }, "John M4 House": { t: "John M4's House" }, "Library": { t: "The Library" }, "Suburban?": { t: "Suburbans" },
    "Sewers": { t: "The Sewers" }, "Fiona's Diary": { t: "My diary" }, "Resume #451": { form: true }
  };
  const EXIT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#ff2d2d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M20 12H9"/><path d="M13 8l-4 4 4 4"/></svg>';
  function gameDocText(e, look) {
    let t = e.desc != null ? e.desc : DOC_DESC[e.name] || "";
    const title = look.t || e.name;
    if (t.startsWith(title + "\n")) t = t.slice(title.length + 1).replace(/^\n+/, "");
    if (look.form) {
      const parts = t.split(/\n\s*\n/);
      return `<div class="gform">${parts.map(p => /^STATUS:/.test(p) ? `<div class="gstatus">${esc(p)}</div>` : /\?$/.test(p.trim()) && p.length < 80 ? `<div class="gq">${esc(p)}</div>` : `<div class="ga">${esc(p).replace(/\n/g, "<br>")}</div>`).join("")}</div>`;
    }
    return t ? `<div class="gtext"${look.bc ? ` style="color:${look.bc}"` : ""}>${esc(t)}</div>` : '<div class="gtext none">No text on file.</div>';
  }
  function renderDocDetail(e) {
    const inWiki = e.kind === "location" && (e.nopda || ui.tab === "locations");
    if (inWiki && !wk.pda) return renderWiki(e);
    const got = isFound(e.id);
    const l = label(e);
    const imgs = imagesOf(e);
    const look = DOC_LOOK[e.name] || {};
    const nt = ui.btab === "notes";
    let body;
    if (e.tape) body = `<div class="reader-body"><div class="tape"><img src="${esc(imgs[0].src)}" alt="${esc(e.tape.title)}"><button class="tapeplay" data-tape="${esc(e.tape.src)}">${tapeAudio && !tapeAudio.paused && tapeAudio.dataset.src === e.tape.src ? "Stop" : "Play"}</button></div></div>`;
    else if (e.kind === "note" && imgs.length) body = `<div class="reader-body"><div class="notepaper${imgs.length > 1 ? " many" : ""}">${imgs.map(x => `<img src="${esc(x.src)}" alt="${esc(l)}">`).join("")}</div></div>`;
    else body = `<div class="gscroll"><div class="gtitle"${look.bar ? ` style="background:${look.bar}"` : ""}><span${look.tc || e.ecolor ? ` style="color:${look.tc || e.ecolor}"` : ""}>${esc(look.t || l)}</span></div>${gameDocText(e, look)}
        ${imgs.length ? `<div class="gpics">${imgs.map(x => `<img src="${esc(x.src)}" alt="" loading="lazy">`).join("")}</div>` : ""}
        ${e.desc ? "" : wikiCredit("docs", e.name)}${communityHTML(e)}</div>`;
    if (nt) body = `<div class="gscroll"><div class="gtitle"><span>MY NOTES: ${esc(l)}</span></div><textarea class="notes gnotes" data-note="${esc(e.id)}" placeholder="Your own notes, saved in this browser (where you found it, what it needs...)">${esc(notes[e.id] || "")}</textarea></div>`;
    const has = !!(notes[e.id] || "").trim();
    screen.innerHTML = `<div class="gdoc">${body}
      <div class="gfoot">${inWiki ? `<button class="gexit" data-wkback="1" title="Back to the page">${EXIT_ICON}</button>` : `<button class="gexit" id="ret" title="Return">${EXIT_ICON}</button>`}
        <span class="gmid">${inWiki ? '<button class="hbtn" data-wkback="1">BACK TO PAGE</button>' : ""}${flowBtns(e)}<button class="hbtn${nt ? " on" : ""}" data-btab="${nt ? "desc" : "notes"}">${nt ? "BACK TO PAGE" : "MY NOTES" + (has ? " •" : "")}</button>${moreMenu(linkBtn(e.id) + suggestBtn(e.id))}</span>
        <button class="gstar${got ? " on" : ""}" data-star="${esc(e.id)}" aria-pressed="${got}" title="${got ? "Found: click to unmark" : "Click to mark as found"}">${I.star(got)}</button></div></div>`;
  }

  // ---------- Location wiki pages + character guides ----------
  const WIKI_PRE = "d|@wiki|", GUIDE_PRE = "d|@guide|";
  const wk = { for: "", pda: false, edit: null, prev: false, notes: false, full: "", gedit: null };
  const okSrc = u => /^https?:\/\/[^\s"'<>]{4,500}$/.test(u || "") || /^images\/[\w\-.\/]{1,200}$/.test(u || "");
  const parseJSON = s => { try { const j = JSON.parse(s); return j && typeof j === "object" ? j : null; } catch { return null; } };
  const WIKI_BASE = typeof PDA_WIKI_BASE === "object" ? PDA_WIKI_BASE : {};
  function wikiOf(e) {
    const o = overrides[WIKI_PRE + e.id], base = WIKI_BASE[e.baseKey != null ? e.baseKey : e.name];
    if (!o && !base) return null;
    const j = o ? parseJSON(o.desc || "") || {} : base, pics = l => (l || []).filter(x => x && okSrc(x.src)).map(x => ({ src: x.src, cap: String(x.cap || ""), frame: String(x.frame || ""), at: String(x.at || ""), n: +x.n || 0, side: String(x.side || ""), w: +x.w || 0, h: +x.h || 0 }));
    const imgs = pics(j.imgs); if (okSrc(j.pda) && !imgs.some(x => x.src === j.pda)) imgs.unshift({ src: j.pda, cap: "", frame: "" });
    return { info: String(j.info || ""), imgs, pda: "", gallery: pics(j.gallery), credit: j.creditText != null ? String(j.creditText) : /^https:\/\/[\w.-]+\.fandom\.com\//.test(j.credit || "") ? `Text and pictures from the [Once A Normal City Wiki](${j.credit}).` : "", text: String(o ? o.comment || "" : base.text || ""), name: String(j.name || ""), base: !o };
  }
  function guideOf(e) {
    for (const id of [e.id, e.card && e.card.entry && e.card.entry.id]) {
      if (!id) continue; const o = overrides[GUIDE_PRE + id];
      if (o && String(o.comment || "").trim()) return { id, title: String(o.desc || "").trim(), text: String(o.comment) };
    }
    return null;
  }
  const LOC_PRE = "loc|", locMap = new Map(), locTemp = new Map(), locKey = n => String(n).toLowerCase().replace(/[^a-z0-9]/g, "");
  const pdaLocs = () => docGroups("@loc").flatMap(([g]) => g.items.filter(x => !x.unknown && x.kind === "location"));
  function syncLocs() {
    const gi = Math.max(0, PDA_DATA.documents.findIndex(g => g.kind === "location" && !g.tab)), taken = new Set(pdaLocs().map(x => locKey(x.name))), want = new Map();
    Object.keys(WIKI_BASE).forEach(n => { if (!taken.has(locKey(n))) want.set(LOC_PRE + slug(n), { name: n, base: n }); });
    locTemp.forEach((v, id) => want.set(id, { name: v, base: null }));
    Object.keys(overrides).forEach(k => { if (!k.startsWith(WIKI_PRE + LOC_PRE)) return; const id = k.slice(WIKI_PRE.length), j = parseJSON(overrides[k].desc || "") || {}, w = want.get(id) || { base: null }; want.set(id, { name: String(j.name || w.name || id.slice(LOC_PRE.length)).slice(0, 60), base: w.base }); });
    locMap.forEach((e, id) => { if (!want.has(id)) { locMap.delete(id); if (byId.get(id) === e) byId.delete(id); } });
    want.forEach((v, id) => { const e = locMap.get(id) || {}; Object.assign(e, { id, name: v.name, baseKey: v.base, section: "docs", kind: "location", nopda: true, groupIndex: gi, group: (PDA_DATA.documents[gi] || {}).name || "Locations" }); locMap.set(id, e); byId.set(id, e); });
  }
  const LOCCFG = "d|@locs|cfg";
  function locCfg() { const j = parseJSON((overrides[LOCCFG] || {}).desc || "") || {}; const ids = l => (Array.isArray(l) ? l : []).filter(x => typeof x === "string");
    return { cats: Array.isArray(j.cats) ? j.cats.filter(c => c && typeof c.name === "string").map(c => ({ name: c.name.slice(0, 40), ids: ids(c.ids) })) : null, hidden: ids(j.hidden) }; }
  const LOC_CATS = ["Freiden", "Street Solus", "Outside Freiden", "Swamp", "Sacred Place"];
  function locLayout() {
    const cfg = locCfg(), all = new Map([...pdaLocs(), ...locMap.values()].map(e => [e.id, e])), hid = new Set(cfg.hidden), used = new Set();
    const az = l => l.sort((a, b) => collator.compare(label(a), label(b))), vis = e => e && !hid.has(e.id);
    let cats;
    const catOf = e => String((WIKI_BASE[e.baseKey != null ? e.baseKey : e.name] || {}).cat || ""), U = "UNSORTED";
    if (cfg.cats) { cats = cfg.cats.map(c => ({ name: c.name, items: c.ids.map(id => all.get(id)).filter(e => vis(e) && !used.has(e.id) && used.add(e.id)) }));
      az([...all.values()].filter(e => vis(e) && !used.has(e.id))).forEach(e => { const n = catOf(e), c = cats.find(x => n && x.name.toLowerCase() === n.toLowerCase()) || cats.find(x => x.name === U) || (cats.push({ name: U, items: [] }), cats[cats.length - 1]); c.items.push(e); }); }
    else { const m = new Map(LOC_CATS.map(n => [n, []])); az([...all.values()].filter(vis)).forEach(e => { const n = catOf(e) || U; (m.get(n) || m.set(n, []).get(n)).push(e); });
      const u = m.get(U); m.delete(U); if (u) m.set(U, u); cats = [...m].filter(([, l]) => l.length).map(([name, items]) => ({ name, items })); }
    return { cats, hidden: az([...all.values()].filter(e => hid.has(e.id))) };
  }
  const allLocs = () => locLayout().cats.flatMap(c => c.items);
  async function locSaveCfg(cfg, msg) { return wkPut(LOCCFG, { desc: JSON.stringify(cfg), comment: "" }, msg); }
  const wkFind = n => { const k = String(n).toLowerCase().replace(/[^a-z0-9]/g, ""); const m = x => !x.unknown && x.name.toLowerCase().replace(/[^a-z0-9]/g, "") === k; return entries.find(m) || people.find(m) || [...locMap.values()].find(x => m(x) && !locCfg().hidden.includes(x.id)) || null; };
  function wkInline(s) {
    let h = esc(s);
    h = h.replace(/\[\[([^\]|]{1,80})(?:\|([^\]]{1,80}))?\]\]/g, (_, n, t) => { const x = wkFind(n.replace(/&#39;/g, "'").replace(/&amp;/g, "&")); return x ? `<button class="linkish wklink" data-wlink="${esc(x.id)}">${t || n}</button>` : `<span class="wkdead" title="No page called that yet">${t || n}</span>`; });
    h = h.replace(/\[([^\]]{1,120})\]\((https?:\/\/[^\s)"]{4,400})\)/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`);
    h = h.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<i>$2</i>").replace(/~~([^~]+)~~/g, "<s>$1</s>").replace(/`([^`]+)`/g, "<code>$1</code>");
    return h;
  }
  const wkId = t => "wk-" + String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function wkFig(cap, src, opt) {
    const pos = /\b(left|right|center|wide)\b/.exec(opt || "") ; const cls = pos ? pos[1] : "right";
    return `<figure class="wkfig ${cls}"><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy" class="wkzoom">${cap ? `<figcaption>${wkInline(cap)}</figcaption>` : ""}</figure>`;
  }
  // Block markup: ## heading, ### sub, - list, 1. list, > quote, !> tip box, | table |, ---, ![caption|left](url), {gallery} … {/gallery}
  function wkBody(text) {
    const L = String(text || "").replace(/\r/g, "").split("\n"), out = [], toc = [];
    let i = 0, para = [];
    const flush = () => { if (para.length) { out.push(`<p>${para.map(wkInline).join("<br>")}</p>`); para = []; } };
    const imgRe = /^!\[([^\]|]*)(?:\|([^\]]*))?\]\(([^)\s]+)\)\s*$/;
    while (i < L.length) {
      const raw = L[i], t = raw.trim(); let m;
      if (!t) { flush(); i++; continue; }
      if ((m = t.match(/^(#{2,3})\s+(.+)$/)) || (m = t.match(/^(={2,3})\s*(.+?)\s*={2,3}$/))) {
        flush(); const lv = m[1].length, id = wkId(m[2]); toc.push({ lv, t: m[2], id });
        out.push(`<h${lv} class="wkh" id="${id}">${wkInline(m[2])}</h${lv}>`); i++; continue; }
      if (/^-{3,}$/.test(t)) { flush(); out.push("<hr>"); i++; continue; }
      if ((m = t.match(imgRe)) && okSrc(m[3])) { flush(); out.push(wkFig(m[1], m[3], m[2])); i++; continue; }
      if (/^\{gallery\}$/i.test(t)) { flush(); const pics = []; i++;
        while (i < L.length && !/^\{\/gallery\}$/i.test(L[i].trim())) { const g = L[i].trim().match(imgRe); if (g && okSrc(g[3])) pics.push(g); i++; }
        i++; out.push(`<div class="wkgal">${pics.map(g => `<figure><img src="${esc(g[3])}" alt="${esc(g[1])}" loading="lazy" class="wkzoom">${g[1] ? `<figcaption>${wkInline(g[1])}</figcaption>` : ""}</figure>`).join("")}</div>`); continue; }
      if (/^[-*]\s+/.test(t) || /^\d+[.)]\s+/.test(t)) { flush(); const ol = /^\d/.test(t), items = [];
        while (i < L.length && (ol ? /^\s*\d+[.)]\s+/ : /^\s*[-*]\s+/).test(L[i])) { items.push(L[i].trim().replace(/^([-*]|\d+[.)])\s+/, "")); i++; }
        out.push(`<${ol ? "ol" : "ul"}>${items.map(x => `<li>${wkInline(x)}</li>`).join("")}</${ol ? "ol" : "ul"}>`); continue; }
      if (/^!>\s?/.test(t)) { flush(); const b = []; while (i < L.length && /^\s*!>\s?/.test(L[i])) { b.push(L[i].trim().replace(/^!>\s?/, "")); i++; }
        out.push(`<div class="wktip">${b.map(wkInline).join("<br>")}</div>`); continue; }
      if (/^>\s?/.test(t)) { flush(); const b = []; while (i < L.length && /^\s*>\s?/.test(L[i])) { b.push(L[i].trim().replace(/^>\s?/, "")); i++; }
        out.push(`<blockquote>${b.map(wkInline).join("<br>")}</blockquote>`); continue; }
      if (/^\|.*\|$/.test(t)) { flush(); const rows = [];
        while (i < L.length && /^\|.*\|$/.test(L[i].trim())) { rows.push(L[i].trim().slice(1, -1).split("|").map(c => c.trim())); i++; }
        const sep = rows.length > 1 && rows[1].every(c => /^:?-{2,}:?$/.test(c)); if (sep) rows.splice(1, 1);
        out.push(`<div class="wktable"><table>${rows.map((r, k) => `<tr>${r.map(c => sep && k === 0 ? `<th>${wkInline(c)}</th>` : `<td>${wkInline(c)}</td>`).join("")}</tr>`).join("")}</table></div>`); continue; }
      para.push(t); i++;
    }
    flush();
    return { html: out.join(""), toc, blocks: out };
  }
  const tocHTML = toc => toc.filter(x => x.lv === 2).length < 3 ? "" : `<div class="wktocfix"><nav class="wktoc fl${wk.tocOpen ? " open" : ""}"><button class="wktoc-h" data-wktocx="1" title="${wk.tocOpen ? "Hide" : "Show"} contents">CONTENTS <span class="wktoc-a">${wk.tocOpen ? "▾" : "▸"}</span></button><ol>${(() => { let n = 0, s = 0; return toc.map(x => x.lv === 2 ? `<li><a href="#${x.id}" data-wktoc="${x.id}"><span class="dim">${(s = 0, ++n)}</span> ${wkInline(x.t)}</a></li>` : `<li class="sub"><a href="#${x.id}" data-wktoc="${x.id}"><span class="dim">${n}.${++s}</span> ${wkInline(x.t)}</a></li>`).join(""); })()}</ol></nav></div>`;
  function infoRows(info) {
    const out = []; let any = false;
    String(info || "").split("\n").forEach(l => { const t = l.trim(); if (!t) return; let m;
      if ((m = t.match(/^#\s*(.+)$/))) { out.push(`<div class="wkbox-h">${wkInline(m[1])}</div>`); return; }
      if ((m = t.match(/^([^:]{1,40}):\s*(.*)$/))) { any = true; out.push(`<div class="wkrow"><b>${wkInline(m[1])}</b><span>${wkInline(m[2]).replace(/\s*;\s*/g, "<br>")}</span></div>`); return; }
      out.push(`<div class="wkrow wide"><span>${wkInline(t)}</span></div>`); any = true; });
    return any || out.length ? out.join("") : "";
  }
  function pdaCard(e) {
    const look = DOC_LOOK[e.name] || {};
    return `<div class="wkpdacard"><div class="wkbox-h">PDA ENTRY</div>
      <div class="wkpdafull"><div class="gtitle"${look.bar ? ` style="background:${look.bar}"` : ""}><span${look.tc ? ` style="color:${look.tc}"` : ""}>${esc(look.t || e.name)}</span></div>${gameDocText(e, look)}${e.desc ? "" : wikiCredit("docs", e.name)}</div>
      <div class="wkpdagrip" title="Drag to resize. Double-click to reset."></div>
      <div class="wkpdafoot"><button class="hbtn" data-wkpdamore="1" hidden>SHOW ALL ▾</button></div></div>`;
  }
  let wkPdaH = load("pda-wk-pdah", {}) || {}, pdaDrag = null;
  function fitPda(id) {
    const top = screen.querySelector(".wk:not(.wkediting) .wktop"), card = top && top.querySelector(".wkpdacard"); if (!card) return;
    const box = card.querySelector(".wkpdafull"), btn = card.querySelector("[data-wkpdamore]"), toc = top.querySelector(".wktoc");
    box.style.maxHeight = ""; const full = box.scrollHeight, extra = card.offsetHeight - box.offsetHeight;
    const auto = toc ? Math.max(toc.offsetHeight - extra, 160) : 240, lim = +wkPdaH[id] || auto, h = wk.pdaAll ? 0 : lim;
    box.classList.toggle("clip", !!h && full > h + 8); if (h && full > h + 8) box.style.maxHeight = h + "px";
    btn.hidden = full <= lim + 8; btn.textContent = wk.pdaAll ? "SHOW LESS ▴" : "SHOW ALL ▾";
  }
  screen.addEventListener("pointerdown", ev => { const g = ev.target.closest && ev.target.closest(".wkpdagrip"); if (!g || !detail) return; ev.preventDefault();
    const box = g.parentElement.querySelector(".wkpdafull"); pdaDrag = { id: detail.id, box, y0: ev.clientY, h0: box.offsetHeight, full: box.scrollHeight, sc: box.getBoundingClientRect().height / (box.offsetHeight || 1) || 1 }; document.body.classList.add("wknosel"); });
  document.addEventListener("pointermove", ev => { const D = pdaDrag; if (!D) return; const h = Math.max(80, Math.min(D.full, Math.round(D.h0 + (ev.clientY - D.y0) / D.sc))); D.h = h; D.box.style.maxHeight = h + "px"; D.box.classList.add("clip"); });
  document.addEventListener("pointerup", () => { const D = pdaDrag; if (!D) return; pdaDrag = null; document.body.classList.remove("wknosel"); if (D.h) { wkPdaH[D.id] = D.h; save("pda-wk-pdah", wkPdaH); wk.pdaAll = false; fitPda(D.id); } });
  screen.addEventListener("dblclick", ev => { if (!(ev.target.closest && ev.target.closest(".wkpdagrip")) || !detail) return; delete wkPdaH[detail.id]; save("pda-wk-pdah", wkPdaH); wk.pdaAll = false; fitPda(detail.id); });
  screen.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-wkpdamore]"); if (!b || !detail) return; wk.pdaAll = !wk.pdaAll; play("click"); fitPda(detail.id); });
  function pdaPanel(e, w, slim) {
    const got = isFound(e.id), look = DOC_LOOK[e.name] || {};
    const inner = slim ? `<span class="wkpdaslim">${I.wifi}<span>${esc(look.t || e.name)}</span></span>`
      : `<div class="wkpdatext"><div class="gtitle"><span${look.tc ? ` style="color:${look.tc}"` : ""}>${esc(look.t || e.name)}</span></div>${gameDocText(e, look)}</div>`;
    return `<div class="wkbox-h">PDA ENTRY <span class="chip ${got ? "status-found" : "status-missing"}">${got ? "FOUND" : "MISSING"}</span></div>
      <button class="wkpda" data-wkpda="1" title="Open the PDA entry">${inner}<span class="wkpda-go">OPEN IN PDA ›</span></button>`;
  }
  function wkImgsHTML(imgs, name) {
    if (!imgs.length) return `<div class="wkbox-img none">${I.wifi}</div>`;
    const k = ((wk.img || 0) % imgs.length + imgs.length) % imgs.length, im = imgs[k];
    const tabs = imgs.length > 1 ? `<div class="wkimgtabs">${imgs.map((x, j) => `<button class="${j === k ? "on" : ""}" data-wkimg="${j}">${esc(x.cap || "Pic " + (j + 1))}</button>`).join("")}</div>` : "";
    const fr = parseFrame(im.frame);
    return `${tabs}<div class="wkbox-img"><img src="${esc(im.src)}" alt="${esc(name)}" class="wkzoom${fr ? " framed" : ""}"${frameStyle(fr)}></div>${im.cap && imgs.length === 1 ? `<div class="wkcap">${wkInline(im.cap)}</div>` : ""}`;
  }
  const wkCl = (v, a, b) => { v = Math.round(+v || 0); return v ? Math.max(a, Math.min(b, v)) : 0; };
  function wkPlacedFig(x, gi, live, side) {
    const w = wkCl(x.w, 100, 1000), h = wkCl(x.h, 60, 1000), sel = live && wk.sel === gi;
    return `<figure class="wkfig ${side}${live ? " wkedfig" : ""}${sel ? " sel" : ""}" data-gi="${gi}"${w ? ` style="width:${w}px"` : ""}><img src="${esc(x.src)}" alt="${esc(x.cap || "")}" loading="lazy" class="wkzoom" draggable="false"${h ? ` style="height:${h}px;object-fit:cover"` : ""}>${x.cap ? `<figcaption>${wkInline(x.cap)}</figcaption>` : ""}${live ? `<span class="wkrs" title="Drag to resize. Double-click to undo the crop."></span><span class="wkdim"></span>` : ""}${sel ? `<div class="wkfigbar"><button data-figside="left"${side === "left" ? ' class="on"' : ""}>LEFT</button><button data-figside="center"${side === "center" ? ' class="on"' : ""}>MIDDLE</button><button data-figside="right"${side === "right" ? ' class="on"' : ""}>RIGHT</button><button data-figfit="1" title="Undo the crop and size">RESET SIZE</button><button data-figgal="1">TO GALLERY</button></div>` : ""}</figure>`;
  }
  function wkPlace(blocks, placed, gall, live) {
    let alt = 0; const sides = new Map(placed.map(x => [x, /^(left|right|center)$/.test(x.side || "") ? x.side : alt++ % 2 ? "left" : "right"]));
    const drop = (a, n) => live ? `<div class="wkdrop" data-at="${a}" data-n="${n}"></div>` : "";
    const groups = []; let g = { h2: true, head: "", anchor: null, items: [] };
    blocks.forEach(b => { const h = /^<h([23]) class="wkh" id="([^"]+)"/.exec(b);
      if (h) { groups.push(g); g = { h2: h[1] === "2", head: b, anchor: h[2], items: [] }; } else g.items.push(b); });
    groups.push(g);
    const secs = []; let cur = [];
    groups.forEach(gr => {
      if (gr.h2 && cur.length) { secs.push(cur); cur = []; }
      const n = gr.items.length, at = new Map();
      if (gr.anchor) placed.filter(x => x.at === gr.anchor).forEach(x => { let p = Math.max(0, Math.min(n, +x.n || 0)); if (p === n && n && sides.get(x) !== "center") p = n - 1; (at.get(p) || at.set(p, []).get(p)).push(x); });
      const figs = p => (at.get(p) || []).map(x => wkPlacedFig(x, gall.indexOf(x), live, sides.get(x))).join("");
      cur.push(gr.head);
      if (gr.anchor) cur.push(drop(gr.anchor, 0), figs(0));
      gr.items.forEach((b, i) => { cur.push(b); if (gr.anchor) cur.push(drop(gr.anchor, i + 1), figs(i + 1)); });
    });
    if (cur.length) secs.push(cur);
    return secs.map(c => `<div class="wksec">${c.join("")}</div>`).filter(x => x !== '<div class="wksec"></div>').join("");
  }
  function wikiArticleHTML(e, w, live) {
    const got = isFound(e.id), l = label(e), g = PDA_DATA.documents[e.groupIndex];
    const body = wkBody(w && w.text), ids = new Set(body.toc.map(x => x.id)), gall = w ? w.gallery : [];
    const placed = gall.filter(x => okSrc(x.src) && x.at && ids.has(x.at));
    body.html = wkPlace(body.blocks, placed, gall, live);
    const lead = w && w.text.trim() ? "" : (() => { const look = DOC_LOOK[e.name] || {}; let t = e.nopda ? "" : e.desc != null ? e.desc : DOC_DESC[e.name] || ""; const title = look.t || e.name; if (t.startsWith(title + "\n")) t = t.slice(title.length + 1).replace(/^\n+/, "");
      return `<p><b>${esc(l)}</b> is a location in Once A Normal City.</p>${amAdmin() && !live ? '<div class="wktip">No article yet. Press EDIT PAGE to write one.</div>' : ""}`; })();
    const others = allLocs(), nf = () => false;
    const nav = live ? "" : `<div class="wknav"><div class="wknav-h">LOCATIONS</div><div class="wknav-l">${others.map(x => x.id === e.id ? `<b>${esc(label(x))}</b>` : `<button class="linkish${nf(x) ? " wknf" : ""}" data-docnav="${esc(x.id)}"${nf(x) ? ' title="Not found yet"' : ""}>${esc(label(x))}</button>`).join('<span class="wkdot">·</span>')}</div></div>`;
    const gl = w ? w.gallery.filter(x => okSrc(x.src) && !placed.includes(x)) : [], gal = (gl.length ? `<h2 class="wkh" id="wk-gallery">Gallery</h2><div class="wkgal">${gl.map(x => `<figure${live ? ` class="wkgalfig" data-gi="${gall.indexOf(x)}"` : ""}><img src="${esc(x.src)}" alt="" loading="lazy" class="wkzoom">${x.cap ? `<figcaption>${wkInline(x.cap)}</figcaption>` : ""}</figure>`).join("")}</div>` : "") + (live && gall.some(x => okSrc(x.src)) ? '<div class="wkdrop gal" data-gal="1">PUT IT BACK IN THE GALLERY</div>' : "");
    const toc = tocHTML(body.toc.concat(gal ? [{ lv: 2, t: "Gallery", id: "wk-gallery" }] : []));
    const cred = w && w.credit.trim() ? `<p class="wkcredit">${wkInline(w.credit.trim())}</p>` : "";
    return `${toc}<h1 class="wktitle"${e.ecolor ? ` style="color:${e.ecolor}"` : ""}>${esc(l)}</h1>
        <aside class="wkbox"><div class="wkbox-t">${esc(l)}</div>${wkImgsHTML(w ? w.imgs.filter(x => okSrc(x.src)) : [], l)}${infoRows(w && w.info)}</aside>
        ${wk.notes && !live ? `<div class="wknotes"><div class="wkbox-h">MY NOTES <small class="dim">only you can see these, saved in this browser</small></div><textarea class="notes" data-note="${esc(e.id)}" placeholder="Where you found it, what it needs...">${esc(notes[e.id] || "")}</textarea></div>` : ""}
        <div class="wkart">${lead}${e.nopda ? "" : `<div class="wktop">${pdaCard(e)}</div>`}${body.html}${gal}${cred}</div>
        <div class="wkclear"></div>${nav}
        ${live ? "" : `<div class="wkcats">Categories: <span>Locations</span></div>`}`;
  }
  let wkZoom = +(load("pda-wk-zoom", 1)) || 1;
  const wkViewBtns = () => `<span class="wkview"><button class="hbtn" data-wkz="-1" title="Smaller text">A−</button><button class="hbtn" data-wkz="1" title="Bigger text">A+</button><button class="hbtn${wk.fs ? " on" : ""}" data-wkfs="1" title="Full screen (Esc to leave)">${wk.fs ? "EXIT FULL SCREEN" : "FULL SCREEN"}</button></span>`;
  document.addEventListener("keydown", ev => { if (ev.key === "Escape" && wk.fs) { wk.fs = false; ev.stopPropagation(); keepScroll(render); } }, true);
  function renderWiki(e) {
    if (wk.for !== e.id) { wk.for = e.id; wk.fs = false; wk.pdaAll = false; wk.pda = false; wk.edit = null; wk.prev = false; wk.notes = false; wk.img = 0; wk.tocOpen = false; }
    if (wk.edit && !wk.prev) return renderWikiEdit(e);
    const w = wk.edit ? wk.edit.draft : wikiOf(e);
    const got = isFound(e.id), l = label(e), g = PDA_DATA.documents[e.groupIndex];
    const hasNotes = !!(notes[e.id] || "").trim();
    screen.innerHTML = `<div class="wk${wk.edit ? " preview" : ""}${wk.fs ? " fs" : ""}" style="--wkz:${wkZoom}">
      <div class="wkbar"><span class="wkcrumb"><button class="linkish" data-wkret="1">LOCATIONS</button> › ${esc(l)}</span>
        <span class="hright">${wk.edit ? '<span class="chip" style="color:#ffcf4a">PREVIEW</span><button class="hbtn on" data-wkprev="0">BACK TO EDITING</button>' : `${amAdmin() && !viewOnly ? '<button class="hbtn" data-wkedit="1">EDIT PAGE</button>' : ""}<button class="hbtn${wk.notes ? " on" : ""}" data-wknotes="1">MY NOTES${hasNotes ? " •" : ""}</button>${wkViewBtns()}<button class="return" id="ret">RETURN</button>`}</span></div>
      <div class="wkscroll"><article class="wkpage">${wikiArticleHTML(e, w)}</article></div></div>`;
    fitPda(e.id);
  }
  const imgListHTML = (key, list) => `<div class="wkimgs" data-wklist="${key}">${(list.length ? list : [{ src: "", cap: "" }]).map((x, k) => `<div class="wkimgrow"><input data-wkf="${key}.src" value="${esc(x.src)}" placeholder="https:// link, or press UPLOAD" id="wk-${key}-${k}"><button type="button" class="mini-btn" data-upload="#wk-${key}-${k}">UPLOAD</button><input data-wkf="${key}.cap" value="${esc(x.cap || "")}" placeholder="Caption (optional)" maxlength="120"><button type="button" class="mini-btn danger" data-wkrm="${key}|${k}" title="Remove">✕</button>${okSrc(x.src) ? `<img src="${esc(x.src)}" alt="">` : "<span></span>"}</div>`).join("")}</div><button type="button" class="mini-btn" data-wkadd="${key}">+ ANOTHER PICTURE</button>`;
  const TOOLBAR = id => `<div class="wktools" data-for="${id}">
    <button type="button" class="mini-btn" data-wkins="## ^" title="Section heading">H2</button><button type="button" class="mini-btn" data-wkins="### ^" title="Sub-heading">H3</button>
    <button type="button" class="mini-btn" data-wkwrap="**" title="Bold"><b>B</b></button><button type="button" class="mini-btn" data-wkwrap="*" title="Italic"><i>I</i></button>
    <button type="button" class="mini-btn" data-wkins="- ^" title="Bullet list">• LIST</button><button type="button" class="mini-btn" data-wkins="!> ^" title="Tip box">TIP</button><button type="button" class="mini-btn" data-wkins="> ^" title="Quote">QUOTE</button>
    <button type="button" class="mini-btn" data-wkins="| Name | Value |\n| --- | --- |\n| A | B |\n^" title="Table">TABLE</button>
    <button type="button" class="mini-btn" data-wkins="[[^]]" title="Link to another page on the site, by its name">[[LINK]]</button>
    <button type="button" class="mini-btn go" data-wkpic="${id}" title="Upload a picture and put it here">+ PICTURE</button>
    <button type="button" class="mini-btn" data-wkins="{gallery}\n^\n{/gallery}" title="A row of pictures: put picture lines between these">GALLERY</button>
    <span class="dim wkcount" data-count="${id}"></span></div>`;
  const HELP = `<details class="wkhelp"><summary>How to write</summary><p><code>## Heading</code> starts a section (3 or more make a contents box) · <code>### Sub</code> · <code>**bold**</code> <code>*italic*</code> · <code>- item</code> lists · <code>&gt; quote</code> · <code>!&gt; tip</code> box · <code>[[Doe]]</code> or <code>[[Doe|her house]]</code> links to a page on the site · <code>[text](https://…)</code> outside link · <code>![caption](link)</code> a picture on the right; <code>![caption|left](link)</code>, <code>|center</code> or <code>|wide</code> to move it · <code>| a | b |</code> table rows · <code>---</code> line.</p></details>`;
  const infoParse = t => String(t || "").split("\n").map(x => x.trim()).filter(Boolean).map(x => { let m; if ((m = x.match(/^#\s*(.*)$/))) return { h: m[1] }; if ((m = x.match(/^([^:]{1,40}):\s*(.*)$/))) return { k: m[1].trim(), v: m[2] }; return { k: "", v: x }; });
  const infoText = rows => rows.map(r => r.h != null ? (r.h.trim() ? "# " + r.h.trim() : "") : r.k.trim() ? `${r.k.trim()}: ${r.v.trim()}` : r.v.trim()).filter(Boolean).join("\n");
  const wkPicCard = (key, x, k, n) => { const id = `wk-${key}-${k}`, f = parseFrame(x.frame) || { x: 50, y: 50, z: 1 }, top = key === "imgs";
    return `<div class="wkpc" data-wkrow="${key}|${k}">
      <div class="wkpc-pic">${top ? `<div class="framewrap" data-framewrap="#${id}"${okSrc(x.src) ? "" : " hidden"}><div class="framer wkframer" data-framer data-def="50 50 1" data-fx="${f.x}" data-fy="${f.y}" data-fz="${f.z}"${x.frame ? ' data-touched="1"' : ""}><img data-imgprev="#${id}" src="${esc(x.src)}" alt="" draggable="false"${frameStyle(f)}></div>
        <div class="framectl"><label>ZOOM <input type="range" min="1" max="4" step="0.05" value="${f.z}" data-framez></label><button type="button" class="mini-btn" data-framereset>RESET</button></div></div>` : okSrc(x.src) ? `<img class="wkpc-thumb" data-imgprev="#${id}" src="${esc(x.src)}" alt="">` : ""}${okSrc(x.src) ? "" : `<button type="button" class="wkpc-empty" data-upload="#${id}">+ UPLOAD A PICTURE</button>`}</div>
      <div class="wkpc-f"><div class="wkimgrow"><input data-wkf="${key}.src" id="${id}" value="${esc(x.src)}" placeholder="Paste an https:// link or press UPLOAD"><button type="button" class="mini-btn" data-upload="#${id}">UPLOAD</button></div>
        <input data-wkf="${key}.cap" value="${esc(x.cap || "")}" placeholder="${top ? "Tab name (only shows with 2+ pictures)" : "Caption (optional)"}" maxlength="120">${top ? "" : `<label class="wkat">SHOW IT <select data-wkf="${key}.at" data-at="${esc(x.at || "")}">${wkAtOpts(x.at)}</select></label>`}
        <div class="wkpc-b"><button type="button" class="mini-btn" data-wkmv="${key}|${k}|-1"${k ? "" : " disabled"} title="Move up">▲</button><button type="button" class="mini-btn" data-wkmv="${key}|${k}|1"${k < n - 1 ? "" : " disabled"} title="Move down">▼</button><button type="button" class="mini-btn danger" data-wkrm="${key}|${k}">REMOVE</button>${top ? '<span class="dim">Drag the picture to move it, zoom with the slider or wheel.</span>' : ""}</div></div></div>`; };
  const wkAtOpts = at => { const toc = wk.edit ? wkBody(wk.edit.draft.text).toc : []; return `<option value="">in the Gallery at the bottom</option>${toc.map(h => `<option value="${esc(h.id)}"${h.id === at ? " selected" : ""}>beside: ${esc(h.t.replace(/[*_`~\[\]]/g, ""))}</option>`).join("")}`; };
  function renderWikiEdit(e) {
    const d = wk.edit.draft, l = label(e), pub = !!overrides[WIKI_PRE + e.id];
    if (!d.rows) d.rows = infoParse(d.info);
    const sec = (n, t, sub, inner) => `<section class="wkes"><div class="wkes-h"><b>${n}</b> ${t}${sub ? ` <small>${sub}</small>` : ""}</div>${inner}</section>`;
    const rows = d.rows.map((r, k) => r.h != null ? `<div class="wkir head" data-wkir="${k}"><input data-wkih value="${esc(r.h)}" placeholder="Group name, e.g. General" maxlength="40"><button type="button" class="mini-btn danger" data-wkirm="${k}" title="Remove">✕</button></div>`
      : `<div class="wkir" data-wkir="${k}"><input data-wkik value="${esc(r.k)}" placeholder="Label" maxlength="40"><input data-wkiv value="${esc(r.v)}" placeholder="Value, e.g. [[Doe]] or Outside Freiden"><button type="button" class="mini-btn danger" data-wkirm="${k}" title="Remove">✕</button></div>`).join("");
    const list = key => (d[key].length ? d[key] : []).map((x, k) => wkPicCard(key, x, k, d[key].length)).join("");
    screen.innerHTML = `<div class="wk wkediting"><div class="wkbar"><span class="wkcrumb">EDITING: ${esc(l)}</span><span class="hright"><span class="dim wksaved">${d.base ? "Starting from the wiki copy" : ""}</span><button class="hbtn go" data-wksave="1">SAVE</button><button class="hbtn" data-wkcancel="1">CANCEL</button></span></div>
      <div class="wkedgrid"><div class="wkscroll wkedl"><div class="dform wkform">
        ${e.nopda ? sec(0, "NAME", "", `<input data-wkf="name" value="${esc(d.name || l)}" maxlength="60" style="width:100%">`) : ""}
        ${sec(1, "PICTURES", "top of the page box; the first one also shows on the tile", `<div class="wkpcs" data-wklist="imgs">${list("imgs")}</div><button type="button" class="mini-btn go" data-wkadd="imgs">+ ADD PICTURE</button>`)}
        ${sec(2, "INFO BOX", "short facts under the picture", `<div class="wkirs">${rows || '<p class="dim">Nothing yet.</p>'}</div><div class="btnrow"><button type="button" class="mini-btn go" data-wkiadd="row">+ ROW</button><button type="button" class="mini-btn" data-wkiadd="head">+ GROUP HEADING</button></div>`)}
        ${sec(3, "ARTICLE", "", `${TOOLBAR("wk-text")}<textarea data-wkf="text" id="wk-text" rows="16" maxlength="8000" placeholder="Start with a sentence or two about the place, then sections like ## Layout, ## Enemies, ## Loot, ## Tips.">${esc(d.text)}</textarea>${HELP}`)}
        ${sec(4, "GALLERY", "pictures at the bottom of the page", `<div class="wkpcs" data-wklist="gallery">${list("gallery")}</div><button type="button" class="mini-btn" data-wkadd="gallery">+ ADD PICTURE</button>`)}
        ${sec(5, "CREDIT", "small line at the bottom; links work like [text](https://...)", `<input data-wkf="credit" value="${esc(d.credit || "")}" maxlength="300" placeholder="e.g. Text and pictures from the [Once A Normal City Wiki](https://...)." style="width:100%">`)}
        <div class="btnrow"><button class="pbtn" data-wksave="1">SAVE</button><button class="pbtn" data-wkcancel="1">CANCEL</button>${e.nopda ? '<button class="pbtn danger" data-wkreset="1">REMOVE PAGE</button>' : pub ? '<button class="pbtn danger" data-wkreset="1">DELETE PAGE</button>' : ""}</div>
        <p class="dim">Saved pages show for everyone within a minute.</p>
      </div></div>
      <div class="wkscroll wkedr"><div class="wkedr-h">LIVE PREVIEW <small>drag Gallery pictures into the text · click one for options · drag its corner to resize</small></div><article class="wkpage" id="wklive">${wikiArticleHTML(e, d, true)}</article></div></div></div>`;
    wkCount();
  }
  let wkLiveT = 0, wkDrag = null;
  const wkSetAt = (gi, at) => { const sel = screen.querySelectorAll('[data-wkf="gallery.at"]')[gi]; if (sel) { if (at && ![...sel.options].some(o => o.value === at)) sel.innerHTML = wkAtOpts(at); sel.value = at; } };
  screen.addEventListener("pointerdown", ev => {
    if (!wk.edit || ev.button) return; const fig = ev.target.closest && ev.target.closest("#wklive [data-gi]"); if (!fig || ev.target.closest(".wkfigbar")) return;
    ev.preventDefault(); try { getSelection().removeAllRanges(); } catch {} document.body.classList.add("wknosel"); const img = fig.querySelector("img"), r = fig.getBoundingClientRect();
    wkDrag = { gi: +fig.dataset.gi, size: !!ev.target.closest(".wkrs"), x0: ev.clientX, y0: ev.clientY, w0: fig.offsetWidth, h0: img.offsetHeight, sc: r.width / (fig.offsetWidth || 1) || 1, side: ["left", "right", "center"].find(c => fig.classList.contains(c)) || "", fig, img, moved: false };
  });
  document.addEventListener("pointermove", ev => {
    const D = wkDrag; if (!D) return; const dx = (ev.clientX - D.x0) / D.sc, dy = (ev.clientY - D.y0) / D.sc;
    if (D.size) { D.w = wkCl(D.w0 + dx * (D.side === "right" ? -1 : D.side === "center" ? 2 : 1), 100, 1000); D.h = wkCl(D.h0 + dy, 60, 1000); D.moved = true;
      D.fig.style.width = D.w + "px"; D.img.style.height = D.h + "px"; D.img.style.objectFit = "cover"; const dm = D.fig.querySelector(".wkdim"); if (dm) dm.textContent = `${D.img.offsetWidth} × ${D.h}`; D.fig.classList.add("sizing"); return; }
    if (!D.moved && Math.hypot(ev.clientX - D.x0, ev.clientY - D.y0) < 6) return;
    if (!D.moved) { D.moved = true; document.body.classList.add("wkdragging"); D.ghost = document.createElement("img"); D.ghost.src = D.img.src; D.ghost.className = "wkghost"; document.body.appendChild(D.ghost);
      const sc = D.fig.closest(".wkedr"); D.timer = setInterval(() => { if (sc && D.vy) sc.scrollTop += D.vy; }, 16); }
    { const sc = D.fig.closest(".wkedr"); if (sc) { const r = sc.getBoundingClientRect(); D.vy = ev.clientY < r.top + 50 ? -12 : ev.clientY > r.bottom - 50 ? 12 : 0; } }
    D.ghost.style.left = ev.clientX + 12 + "px"; D.ghost.style.top = ev.clientY + 12 + "px";
    const zones = [...document.querySelectorAll("#wklive .wkdrop")]; let best = null, bd = 1e9;
    zones.forEach(z => { const zr = z.getBoundingClientRect(); const d = ev.clientY < zr.top ? zr.top - ev.clientY : ev.clientY > zr.bottom ? ev.clientY - zr.bottom : 0; z.classList.remove("hot"); if (d < bd) { bd = d; best = z; } });
    if (best) best.classList.add("hot"); D.zone = best;
    const art = document.querySelector("#wklive .wkart"); if (art) { const ar = art.getBoundingClientRect(), rel = (ev.clientX - ar.left) / ar.width; D.drop = rel < 0.38 ? "left" : rel > 0.62 ? "right" : "center"; } if (best && !best.dataset.gal) best.dataset.side = { left: "ON THE LEFT", right: "ON THE RIGHT", center: "IN THE MIDDLE" }[D.drop] || "";
  });
  document.addEventListener("pointerup", () => {
    const D = wkDrag; if (!D) return; wkDrag = null; clearInterval(D.timer); document.body.classList.remove("wkdragging", "wknosel"); if (D.ghost) D.ghost.remove();
    const x = wk.edit && wk.edit.draft.gallery[D.gi]; if (!x) return;
    if (D.size) { if (D.moved) { x.w = D.w; x.h = D.h; } wk.sel = D.gi; wkLive(1); return; }
    if (!D.moved) { if (x.at) { wk.sel = wk.sel === D.gi ? null : D.gi; play("click"); wkLive(1); } return; }
    const z = D.zone; if (!z) return;
    if (z.dataset.gal) { x.at = ""; x.n = 0; wk.sel = null; wkSetAt(D.gi, ""); }
    else { x.at = z.dataset.at; x.n = +z.dataset.n; x.side = D.drop || x.side; wk.sel = D.gi; wkSetAt(D.gi, x.at); }
    play("click"); wkLive(1);
  });
  screen.addEventListener("dblclick", ev => { const rs = ev.target.closest && ev.target.closest("#wklive .wkrs"); if (!rs || !wk.edit) return; const x = wk.edit.draft.gallery[+rs.closest("[data-gi]").dataset.gi]; if (x) { x.h = 0; wkLive(1); } });
  screen.addEventListener("click", ev => {
    if (!wk.edit) return; const b = ev.target.closest && ev.target.closest("#wklive .wkfigbar button"); if (!b) return;
    const gi = +b.closest("[data-gi]").dataset.gi, x = wk.edit.draft.gallery[gi]; if (!x) return; play("click");
    if (b.dataset.figside) x.side = b.dataset.figside;
    if (b.dataset.figfit) { x.w = 0; x.h = 0; }
    if (b.dataset.figgal) { x.at = ""; x.n = 0; wk.sel = null; wkSetAt(gi, ""); }
    wkLive(1);
  });
  function wkLive(now) { clearTimeout(wkLiveT); wkLiveT = setTimeout(() => { const box = document.getElementById("wklive"); if (!box || !wk.edit) return; const e = detail && byId.get(detail.id); if (!e) return; wkRead(); box.innerHTML = wikiArticleHTML(e, wk.edit.draft, true); screen.querySelectorAll('[data-wkf="gallery.at"]').forEach(sel => { const v = sel.value; sel.innerHTML = wkAtOpts(v); sel.value = [...sel.options].some(o => o.value === v) ? v : ""; }); }, now ? 0 : 180); }
  function wkCount() { screen.querySelectorAll("[data-count]").forEach(c => { const ta = document.getElementById(c.dataset.count); if (ta) c.textContent = `${ta.value.length} / 8000`; }); }
  function wkRead() {
    const ed = wk.edit || wk.gedit; if (!ed) return; const d = ed.draft;
    if (!screen.querySelector("[data-wkf]")) return;
    ["imgs", "gallery"].forEach(k => { const box = screen.querySelector(`[data-wklist="${k}"]`); if (!box) return;
      const old = d[k] || [];
      d[k] = [...box.querySelectorAll(".wkpc")].map((r, ri) => { const fm = r.querySelector("[data-framer]"), fr = fm && fm.dataset.touched ? frameStr(parseFrame([fm.dataset.fx, fm.dataset.fy, fm.dataset.fz].join(" "))) : "";
        const at = r.querySelector(`[data-wkf="${k}.at"]`), o = old[ri] || {}, av = at ? at.value : "";
        return { src: r.querySelector(`[data-wkf="${k}.src"]`).value.trim(), cap: r.querySelector(`[data-wkf="${k}.cap"]`).value.trim(), frame: fr, at: av, n: o.at === av ? o.n || 0 : 0, side: o.side || "", w: o.w || 0, h: o.h || 0 }; }); });
    if (screen.querySelector(".wkirs")) { d.rows = [...screen.querySelectorAll("[data-wkir]")].map(r => r.classList.contains("head") ? { h: r.querySelector("[data-wkih]").value } : { k: r.querySelector("[data-wkik]").value, v: r.querySelector("[data-wkiv]").value }); d.info = infoText(d.rows); }
    screen.querySelectorAll("[data-wkf]").forEach(el => { const f = el.dataset.wkf; if (!f.includes(".") && f !== "info") d[f] = f === "text" ? el.value : el.value.trim(); });
  }
  async function wkPut(id, data, msg) {
    const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(id), { data, what: "wiki" }).catch(() => [0, {}]);
    if (st !== 200) { toast(r.error || "Couldn't save."); play("warn"); return false; }
    overrides[id] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; save("pda-overrides-v1", overrides); play("confirm"); toast(msg); return true;
  }
  async function wkDel(id, msg) {
    const [st] = await api("DELETE", "/api/admin/overrides/" + encodeURIComponent(id)).catch(() => [0]);
    if (st !== 200) { toast("Couldn't do that right now."); play("warn"); return false; }
    delete overrides[id]; save("pda-overrides-v1", overrides); play("confirm"); toast(msg); return true;
  }
  function insertAt(ta, before, after = "") {
    const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value, sel = v.slice(s, en);
    const lineStart = !before.includes("\n") && /^[#!>\-|{]/.test(before) && s > 0 && v[s - 1] !== "\n" ? "\n" : "";
    ta.value = v.slice(0, s) + lineStart + before + sel + after + v.slice(en);
    const pos = s + lineStart.length + before.length + sel.length; ta.focus(); ta.setSelectionRange(pos, pos); wkCount();
  }
  // Character guide
  function guideTabHTML(e) {
    const gd = guideOf(e);
    if (!gd && !(amAdmin() && !viewOnly)) return "";
    return `<button class="btab${ui.btab === "guide" ? " on" : ""}${gd ? "" : " dimtab"}" data-btab="guide" title="${gd ? "Guides, thoughts and pictures" : "Only you can see this tab until something is written in it"}">${gd ? esc(gd.title || "Guide") : "+ GUIDE"}</button>`;
  }
  function guideBoxHTML(e) {
    const gd = guideOf(e);
    const tools = `<div class="gdtools">${gd ? '<button class="mini-btn" data-gdfull="1">OPEN FULL PAGE</button>' : ""}${amAdmin() && !viewOnly ? `<button class="mini-btn go" data-gdedit="1">${gd ? "EDIT" : "WRITE A GUIDE"}</button>` : ""}</div>`;
    if (!gd) return `<div class="desc"><p class="none">Nothing here yet. This tab stays hidden from everyone else until you write something.</p>${tools}</div>`;
    return `<div class="desc wkart gdsmall">${tools}${wkBody(gd.text).html}<div class="wkclear"></div></div>`;
  }
  function renderGuidePage(e) {
    const gd = guideOf(e), l = label(e), ed = wk.gedit;
    if (ed && !wk.prev) {
      const d = ed.draft;
      screen.innerHTML = `<div class="wk"><div class="wkbar"><span class="wkcrumb">GUIDE: ${esc(l)}</span><span class="hright"><button class="hbtn" data-wkprev="1">PREVIEW</button><button class="hbtn go" data-gdsave="1">SAVE</button><button class="hbtn" data-gdcancel="1">CANCEL</button></span></div>
        <div class="wkscroll"><div class="dform wkform">
          <label>TAB NAME <small>what the tab is called, e.g. Guide, My Take, How to beat</small><input data-wkf="title" maxlength="30" value="${esc(d.title)}" placeholder="Guide"></label>
          ${e.card && e.card.kind === "group" && e.card.members.length > 1 ? `<label class="chk"><input type="checkbox" data-wkf="shared"${d.shared ? " checked" : ""} value="1"> SAME GUIDE FOR EVERY ${esc(e.card.name.toUpperCase())} VARIANT</label>` : ""}
          <label>GUIDE</label>${TOOLBAR("wk-text")}<textarea data-wkf="text" id="wk-text" rows="22" maxlength="8000" placeholder="Your thoughts, tips, how to beat them, pictures...">${esc(d.text)}</textarea>${HELP}
          <div class="btnrow"><button class="pbtn" data-gdsave="1">SAVE</button><button class="pbtn" data-wkprev="1">PREVIEW</button><button class="pbtn" data-gdcancel="1">CANCEL</button>${gd ? '<button class="pbtn danger" data-gdreset="1">DELETE GUIDE</button>' : ""}</div>
          <p class="dim">Leave it empty and the tab stays hidden for everyone else.</p></div></div></div>`;
      wkCount(); return;
    }
    const g = ed ? { title: ed.draft.title, text: ed.draft.text } : gd || { title: "", text: "" };
    const body = wkBody(g.text);
    screen.innerHTML = `<div class="wk${ed ? " preview" : ""}"><div class="wkbar"><span class="wkcrumb"><button class="linkish" data-gdback="1">${esc(l.toUpperCase())}</button> › ${esc(g.title || "Guide")}</span>
      <span class="hright">${ed ? '<span class="chip" style="color:#ffcf4a">PREVIEW</span><button class="hbtn on" data-wkprev="0">BACK TO EDITING</button>' : `${amAdmin() && !viewOnly ? '<button class="hbtn" data-gdedit="1">EDIT</button>' : ""}<button class="return" data-gdback="1">RETURN</button>`}</span></div>
      <div class="wkscroll"><article class="wkpage">${tocHTML(body.toc)}<h1 class="wktitle">${esc(l)}: ${esc(g.title || "Guide")}</h1><div class="wkart">${body.html || '<p class="none">Nothing written yet.</p>'}</div><div class="wkclear"></div></article></div></div>`;
  }
  function startGuideEdit(e) {
    const gd = guideOf(e), cardId = e.card && e.card.entry && e.card.entry.id;
    wk.gedit = { draft: { title: gd ? gd.title : "", text: gd ? gd.text : "", shared: !!(gd && cardId && gd.id === cardId && gd.id !== e.id) }, was: gd ? gd.id : "" };
    wk.full = e.id; wk.prev = false;
  }
  screen.addEventListener("input", ev => { if (ev.target.id === "wk-text") wkCount(); if (wk.edit && ev.target.closest(".wkform")) wkLive(); });
  screen.addEventListener("change", ev => { if (!wk.edit || !ev.target.closest(".wkform")) return; if (ev.target.matches('[data-wkf$=".src"]')) { wkRead(); keepScroll(render); return; } wkLive(); });
  ["pointerup", "wheel"].forEach(t => screen.addEventListener(t, ev => { if (wk.edit && ev.target.closest && ev.target.closest(".wkform [data-framer]")) wkLive(); }, { passive: true }));
  screen.addEventListener("click", async ev => {
    const t = ev.target; if (!t.closest) return;
    const cur = () => detail && byId.get(detail.id) && (byId.get(detail.id).isCard ? byId.get(detail.id).card.members[0] : byId.get(detail.id));
    let b;
    if ((b = t.closest("[data-wlink]"))) { play("click"); wk.full = ""; openEntry({ id: b.dataset.wlink }); return; }
    if ((b = t.closest("[data-wktocx]"))) { ev.preventDefault(); wk.tocOpen = !wk.tocOpen; play("click"); const n = b.closest(".wktoc"); n.classList.toggle("open", wk.tocOpen); b.querySelector(".wktoc-a").textContent = wk.tocOpen ? "▾" : "▸"; b.title = (wk.tocOpen ? "Hide" : "Show") + " contents"; return; }
    if ((b = t.closest("[data-wktoc]"))) { ev.preventDefault(); const h = document.getElementById(b.dataset.wktoc); if (h) h.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if ((b = t.closest(".wkzoom")) && !b.closest("#wklive")) { curImgs = [...screen.querySelectorAll(".wkzoom")].map(x => ({ src: x.getAttribute("src"), caption: x.alt || "" })); imgIndex = curImgs.findIndex(x => x.src === b.getAttribute("src")); openLightbox(); return; }
    if ((b = t.closest("[data-wkimg]"))) { wk.img = +b.dataset.wkimg; play("click"); keepScroll(render); return; }
    if (t.closest("[data-wkpda]")) { wk.pda = true; ui.btab = "desc"; play("open"); render(); return; }
    if (t.closest("[data-wkret]")) { play("close"); wk.fs = false; detail = null; render(); return; }
    if ((b = t.closest("[data-wkz]"))) { wkZoom = Math.round(Math.max(0.8, Math.min(1.6, wkZoom + 0.1 * b.dataset.wkz)) * 10) / 10; save("pda-wk-zoom", wkZoom); play("click"); keepScroll(render); return; }
    if (t.closest("[data-wkfs]")) { wk.fs = !wk.fs; play("click"); keepScroll(render); return; }
    if (t.closest("[data-wkback]")) { wk.pda = false; play("back"); render(); return; }
    if (t.closest("[data-wknotes]")) { wk.notes = !wk.notes; play("click"); keepScroll(render); if (wk.notes) { const ta = screen.querySelector(".wknotes textarea"); if (ta) ta.focus(); } return; }
    const e = cur(); if (!e) return;
    if (t.closest("[data-wkedit]") && amAdmin()) { const w = wikiOf(e) || { info: "", imgs: [], pda: "", gallery: [], text: "", credit: "" }; wk.edit = { draft: JSON.parse(JSON.stringify(w)) }; wk.sel = null; if (!wk.edit.draft.imgs.length) wk.edit.draft.imgs.push({ src: "", cap: "", frame: "" }); wk.prev = false; play("click"); render(); return; }
    if ((b = t.closest("[data-wkmv]")) && wk.edit) { wkRead(); const [k, i, dir] = b.dataset.wkmv.split("|"), a = wk.edit.draft[k], j = +i + +dir; if (j < 0 || j >= a.length) return; [a[+i], a[j]] = [a[j], a[+i]]; play("click"); keepScroll(render); return; }
    if ((b = t.closest("[data-wkiadd]")) && wk.edit) { wkRead(); wk.edit.draft.rows.push(b.dataset.wkiadd === "head" ? { h: "" } : { k: "", v: "" }); play("click"); keepScroll(render); const last = [...screen.querySelectorAll("[data-wkir] input")].slice(b.dataset.wkiadd === "head" ? -1 : -2)[0]; if (last) last.focus(); return; }
    if ((b = t.closest("[data-wkirm]")) && wk.edit) { wkRead(); wk.edit.draft.rows.splice(+b.dataset.wkirm, 1); wk.edit.draft.info = infoText(wk.edit.draft.rows); play("unmarked"); keepScroll(render); return; }
    if ((b = t.closest("[data-wkprev]"))) { wkRead(); wk.prev = b.dataset.wkprev === "1"; play("click"); render(); return; }
    if (t.closest("[data-wkcancel]")) { wk.edit = null; wk.prev = false; if (locTemp.has(e.id) && !overrides[WIKI_PRE + e.id]) { locTemp.delete(e.id); detail = null; } play("back"); render(); return; }
    if ((b = t.closest("[data-wkadd]"))) { wkRead(); (wk.edit.draft[b.dataset.wkadd] = wk.edit.draft[b.dataset.wkadd] || []).push({ src: "", cap: "", frame: "" }); play("click"); keepScroll(render); return; }
    if ((b = t.closest("[data-wkrm]"))) { wkRead(); const [k, i] = b.dataset.wkrm.split("|"); wk.edit.draft[k].splice(+i, 1); play("unmarked"); keepScroll(render); return; }
    if ((b = t.closest("[data-wkins]"))) { const ta = b.closest(".wkform").querySelector("#" + (b.parentNode.dataset.for || "wk-text")); const [a, c] = b.dataset.wkins.split("^"); insertAt(ta, a, c || ""); return; }
    if ((b = t.closest("[data-wkwrap]"))) { const ta = b.closest(".wkform").querySelector("#wk-text"); insertAt(ta, b.dataset.wkwrap, b.dataset.wkwrap); return; }
    if ((b = t.closest("[data-wkpic]"))) { const ta = document.getElementById(b.dataset.wkpic); if (!ta) return;
      const hold = document.createElement("input"); hold.style.display = "none"; document.body.appendChild(hold);
      const pos = [ta.selectionStart, ta.selectionEnd];
      hold.addEventListener("change", () => { if (okSrc(hold.value)) { ta.setSelectionRange(pos[0], pos[1]); insertAt(ta, `![](${hold.value})\n`); } hold.remove(); });
      const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/png,image/jpeg,image/webp,image/gif";
      inp.onchange = () => { if (inp.files && inp.files[0]) uploadImage(inp.files[0], hold); else hold.remove(); }; inp.click(); return; }
    if (t.closest("[data-wksave]") && wk.edit) { wkRead(); const d = wk.edit.draft;
      const clean = l => (l || []).filter(x => okSrc(x.src)).map(x => Object.assign({ src: x.src }, x.cap ? { cap: x.cap.slice(0, 120) } : {}, parseFrame(x.frame) ? { frame: x.frame } : {}, x.at ? { at: String(x.at).slice(0, 60) } : {}, x.at && +x.n ? { n: Math.max(0, Math.min(500, +x.n | 0)) } : {}, /^(left|right|center)$/.test(x.side || "") ? { side: x.side } : {}, wkCl(x.w, 100, 1000) ? { w: wkCl(x.w, 100, 1000) } : {}, wkCl(x.h, 60, 1000) ? { h: wkCl(x.h, 60, 1000) } : {}));
      const bad = [...(d.imgs || []), ...(d.gallery || [])].filter(x => x.src && !okSrc(x.src)).length + (d.pda && !okSrc(d.pda) ? 1 : 0);
      if (bad) { toast("A picture link doesn't look right. It needs to start with https://"); play("warn"); return; }
      if (e.nopda && !String(d.name || "").trim()) { toast("Give the place a name."); play("warn"); return; }
      const json = JSON.stringify(Object.assign(e.nopda ? { name: String(d.name).trim().slice(0, 60) } : {}, { info: d.info || "", imgs: clean(d.imgs), gallery: clean(d.gallery) }, { creditText: String(d.credit || "").trim().slice(0, 300) }));
      if (json.length > 7900) { toast("The infobox and picture lists are too long to save. Trim some."); play("warn"); return; }
      if ((d.text || "").length > 8000) { toast("The article is over 8000 characters. Trim it a little."); play("warn"); return; }
      if (await wkPut(WIKI_PRE + e.id, { desc: json, comment: d.text || "" }, "Page saved.")) { locTemp.delete(e.id); wk.edit = null; wk.prev = false; render(); } return; }
    if ((b = t.closest("[data-wkreset]")) && e.nopda) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "SURE? (ARRANGE / REMOVE CAN PUT IT BACK)"; play("warn"); return; }
      const c = locCfg(), L = locLayout(); if (!c.hidden.includes(e.id)) c.hidden.push(e.id); if (!c.cats) c.cats = L.cats.map(x => ({ name: x.name, ids: x.items.map(y => y.id) }));
      if (await locSaveCfg(c, "Page removed.")) { if (locTemp.has(e.id)) locTemp.delete(e.id); wk.edit = null; detail = null; render(); } return; }
    if ((b = t.closest("[data-wkreset]"))) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "SURE? THIS DELETES THE PAGE"; play("warn"); return; }
      if (await wkDel(WIKI_PRE + e.id, "Page deleted.")) { wk.edit = null; if (e.nopda && !e.baseKey) detail = null; render(); } return; }
    // character guide
    if (t.closest("[data-gdfull]")) { wk.full = e.id; wk.gedit = null; wk.prev = false; play("open"); render(); return; }
    if (t.closest("[data-gdedit]") && amAdmin()) { startGuideEdit(e); play("click"); render(); return; }
    if (t.closest("[data-gdback]")) { wk.full = ""; wk.gedit = null; ui.btab = "guide"; play("back"); render(); return; }
    if (t.closest("[data-gdcancel]")) { const had = !!guideOf(e); wk.gedit = null; wk.prev = false; if (!had) wk.full = ""; play("back"); render(); return; }
    if (t.closest("[data-gdsave]") && wk.gedit) { wkRead(); const sh = screen.querySelector('[data-wkf="shared"]'); const d = wk.gedit.draft; if (sh) d.shared = sh.checked;
      const cardId = e.card && e.card.entry && e.card.entry.id, id = GUIDE_PRE + (d.shared && cardId ? cardId : e.id);
      if ((d.text || "").length > 8000) { toast("That's over 8000 characters. Trim it a little."); play("warn"); return; }
      if (!d.text.trim()) { if (wk.gedit.was && await wkDel(GUIDE_PRE + wk.gedit.was, "Guide removed. The tab is hidden again.")) { wk.gedit = null; wk.full = ""; ui.btab = "desc"; render(); } else if (!wk.gedit.was) { wk.gedit = null; wk.full = ""; render(); } return; }
      if (await wkPut(id, { desc: (d.title || "").slice(0, 30), comment: d.text }, "Guide saved.")) {
        if (wk.gedit.was && GUIDE_PRE + wk.gedit.was !== id) await wkDel(GUIDE_PRE + wk.gedit.was, "Guide saved.");
        wk.gedit = null; wk.prev = false; wk.full = ""; ui.btab = "guide"; render(); }
      return; }
    if ((b = t.closest("[data-gdreset]"))) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "SURE?"; play("warn"); return; }
      if (wk.gedit && wk.gedit.was && await wkDel(GUIDE_PRE + wk.gedit.was, "Guide deleted. The tab is hidden again.")) { wk.gedit = null; wk.full = ""; ui.btab = "desc"; render(); } return; }
  });

  let tapeAudio = null;
  function stopTape() { if (tapeAudio) { tapeAudio.pause(); tapeAudio = null; } }
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-tape]"); if (!b) return;
    if (tapeAudio && !tapeAudio.paused && tapeAudio.dataset.src === b.dataset.tape) { stopTape(); b.textContent = "Play"; play("click"); return; }
    stopTape(); play("click");
    tapeAudio = new Audio(b.dataset.tape); tapeAudio.dataset.src = b.dataset.tape;
    tapeAudio.volume = Math.max(0, Math.min(1, (settings.volume ?? 70) / 100));
    tapeAudio.addEventListener("ended", () => { const x = screen.querySelector("[data-tape]"); if (x) x.textContent = "Play"; tapeAudio = null; });
    tapeAudio.play().catch(() => { toast("Couldn't play the tape."); tapeAudio = null; b.textContent = "Play"; });
    b.textContent = "Stop";
  });
  const DOC_TAB = { location: ["var(--cyan)", "#0a2a2e"], note: ["var(--doc-yellow)", "#24230a"], misc: ["#fff", "#1c1c1c"] };
  function docHTML(e) {
    const got = isFound(e.id);
    const l = label(e);
    const icon = { location: I.wifi, note: I.note, misc: "" }[e.kind];
    if (!got) {
      return `<button class="doc ${e.kind} missing" data-open-doc="${esc(e.id)}" data-entry="${esc(e.id)}" title="${esc(l)}: not found">
        <span class="pic">${I.lock}</span>${hstar(e.id, l)}${badges(e)}
        <span class="nm"><span class="tag">- MISSING -</span>${settings.lockedNames && !e.unknown ? `<span class="sub">${esc(l)}</span>` : ""}</span></button>`;
    }
    const gc = PDA_DATA.documents[e.groupIndex].color, dc = e.ecolor || gc;
    return `<button class="doc ${e.kind}${ecls(e)}" data-open-doc="${esc(e.id)}" data-entry="${esc(e.id)}"${dc ? ` style="--dc:${dc};--dbg:${mixHex(dc, 0.06)}"` : ""} title="${esc(l)}">
      <span class="pic">${(() => { const w = e.kind === "location" && wikiOf(e); return w && w.imgs.length ? `<img class="wkpic" src="${esc(w.imgs[0].src)}" alt="" loading="lazy"${parseFrame(w.imgs[0].frame) ? ` style="object-position:${parseFrame(w.imgs[0].frame).x}% ${parseFrame(w.imgs[0].frame).y}%"` : ""}>` : icon; })()}</span>${hstar(e.id, l)}${badges(e)}<span class="nm" style="${fit(l, 26)}">${esc(l)}</span></button>`;
  }
  function locTile(e) {
    const l = label(e), w = wikiOf(e), im = w && w.imgs[0], fr = im && parseFrame(im.frame);
    return `<button class="doc location nopda" data-open-doc="${esc(e.id)}" title="${esc(l)}"><span class="pic">${im ? `<img class="wkpic" src="${esc(im.src)}" alt="" loading="lazy"${fr ? ` style="object-position:${fr.x}% ${fr.y}%"` : ""}>` : I.wifi}</span><span class="nm" style="${fit(l, 26)}">${esc(l)}</span></button>`;
  }
  let locArr = null;
  function renderLocations() {
    if (locArr && amAdmin()) return renderLocArrange();
    locArr = null;
    const L = locLayout(), adm = amAdmin() && !viewOnly, n = L.cats.reduce((a, c) => a + c.items.length, 0);
    const html = L.cats.map(c => c.items.length ? `<div class="lochead">${esc(c.name.toUpperCase())}</div>${c.items.map(locTile).join("")}` : "").join("");
    screen.innerHTML = `<div class="subwrap"><div class="lochbar"><b>LOCATIONS</b><span class="dim">${n} places</span>${adm ? '<button class="mini-btn" data-locarr="1">ARRANGE / REMOVE</button>' : ""}</div><div class="cards">${html || '<p class="cat-note">Nothing here.</p>'}${adm ? `<form class="locadd" data-locadd="1"><input name="n" maxlength="60" placeholder="Name of a new place" required><button class="mini-btn go">+ NEW PAGE</button></form>` : ""}</div></div>`;
  }
  function renderLocArrange() {
    const all = new Map([...pdaLocs(), ...locMap.values()].map(e => [e.id, e])), a = locArr, nm = id => { const e = all.get(id); return e ? label(e) : id; };
    const opts = ci => a.cats.map((c, k) => `<option value="${k}"${k === ci ? " selected" : ""}>${esc(c.name || "(no name)")}</option>`).join("");
    const cats = a.cats.map((c, ci) => `<section class="wkes locarr"><div class="locarr-h"><input data-lcname="${ci}" value="${esc(c.name)}" placeholder="Category name" maxlength="40"><button class="mini-btn" data-lcmv="${ci}|-1"${ci ? "" : " disabled"}>▲</button><button class="mini-btn" data-lcmv="${ci}|1"${ci < a.cats.length - 1 ? "" : " disabled"}>▼</button><button class="mini-btn" data-lcaz="${ci}">SORT A-Z</button><button class="mini-btn danger" data-lcdel="${ci}" title="Delete the category; its pages go to Other">✕</button></div>
      ${c.ids.map((id, k) => `<div class="locrow"><span class="locn">${esc(nm(id))}</span><button class="mini-btn" data-lcup="${ci}|${k}|-1"${k ? "" : " disabled"}>▲</button><button class="mini-btn" data-lcup="${ci}|${k}|1"${k < c.ids.length - 1 ? "" : " disabled"}>▼</button><select data-lcto="${ci}|${k}" title="Move to category">${opts(ci)}</select><button class="mini-btn danger" data-lcrm="${ci}|${k}">REMOVE</button></div>`).join("") || '<p class="dim">Empty.</p>'}</section>`).join("");
    const hid = a.hidden.map((id, k) => `<div class="locrow"><span class="locn">${esc(nm(id))}</span><button class="mini-btn go" data-lcback="${k}">PUT BACK</button></div>`).join("");
    screen.innerHTML = `<div class="wk"><div class="wkbar"><span class="wkcrumb">ARRANGE LOCATIONS</span><span class="hright"><button class="hbtn go" data-lcsave="1">SAVE</button><button class="hbtn" data-lccancel="1">CANCEL</button></span></div>
      <div class="wkscroll"><div class="dform wkform locform"><p class="dim">Order, categories and removed pages for the LOCATIONS tab. Removing only hides a page from this tab; PDA entries stay in DOCUMENTS.</p>${cats}
      <div class="btnrow"><button class="mini-btn go" data-lcadd="1">+ CATEGORY</button></div>
      <section class="wkes"><div class="wkes-h">REMOVED PAGES</div>${hid || '<p class="dim">None.</p>'}</section>
      <div class="btnrow"><button class="pbtn" data-lcsave="1">SAVE</button><button class="pbtn" data-lccancel="1">CANCEL</button></div></div></div></div>`;
  }
  screen.addEventListener("change", ev => {
    if (!locArr) return; const t = ev.target; let k;
    if ((k = t.dataset.lcname) != null) { locArr.cats[+k].name = t.value.trim(); return; }
    if ((k = t.dataset.lcto) != null) { const [ci, i] = k.split("|").map(Number), to = +t.value; if (to === ci) return; const [id] = locArr.cats[ci].ids.splice(i, 1); locArr.cats[to].ids.push(id); play("click"); keepScroll(render); }
  });
  screen.addEventListener("click", async ev => {
    const t = ev.target; if (!t.closest) return; let b;
    if (t.closest("[data-locarr]") && amAdmin()) { const L = locLayout(); locArr = { cats: L.cats.map(c => ({ name: c.name, ids: c.items.map(e => e.id) })), hidden: L.hidden.map(e => e.id) }; play("open"); render(); return; }
    if (!locArr) return;
    const A = locArr, mv = (l, i, d) => { const j = i + d; if (j < 0 || j >= l.length) return false; [l[i], l[j]] = [l[j], l[i]]; return true; };
    const go = () => { play("click"); keepScroll(render); };
    if ((b = t.closest("[data-lcmv]"))) { const [i, d] = b.dataset.lcmv.split("|").map(Number); if (mv(A.cats, i, d)) go(); return; }
    if ((b = t.closest("[data-lcup]"))) { const [c, i, d] = b.dataset.lcup.split("|").map(Number); if (mv(A.cats[c].ids, i, d)) go(); return; }
    if ((b = t.closest("[data-lcaz]"))) { const all = new Map([...pdaLocs(), ...locMap.values()].map(e => [e.id, e])); A.cats[+b.dataset.lcaz].ids.sort((x, y) => collator.compare(all.get(x) ? label(all.get(x)) : x, all.get(y) ? label(all.get(y)) : y)); go(); return; }
    if ((b = t.closest("[data-lcdel]"))) { const [c] = A.cats.splice(+b.dataset.lcdel, 1); if (c.ids.length) { let o = A.cats.find(x => x.name === "UNSORTED"); if (!o) A.cats.push(o = { name: "UNSORTED", ids: [] }); o.ids.push(...c.ids); } go(); return; }
    if ((b = t.closest("[data-lcrm]"))) { const [c, i] = b.dataset.lcrm.split("|").map(Number); A.hidden.push(...A.cats[c].ids.splice(i, 1)); play("unmarked"); keepScroll(render); return; }
    if ((b = t.closest("[data-lcback]"))) { const [id] = A.hidden.splice(+b.dataset.lcback, 1); (A.cats[A.cats.length - 1] || (A.cats[0] = { name: "UNSORTED", ids: [] })).ids.push(id); go(); return; }
    if (t.closest("[data-lcadd]")) { A.cats.push({ name: "New category", ids: [] }); go(); const l = screen.querySelectorAll("[data-lcname]"); if (l.length) l[l.length - 1].select(); return; }
    if (t.closest("[data-lccancel]")) { locArr = null; play("back"); render(); return; }
    if (t.closest("[data-lcsave]")) { screen.querySelectorAll("[data-lcname]").forEach(x => { A.cats[+x.dataset.lcname].name = x.value.trim(); });
      if (A.cats.some(c => !c.name)) { toast("Every category needs a name."); play("warn"); return; }
      if (await locSaveCfg({ cats: A.cats, hidden: A.hidden }, "Locations saved.")) { locArr = null; render(); } return; }
  });
  screen.addEventListener("submit", ev => {
    const f = ev.target.closest && ev.target.closest("[data-locadd]"); if (!f) return; ev.preventDefault();
    const n = f.n.value.trim(); if (!n || !amAdmin()) return;
    const hit = allLocs().find(x => locKey(label(x)) === locKey(n));
    if (hit) { play("open"); detail = { type: "doc", id: hit.id }; render(); return; }
    const id = LOC_PRE + slug(n); locTemp.set(id, n); syncLocs();
    detail = { type: "doc", id }; wk.for = id; wk.pda = false; wk.prev = false; wk.notes = false; wk.img = 0; wk.tocOpen = false;
    wk.edit = { draft: { name: n, info: "", imgs: [{ src: "", cap: "", frame: "" }], gallery: [], text: "", credit: "" } };
    play("open"); render();
  });
  function renderDocs(tab) {
    const list = docGroups(tab);
    if (!list.length) { screen.innerHTML = `<div class="empty-cat"><b>EMPTY</b>No categories here yet.${amAdmin() ? " Add one in ADMIN → CATEGORIES." : ""}</div>`; return; }
    ui.docsBy = ui.docsBy || {};
    if (!list.some(([, i]) => i === ui.docs)) ui.docs = list.some(([, i]) => i === ui.docsBy[tab]) ? ui.docsBy[tab] : list[0][1];
    ui.docsBy[tab] = ui.docs;
    const g = PDA_DATA.documents[ui.docs];
    const tabs = list.map(([x, i]) => {
      const [f, t] = countOf(x.items);
      if (ui.hideDone && f === t && i !== ui.docs) return "";
      const [c, bg] = x.color ? [x.color, mixHex(x.color, 0.12)] : DOC_TAB[x.kind];
      return `<button class="subtab striped${f === t ? " complete" : ""}" data-docs="${i}" aria-selected="${i === ui.docs}" style="--sc:${c};--sbg:${bg}" title="${i === ui.docs ? "Click again to unlock the whole tab" : ""}">${esc(x.name)}<span class="n">${f}/${t}</span>${pbar(f, t)}</button>`;
    }).join("");
    const items = sortEntries(g.items).filter(e => passFilter(isFound(e.id)));
    const none = `<p class="cat-note">${ui.filter === "found" ? "Nothing found here yet." : "All found."}</p>`;
    const html = ui.view === "list" ? items.map(e => resultHTML(e)).join("") : items.map(docHTML).join("");
    screen.innerHTML = `<div class="subwrap"><div class="subtabs" role="tablist">${tabs}</div>${tabBarHTML("docs", ui.docs, g.items, g.name)}<div class="cards${ui.view === "list" ? " aslist" : ""}">${html || none}</div></div>`;
  }

  function contextOf(e) {
    if (e.section === "tools") return `TOOLS › ${e.group} › TIER ${e.tier}`;
    if (e.section === "bio") return `BIOGRAPHY › ${e.group}${e.card && e.card.kind === "group" ? " › " + e.card.name : ""}`;
    const dg = PDA_DATA.documents[e.groupIndex], tb = dg && dg.tab && tabOf(dg.tab);
    return `${dg && dg.tab === "@loc" ? "LOCATIONS" : tb ? tb.name.toUpperCase() : "DOCUMENTS"} › ${e.group}`;
  }
  function score(name, q) {
    const n = slug(name);
    if (n === q) return 0;
    if (n.startsWith(q)) return 1;
    if (n.split(/[\s\-.'&]+/).some(w => w.startsWith(q))) return 2;
    if (n.includes(q)) return 3;

    const compact = n.replace(/[^a-z0-9]/g, ""), cq = q.replace(/[^a-z0-9]/g, "");
    if (cq && compact.includes(cq)) return 4;

    const split = s => s.split(/[\s\-.'&"/|()]+/).map(w => w.replace(/[^a-z0-9²]/g, "")).filter(Boolean);
    const qw = split(q);
    if (qw.length > 1) {
      const nw = split(n);
      let typo = false;
      const ok = qw.every(w => nw.some(x => x.startsWith(w)) || (w.length >= 4 && nw.some(x => typoDist(w, x.slice(0, w.length)) <= 1) && (typo = true)));
      if (ok) return typo ? 4.8 : 4.5;
    }

    if ((cq.match(/[a-z]/g) || []).length >= 3) {
      const allow = cq.length >= 7 ? 2 : 1;
      const words = n.split(/[\s\-.'&]+/).map(w => w.replace(/[^a-z0-9]/g, "")).filter(Boolean);

      for (let i = 0; i < words.length; i++) {
        const tail = words.slice(i).join("");
        const d = Math.min(typoDist(cq, tail.slice(0, cq.length)), typoDist(cq, tail));
        if (d <= allow) return 5 + i * 0.1 + d * 0.01;
      }
    }
    return -1;
  }

  function typoDist(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }

  function haystack(e) {
    if (e._hay) return e._hay;
    const out = [];
    if (e.section === "tools") {
      Object.entries(e.stats || {}).forEach(([k, v]) => out.push(`${k}: ${v}`));
      out.push(`TIER ${e.tier}`, e.group);
    } else if (e.section === "bio") {
      const src = e.isCard ? e.card.members : [e];
      src.forEach(m => {
        Object.entries(m.base || {}).forEach(([k, v]) => out.push(`${k}: ${v}`));
        Object.entries(m.skills || {}).forEach(([k, v]) => out.push(`${k}: ${v}`));
        (m.loadout || []).forEach(([k, v]) => out.push(`${k}: ${v}`));
      });
      out.push(e.group);
    } else out.push(e.group);
    return (e._hay = out);
  }
  const STYPE = { all: "ALL", tools: "WEAPONS", bio: "PEOPLE", docs: "DOCUMENTS" };
  function renderSearch() {
    const q = slug(query);
    const okType = e => ui.stype === "all" || e.section === ui.stype;
    const okFound = e => passFilter(isFound(e.id));
    const hits = [], statHits = [];
    const pool = [...entries, ...people.filter(v => v.trackId)];
    pool.forEach(e => {
      if (!okType(e) || !okFound(e)) return;
      if (e.unknown) return;
      const sc = score(e.name, q);
      if (sc >= 0) { hits.push([sc, e]); return; }
      if (q.length >= 2 && !e.trackId) {
        const cq = q.replace(/[^a-z0-9]/g, "");
        const m = haystack(e).find(h => h.toLowerCase().includes(q) || (cq.length >= 3 && h.toLowerCase().replace(/[^a-z0-9]/g, "").includes(cq)));
        if (m) statHits.push([e, m]);
      }
    });
    hits.sort((a, b) => a[0] - b[0] || (isFound(a[1].id) === isFound(b[1].id) ? collator.compare(a[1].name, b[1].name) : isFound(a[1].id) ? -1 : 1));
    const section = (title, rows, n) => n ? `<div class="sgroup"><div class="tier-head">${title}<small>${n}</small></div>${rows}</div>` : "";
    const by = sec => hits.filter(h => h[1].section === sec).map(h => h[1]);
    const chips = `<div class="chips">${Object.entries(STYPE).map(([k, v]) => `<button class="chip-btn" data-stype="${k}" aria-pressed="${ui.stype === k}">${v}</button>`).join("")}
      <span class="chips-note">Showing ${ui.filter === "all" ? "found + missing" : ui.filter} · change with the buttons above${hits.some(h => h[0] >= 5) ? " · includes close spellings" : ""}</span></div>`;
    const html =
      section("TOOLS", by("tools").map(e => resultHTML(e)).join(""), by("tools").length) +
      section("PEOPLE", by("bio").map(e => resultHTML(e)).join(""), by("bio").length) +
      section("DOCUMENTS", by("docs").map(e => resultHTML(e)).join(""), by("docs").length) +
      section("MATCHING STATS", statHits.map(([e, m]) => resultHTML(e, m)).join(""), statHits.length);
    screen.innerHTML = `<div class="results">${chips}${html || `<div class="empty-cat"><b>NO MATCHES</b>Nothing in the PDA matches “${esc(query)}”.</div>`}</div>`;
  }
  function resultHTML(e, ctx) {
    const got = isFound(e.id);
    const open = { tools: "data-open-tool", bio: "data-open", docs: "data-open-doc" }[e.section];
    return `<div class="sres${got ? " got" : ""}${e.special ? " special" : ""}${e.gold ? " gold" : ""}${got ? ecls(e) : ""}"${eSty(e)}>
      <button class="sres-main" ${open}="${esc(e.id)}" data-entry="${esc(e.id)}" title="Open ${esc(label(e))}">
        <span class="sres-ic" data-star="${esc(e.id)}" role="checkbox" aria-checked="${got}" title="${got ? "Found: click to unmark" : "Click to mark as found"}">${got ? I.check : '<span class="box"></span>'}</span>
        <span class="sres-name">${esc(label(e))}${badges(e)}</span>
        <span class="sres-ctx">${esc(ctx || contextOf(e))}</span>
      </button>
      <button class="sres-star${got ? " on" : ""}" data-star="${esc(e.id)}" aria-pressed="${got}" title="${got ? "Found: click to unmark" : "Click to mark as found"}">${I.star(got)}</button>
    </div>`;
  }

  const PICKERS = {};
  const pkState = {};
  const pkFold = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9$+.]+/g, " ").trim();
  function pickerHTML(key, cfg) {
    PICKERS[key] = cfg;
    const st = pkState[key] || (pkState[key] = { chip: "", hi: 0 });
    return `<div class="picker" data-pk="${key}"><input class="pk-in" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(cfg.placeholder || "Type to search…")}" aria-label="${esc(cfg.label || "Search")}">
      <div class="pk-pop" hidden></div></div>`;
  }
  function pkFilter(key, q) {
    const cfg = PICKERS[key], st = pkState[key];
    const words = pkFold(q).split(" ").filter(Boolean);
    const scored = [];
    cfg.items.forEach((it, i) => {
      if (st.chip && it.group !== st.chip) return;
      const toks = (it._t || (it._t = pkFold(it.label + " " + (it.alias || "")).split(" ")));
      let sc = 0;
      for (const w of words) {
        if (toks.includes(w)) continue;
        if (toks.some(x => x.startsWith(w))) { sc += 1; continue; }
        if (toks.join(" ").includes(w)) { sc += 3; continue; }
        return;
      }
      scored.push([sc, i, it]);
    });
    if (words.length) scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return scored.map(x => x[2]);
  }
  function pkDraw(root) {
    const key = root.dataset.pk, cfg = PICKERS[key], st = pkState[key]; if (!cfg) return;
    const inp = root.querySelector(".pk-in"), pop = root.querySelector(".pk-pop");
    const list = pkFilter(key, inp.value);
    st.hi = Math.max(0, Math.min(st.hi, list.length - 1));
    const groups = [...new Set(cfg.items.map(i => i.group).filter(Boolean))];
    const chips = cfg.chips !== false && groups.length > 1 ? `<div class="pk-chips"><button type="button" class="pk-chip${st.chip ? "" : " on"}" data-pkchip="">ALL</button>${groups.map(g => `<button type="button" class="pk-chip${st.chip === g ? " on" : ""}" data-pkchip="${esc(g)}">${esc(g)}</button>`).join("")}</div>` : "";
    let last = null, html = "";
    list.slice(0, 150).forEach((it, i) => {
      const searching = !!inp.value.trim();
      if (!searching && it.group && it.group !== last && !st.chip) { html += `<div class="pk-grp">${esc(it.group)}</div>`; last = it.group; }
      const sub = [searching && !st.chip ? it.group : "", it.sub].filter(Boolean).join(" · ");
      html += `<div class="pk-opt${i === st.hi ? " hi" : ""}${it.hot ? " hot" : ""}"${it.hot ? ' title="One hit kills them with some ammo"' : ""} data-pkv="${esc(it.v)}" data-pki="${i}">${it.star ? '<span class="pk-star">★</span>' : ""}<span class="pk-l">${esc(it.label)}</span>${sub ? `<span class="pk-sub">${esc(sub)}</span>` : ""}</div>`;
    });
    pop.innerHTML = chips + `<div class="pk-scroll">${html || '<div class="pk-none">Nothing matches.</div>'}${list.length > 150 ? `<div class="pk-none">${list.length - 150} more: keep typing…</div>` : ""}</div>`;
    pop.hidden = false;
    const h = pop.querySelector(".pk-opt.hi"); if (h) { const sc = pop.querySelector(".pk-scroll"); const t = h.offsetTop - sc.offsetTop; if (t < sc.scrollTop) sc.scrollTop = t; else if (t + h.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = t + h.offsetHeight - sc.clientHeight; }
  }
  function pkPick(root, v) {
    const key = root.dataset.pk, cfg = PICKERS[key]; if (!cfg) return;
    const keep = cfg.keepOpen, q = keep ? root.querySelector(".pk-in").value : "";
    cfg.onPick(v);
    if (keep) requestAnimationFrame(() => { const r = screen.querySelector(`[data-pk="${key}"]`); if (!r) return; const i = r.querySelector(".pk-in"); i.value = q; i.focus(); i.select(); pkDraw(r); });
  }
  screen.addEventListener("focusin", e => { const r = e.target.closest && e.target.closest(".picker"); if (r && e.target.matches(".pk-in")) pkDraw(r); });
  screen.addEventListener("input", e => { if (!e.target.matches || !e.target.matches(".pk-in")) return; const r = e.target.closest(".picker"); pkState[r.dataset.pk].hi = 0; pkDraw(r); });
  screen.addEventListener("focusout", e => { const r = e.target.closest && e.target.closest(".picker"); if (r && e.target.matches(".pk-in")) { const cfg = PICKERS[r.dataset.pk], v = e.target.value.trim(); if (cfg && cfg.onFree && /^[\d.,]+\s*x?$/i.test(v)) { setTimeout(() => cfg.onFree(v), 130); return; } } if (r) setTimeout(() => { if (!r.contains(document.activeElement)) { const p = r.querySelector(".pk-pop"); if (p) p.hidden = true; } }, 120); });
  screen.addEventListener("keydown", e => {
    if (!e.target.matches || !e.target.matches(".pk-in")) return;
    const r = e.target.closest(".picker"), st = pkState[r.dataset.pk], n = pkFilter(r.dataset.pk, e.target.value).length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); st.hi = (st.hi + (e.key === "ArrowDown" ? 1 : -1) + n) % Math.max(1, n); pkDraw(r); }
    else if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); const cfg = PICKERS[r.dataset.pk], v = e.target.value.trim(); if (cfg && cfg.onFree && /^[\d.,]+\s*x?$/i.test(v)) { cfg.onFree(v); return; } const it = pkFilter(r.dataset.pk, e.target.value)[st.hi]; if (it) pkPick(r, it.v); }
    else if (e.key === "Escape") { e.stopPropagation(); r.querySelector(".pk-pop").hidden = true; e.target.blur(); }
  }, true);
  screen.addEventListener("mousedown", e => {
    const r = e.target.closest && e.target.closest(".picker"); if (!r) return;
    const ch = e.target.closest("[data-pkchip]");
    if (ch) { e.preventDefault(); pkState[r.dataset.pk].chip = ch.dataset.pkchip; pkState[r.dataset.pk].hi = 0; play("click"); pkDraw(r); return; }
    const o = e.target.closest("[data-pkv]");
    if (o) { e.preventDefault(); pkPick(r, o.dataset.pkv); }
  });

  const AMMO = (typeof PDA_AMMO === "object" && PDA_AMMO) || { groups: [] };
  const CAL_ALIAS = { "5 KG BIO-SLUG": ["8x25mm / .50 BC / Bio-slug", "5 KG-Somafluid Slug"], "Rocket": ["Anti-personnel rocket"], "6.8x51mm": ["6.8x51mm SIG"] };

  const AMMO_ORIG = JSON.parse(JSON.stringify(AMMO.groups));
  const FIX_YESNO = new Set(["shieldPierce", "fracture", "weakness"]);
  const fixVal = (f, v) => FIX_YESNO.has(f.key) ? (/^(true|yes)$/i.test(String(v || "").trim()) ? "Yes" : "No") : f.key === "bleed" && !v ? "None" : (v || "—");
  const AMMO_KEYS = [["base", "BASE DAMAGE"], ["mult", "DAMAGE MULT"], ["spread", "SPREAD MULT"], ["proj", "# OF PROJECTILES"], ["pen", "ARMOR PEN"], ["shieldPierce", "SHIELD PIERCING"], ["fracture", "FRACTURE"], ["bleed", "CAUSES BLEED"], ["saBypass", "SUPER ARMOR BYPASS"], ["ssBypass", "SUPERSHIELD BYPASS"], ["weakness", "CAUSES WEAKNESS"], ["statuses", "STATUSES"], ["alert", "ALERT RADIUS MULT"]];
  const ammoId = (cal, name) => `a|${slug(cal)}|${slug(name)}`;
  const ammoNum = v => { const m = String(v == null ? "" : v).replace(/(^|[^\w])[Oo](?=[.,]\d)/g, "$10").match(/-?(?:\d+(?:[.,]\d+)?|[.,]\d+)/); return m ? parseFloat(m[0].replace(",", ".").replace(/^(-?)\./, "$10.")) : null; };
  const ammoFrac = v => { const n = ammoNum(v); if (n == null) return null; return /[%&]/.test(String(v)) || n > 1 ? n / 100 : n; };
  const parseAmmo = (name, raw) => ({ name, raw, base: ammoNum(raw.base) || 0, mult: ammoNum(raw.mult) == null ? 1 : ammoNum(raw.mult), spreadMult: ammoNum(raw.spread) == null ? 1 : ammoNum(raw.spread),
    proj: ammoNum(raw.proj) || 1, pen: ammoFrac(raw.pen) || 0, saBypass: ammoFrac(raw.saBypass) || 0, trueOnDirect: /\*/.test(raw.pen || "") });
  let ammoAll = [];
  function applyAmmoOv(ov) {
    const groups = JSON.parse(JSON.stringify(AMMO_ORIG));
    Object.entries(ov || {}).forEach(([id, o]) => {
      if (!id.startsWith("a|") || !o) return;
      const sheet = !!(o.stats && o.stats._SHEET), mark = sheet ? { fromSheet: true } : { edited: o.updated || 1, note: o.note || "" };
      if (o.ammoAdd) {
        let g = groups.find(x => slug(x.caliber) === slug(o.ammoAdd.caliber));
        if (!g) { g = { section: "OTHER", caliber: o.ammoAdd.caliber, sheet: (o.stats && o.stats._SHEETNAME) || "", items: [], added: true }; groups.push(g); }
        if (g.items.some(x => slug(x.name) === slug(o.ammoAdd.name))) return;
        g.items.push(Object.assign(parseAmmo(o.ammoAdd.name, Object.assign(Object.fromEntries(AMMO_KEYS.map(([k]) => [k, ""])), o.ammo || {})), mark, { added: true }));
        return;
      }
      groups.forEach(g => g.items.forEach((a, i) => { if (ammoId(g.caliber, a.name) === id) g.items[i] = Object.assign(parseAmmo(a.name, Object.assign({}, a.raw, o.ammo || {})), mark); }));
    });
    AMMO.groups = groups;
    ammoAll = AMMO.groups.flatMap((g, gi) => g.items.map((a, ai) => ({ ...a, key: gi + ":" + ai, id: ammoId(g.caliber, a.name), caliber: g.caliber, section: g.section, notes: g.notes })));
  }
  applyAmmoOv(OV_CACHE);
  const ammoFor = cal => {
    if (CAL_ALIAS[cal]) { const [c, n] = CAL_ALIAS[cal]; return ammoAll.filter(a => a.caliber === c && (!n || a.name === n)); }
    return ammoAll.filter(a => a.caliber === cal);
  };
  const xnum = v => { const n = parseFloat(String(v == null ? "" : v).replace(",", ".")); return isNaN(n) ? null : n; };
  const fmt2 = n => n == null || !isFinite(n) ? "—" : String(Math.round(n * 100) / 100);

  function fireModes(e) {
    if (!e || !e.stats) return [];
    const list = [e.stats, ...(e.modes || [])];
    return list.map((s, i) => ({ i, label: s.MODE || (i ? "Mode " + (i + 1) : "Base"), s,
      melee: s.DAMAGE != null && !s["CALIBER TYPE"],
      cals: String(s["CALIBER TYPE"] || "").split("|").map(x => x.trim()).filter(Boolean),
      strength: xnum(s.STRENGTH) || 1, rpm: xnum(s.RPM) }));
  }
  const dmgWeapons = () => allTools().filter(e => !e.unknown && fireModes(e).some(m => m.melee || m.cals.length));

  const tgtName = p => { const c = p.card; return c && c.kind === "group" && c.members && c.members.length > 1 && c.name && c.name !== p.name ? `${c.name} (${p.name})` : p.name; };
  const dmgTargets = () => people.filter(p => p.base && p.base.Health != null && isFinite(+p.base.Health));

  function calcHit({ dmg, sa, saBypass, def, pen, trueDmg, ensa = 0 }) {
    const effSA = trueDmg ? 0 : Math.max(0, sa - saBypass * 100) - ensa;
    const afterSA = dmg > 0 ? dmg / Math.pow(dmg, effSA / 100) : 0;
    const effDef = trueDmg ? 0 : Math.min(100, def * (1 - Math.min(1, pen)));
    return { effSA, afterSA, effDef, final: afterSA * (1 - effDef / 100) };
  }

  const ATK_DEF = { gun: "", mode: 0, ammo: "", str: true, hits: "", direct: true, custom: "", fire: "" };
  function dmgState() {
    const d = ui.dmg || (ui.dmg = {});
    const out = Object.assign({ ...ATK_DEF, target: "", hp: "100", def: "0", sa: "0", ss: "0", sh: "0", vs: false }, d);
    out.b = Object.assign({ ...ATK_DEF }, d.b || {});
    out.p = Object.assign({ ...ATK_DEF }, d.p || {});
    out.pre = !!d.pre; out.pn = d.pn != null ? String(d.pn) : "1";
    return out;
  }

  function dmgSet(k, v) {
    const d = ui.dmg = dmgState();
    const s = k.startsWith("b.") ? d.b : k.startsWith("p.") ? d.p : d, key = k.replace(/^[bp]\./, "");
    s[key] = v;
    if (key === "gun") { s.mode = 0; s.ammo = ""; s.hits = ""; s.fire = ""; }
    if (key === "mode") { s.mode = +v; s.ammo = ""; s.hits = ""; s.fire = ""; }
    if (key === "ammo") s.hits = "";
    return d;
  }
  function setDmg(k, v) { dmgSet(k, v); persistUI(); play("marked"); keepScroll(render); }

  const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
  function dmgLink() {
    const d = dmgState();
    const atk = s => { const o = {}; if (s.gun) o.g = s.gun; if (+s.mode) o.m = +s.mode; if (s.ammo) o.a = s.ammo; if (!s.str) o.s = 0; if (s.hits !== "") o.h = s.hits; if (!s.direct) o.d = 0; if (s.custom !== "") o.c = s.custom; if (s.fire) o.f = s.fire; return o; };
    const o = { A: atk(d) };
    if (d.target) o.t = d.target; else o.n = [d.hp, d.def, d.sa, d.ss, d.sh];
    if (d.vs) o.B = atk(d.b);
    if (d.pre) { o.P = atk(d.p); o.pn = d.pn; }
    if (d.weak) o.wk = 1; if (d.enerv) o.en = 1;
    return `${ROOT}#dmg=${b64u(JSON.stringify(o))}`;
  }
  function readDmgLink(hash) {
    const m = /^#dmg=([A-Za-z0-9_-]+)$/.exec(hash || ""); if (!m) return false;
    let o; try { o = JSON.parse(unb64u(m[1])); } catch { return false; }
    if (!o || typeof o !== "object") return false;
    const atk = a => { a = a && typeof a === "object" ? a : {}; const g = typeof a.g === "string" && byId.has(a.g) ? a.g : "";
      return { gun: g, mode: g ? Math.max(0, parseInt(a.m) || 0) : 0, ammo: typeof a.a === "string" ? a.a : "", str: a.s !== 0, hits: a.h != null ? String(a.h) : "", direct: a.d !== 0, custom: a.c != null ? String(a.c) : "", fire: a.f === "burst" || a.f === "auto" ? a.f : "" }; };
    const d = Object.assign({}, atk(o.A));
    d.target = typeof o.t === "string" && people.some(p => p.id === o.t) ? o.t : "";
    const n = Array.isArray(o.n) ? o.n : [];
    ["hp", "def", "sa", "ss", "sh"].forEach((k, i) => { d[k] = n[i] != null && isFinite(+n[i]) ? String(n[i]) : { hp: "100" }[k] || "0"; });
    d.vs = !!o.B; d.b = atk(o.B);
    d.weak = !!o.wk; d.enerv = !!o.en;
    d.pre = !!o.P; d.p = atk(o.P); d.pn = o.pn != null && isFinite(+o.pn) ? String(Math.max(0, Math.floor(+o.pn))) : "1";
    ui.dmg = d; ui.tab = "damage"; detail = null;
    return true;
  }

  const BEST_AUTO = 10, WEAK_DEF = 15, ENERV_SA = 14;
  const debuffHTML = (o, attr) => `<div class="incfx debuffs"><label class="chk"><input type="checkbox" ${attr}="weak"${o.weak ? " checked" : ""}> <b>Weakness</b> <span class="dim">−${WEAK_DEF}% defense</span></label><label class="chk"><input type="checkbox" ${attr}="enerv"${o.enerv ? " checked" : ""}> <b>Enervated</b> <span class="dim">−${ENERV_SA}% super armour</span></label></div>`;
  function renderDamage() {
    const d = dmgState();
    const weapons = dmgWeapons();
    const vs = !!d.vs;

    const tgt = d.target && people.find(p => p.id === d.target);
    const tb = tgt ? tgt.base : null;
    const hp = tb ? +tb.Health : xnum(d.hp) || 0;
    const def = (tb ? +(tb.Defense || 0) : xnum(d.def) || 0) - (d.weak ? WEAK_DEF : 0);
    const sa = tb ? +(tb["Super Armour"] || 0) : xnum(d.sa) || 0;
    const ENS = d.enerv ? ENERV_SA : 0;
    const ss = Math.max(0, Math.floor(tb ? +(tb.Supershield || 0) : xnum(d.ss) || 0));
    const shield = Math.max(0, tb ? +(tb.Shield || 0) : xnum(d.sh) || 0);
    const tgtLabel = tgt ? tgtName(tgt) : "these numbers";
    const obsidian = !!(tb && String(tb.Obsidian).toLowerCase() === "true");
    const obsPierce = am => !!am && [am.caliber, am.name].some(x => /^(12\.7x55|\.?50 BMG)/i.test(String(x || "").trim()));
    const isWC = !!(tgt && ["WC Elite Tank", "WC Golem", "Augustus Bartholomew"].includes(tgt.name));
    const blocked = B => ss > 0 ? Math.floor(ss / (1 + B)) : 0;
    let st0 = { h: hp, sh: shield, ss, p2: false };
    const maria = !!(tgt && /^Maria Hatty Kirsten/i.test(tgt.name));
    const flowerT = !!(tgt && tgt.name === "Flower Woman");
    function runHits(st, sht0, b, ig, max) {
      const P2 = 400;
      let two = !!st.p2, sht = two && sht0.p2 ? sht0.p2 : sht0;
      const prep = x => { const p = Math.max(1, Math.round(x.proj || 1)), f = x.final; return { p, f, fk: k => k >= p ? f : x.fk ? x.fk(k) : f * k / p }; };
      let { p, f, fk } = prep(sht);
      let h = st.h, sh = st.sh, s2 = st.ss, n = 0, nb = 0, nss = 0, nsh = 0, fw = !!st.fw;
      const flip = () => { if (!two && sht0.p2 && h > 1e-9 && h <= P2) { two = true; sh += 200; sht = sht0.p2; ({ p, f, fk } = prep(sht)); } };
      while (h > 1e-9 && n < max) {
        if (!(f > 0)) break;
        if (s2 <= 1e-9 && (ig || sh <= 1e-9)) {
          let k = Math.min(max - n, Math.max(1, Math.ceil(h / f - 1e-9)));
          if (!two && sht0.p2 && h > P2) k = Math.min(k, Math.max(1, Math.ceil((h - P2) / f - 1e-9)));
          n += k; h -= k * f; flip(); continue;
        }
        n++;
        let k = p;
        while (k > 0 && s2 > 1e-9) { s2 -= 1 + b; if (s2 < -1e-9) { s2 = 0; break; } k--; }
        if (k < p) nss++;
        if (!k) { nb++; continue; }
        const g = fk(k);
        if (!ig && sh > 1e-9) {
          nsh++;
          const units = sht.gun && !sht.one ? k : 1, raw = sht.rawk ? sht.rawk(k) : g, q = raw / units, frac = sht.pierce ? 1 : 0.5;
          let toHealth = 0;
          for (let u = 0; u < units; u++) {
            if (sh > 1e-9) { if (q * frac < sh - 1e-9) sh -= q * frac; else { const left = q - sh / frac; sh = 0; toHealth += left; if (flowerT && !fw) { fw = true; s2 += 10; } } }
            else toHealth += q;
          }
          if (toHealth > 1e-9) h -= sht.red ? sht.red(toHealth) : toHealth * (g / raw || 0);
        }
        else h -= g;
        flip();
      }
      return { n, nb, nss, nsh, dead: h <= 1e-9, st: { h: Math.max(0, h), sh, ss: s2, p2: two, fw } };
    }

    function attack(s) {
      const gun = s.gun && byId.get(s.gun);
      const modes = fireModes(gun);
      const mode = modes[Math.min(s.mode, modes.length - 1)] || null;
      const melee = !!(mode && mode.melee);
      const pool = mode && !melee ? mode.cals.flatMap(ammoFor) : (gun ? [] : ammoAll);
      let ammo = pool.find(a => a.key === s.ammo) || null;
      if (!ammo && pool.length && mode) ammo = pool[0];
      const strength = mode && !melee ? mode.strength : 1;

      const isExplosive = a => !!a && (/\(HE\)/.test(a.name) || /rocket|missile/i.test(a.caliber) || /rocket|missile/i.test(a.name));
      const shot = a => { const o = shotAt(a, sa); if (maria && o) o.p2 = shotAt(a, 43); return o; };
      const shotAt = (a, sa) => {
        if (obsidian && !melee && (!a || (!isExplosive(a) && !obsPierce(a)))) return { per: 0, proj: 1, dmg: 0, obs: true, final: 0, afterSA: 0, effSA: 0, effDef: 0 };
        if (melee) { const dmg = xnum(mode.s.DAMAGE) || 0, pen = (xnum(mode.s["DEFENSE BYPASS"]) || 0) / 100, red = d => calcHit({ dmg: d, sa, saBypass: 0, def, pen, trueDmg: false, ensa: ENS }).final; return { per: dmg, proj: 1, dmg, rawk: () => dmg, red, ...calcHit({ dmg, sa, saBypass: 0, def, pen, trueDmg: false, ensa: ENS }) }; }
        if (!a) { const dmg = xnum(s.custom) || 0, red = d => calcHit({ dmg: d, sa, saBypass: 0, def, pen: 0, trueDmg: false, ensa: ENS }).final; return { per: dmg, proj: 1, dmg, rawk: () => dmg, red, ...calcHit({ dmg, sa, saBypass: 0, def, pen: 0, trueDmg: false, ensa: ENS }) }; }
        const per = a.base * (a.mult == null ? 1 : a.mult) * strength;
        const proj = xnum(s.hits) != null && a.proj > 1 ? Math.max(0, Math.min(a.proj, xnum(s.hits))) : a.proj;
        const dmg = per * proj, hit = d => calcHit({ dmg: d, sa, saBypass: a.saBypass || 0, def, pen: a.pen || 0, trueDmg: a.trueOnDirect && s.direct, ensa: ENS });
        return { per, proj, dmg, fk: k => hit(per * k).final, rawk: k => per * k, red: d => hit(d).final, gun: true, pierce: /^true$/i.test(String((a.raw || {}).shieldPierce || "")), one: /dual sabot/i.test(a.name), ...hit(dmg) };
      };

      const ssByp = a => melee || !a ? 0 : (a.trueOnDirect && !s.direct && /\*/.test(a.raw.ssBypass || "") ? 0 : Math.max(0, xnum(a.raw.ssBypass) || 0));

      const isBludgeon = !!(melee && gun && gun.gkey === "BLUDGEON");
      const ignoresShield = a => isBludgeon || isExplosive(a);
      function run(sht, a) {
        if (!(hp > 0)) return null;
        if (st0.h <= 1e-9) return { n: 0, nb: 0, nsh: 0 };
        if (!sht || !(sht.final > 0)) return null;
        const r = runHits(st0, sht, ssByp(a), ignoresShield(a), 1e7);
        return r.dead ? r : null;
      }
      const healthHits = (sht, a) => { const k = run(sht, a); return k ? { n: k.n - k.nb, sh: k.nsh } : null; };
      const toKill = (sht, a) => { const k = run(sht, a); return k ? k.n : null; };

      const rpm = mode && mode.rpm;
      const swing = melee ? xnum(mode.s["SWING TIME"]) : null;
      const burstN = melee && mode.s.BURST === "YES" ? Math.max(1, xnum(mode.s["BURST AMOUNT"]) || 1) : 1;
      const sm = mode ? mode.s : {};
      const hasBurst = !melee && sm.BURST === "YES", hasAuto = sm.AUTO === "YES";
      const useBurst = hasBurst;
      const bAmt = Math.max(1, Math.round(xnum(sm["BURST AMOUNT"]) || 1)), bDelay = Math.max(0, xnum(sm["BURST DELAY"]) || 0);
      const ttkOf = n => {
        if (!n) return null;
        if (rpm) { const b = useBurst ? Math.floor((n - 1) / bAmt) : 0; return (n - 1 - b) * 60 / rpm + b * bDelay; }
        return swing ? (n - 1) * swing : null;
      };
      const r = (mode || !gun) ? shot(ammo) : null;
      const htk = r && !s.quick ? toKill(r, ammo) : null;

      const ranked = !s.quick && !melee && pool.length > 1 ? pool.map(a => { const sh = shot(a), rr = run(sh, a), k = rr ? rr.n : null; return { a, s: sh, k, kb: rr ? rr.nss : 0 }; })
        .sort((x, y) => (x.k == null) - (y.k == null) || (x.k || 0) - (y.k || 0) || y.s.final - x.s.final) : [];
      const bestK = ranked.length && ranked[0].k != null ? ranked[0].k : null;
      return { s, gun, modes, mode, melee, pool, hasBurst, hasAuto, useBurst, bAmt, bDelay, ammo, strength, shot, ssByp, ignoresShield, isBludgeon, healthHits, toKill, rpm, swing, burstN, ttkOf,
        r, htk, ttk: ttkOf(htk), nBlocked: !s.quick && r && run(r, ammo) ? run(r, ammo).nss : 0, shInfo: r && !s.quick ? healthHits(r, ammo) : null, ranked, bestK };
    }
    const P = d.pre ? attack(d.p) : null, pn = Math.max(0, Math.min(999, Math.floor(xnum(d.pn) || 0)));
    let preRes = null;
    if (P && P.r && pn && hp > 0) {
      preRes = runHits(st0, P.r, P.ssByp(P.ammo), P.ignoresShield(P.ammo), pn);
      if (P.r.final > 0) st0 = preRes.st;
    }
    const A = attack(d), B = vs ? attack(d.b) : null;

    const tapMemo = new Map();
    const oneTap = id => {
      if (!tgt || !(hp > 0) || st0.h <= 1e-9) return false;
      if (tapMemo.has(id)) return tapMemo.get(id);
      let yes = false;
      const n = Math.max(1, fireModes(byId.get(id)).length);
      for (let m = 0; m < n && !yes; m++) {
        const X = attack({ ...d, gun: id, mode: m, ammo: "", hits: "", custom: "", quick: true });
        if (!X.mode) continue;
        const skip = settings.otSkip || {};
        for (const a of X.melee ? [null] : X.pool.filter(a => !skip[a.key])) { const sh = X.shot(a); if (sh && sh.final > 0 && runHits(st0, sh, X.ssByp(a), X.ignoresShield(a), 1).dead) { yes = true; break; } }
      }
      tapMemo.set(id, yes); return yes;
    };
    const opt = (v, cur, label) => `<option value="${esc(v)}"${String(cur) === String(v) ? " selected" : ""}>${esc(label)}</option>`;
    const otN = Object.keys(settings.otSkip || {}).length;
    const otBtn = `<button class="mini-btn otbtn" data-otset title="Red weapons one-hit the target. Pick ammo that check should leave out.">&#9881;&#xFE0E; ONE-TAP AMMO${otN ? ` (${otN} OFF)` : ""}</button>`;
    const step = (k, v, note = "") => `<div class="stat"><i style="color:#c8a0ff">${k}</i>: ${v}${note ? ` <span class="dim">${note}</span>` : ""}</div>`;
    const aName = X => X.gun ? X.gun.name + (X.modes.length > 1 && X.mode ? ` (${X.mode.label})` : "") : X.ammo ? X.ammo.name : "Custom damage";

    function attackerBox(X, pfx, title) {
      const s = X.s, kB = pfx === "b." ? "B" : pfx === "p." ? "P" : "";
      return `<div class="dbox"><div class="dhead">${title}${pfx === "b." ? `<span class="hright"><button class="hbtn" data-dmgswap title="Swap loadout A and B">SWAP A ⇄ B</button></span>` : ""}</div><div class="dform">
          <label>WEAPON</label>${pickerHTML("dmggun" + kB, { label: "Weapon", placeholder: X.gun ? `${X.gun.name}  (type to change)` : "Type a weapon name…", onPick: v => setDmg(pfx + "gun", v),
            items: [{ v: "", label: "No weapon (pick ammo directly)", group: "" }, ...PDA_DATA.tools.flatMap(c => sortEntries(weapons.filter(e => e.group === c.name)).map(e => ({ v: e.id, label: e.name, group: c.name, star: isFound(e.id), sub: "T" + e.tier, hot: oneTap(e.id) })))] })}
          <span class="dbtns">${X.gun ? `<button class="mini-btn" data-open-tool="${esc(X.gun.id)}">OPEN ${esc(X.gun.name.toUpperCase())}</button>` : ""}${tgt ? otBtn : ""}</span>
          ${X.modes.length > 1 ? `<label>MODE <select data-dmg="${pfx}mode">${X.modes.map(m => opt(m.i, X.mode.i, m.label + (m.cals.length ? " (" + m.cals.join(" | ") + ")" : ""))).join("")}</select></label>` : ""}
          ${X.melee ? `<p class="cat-note">Melee: uses the weapon's DAMAGE, with its DEFENSE BYPASS as defense penetration.</p>`
            : X.pool.length ? `<label>AMMO</label>${pickerHTML("dmgammo" + kB, { label: "Ammo", placeholder: X.ammo ? `${X.ammo.name}  (type to change)` : "Type an ammo name…", onPick: v => setDmg(pfx + "ammo", v), chips: true,
                items: X.pool.map(a => ({ v: a.key, label: a.name, group: a.caliber, star: !!(X.ammo && a.key === X.ammo.key), sub: `${fmt2(a.base * (a.mult == null ? 1 : a.mult))} dmg${a.proj > 1 ? " ×" + a.proj : ""}${a.pen ? " · " + fmt2(a.pen * 100) + "% pen" : ""}` })) })}`
            : X.gun ? `<p class="cat-note">The ammo chart has nothing for ${esc(X.mode ? X.mode.cals.join(" | ") : "this weapon")}. Type a damage number instead:</p><label>DAMAGE PER HIT <input type="number" step="any" data-dmg="${pfx}custom" value="${esc(s.custom)}"></label>` : ""}
          ${X.ammo && X.ammo.proj > 1 ? `<label>PELLETS THAT HIT <input type="number" min="0" max="${X.ammo.proj}" step="1" data-dmg="${pfx}hits" value="${esc(s.hits)}" placeholder="all ${X.ammo.proj}"></label>` : ""}
          ${X.ammo && X.ammo.trueOnDirect ? `<label class="chk"><input type="checkbox" data-dmg="${pfx}direct"${s.direct ? " checked" : ""}> direct hit (true damage)</label>` : ""}
          ${pfx === "p." ? `<label>HOW MANY HITS FIRST <input type="number" min="0" max="999" step="1" data-dmg="pn" value="${esc(d.pn)}"></label>` : !vs ? ammoCard(X.ammo) : ""}
        </div></div>`;
    }
    function ammoCard(ammo) {
      return ammo ? `<div class="ammocard"><b>${esc(ammo.name)}</b> <span class="dim">${esc(ammo.caliber)} · ${esc(ammo.section)}</span>
      <div class="ammoraw">${Object.entries({ "Base Damage": "base", "Damage Mult": "mult", "Spread Multiplier": "spread", "# of Projectiles": "proj", "Armor Pen": "pen", "Shield Piercing": "shieldPierce", "Fracture": "fracture", "Causes Bleed": "bleed", "Super Armor Bypass": "saBypass", "Supershield Bypass": "ssBypass", "Causes Weakness": "weakness", "Statuses": "statuses", "Alert Radius Mult": "alert" })
        .filter(([, k]) => k in ammo.raw).map(([l, k]) => `<span><i>${l}</i>: ${esc(ammo.raw[k] === "" ? "—" : ammo.raw[k])}</span>`).join("")}</div>
      ${ammo.notes && ammo.notes.length ? `<div class="dim">${ammo.notes.map(n => "* " + esc(n)).join("<br>")}</div>` : ""}
      ${ammo.fix && ammo.fix.length ? `<div class="dim">‡ Corrected${ammo.altName ? ` (also called ${esc(ammo.altName)})` : ""}: ${ammo.fix.map(f => `${esc(f.stat)} ${esc(fixVal(f, f.was))} → ${esc(fixVal(f, f.now))}`).join(", ")}</div>` : ""}
      ${ammo.added ? `<div class="dim">‡ Not on the ammo chart yet${ammo.unobtainable ? " (unobtainable)" : ""}.</div>` : ""}</div>` : "";
    }

    function resultHTML(X, pfx, title, win) {
      const { r, ammo, melee, strength, htk, ttk, nBlocked, shInfo, rpm, swing, burstN } = X;
      let steps = "";
      if (r) {
        if (melee) steps += step("DAMAGE", fmt2(r.dmg), "melee hit");
        else if (ammo) {
          steps += step("PER PROJECTILE", fmt2(r.per), `${ammo.base} base × ${ammo.mult == null ? "?" : ammo.mult}${strength !== 1 ? ` × ${strength} strength` : ""}`);
          if (ammo.proj > 1) steps += step("ONE BLAST", fmt2(r.dmg), `${r.proj} projectile${r.proj === 1 ? "" : "s"} counted as one hit`);
        } else steps += step("DAMAGE", fmt2(r.dmg), "your number");
        steps += step("SUPERARMOR", `${fmt2(r.effSA)}%`, ammo && ammo.trueOnDirect && X.s.direct ? "true damage on a direct hit" : `${fmt2(sa)}%${ammo && ammo.saBypass ? ` − ${fmt2(ammo.saBypass * 100)}% bypass` : ""}`);
        steps += step("AFTER SUPERARMOR", fmt2(r.afterSA), r.effSA ? `${fmt2(r.dmg)} ÷ ${fmt2(r.dmg)}^${fmt2(r.effSA / 100)}` : "no superarmor");
        const penP = melee ? (xnum(X.mode.s["DEFENSE BYPASS"]) || 0) : ammo ? (ammo.pen || 0) * 100 : 0;
        steps += step("DEFENSE", `${fmt2(r.effDef)}%`, ammo && ammo.trueOnDirect && X.s.direct ? "ignored on a direct hit" : `${fmt2(def)}%${penP ? ` × (1 − ${fmt2(penP)}% ${melee ? "defense bypass" : "armor pen"})` : ""}`);
      }

      const preLine = preRes ? `<div class="dpre">${preRes.dead ? `<b>Already dead</b> after ${preRes.n} hit${preRes.n === 1 ? "" : "s"} of ${esc(aName(P))}.` : `After ${pn} hit${pn === 1 ? "" : "s"} of ${esc(aName(P))} (${fmt2(P.r.final)} each): <b>${fmt2(st0.h)}</b> health left${shield ? `, shield ${fmt2(st0.sh)}` : ""}${ss ? `, supershield ${fmt2(st0.ss)}` : ""}. Then:`}</div>` : "";
      const best = X.ranked.length && X.bestK != null && htk != null && X.bestK < htk ? X.ranked[0] : null;
      const tip = best ? `<div class="dbest">Best ammo here: <b>${esc(best.a.name)}</b>, ${best.k} hit${best.k === 1 ? "" : "s"} to kill <button class="mini-btn" data-dmgammo="${pfx}${esc(best.a.key)}">USE IT</button></div>` : "";
      return `<div class="dbox dres${win ? " dwin" : ""}"><div class="dhead">${title}${win ? '<span class="hright"><span class="chip status-found">BETTER</span></span>' : ""}</div><div class="stats">
          ${vs ? `<div class="dim">${esc(aName(X))}${X.ammo && X.gun && !melee ? " · " + esc(X.ammo.name) : ""}</div>` : ""}${preLine}
          ${r ? `${steps}<div class="dbig">${fmt2(r.final)} <small>damage per ${melee ? "hit" : ammo && ammo.proj > 1 ? "blast" : "shot"}</small></div>
            ${preRes && preRes.dead ? "" : htk ? `<div class="dbig2">${nBlocked ? `<span class="sscalc">${nBlocked} supershield + ${htk - nBlocked} health =</span> ` : ""}${htk} hit${htk === 1 ? "" : "s"} to kill${ttk != null ? ` · ${fmt2(ttk)}s ${rpm ? `at ${rpm} RPM${X.useBurst ? ` in bursts of ${X.bAmt}` : ""}` : `at ${fmt2(swing)}s per swing`}` : ""}</div>${melee && burstN > 1 ? `<div class="dim">${Math.ceil(htk / burstN)} attack${Math.ceil(htk / burstN) === 1 ? "" : "s"}: each one is a burst of ${burstN} swings.</div>` : ""}${shield ? `<div class="dim">${X.ignoresShield(ammo) ? `Ignores the shield (${fmt2(shield)}): ${X.isBludgeon ? "bludgeons" : "explosives"} go straight through it.` : shInfo && shInfo.sh ? `Shield (${fmt2(shield)}) takes ${r && r.pierce ? "all" : "half"} of the first ${shInfo.sh} hit${shInfo.sh === 1 ? "" : "s"} (before armour) and breaks.` : ""}</div>` : ""}` : '<div class="dbig2">Can\'t kill with this.</div>'}
            ${(() => { if (melee || !r || !ammo || !(r.proj > 1) || !(st0.ss > 0) || !r.fk) return ""; const b = X.ssByp(ammo); let s2 = st0.ss, k = Math.round(r.proj), blk = 0; while (k > 0 && s2 > 1e-9) { s2 -= 1 + b; if (s2 < -1e-9) { s2 = 0; break; } k--; blk++; } return blk ? `<p class="cat-note">&#x24D8;&#xFE0E; Supershield stops ${blk} pellet${blk === 1 ? "" : "s"} of the first blast, so it only does ${fmt2(k ? r.fk(k) : 0)} damage.</p>` : ""; })()}
            ${tip}
            ${htk ? `<p class="cat-note">${ttk != null ? `Assumes every ${melee ? "swing" : "shot"} lands${melee ? "" : X.useBurst ? `, no reloading, ${fmt2(X.bDelay)}s between bursts` : ", no reloading"}. ` : ""}Doesn't count health regen.</p>` : ""}
            ${obsidian && r && r.obs ? `<p class="cat-note dwarn">&#x26A0;&#xFE0E; ${esc(tgtLabel)} has Obsidian: bullets do no damage, except 12.7x55 and .50 BMG. Use those, explosives or melee.</p>` : ""}
            ${isWC ? `<p class="cat-note dwarn">&#x26A0;&#xFE0E; Doesn't count their Mono Shield.</p>` : ""}
            ${tgt && /^Maria Hatty Kirsten/i.test(tgt.name) ? `<p class="cat-note dwarn">&#x26A0;&#xFE0E; Counts Maria's second phase (at 400 health: 43% super armour, +200 shield), but not her regen in it.</p>` : ""}
            ${tgt && tgt.name === "Flower Woman" ? `<p class="cat-note">ⓘ Counts the 10 supershield she gets when her shield breaks.</p>` : ""}
            ${htk && tgt && tgt.name === "Tony" ? `<p class="cat-note dwarn">&#x26A0;&#xFE0E; Doesn't count Tony's second phase.</p>` : ""}`
          : '<p class="none">Pick a weapon or ammo.</p>'}
        </div></div>`;
    }

    function bestTable(X, pfx, title) {
      if (!X.ranked.length) return "";
      const all = X.ranked.map(({ a, s, k, kb }) => {
        const isBest = k != null && k === X.bestK;
        const kk = k ? (kb ? `${k} <small class="dim">(${kb}+${k - kb})</small>` : k) : "—";
        const t = X.ttkOf(k);
        return `<tr class="${X.ammo && a.key === X.ammo.key ? "on" : ""}${isBest ? " best" : ""}" data-dmgammo="${pfx}${esc(a.key)}"><td>${isBest ? '<span class="bestchip">BEST</span> ' : ""}${esc(a.name)}${a.fix || a.added ? ` <span class="aed" title="${esc(a.added ? "Not on the ammo chart yet" : "Corrected: " + a.fix.map(f => f.stat + " " + fixVal(f, f.was) + " → " + fixVal(f, f.now)).join(", "))}">‡</span>` : ""}${a.edited ? ` <span class="aed" title="${esc(a.note ? "Corrected by the site's admins: " + a.note : "Corrected by the site's admins")}">✎</span>` : ""}</td><td>${fmt2(s.dmg)}</td><td><b>${fmt2(s.final)}</b></td><td>${kk}</td><td>${t != null ? fmt2(t) + "s" : "—"}</td><td>${a.pen != null ? fmt2(a.pen * 100) + "%" + (a.trueOnDirect ? "*" : "") : esc(a.raw.pen || "")}</td><td>${a.saBypass ? fmt2(a.saBypass * 100) + "%" : ""}</td><td>${esc(xnum(a.raw.ssBypass) ? a.raw.ssBypass : "")}</td><td>${esc([a.raw.bleed && a.raw.bleed !== "NO" ? "Bleed " + a.raw.bleed : "", a.raw.fracture === "True" ? "Fracture" : "", a.raw.weakness === "True" ? "Weakness" : "", a.raw.statuses && !/^(N\/A|)$/.test(a.raw.statuses) ? a.raw.statuses : ""].filter(Boolean).join(", "))}</td></tr>`;
      });
      const rows = all.slice(0, BEST_FIRST).join(""), rest = all.length > BEST_FIRST ? all.slice(BEST_FIRST).join("") : "";
      if (rest) { const id = "br" + (++bestSeq); bestRest.push([id, rest]); if (bestRest.length === 1) requestAnimationFrame(() => setTimeout(flushBest, 0)); }
      return `<div class="dbox bestbox"><div class="dhead">${title} <small class="dim">(${X.ranked.length} ammo)</small><span class="hright dim">best first · click a row to use it${X.ranked.length > BEST_AUTO ? " · scroll for more" : ""}</span></div><div class="dtable${X.ranked.length > BEST_AUTO ? " bestscroll" : ""}"><table class="ammotab"><thead><tr><th>AMMO</th><th>PER SHOT</th><th>AFTER ARMOR</th><th>HITS TO KILL</th><th>TIME TO KILL</th><th>ARMOR PEN</th><th>SA BYPASS</th><th>SS BYPASS</th><th>EFFECTS</th></tr></thead><tbody${rest ? ` data-bestrest="br${bestSeq}"` : ""}>${rows}</tbody></table></div></div>`;
    }

    let winA = false, winB = false, verdict = "";
    if (vs && A.r && B.r) {
      const ka = A.htk, kb = B.htk, ta = A.ttk, tb2 = B.ttk, hit = A.melee && B.melee ? "hit" : "shot";
      const plural = n => `${n} fewer hit${n === 1 ? "" : "s"}`;
      if (ka == null && kb == null) verdict = "Neither can kill this target";
      else if (ka == null || kb == null) { winA = kb == null; winB = !winA; verdict = `Only ${winA ? "A" : "B"} can kill this target`; }
      else if (ka !== kb) {
        winA = ka < kb; winB = !winA; verdict = `${winA ? "A" : "B"} kills in ${plural(Math.abs(ka - kb))}`;
        const tw = winA ? ta : tb2, tl = winA ? tb2 : ta;
        if (tw != null && tl != null && tl < tw) verdict += `, but ${winA ? "B" : "A"} gets there ${fmt2(tw - tl)}s sooner thanks to its fire rate`;
      } else if (ta != null && tb2 != null && Math.abs(ta - tb2) > 1e-9) { winA = ta < tb2; winB = !winA; verdict = `Same hits to kill, but ${winA ? "A" : "B"} is ${fmt2(Math.abs(ta - tb2))}s faster`; }
      else if (Math.abs(A.r.final - B.r.final) > 1e-9) { winA = A.r.final > B.r.final; winB = !winA; verdict = `Same hits to kill; ${winA ? "A" : "B"} hits harder per ${hit}`; }
      else verdict = "Dead even against this target";
    }

    const targetBox = `<div class="dbox"><div class="dhead">Target</div><div class="dform">
          <label>WHO</label>${pickerHTML("dmgtgt", { label: "Target", placeholder: tgt ? `${tgtName(tgt)}  (type to change)` : "Type a name, or leave for custom numbers…", onPick: v => setDmg("target", v),
            items: [{ v: "", label: "Custom numbers", group: "" }, ...PDA_DATA.biography.flatMap(g => dmgTargets().filter(p => p.group === g.name || (p.card && p.card.entry && p.card.entry.group === g.name)).map(p => ({ v: p.id, label: tgtName(p), group: g.name, sub: `${p.base.Health} HP` })))] })}
          ${tgt ? `<span class="dbtns"><button class="mini-btn" data-open="${esc((tgt.card && tgt.card.entry ? tgt.card.entry : tgt).id)}">OPEN ${esc(tgtName(tgt).toUpperCase())}</button></span>
            <div class="stat"><i style="color:#ff5a5a">HEALTH</i>: ${esc(tb.Health)}</div><div class="stat"><i style="color:#ff9a40">DEFENSE</i>: ${esc(tb.Defense || 0)}%</div><div class="stat"><i style="color:#35d6ff">SUPER ARMOUR</i>: ${esc(tb["Super Armour"] || 0)}%</div><div class="stat"><i style="color:#ff3a3a">SUPERSHIELD</i>: ${esc(tb.Supershield || 0)}</div><div class="stat"><i style="color:#c8c8ff">SHIELD</i>: ${esc(tb.Shield || 0)}</div>${(() => { const resist = Object.entries(tb).filter(([k]) => !["Health", "Speed", "Defense", "Super Armour", "Shield", "Supershield"].includes(k)).map(([k, v]) => `${esc(k)} ${esc(v)}`).join(" · "); return resist ? `<div class="dim">${resist}</div>` : ""; })()}`
          : `<label>HEALTH <input type="number" step="any" data-dmg="hp" value="${esc(d.hp)}"></label>
             <label>DEFENSE % <input type="number" step="any" data-dmg="def" value="${esc(d.def)}"></label>
             <label>SUPERARMOR % <input type="number" step="any" data-dmg="sa" value="${esc(d.sa)}"></label>
             <label>SUPERSHIELD <input type="number" step="1" min="0" data-dmg="ss" value="${esc(d.ss)}"></label>
             <label>SHIELD <input type="number" step="any" min="0" data-dmg="sh" value="${esc(d.sh)}"></label>`}
          <label>DEBUFFS ON THEM</label>${debuffHTML(d, "data-dmg")}
          ${d.weak || d.enerv ? `<p class="dim dnote">Now: ${fmt2(def)}% defense, ${fmt2(sa - ENS)}% super armour.</p>` : ""}
        </div></div>`;

    const tools = `<div class="dtools"><button class="mini-btn${d.pre ? " on" : ""}" data-dmgpre title="Hit the target with another weapon first, then finish with yours">${d.pre ? "✕ NO HITS FIRST" : "HIT FIRST WITH ANOTHER WEAPON"}</button><button class="mini-btn${vs ? " on" : ""}" data-dmgvs title="Put a second weapon and ammo next to this one, against the same target">${vs ? "✕ STOP COMPARING" : "COMPARE TWO LOADOUTS"}</button><button class="mini-btn" data-dmgshare title="Copy a link that opens the calculator set up exactly like this">COPY LINK TO THIS</button></div>`;

    screen.innerHTML = `<div class="results dmgcalc">
      <div class="leftsum"><b>DAMAGE CALCULATOR</b> · ammo stats from the <a href="${esc(AMMO.url || "#")}" target="_blank" rel="noopener">OANC Ammo Chart</a>, made by <b>gluehesthar</b> (@iaminyourwallsiaminyourwalls on Discord), with some corrections (‡ = corrected, or not on the chart yet)
        <div class="dim dnote">&#9888;&#xFE0E; Community chart: some ammo may be out of date. Hits to kill is an estimate.${ammoAll.some(a => a.edited) ? " Ammo marked ✎ was corrected by the site's admins." : ""}</div>${tools}</div>
      ${P ? `<div class="dgrid dpregrid">${attackerBox(P, "p.", "Hit first with")}</div>` : ""}
      ${vs ? `<div class="dgrid">${attackerBox(A, "", "Loadout A")}${attackerBox(B, "b.", "Loadout B")}${targetBox}</div>
        ${verdict ? `<div class="dverdict">${esc(verdict)}</div>` : ""}
        <div class="dgrid dgrid2">${resultHTML(A, "", "Result A", winA)}${resultHTML(B, "b.", "Result B", winB)}</div>
        ${bestTable(A, "", `Loadout A: best ammo against ${esc(tgtLabel)}`)}${bestTable(B, "b.", `Loadout B: best ammo against ${esc(tgtLabel)}`)}`
      : `<div class="dgrid">${attackerBox(A, "", P ? "Then finish with" : "Attacker")}${targetBox}${resultHTML(A, "", "Result", false)}</div>
        ${bestTable(A, "", `Best ammo against ${esc(tgtLabel)}`)}`}
      ${incomingHTML()}
      ${weightCalcHTML()}
      <details class="helpw achart"${acOpen ? " open" : ""}><summary>FULL AMMO CHART <small>${ammoAll.length} ammo types</small></summary><div class="achart-in">${acOpen ? ammoChartHTML() : ""}</div></details>
      <p class="cat-note">Order: superarmor bypass, superarmor, armor pen, defense. Supershield blocks whole hits; against shotguns it blocks single pellets and the rest of the blast still hits. Shield takes half of each hit until it breaks; explosives and bludgeons skip it.</p>
      <p class="cat-note">Ammo data: <a href="${esc(AMMO.url || "#")}" target="_blank" rel="noopener">${esc(AMMO.title || "OANC Ammo Chart")}</a> by <b>gluehesthar</b> (@iaminyourwallsiaminyourwalls on Discord). ‡ marks a round whose numbers were corrected, or that the chart doesn't have yet.</p>
    </div>`;
  }
  function ammoChartHTML() {
    const cols = [["Base Damage", "base"], ["Damage Mult", "mult"], ["Spread Multiplier", "spread"], ["# of Projectiles", "proj"], ["Armor Pen", "pen"], ["Shield Piercing", "shieldPierce"], ["Fracture", "fracture"], ["Causes Bleed", "bleed"], ["Super Armor Bypass", "saBypass"], ["Supershield Bypass", "ssBypass"], ["Causes Weakness", "weakness"], ["Statuses", "statuses"], ["Alert Radius Mult", "alert"]];
    let sec = "";
    return AMMO.groups.map(g => {
      const use = cols.filter(([, k]) => g.items.some(a => k in a.raw));
      const head = g.section !== sec ? `<h4 class="ammosec">${esc(sec = g.section)}</h4>` : "";
      return `${head}<div class="dtable"><table class="ammotab"><thead><tr><th>${esc(g.caliber)}</th>${use.map(([l]) => `<th>${esc(l)}</th>`).join("")}</tr></thead><tbody>${g.items.map(a => `<tr><td>${esc(a.name)}</td>${use.map(([, k]) => `<td>${esc(a.raw[k] || "")}</td>`).join("")}</tr>`).join("")}</tbody></table>${g.notes.length ? `<div class="dim">${g.notes.map(n => "* " + esc(n)).join("<br>")}</div>` : ""}</div>`;
    }).join("");
  }

  const LOAD_SUMS = ["CARRY WEIGHT INCREASE", "QUICK SLOT INCREASE", "DEFENSE INCREASE", "SHIELD DURABILITY", "SUPER SHIELD INCREASE"];
  const KEY_STATS = ["CALIBER TYPE", "DAMAGE", "STRENGTH", "RPM", "GEAR TYPE", "DEFENSE INCREASE", "SHIELD DURABILITY", "CARRY WEIGHT INCREASE", "QUICK SLOT INCREASE"];
  const num = v => { const n = parseFloat(String(v)); return isNaN(n) ? 0 : n; };
  const fmtN = n => String(Math.round(n * 1000) / 1000);
  const saveLoad = () => save(KEY_LOAD, loadout);
  const loadItems = () => loadout.items.map(([id, n]) => [byId.get(id), n]).filter(([e]) => e);
  function loadoutSums() {
    const out = { WEIGHT: 0 };
    loadItems().forEach(([e, n]) => {
      out.WEIGHT += num(e.stats && e.stats.WEIGHT) * n;
      LOAD_SUMS.forEach(k => { const v = e.stats && e.stats[k]; if (v != null) out[k] = (out[k] || 0) + num(v) * n; });
      if (e.carry) out["CARRY WEIGHT INCREASE"] = (out["CARRY WEIGHT INCREASE"] || 0) + e.carry * n;
    });
    return out;
  }
  let wcOpen = false;
  document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches(".wcalc")) wcOpen = e.target.open; }, true);
const BEST_FIRST = 30;
  let bestSeq = 0, bestRest = [];
  function flushBest() { const list = bestRest; bestRest = []; list.forEach(([id, html]) => { const tb = screen.querySelector(`[data-bestrest="${id}"]`); if (tb) { tb.insertAdjacentHTML("beforeend", html); tb.removeAttribute("data-bestrest"); } }); }
  let acOpen = false;
  document.addEventListener("toggle", e => { if (!e.target.matches || !e.target.matches(".achart")) return; acOpen = e.target.open; const box = e.target.querySelector(".achart-in"); if (acOpen && box && !box.firstChild) box.innerHTML = ammoChartHTML(); }, true);
  function weightCalcHTML() {
    const onlyFound = !!ui.loadFound;
    const pool = allTools().filter(e => !e.unknown && (!onlyFound || isFound(e.id)));
    const pickItems = PDA_DATA.tools.flatMap(c => sortEntries(pool.filter(e => e.group === c.name)).map(e => ({ v: e.id, label: e.name, group: c.name, star: isFound(e.id),
      sub: `T${e.tier}${e.stats && e.stats.WEIGHT != null ? " · " + e.stats.WEIGHT + " wt" : ""}${e.stats && e.stats["GEAR TYPE"] ? " · " + e.stats["GEAR TYPE"].toLowerCase() : ""}` })));
    const items = loadItems();
    const sums = loadoutSums();
    const cap = baseCarry() + (sums["CARRY WEIGHT INCREASE"] || 0);
    const used = sums.WEIGHT, over = cap != null && used > cap;
    const pct = cap ? Math.min(100, used / cap * 100) : 0;
    const rows = items.map(([e, n], i) => {
      const facts = KEY_STATS.filter(s => e.stats && e.stats[s] != null).map(s =>
        `<span><i style="color:${TOOL_STAT_COLORS[s] || "#ddd"}">${esc(s)}</i>: ${esc(e.stats[s])}</span>`).join("");
      const w = num(e.stats && e.stats.WEIGHT);
      return `<div class="litem">
        <button class="linkish lname" data-open-tool="${esc(e.id)}" title="Open its PDA page">${esc(e.name)}</button>
        <span class="lmeta">${esc(e.group)} · T${e.tier}</span>
        <span class="lcount"><button class="mini-btn" data-lminus="${i}" title="One less">−</button><b>×${n}</b><button class="mini-btn" data-lplus="${i}" title="One more">+</button></span>
        <span class="lweight">${e.stats && e.stats.WEIGHT != null ? `${fmtN(w * n)} wt` : "no weight"}</span>
        <button class="mini-btn" data-lremove="${i}" title="Remove">✕</button>
        ${facts ? `<div class="lfacts">${facts}</div>` : ""}</div>`;
    }).join("");
    const sumHTML = LOAD_SUMS.filter(k => sums[k] != null).map(k =>
      `<div class="stat"><i style="color:${TOOL_STAT_COLORS[k] || "#ddd"}">TOTAL ${esc(k)}</i>: ${fmtN(sums[k])}${k.includes("DEFENSE") || k.includes("SHIELD") ? "%" : ""}</div>`).join("");
    return `<details class="helpw wcalc"${wcOpen ? " open" : ""}><summary>WEIGHT CALCULATOR <small>${items.length ? `${fmtN(used)}${cap != null ? " / " + fmtN(cap) : ""} wt` : "carry weight"}</small></summary><div class="loadout">
      <div class="leftsum">Add anything to see if it fits.
        <span class="leftbtns"><label class="lfound"><input type="checkbox" data-lfound${onlyFound ? " checked" : ""}> ONLY WHAT I'VE FOUND</label><button class="mini-btn" data-lcopy>COPY AS TEXT</button><button class="mini-btn" data-lclear>CLEAR</button></span></div>
      <div class="ladd">${pickerHTML("load", { items: pickItems, keepOpen: true, label: "Add to weight calculator", placeholder: "Type to add: ak74, plate carrier, fak…  (Enter adds, keeps open for more)", onPick: v => loadoutAdd(v) })}</div>
      <div class="dbox lspace${over ? " over" : ""}"><div class="dhead">Space</div><div class="stats">
        <label class="lbase">BASE CARRY WEIGHT <input type="number" step="any" min="0" data-lbase value="${esc(fmtN(baseCarry()))}" title="Everyone starts with ${BASE_CARRY}"></label>
        <div class="lbar"><div style="width:${pct}%"></div></div>
        <div class="stat"><i style="color:#bbb">USED</i>: ${fmtN(used)}${cap != null ? ` / ${fmtN(cap)}` : ""}${cap != null ? (over ? ` <b class="lover">OVER BY ${fmtN(used - cap)}</b>` : ` <span class="lfree">(${fmtN(cap - used)} free)</span>`) : ""}</div>
        <p class="cat-note">Space = base ${fmtN(baseCarry())}${baseCarry() === BASE_CARRY ? " (default)" : ""} + ${fmtN(sums["CARRY WEIGHT INCREASE"] || 0)} from gear.</p>
        ${sumHTML}
      </div></div>
      <div class="llist">${rows || '<p class="none">Nothing yet. Add something above.</p>'}</div>
      <p class="cat-note">Totals are the PDA's numbers added up. The game may stack some differently.</p>
    </div></details>`;
  }
  const KEY_ARMOR = pk("pda-armor-sets-v1");
  let armorSets = load(KEY_ARMOR, []);
  if (!Array.isArray(armorSets)) armorSets = [];
  const INC_DEF = { gun: "", mode: 0, ammo: "", wstr: true, hits: "", str: "1", npc: "", hp: "100", def: "0", sa: "0", sh: "0", ss: "0", gear: [], noSh: [], fxDef: false, fxSkin: false, skinAmt: "" };
  const incState = () => { const o = Object.assign({ ...INC_DEF }, ui.inc || {}); if (!Array.isArray(o.gear)) o.gear = []; if (!Array.isArray(o.noSh)) o.noSh = []; return ui.inc = o; };
  const GEAR_UNLISTED = { "korund-vm body armor": { sa: 5 }, "altyn helmet": { sa: 2 }, "maska helmet": { sa: 3 }, "bloodiron amulet": { def: -50 } };
  const gearExtra = e => GEAR_UNLISTED[String(e.name).toLowerCase()] || {};
  const GEAR_ADD = [["DEFENSE INCREASE", "def"], ["SUPER ARMOUR INCREASE", "sa"], ["SHIELD DURABILITY", "sh"], ["SUPER SHIELD INCREASE", "ss"]];
  let icOpen = false, ownOpen = false;
  document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches(".incown")) ownOpen = e.target.open; }, true);
  document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches(".icalc")) icOpen = e.target.open; }, true);
  function incSet(k, v) {
    const s = incState(); s[k] = v;
    if (k === "gun") { s.mode = 0; s.ammo = ""; s.hits = ""; }
    if (k === "mode") { s.mode = +v || 0; s.ammo = ""; s.hits = ""; }
    if (k === "ammo") s.hits = "";
    persistUI();
  }
  const npcWeapons = p => (p && p.loadout || []).filter(([k]) => k === "Weapon").map(([, x]) => entries.find(e => e.section === "tools" && !e.unknown && slug(e.name) === loadName(x))).filter((e, i, a) => e && a.indexOf(e) === i && fireModes(e).length);
  const npcAmmoNames = p => (p && p.loadout || []).filter(([k]) => k === "Ammo Loaded").map(([, x]) => String(x));
  const ammoKey = s => String(s).toLowerCase().replace(/\(random\)/g, "").replace(/green tracer/g, "gt").replace(/blackout/g, "blk").replace(/(\d)mm/g, "$1").replace(/\bslug\b/g, "").replace(/[^a-z0-9.\/+]/g, "");
  const findAmmo = (pool, n) => { const k = ammoKey(n); return pool.find(x => ammoKey(x.name) === k) || pool.filter(x => k.startsWith(ammoKey(x.name))).sort((a, b) => ammoKey(b.name).length - ammoKey(a.name).length)[0]; };
  function incPickNpc(id) {
    const s = incState(), p = people.find(x => x.id === id); if (!p) return;
    s.npc = id; s.str = String(xnum((p.skills || {}).Strength) || 1);
    const ws = npcWeapons(p);
    if (ws.length) { s.gun = ws[0].id; s.mode = 0; s.ammo = ""; s.hits = "";
      const mode = fireModes(ws[0])[0], pool = mode && !mode.melee ? mode.cals.flatMap(ammoFor) : [];
      const a = npcAmmoNames(p).map(n => findAmmo(pool, n)).find(Boolean); if (a) s.ammo = a.key; }
    persistUI(); play("marked"); keepScroll(render);
  }
  function incHits(st, sh0, b, ig) {
    const p = Math.max(1, Math.round(sh0.proj || 1)), f = sh0.final, fk = k => k >= p ? f : sh0.fk ? sh0.fk(k) : f * k / p;
    if (!(f > 0)) return null;
    let h = st.h, sh = st.sh, s2 = st.ss, n = 0, nb = 0;
    while (h > 1e-9 && n < 1e6) {
      if (s2 <= 1e-9 && (ig || sh <= 1e-9)) { n += Math.max(1, Math.ceil(h / f - 1e-9)); h = 0; break; }
      n++;
      let k = p; while (k > 0 && s2 > 1e-9) { s2 -= 1 + b; if (s2 < -1e-9) { s2 = 0; break; } k--; }
      if (!k) { nb++; continue; }
      const g = fk(k);
      if (!ig && sh > 1e-9) {
        const units = sh0.gun && !sh0.one ? k : 1, q = g / units;
        for (let u = 0; u < units; u++) { if (sh > 1e-9) { if (q < 2 * sh - 1e-9) sh -= q / 2; else { const left = q - 2 * sh; sh = 0; h -= left; } } else h -= q; }
      } else h -= g;
    }
    return { n, nb };
  }
  function incomingHTML() {
    const s = incState();
    const npc = s.npc && people.find(p => p.id === s.npc);
    const gun = s.gun && byId.get(s.gun);
    const modes = fireModes(gun), mode = modes[Math.min(s.mode, modes.length - 1)] || null, melee = !!(mode && mode.melee);
    const pool = mode && !melee ? mode.cals.flatMap(ammoFor) : [];
    const ammo = pool.find(a => a.key === s.ammo) || pool[0] || null;
    const str = Math.max(0, xnum(s.str) == null ? 1 : xnum(s.str));
    const wstr = mode && !melee ? mode.strength : 1;
    const gear = s.gear.map(id => byId.get(id)).filter(Boolean);
    const add = {}; GEAR_ADD.forEach(([k, f]) => { add[f] = gear.reduce((t, e) => t + (f === "sh" && s.noSh.includes(e.id) ? 0 : num(e.stats && e.stats[k]) + (gearExtra(e)[f] || 0)), 0); });
    if (s.fxDef) add.def += 15;
    if (s.fxSkin) add.sa += 20;
    if (s.weak) add.def -= WEAK_DEF;
    if (s.enerv) add.sa -= ENERV_SA;
    const ENSi = s.enerv ? ENERV_SA : 0;
    const you = { hp: xnum(s.hp) || 0, def: (xnum(s.def) || 0) + add.def, sa: (xnum(s.sa) || 0) + add.sa, sh: (xnum(s.sh) || 0) + add.sh, ss: Math.floor((xnum(s.ss) || 0) + add.ss) };
    const isExp = a => !!a && (/\(HE\)/.test(a.name) || /rocket|missile/i.test(a.caliber) || /rocket|missile/i.test(a.name));
    let shot = null, b = 0, ig = false;
    if (mode && melee) { const dmg = (xnum(mode.s.DAMAGE) || 0) * str; shot = { proj: 1, dmg, ...calcHit({ dmg, sa: you.sa + ENSi, ensa: ENSi, saBypass: 0, def: you.def, pen: (xnum(mode.s["DEFENSE BYPASS"]) || 0) / 100, trueDmg: false }) }; ig = gun.gkey === "BLUDGEON"; }
    else if (ammo) {
      const per = ammo.base * (ammo.mult == null ? 1 : ammo.mult) * wstr * str;
      const proj = xnum(s.hits) != null && ammo.proj > 1 ? Math.max(0, Math.min(ammo.proj, xnum(s.hits))) : ammo.proj;
      const hit = d => calcHit({ dmg: d, sa: you.sa + ENSi, ensa: ENSi, saBypass: ammo.saBypass || 0, def: you.def, pen: ammo.pen || 0, trueDmg: false });
      shot = { per, proj, dmg: per * proj, fk: k => hit(per * k).final, gun: true, pierce: /^true$/i.test(String((ammo.raw || {}).shieldPierce || "")), one: /dual sabot/i.test(ammo.name), ...hit(per * proj) };
      b = Math.max(0, xnum(ammo.raw.ssBypass) || 0); ig = isExp(ammo);
    }
    const res = shot && you.hp > 0 ? incHits({ h: you.hp, sh: ig ? 0 : you.sh, ss: you.ss }, shot, b, ig) : null;
    const rpm = mode && mode.rpm, swing = melee ? xnum(mode.s["SWING TIME"]) : null;
    const bAmt = Math.max(1, Math.round(xnum(mode && mode.s["BURST AMOUNT"]) || 1)), bDelay = Math.max(0, xnum(mode && mode.s["BURST DELAY"]) || 0), burst = !!(mode && !melee && mode.s.BURST === "YES");
    const ttk = res && res.n ? rpm ? (() => { const n = res.n, bb = burst ? Math.floor((n - 1) / bAmt) : 0; return (n - 1 - bb) * 60 / rpm + bb * bDelay; })() : swing ? (res.n - 1) * swing : null : null;

    const weapons = dmgWeapons();
    const gunItems = PDA_DATA.tools.flatMap(c => sortEntries(weapons.filter(e => e.group === c.name)).map(e => ({ v: e.id, label: e.name, group: c.name, sub: "T" + e.tier })));
    const npcItems = people.filter(p => (p.skills && p.skills.Strength != null) || npcWeapons(p).length).map(p => ({ v: p.id, label: tgtName(p), group: p.group, sub: (p.skills && p.skills.Strength) ? String(p.skills.Strength) : "" }));
    const gearItems = sortEntries(allTools().filter(e => e.gkey === "GEARS" && GEAR_ADD.some(([k]) => e.stats && e.stats[k] != null))).sort((x, y) => (+x.tier || 99) - (+y.tier || 99)).map(e => ({ v: e.id, label: e.name, group: e.tier ? "TIER " + e.tier : "", sub: GEAR_ADD.filter(([k]) => e.stats[k] != null).map(([k]) => `${k.replace(" INCREASE", "").replace(" DURABILITY", "").toLowerCase()} ${e.stats[k]}`).concat(gearExtra(e).sa ? [`super armour ${gearExtra(e).sa}% (not listed)`] : []).concat(gearExtra(e).def ? [`defense ${gearExtra(e).def}% (not listed)`] : []).join(" · ") }));
    const ws = npcWeapons(npc), an = npcAmmoNames(npc);
    const theirAmmo = an.map(n => findAmmo(pool, n)).filter(Boolean);
    const field = (k, label, v) => `<label>${label}<input type="number" step="any" data-inc="${k}" value="${esc(v)}"></label>`;
    const plus = f => add[f] ? ` <small class="dim">+${fmtN(add[f])} from armor = ${fmtN(you[f])}</small>` : "";
    const sumLine = (l, v, c) => `<div class="stat"><i style="color:${c}">${l}</i>: ${v}</div>`;
    return `<details class="helpw wcalc icalc"${icOpen ? " open" : ""}><summary>INCOMING DAMAGE <small>${res && res.n ? `${res.n} hit${res.n === 1 ? "" : "s"} to kill you` : "how fast an NPC kills you"}</small></summary>
      <div class="dgrid">
        <div class="dbox"><div class="dhead">Attacker</div><div class="dform">
          <label>WEAPON</label>${pickerHTML("incgun", { label: "Weapon", placeholder: gun ? `${gun.name}  (type to change)` : "Type a weapon name…", items: gunItems, onPick: v => { incSet("gun", v); play("marked"); keepScroll(render); } })}
          ${npc && ws.length ? `<div class="incpick"><span class="dim">${esc(npc.name)}'s weapon${ws.length === 1 ? "" : "s"}:</span> ${ws.map(e => `<button class="mini-btn${gun === e ? " on" : ""}" data-incgun="${esc(e.id)}">${esc(e.name)}</button>`).join(" ")}</div>` : npc ? `<div class="incpick dim">No weapon listed for ${esc(npc.name)}.</div>` : ""}
          ${modes.length > 1 ? `<label>MODE <select data-inc="mode">${modes.map(m => `<option value="${m.i}"${m.i === mode.i ? " selected" : ""}>${esc(m.label + (m.cals.length ? " (" + m.cals.join(" | ") + ")" : ""))}</option>`).join("")}</select></label>` : ""}
          <div class="incrow">
            <div><label>${melee ? "DAMAGE" : "AMMO"}</label>${melee ? `<div class="stat">${esc(mode.s.DAMAGE)}</div>` : pool.length ? pickerHTML("incammo", { label: "Ammo", placeholder: ammo ? `${ammo.name}  (type to change)` : "Type an ammo name…", items: pool.map(a => ({ v: a.key, label: a.name, group: a.caliber })), onPick: v => { incSet("ammo", v); play("marked"); keepScroll(render); } }) : `<div class="dim">${gun ? "No ammo in the chart for this." : "Pick a weapon."}</div>`}</div>
            <div><label>STRENGTH <small>type a number, or an NPC's name</small></label>${pickerHTML("incstr", { label: "Strength", placeholder: `${fmtN(str)}x${npc ? " · " + npc.name : ""}`, items: npcItems, onPick: v => incPickNpc(v), onFree: v => { const st = incState(); st.str = String(xnum(v)); st.npc = ""; persistUI(); play("click"); keepScroll(render); } })}</div>
          </div>
          ${npc && theirAmmo.length ? `<div class="incpick"><span class="dim">${esc(npc.name)}'s ammo:</span> ${theirAmmo.map(a => `<button class="mini-btn${ammo === a ? " on" : ""}" data-incammo="${esc(a.key)}">${esc(a.name)}</button>`).join(" ")}</div>` : npc && an.length && !melee ? `<div class="incpick dim">${esc(npc.name)} uses ${esc(an.join(", "))} (not for this weapon).</div>` : ""}
          ${ammo && ammo.proj > 1 ? `<label>PELLETS THAT HIT <input type="number" min="0" max="${ammo.proj}" data-inc="hits" value="${esc(s.hits)}" placeholder="all ${ammo.proj}"></label>` : ""}
          <label>DEBUFFS ON YOU</label>${debuffHTML(s, "data-inc")}
        </div></div>
        <div class="dbox"><div class="dhead">You</div><div class="dform">
          <label>ARMOR YOU'RE WEARING</label>${pickerHTML("incgear", { label: "Armor", keepOpen: true, placeholder: "Type to add armor: korund, maska…", items: gearItems, onPick: v => { const st = incState(); if (!st.gear.includes(v)) st.gear = [...st.gear, v]; persistUI(); play("marked"); keepScroll(render); } })}
          ${gear.length ? `<table class="inclist">${gear.map((e, i) => { const offSh = s.noSh.includes(e.id), bits = [["DEFENSE INCREASE", "def"], ["SUPER ARMOUR INCREASE", "sa"], ["SHIELD DURABILITY", "sh"], ["SUPER SHIELD INCREASE", "ss"]].map(([k, f]) => { const v = num(e.stats && e.stats[k]) + (gearExtra(e)[f] || 0); if (!v) return ""; if (f === "sh") return `<button class="mini-btn incsh${offSh ? " off" : ""}" data-incnosh="${esc(e.id)}" title="${offSh ? "Shield broken, not counted. Click to count it." : "Click if this shield is broken"}">+${fmtN(v)} SHIELD</button>`; return `${v > 0 ? "+" : "−"}${fmtN(Math.abs(v))}${f === "ss" ? " SS" : f === "sa" ? "% SA" : "% DEF"}`; }).filter(Boolean).join(" · "); return `<tr><td>${esc(e.name)}</td><td class="dim">${bits || "nothing counted"}</td><td><button class="linkish" data-incgeardel="${i}" title="Take it off">✕</button></td></tr>`; }).join("")}</table>` : `<p class="dim incempty">No armor. Add some above, or just type your stats below.</p>`}
          <label>STATUS EFFECTS</label>
          <div class="incfx">
            <label class="chk"><input type="checkbox" data-inc="fxDef"${s.fxDef ? " checked" : ""}> <b>Defense Percentage Boost</b> <span class="dim">(AFAK / SFAK syringe) +15% defense</span></label>
            <label class="chk"><input type="checkbox" data-inc="fxSkin"${s.fxSkin ? " checked" : ""}> <b>Superskin</b> <span class="dim">(VLTS Cola) +20% super armour</span></label>
          </div>
          <label>YOUR STATS</label>
          <div class="inctot">${[["hp", "HP", ""], ["def", "DEF", "%"], ["sa", "SA", "%"], ["sh", "SHIELD", ""], ["ss", "SS", ""]].map(([k, l, u]) => `<span><b>${fmtN(you[k])}${u}</b> ${l}</span>`).join("")}</div>
          <details class="incown"${ownOpen ? " open" : ""}><summary>YOUR OWN NUMBERS <small class="dim">health, extra defense…</small></summary>
          <table class="incstats"><thead><tr><th></th><th>EXTRA</th><th>ARMOR + EFFECTS</th><th>TOTAL</th></tr></thead><tbody>
            ${[["hp", "HEALTH", ""], ["def", "DEFENSE", "%"], ["sa", "SUPER ARMOUR", "%"], ["sh", "SHIELD", ""], ["ss", "SUPERSHIELD", ""]].map(([k, l, u]) => `<tr><td>${l}</td><td><input type="number" step="any" data-inc="${k}" value="${esc(s[k])}" placeholder="0"></td><td class="dim">${k === "hp" ? "" : add[k] ? (add[k] > 0 ? "+" : "") + fmtN(add[k]) + u : "–"}</td><td><b>${fmtN(you[k])}${u}</b>${k === "sh" && you.sh > 0 ? ` <small class="dim">(blocks ${fmtN(you.sh * 2)})</small>` : ""}</td></tr>`).join("")}
          </tbody></table></details>
          <label>SAVED SETS</label>
          ${armorSets.length ? `<table class="inclist">${armorSets.map((x, i) => `<tr><td>${esc(x.name)}</td><td><button class="mini-btn" data-incsetload="${i}">USE</button></td><td><button class="linkish" data-incsetdel="${i}" title="Delete">✕</button></td></tr>`).join("")}</table>` : ""}
          <div class="incsets"><input id="incSetName" maxlength="30" placeholder="Name for this armor + stats…"><button class="mini-btn" data-incsetsave>SAVE</button>${gear.length || s.def !== "0" || s.sa !== "0" || s.ss !== "0" ? '<button class="mini-btn" data-incclear>CLEAR ALL</button>' : ""}</div>
        </div></div>
        <div class="dbox dres"><div class="dhead">Result</div><div class="stats">
          ${shot ? `${melee ? sumLine("DAMAGE", `${esc(mode.s.DAMAGE)} × ${fmtN(str)} strength = ${fmt2(shot.dmg)}`, "#c8a0ff") : sumLine("PER PROJECTILE", `${fmt2(shot.per)} <small class="dim">${fmt2(ammo.base)} base × ${fmtN(ammo.mult == null ? 1 : ammo.mult)}${wstr !== 1 ? ` × ${fmtN(wstr)} weapon` : ""} × ${fmtN(str)} strength</small>`, "#c8a0ff")}
            ${sumLine("YOUR SUPER ARMOUR", `${fmt2(shot.effSA)}%`, "#7fd4ff")}${sumLine("YOUR DEFENSE", `${fmt2(shot.effDef)}%`, "#ff9a5a")}
            <div class="dbig">${fmt2(shot.final)} <small>damage to you per ${melee ? "hit" : ammo.proj > 1 ? "blast" : "shot"}</small></div>
            ${res ? `<div class="dbig2">${res.nb ? `<span class="sscalc">${res.nb} supershield +</span> ` : ""}${res.n} hit${res.n === 1 ? "" : "s"} to kill you${ttk != null ? ` · ${fmt2(ttk)}s${rpm ? ` at ${rpm} RPM` : ""}` : ""}</div>` : `<p class="none">${you.hp > 0 ? "Can't kill you with this." : "Set your health."}</p>`}
            <p class="cat-note">Assumes every ${melee ? "swing" : "shot"} hits, no reloading or aim time. Doesn't count your healing.</p>
            ${gear.length ? `<p class="cat-note">Shield: 1% durability = 1 shield = 2 damage blocked (25% blocks 50). Click a shield to turn it off if it's broken.</p>` : ""}`
          : '<p class="none">Pick a weapon, or an NPC under STRENGTH.</p>'}
        </div></div>
      </div></details>`;
  }
  function loadoutAdd(id) {
    if (!byId.has(id)) return;
    const it = loadout.items.find(x => x[0] === id);
    if (it) it[1]++; else loadout.items.push([id, 1]);
    saveLoad(); play("marked"); keepScroll(render);
  }
  function loadoutText() {
    const sums = loadoutSums(), cap = baseCarry() + (sums["CARRY WEIGHT INCREASE"] || 0);
    return `WEIGHT CALCULATOR${user ? " — " + user : ""}\n` + loadItems().map(([e, n]) => `${n > 1 ? n + "x " : ""}${e.name} (Tier ${e.tier})`).join("\n") +
      `\n\nWEIGHT: ${fmtN(sums.WEIGHT)}${cap != null ? " / " + fmtN(cap) : ""}` +
      LOAD_SUMS.filter(k => sums[k] != null).map(k => `\nTOTAL ${k}: ${fmtN(sums[k])}`).join("");
  }

  function closestHTML() {
    const groups = [];
    PDA_DATA.tools.forEach(c => Object.keys(c.tiers).forEach(t => groups.push([`${c.name} · TIER ${t}`, c.items.filter(e => e.tier === +t)])));
    PDA_DATA.biography.forEach(g => groups.push([`BIOGRAPHY · ${g.name}`, g.items]));
    PDA_DATA.documents.forEach(g => groups.push([`${g.tab === "@loc" ? "LOCATIONS" : "DOCUMENTS"} · ${g.name}`, g.items]));
    const close = groups.map(([n, items]) => { const real = items.filter(e => !e.unknown && !e.hidden); const left = sortEntries(real.filter(e => !isFound(e.id))); return [n, left, real.length]; })
      .filter(([, left, tot]) => left.length && left.length <= 3 && tot > left.length)
      .sort((a, b) => a[1].length - b[1].length || b[2] - a[2]).slice(0, 10);
    if (!close.length) return "";
    const open = e => ({ tools: "open-tool", bio: "open", docs: "open-doc" }[e.section]);
    return `<div class="sgroup closest"><div class="tier-head">ALMOST DONE<small>${close.length}</small></div>${close.map(([n, left, tot]) =>
      `<div class="closerow"><b>${esc(n)}</b><span class="dim">${tot - left.length}/${tot}</span><span>${left.length} left: ${left.map(e => `<button class="linkish" data-${open(e)}="${esc(e.id)}">${esc(e.name)}</button>`).join(", ")}</span></div>`).join("")}</div>`;
  }
  const profKeys = n => { try { return Object.keys(localStorage).filter(k => k.startsWith("pda-") && k.endsWith("@" + n)); } catch { return []; } };
  const profKey = (k, n) => n === "Main" ? k : `${k}@${n}`;
  const profCount = n => { if (n === PROF.active) return countOf(entries)[0]; const set = load(profKey("pda-found-v1", n), {}) || {}; return entries.filter(e => !e.hidden && set[trackOf(e.id)]).length; };
  let saveUI = "";
  function saveName(v) {
    const n = String(v || "").trim().replace(/[@|]/g, "").slice(0, 24);
    if (!n) { toast("Type a name for the save."); play("warn"); return null; }
    if (PROF.list.some(x => x.toLowerCase() === n.toLowerCase())) { toast("There's already a save with that name."); play("warn"); return null; }
    return n;
  }
  function switchSave(n) { if (n === PROF.active) return; PROF.active = n; save(KEY_PROF, PROF); ui.detail = null; persistUI(); location.reload(); }
  function renameSave(to) {
    const from = PROF.active; if (from === "Main") return;
    profKeys(from).forEach(k => { try { const v = localStorage.getItem(k); localStorage.setItem(k.slice(0, -from.length) + to, v); localStorage.removeItem(k); } catch {} });
    PROF.list = PROF.list.map(x => x === from ? to : x); PROF.active = to; save(KEY_PROF, PROF); location.reload();
  }
  function deleteSave() {
    const n = PROF.active; if (n === "Main") return;
    profKeys(n).forEach(k => { try { localStorage.removeItem(k); } catch {} });
    PROF.list = PROF.list.filter(x => x !== n); PROF.active = "Main"; save(KEY_PROF, PROF); location.reload();
  }
  function renderMissing() {
    const tags = updateTags();
    if (ui.leftUpd && !tags.includes(ui.leftUpd)) ui.leftUpd = "";
    const inUpd = list => ui.leftUpd ? list.filter(e => e.update === ui.leftUpd) : list;
    const secs = [["", "ALL", entries], ["tools", "TOOLS", entries.filter(e => e.section === "tools")], ["bio", "PEOPLE", entries.filter(e => e.section === "bio")],
      ...PDA_DATA.documents.map((g, i) => ["doc:" + i, g.name.toUpperCase(), g.items])].filter(([k, , l]) => !k || l.some(e => !e.hidden));
    if (!secs.some(([k]) => k === (ui.leftSec || ""))) ui.leftSec = "";
    const inSec = (sec, list) => !ui.leftSec || ui.leftSec === sec ? list : [];
    const groups = [];
    PDA_DATA.tools.forEach(c => groups.push(["TOOLS › " + c.name, inSec("tools", inUpd(c.items))]));
    PDA_DATA.biography.forEach(g => groups.push(["BIOGRAPHY › " + g.name, inSec("bio", inUpd(g.items))]));
    PDA_DATA.documents.forEach((g, i) => groups.push([(g.tab === "@loc" ? "LOCATIONS" : "DOCUMENTS") + " › " + g.name, inSec("doc:" + i, inUpd(g.items))]));
    const [f, t] = countOf(inUpd(entries));
    const pct = t ? Math.round(f / t * 100) : 0;
    const updSel = tags.length ? `<label class="leftupd">SHOW <select data-leftupd><option value="">EVERYTHING</option>${tags.map(x => `<option value="${esc(x)}"${x === ui.leftUpd ? " selected" : ""}>NEW IN ${esc(x.toUpperCase())}</option>`).join("")}</select></label>` : "";
    const body = groups.map(([name, items]) => {
      items = items.filter(e => !e.hidden);
      const left = sortEntries(items.filter(e => !isFound(e.id)));
      if (!left.length) return "";
      return `<div class="sgroup"><div class="tier-head">${esc(name)}<small>${left.length} left</small>${pbar(items.length - left.length, items.length)}</div>${left.map(e => resultHTML(e)).join("")}</div>`;
    }).join("");
    const [fa, ta] = countOf(entries);
    const allBar = pendingTier === "all" ? `<div class="tabbar confirm"><span><b>// ARE YOU SURE?</b> UNLOCK ALL ${ta - fa} REMAINING (EVERYTHING)</span><span class="tier-actions"><button class="tier-yes" data-tier-yes="all">YES</button><button class="tier-no" data-tier-no>NO</button></span></div>` : "";
    const isMain = PROF.active === "Main";
    const saveForm = saveUI === "new" || saveUI === "rename" ? `<div class="cksaveform"><input id="ckSaveName" maxlength="24" placeholder="${saveUI === "new" ? "NAME OF THE NEW SAVE" : "NEW NAME"}" value="${saveUI === "rename" ? esc(PROF.active) : ""}"><button class="mini-btn go" data-saveok>${saveUI === "new" ? "CREATE" : "RENAME"}</button><button class="mini-btn" data-savecancel>CANCEL</button></div>`
      : saveUI === "del" ? `<div class="tabbar confirm"><span><b>// ARE YOU SURE?</b> DELETE THE SAVE "${esc(PROF.active)}" AND EVERYTHING IN IT</span><span class="tier-actions"><button class="tier-yes" data-savedelyes>YES</button><button class="tier-no" data-savecancel>NO</button></span></div>` : "";
    const sk = (title, n) => `<div class="tier-head ckhead">${title}${n ? `<small>${n}</small>` : ""}</div>`;
    const act = (attr, name, sub, cls = "") => `<button class="cktile ckact${cls}" ${attr}><span class="ckname">${name}</span><span class="cksub">${sub}</span></button>`;
    screen.innerHTML = `<div class="results ckpage">${allBar}
      <section class="ckbox">${sk("SAVES", "EACH SAVE IS ITS OWN CHECKLIST, LIKE FOR AN ALT")}
        <div class="cksaves">${PROF.list.map(n => `<button class="cksave" data-save="${esc(n)}" aria-pressed="${n === PROF.active}" title="${n === PROF.active ? "The save you're using" : "Switch to this save"}">${esc(n)}<span class="mini">${profCount(n)} / ${ta}</span></button>`).join("")}<button class="cksave add" data-savenew title="Start a new, empty checklist">+ NEW</button>
          ${isMain ? "" : `<span class="ckside"><button class="mini-btn" data-saverename>&#9998;&#xFE0E; RENAME</button><button class="mini-btn ckdel" data-savedel>&#10005; DELETE</button></span>`}</div>
        ${saveForm}
      </section>
      <section class="ckbox">${sk("PROGRESS", `${f} / ${t} FOUND · ${pct}%`)}
        <div class="ckprog"><span class="cknum">${t - f}</span><span class="cklbl">LEFT TO FIND</span><span class="cktrack"><i style="width:${pct}%"></i></span>${updSel}</div>
        <div class="cksecs" role="group" aria-label="Show only">${secs.map(([k, n, l]) => { const [a, b] = countOf(inUpd(l)); return `<button class="cktile cksec" data-leftsec="${k}" aria-pressed="${(ui.leftSec || "") === k}"><span class="ckname">${esc(n)}</span><span class="cksub">${a} / ${b}</span>${pbar(a, b)}</button>`; }).join("")}</div>
      </section>
      <section class="ckbox">${sk("ACTIONS")}
        <div class="ckacts">${fa < ta ? act("data-unlockall", "&#9733;&#xFE0E; UNLOCK ALL", "MARK EVERYTHING FOUND", " gold") : ""}${act("data-random", "&#9860;&#xFE0E; RANDOM", "OPEN A MISSING ENTRY")}${act("data-copylist", "&#9636;&#xFE0E; COPY LIST", "WHAT'S LEFT, AS TEXT")}${act("data-printlist", "&#9113;&#xFE0E; PRINT", "A PAPER CHECKLIST")}</div>
      </section>
      ${ui.leftUpd || ui.leftSec ? "" : closestHTML()}
      ${body || `<div class="empty-cat"><b>${ui.leftUpd ? "ALL OF " + esc(ui.leftUpd.toUpperCase()) + " FOUND" : "EVERYTHING FOUND"}</b>Nice work.</div>`}</div>`;
    const inp = $("#ckSaveName");
    if (inp) { inp.focus(); inp.select(); inp.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); $("[data-saveok]").click(); } else if (ev.key === "Escape") { ev.stopPropagation(); saveUI = ""; keepScroll(render); } }); }
    screen.querySelectorAll("[data-save]").forEach(b => b.onclick = () => { play("click"); switchSave(b.dataset.save); });
    screen.querySelectorAll("[data-leftsec]").forEach(b => b.onclick = () => { ui.leftSec = b.dataset.leftsec; persistUI(); play("click"); keepScroll(render); });
    const on = (sel, fn) => { const b = $(sel); if (b) b.onclick = fn; };
    on("[data-savenew]", () => { saveUI = "new"; play("click"); keepScroll(render); });
    on("[data-saverename]", () => { saveUI = "rename"; play("click"); keepScroll(render); });
    on("[data-savedel]", () => { saveUI = "del"; play("warn"); keepScroll(render); });
    screen.querySelectorAll("[data-savecancel]").forEach(b => b.onclick = () => { saveUI = ""; play("back"); keepScroll(render); });
    on("[data-savedelyes]", () => deleteSave());
    on("[data-saveok]", () => {
      const v = inp ? inp.value : "";
      if (saveUI === "rename" && v.trim() === PROF.active) { saveUI = ""; keepScroll(render); return; }
      const n = saveName(v); if (!n) return;
      if (saveUI === "rename") return renameSave(n);
      PROF.list.push(n); PROF.active = n; save(KEY_PROF, PROF); location.reload();
    });
  }

  function missingGroups() {
    const out = [];
    PDA_DATA.tools.forEach(c => out.push(["TOOLS › " + c.name, c.items]));
    PDA_DATA.biography.forEach(g => out.push(["BIOGRAPHY › " + g.name, g.items]));
    PDA_DATA.documents.forEach(g => out.push([(g.tab === "@loc" ? "LOCATIONS" : "DOCUMENTS") + " › " + g.name, g.items]));
    return out.map(([n, items]) => [n, sortEntries(items.filter(e => !isFound(e.id) && !e.unknown && !e.hidden))]).filter(([, l]) => l.length);
  }
  function missingText() {
    const [f, t] = countOf(entries);
    return `PDA CHECKLIST — ${t - f} left (${f}/${t} found)${user ? " — " + user : ""}\n\n` +
      missingGroups().map(([n, l]) => `${n} (${l.length})\n` + l.map(e => `  [ ] ${e.name}${e.tier ? "  (tier " + e.tier + ")" : ""}`).join("\n")).join("\n\n");
  }
  function openEntry(x) {
    const e = byId.get(x.id) || byId.get(trackOf(x.id)); if (!e) return;
    ui.tab = entryTab(e) || ui.tab;
    if (e.section === "tools") ui.cat = e.catIndex; else if (e.section === "bio") ui.bio = e.groupIndex; else if (e.section === "docs") ui.docs = e.groupIndex;
    renderTabs(); openDetail(typeOf(e), e.id);
  }
  function goNext(x) {
    if (!x) return;
    play("open"); imgIndex = 0;
    detail = { type: typeOf(x), id: x.id }; render();
  }
  function markAndNext(id) {
    const e = byId.get(id); if (!e) return;
    if (!isFound(id) && change([id], true)) play("marked");
    const nx = nextMissing(e);
    if (nx) goNext(nx); else { toast("That was the last one missing here!"); render(); }
  }
  function randomMissing() {
    const pool = entries.filter(e => !isFound(e.id) && !e.unknown && !e.hidden);
    if (!pool.length) { toast("You've found everything!"); return; }
    const e = pool[Math.floor(Math.random() * pool.length)];
    if (query) clearSearch(false);
    ui.tab = entryTab(e);
    if (e.section === "tools") ui.cat = e.catIndex; else if (e.section === "bio") ui.bio = e.groupIndex; else ui.docs = e.groupIndex;
    toast(`Go find: ${e.name}`);
    renderTabs(); openDetail({ tools: "tool", bio: "person", docs: "doc" }[e.section], e.id);
  }
  function printList() {
    const w = window.open("", "_blank");
    if (!w) { toast("Your browser blocked the print window. Allow pop-ups for this site."); return; }
    const body = missingGroups().map(([n, l]) => `<h2>${esc(n)} <small>(${l.length})</small></h2><ul>${l.map(e => `<li>&#9744; ${esc(e.name)}${e.tier ? ` <small>tier ${e.tier}</small>` : ""}</li>`).join("")}</ul>`).join("");
    const [f, t] = countOf(entries);
    w.document.write(`<!doctype html><meta charset="utf-8"><title>PDA checklist</title><style>body{font:14px/1.4 monospace;margin:24px;color:#000;background:#fff}h1{font-size:20px}h2{font-size:15px;margin:16px 0 4px;border-bottom:1px solid #999}ul{list-style:none;padding:0;columns:3}li{break-inside:avoid}small{color:#666}</style><h1>PDA checklist — ${t - f} left (${f}/${t} found)</h1>${body}<script>onload=()=>print()<\/script>`);
    w.document.close();
  }

  function snapProgress() {
    const [f] = countOf(entries);
    progress[today()] = f;
    const ks = Object.keys(progress).sort(); while (ks.length > 120) delete progress[ks.shift()];
    save(KEY_PROG, progress);
  }
  const bulkKey = n => String(n).toLowerCase().replace(/[^a-z0-9$+]/g, "");
  function bulkMark(text) {
    const lines = String(text).split(/\r?\n/).map(l => l
      .replace(/^\s*(?:[-*•★☆✓✔︎]|\d+[.)])\s*/, "")
      .replace(/^\d+\s*x\s+/i, "")
      .replace(/\s*\((?:t|tier)\s*\d+[^)]*\)\s*$/i, "")
      .trim()).filter(l => l && !/^(tools|biography|documents|pda)\b.*[›:]/i.test(l));
    if (!lines.length) { play("warn"); toast("Paste some names first."); return null; }
    const idx = new Map();
    [...entries, ...people.filter(v => v.trackId)].forEach(x => { if (!x.unknown) { const k = bulkKey(x.name); if (!idx.has(k)) idx.set(k, []); idx.get(k).push(x.id); } });
    const ids = [], miss = []; let already = 0;
    lines.forEach(l => { const hit = idx.get(bulkKey(l)); if (!hit) { miss.push(l); return; } hit.forEach(id => { if (isFound(id)) already++; else ids.push(id); }); });
    const uniq = [...new Set(ids)];
    if (uniq.length) { change(uniq, true, "a pasted list"); play("marked"); } else play(miss.length ? "warn" : "click");
    return { marked: uniq.length, already, miss };
  }

  function ago(t) {
    const s = Math.max(1, Math.round((Date.now() - t) / 1000));
    if (s < 60) return "just now";
    const m = Math.round(s / 60); if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60); if (h < 24) return `${h} hr ago`;
    const d = Math.round(h / 24); return `${d} day${d > 1 ? "s" : ""} ago`;
  }
  const h5 = id => { let h = 0x811c9dc5; for (const ch of id) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36).padStart(7, "0").slice(-5); };
  const byHash = new Map(entries.map(e => [h5(e.id), e.id]));
  Object.entries(MOVED).forEach(([o, n]) => { if (!byHash.has(h5(o))) byHash.set(h5(o), n); });
  function shareLink() {
    const codes = Object.keys(found).filter(id => byId.has(id)).map(h5).join("");
    return `${ROOT}#v=${encodeURIComponent(user || "")}.${codes}`;
  }
  function parseShare(str) {
    const m = String(str).match(/#v=([^.]*)\.([0-9a-z]*)/);
    if (!m) return null;
    const set = {};
    for (let i = 0; i + 5 <= m[2].length; i += 5) { const id = byHash.get(m[2].slice(i, i + 5)); if (id) set[id] = 1; }
    let name = ""; try { name = decodeURIComponent(m[1]); } catch {}
    return { name, set };
  }
  function doExport() {
    const blob = new Blob([JSON.stringify({ app: "onc-pda-tracker", v: 3, user, found, notes, log: history_, counts, loadout }, null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `pda-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    sinceBackup = 0; save(KEY_SINCE, 0); save(KEY_SNOOZE, 0);
  }
  let nagged = false;

  const API = (typeof PDA_CLOUD === "object" && PDA_CLOUD && String(PDA_CLOUD.api || "").replace(/\/+$/, "")) || "";
  const KEY_ADMIN = "pda-admin-v1";
  let adminSess = API ? load(KEY_ADMIN, null) : null;
  try { localStorage.removeItem(pk("pda-account-v1")); } catch {}
  let rarity = API ? load("pda-rarity-v1", null) : null;
  const rarityOf = id => { if (!rarity || !rarity.players) return null; const t = trackOf(id); return (rarity.counts[t] || 0) / rarity.players; };
  async function api(method, path, data) {
    const r = await fetch(API + path, { method, headers: { "Content-Type": "application/json", ...(adminSess && adminSess.token ? { Authorization: "Bearer " + adminSess.token } : {}) }, body: data ? JSON.stringify(data) : undefined });
    let j = null; try { j = await r.json(); } catch {}
    return [r.status, j || {}];
  }
  let serverInfo = API ? load("pda-server-v1", { admins: [] }) : { admins: [] };
  const amAdmin = () => BOTTOM_TABS.includes("admin");
  async function loadServerInfo() { try { const [st, r] = await api("GET", "/api"); if (st === 200) { serverInfo = r; save("pda-server-v1", r); } } catch {} }
  const foundIds = () => Object.keys(found).filter(id => /^[tbd]\|/.test(id)).sort();

  const KEY_DEVICE = pk("pda-device-v1");
  let device = load(KEY_DEVICE, "");
  if (!/^[0-9a-f]{32}$/.test(device)) { device = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join(""); save(KEY_DEVICE, device); }
  let shareTimer = 0, lastShared = load(pk("pda-shared-v1"), "");
  function scheduleSync(ms = 4000) {
    setTimeout(netBadge, 0);
    if (!API || viewOnly) return;
    clearTimeout(shareTimer); shareTimer = setTimeout(shareFinds, ms);
  }
  async function shareFinds() {
    if (!API || viewOnly) return;
    const ids = settings.anonShare === false ? [] : foundIds(), sig = ids.join("\n");
    if (sig === lastShared) return;
    try { const [st] = await api("PUT", "/api/anon", { device, found: ids }); if (st === 200) { lastShared = sig; save(pk("pda-shared-v1"), sig); } } catch {}
  }
  async function loadRarity(force) {
    if (!API) return;
    if (!force && rarity && Date.now() - rarity.got < 10 * 60000) return;
    try { const [st, r] = await api("GET", "/api/rarity"); if (st === 200) { rarity = { ...r, got: Date.now() }; save("pda-rarity-v1", rarity); if (detail) keepScroll(render); } } catch {}
  }
  function rarityHTML(e) {
    const r = rarityOf(e.id); if (r == null) return "";
    const pct = Math.round(r * 1000) / 10;
    const tag = pct < 5 ? "VERY RARE" : pct < 20 ? "RARE" : pct < 50 ? "UNCOMMON" : "COMMON";
    return `<div class="stat gap rarity" title="Out of ${rarity.players} players who share their finds anonymously"><i style="color:#7ad7ff">FOUND BY</i>: ${pct}% of players <span class="rtag r-${tag.replace(" ", "")}">${tag}</span></div>`;
  }
  function accountHTML() {
    if (!API) return "";
    const on = settings.anonShare !== false;
    return `<div class="srow"><div class="onoff"><button class="on" data-anon="1" aria-pressed="${on}">ON</button><button class="off" data-anon="0" aria-pressed="${!on}">OFF</button></div><span class="slbox"><span class="slbl">Count my finds in the anonymous "found by %" numbers?</span></span></div>`;
  }
  function wireAccount() {
    screen.querySelectorAll("[data-anon]").forEach(b => b.onclick = () => { const on = b.dataset.anon === "1"; if (on === (settings.anonShare !== false)) return; settings.anonShare = on; save(KEY_SET, settings); play("click"); scheduleSync(100); screen.querySelectorAll("[data-anon]").forEach(x => x.setAttribute("aria-pressed", String((x.dataset.anon === "1") === on))); toast(on ? "Your finds count toward the numbers again." : "Your finds are no longer counted."); });
  }
  async function openProfileLink() {
    toast("Profile links were retired along with accounts. Ask for a share link from their CLOUD tab instead.", { ms: 7000 });
    leaveView();
  }

  if (API) { const o = document.createElement("option"); o.value = "rare"; o.textContent = "RAREST FIRST"; $("#sortSel").appendChild(o); $("#sortSel").value = ui.sort; }
  else if (ui.sort === "rare") ui.sort = "found";

  const OCR_SRC = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
  let ocr = { busy: false, msg: "", found: null, already: 0 };
  let ocrWorker = null;
  function loadScript(src) {
    return new Promise((ok, bad) => { if (window.Tesseract) return ok(); const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => bad(new Error("Couldn't load the text reader. Check your connection.")); document.head.appendChild(s); });
  }
  async function getOcr() {
    if (ocrWorker) return ocrWorker;
    await loadScript(OCR_SRC);
    ocrWorker = await window.Tesseract.createWorker("eng");
    await ocrWorker.setParameters({ tessedit_pageseg_mode: "11" });
    return ocrWorker;
  }

  async function prepImage(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error("That file isn't a picture.")); i.src = url; });
      const scale = Math.min(1, 2400 / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
      const mk = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
      const plain = mk(), pc = plain.getContext("2d"); pc.drawImage(img, 0, 0, w, h);
      const px = pc.getImageData(0, 0, w, h), d = px.data;
      const thr = mk(), tc = thr.getContext("2d"), tp = tc.createImageData(w, h), t = tp.data;
      for (let i = 0; i < d.length; i += 4) {
        const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        d[i] = d[i + 1] = d[i + 2] = g;
        const v = g > 235 ? 0 : 255; t[i] = t[i + 1] = t[i + 2] = v; t[i + 3] = 255;
      }
      pc.putImageData(px, 0, 0); tc.putImageData(tp, 0, 0);
      return [thr, plain];
    } finally { URL.revokeObjectURL(url); }
  }
  const OCR_IGNORE = () => [...PDA_DATA.tools.map(c => c.name), ...PDA_DATA.biography.map(g => g.name), ...PDA_DATA.documents.map(g => g.name)];
  async function importShots(files) {
    files = [...files].filter(f => /^image\//.test(f.type));
    if (!files.length) { toast("Pick screenshot images (PNG or JPG)."); return; }
    if (typeof PDA_MATCH !== "function") { toast("The screenshot reader didn't load."); return; }
    if (viewOnly) { toast("This is someone else's PDA. Press EXIT first."); return; }
    ocr = { busy: true, msg: "Loading the text reader (first time takes a few seconds)…", found: null, already: 0 }; keepScroll(render);
    try {
      const w = await getOcr();
      const ids = new Map();
      const pool = entries.filter(e => !e.unknown).map(e => ({ id: e.id, name: e.name }));
      for (let i = 0; i < files.length; i++) {
        ocr.msg = `Reading screenshot ${i + 1} of ${files.length}…`; const m = $("#ocrMsg"); if (m) m.textContent = ocr.msg;
        let text = "";
        for (const c of await prepImage(files[i])) { const r = await w.recognize(c); text += "\n" + r.data.text; }
        PDA_MATCH(text, pool, OCR_IGNORE()).forEach(x => { if (!ids.has(x.id) || x.sure) ids.set(x.id, x); });
      }
      const all = [...ids.values()];
      ocr = { busy: false, msg: "", found: all.filter(x => !isFound(x.id)), already: all.filter(x => isFound(x.id)).length };
      play(ocr.found.length ? "confirm" : "click");
    } catch (e) { ocr = { busy: false, msg: (e && e.message) || "Something went wrong reading that.", found: null, already: 0 }; play("warn"); }
    keepScroll(render);
  }
  function importHTML() {
    const res = ocr.found;
    return `<label class="dropzone" id="ocrDrop"><input type="file" id="ocrFile" accept="image/*" multiple hidden>${ocr.busy ? `<span id="ocrMsg">${esc(ocr.msg)}</span>` : "<b>DROP SCREENSHOTS HERE</b> or click to choose"}</label>
      ${!ocr.busy && ocr.msg ? `<div class="msg" style="color:#ff8a7a">${esc(ocr.msg)}</div>` : ""}
      ${res ? (res.length ? `<div class="ocrres"><div class="ocrhead">Found <b>${res.length}</b> new${ocr.already ? ` · ${ocr.already} you already had` : ""}. Untick anything that's wrong:</div>
          <div class="ocrlist">${sortEntries(res.map(x => byId.get(x.id)).filter(Boolean)).map(e => { const x = res.find(r => r.id === e.id);
            return `<label class="chk"><input type="checkbox" data-ocrid="${esc(e.id)}" checked> ${esc(e.name)} <span class="dim">${esc(e.group)}${x && !x.sure ? " · check this one" : ""}</span></label>`; }).join("")}</div>
          <div class="btnrow"><button class="pbtn" id="ocrGo">MARK TICKED AS FOUND</button><button class="pbtn" id="ocrClear">CLEAR</button></div></div>`
        : `<div class="msg">Nothing new found${ocr.already ? ` (${ocr.already} things it read you already have)` : ""}. Make sure the names are on screen and not too small.</div>`) : ""}`;
  }
  function wireImport() {
    const drop = $("#ocrDrop"), inp = $("#ocrFile"); if (!drop) return;
    inp.onchange = () => { if (inp.files.length) importShots(inp.files); };
    ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", e => { if (e.dataTransfer && e.dataTransfer.files.length) importShots(e.dataTransfer.files); });
    const go = $("#ocrGo"); if (go) go.onclick = () => {
      const ids = [...screen.querySelectorAll("[data-ocrid]:checked")].map(c => c.dataset.ocrid);
      if (ids.length && change(ids, true, "screenshot import")) play("marked");
      ocr = { busy: false, msg: "", found: null, already: 0 }; keepScroll(render);
    };
    const cl = $("#ocrClear"); if (cl) cl.onclick = () => { ocr = { busy: false, msg: "", found: null, already: 0 }; play("back"); keepScroll(render); };
  }
  document.addEventListener("paste", e => {
    if (ui.tab !== "cloud" || detail || query || ocr.busy) return;
    const files = [...((e.clipboardData && e.clipboardData.files) || [])].filter(f => /^image\//.test(f.type));
    if (files.length) { e.preventDefault(); importShots(files); }
  });

  let overrides = API ? load("pda-overrides-v1", {}) : {};
  let latestUpdate = "";
  const origInfo = new Map();
  const findEntry = id => { id = MOVED[id] || id; return byId.get(id) || people.find(p => p.id === id) || null; };

  function updateTags() {
    const seen = new Map();
    entries.concat(people).forEach(e => { if (e.update && !seen.has(e.update)) seen.set(e.update, 0); });
    Object.values(overrides || {}).forEach(o => { if (o && o.update) seen.set(o.update, Math.max(seen.get(o.update) || 0, o.updated || 0)); });
    return [...seen.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }
  function applyOverrides(ov) {
    origInfo.forEach((o, e) => { ["stats", "comment", "desc", "tier", "community", "update", "img", "imgs", "hidden", "special", "gold", "ecolor", "eglow", "picCred", "picTip", "noPic", "picFrame"].forEach(k => { if (o[k] === undefined) delete e[k]; else e[k] = o[k]; });
      if (e.isCard && e.card) e.card.img = o.cardImg; });
    origInfo.clear();
    Object.entries(ov || {}).forEach(([id, o]) => {
      const e = findEntry(id); if (!e) return;
      origInfo.set(e, { picFrame: e.picFrame, noPic: e.noPic, picCred: e.picCred, picTip: e.picTip, hidden: e.hidden, special: e.special, gold: e.gold, ecolor: e.ecolor, eglow: e.eglow, stats: e.stats, comment: e.comment, desc: e.desc, tier: e.tier, community: e.community, update: e.update, img: e.img, imgs: e.imgs, cardImg: e.card && e.card.img });
      const os = { ...(o.stats || {}) }; if (os.HIDDEN) { e.hidden = os.HIDDEN !== "NO"; delete os.HIDDEN; }
      const sty = os._STYLE, glow = os._GLOW === "YES";
      delete e.picCred; delete e.picTip; delete e.noPic; delete e.picFrame;
      if (os._PICFRAME) e.picFrame = os._PICFRAME;
      if (os._NOPIC === "YES") { e.noPic = true; delete e.img; delete e.imgs; if (e.isCard && e.card) e.card.img = ""; }
      if (os._PICCREDIT) e.picCred = { text: os._PICCREDIT, url: /^https?:\/\//i.test(os._PICLINK || "") ? os._PICLINK : "" };
      if (os._PICTIP) e.picTip = os._PICTIP;
      Object.keys(os).forEach(k => { if (k[0] === "_") delete os[k]; });
      if (sty) {
        delete e.special; delete e.gold; delete e.ecolor; delete e.eglow;
        const tool = e.section === "tools";
        if (sty === "red") { if (tool) e.special = true; else { e.ecolor = "#ff3a3a"; e.eglow = true; } }
        else if (sty === "gold") { if (tool) e.gold = true; else e.ecolor = "#f0c060"; }
        else if (okColor(sty)) { e.ecolor = okColor(sty); if (glow) e.eglow = true; }
      }
      if (Object.keys(os).length) {
        const st = { ...(e.stats || {}), ...os };
        if (st.WEIGHT != null) { const w = st.WEIGHT; delete st.WEIGHT; st.WEIGHT = w; }
        e.stats = st;
      }
      if (typeof o.comment === "string") e.comment = o.comment;
      if (typeof o.desc === "string") e.desc = o.desc;
      if (o.tier && e.section === "tools") e.tier = o.tier;
      if (o.update) e.update = o.update;
      const oi = Array.isArray(o.imgs) ? o.imgs : o.img ? [o.img] : null;
      if (oi && oi.length) { delete e.img; e.imgs = oi.slice(); if (e.isCard && e.card) e.card.img = oi[0]; }
      if (Object.keys(o).some(k => !["update", "updated", "add", "stats"].includes(k)) || Object.keys(os).length) e.community = o.updated || 1;
    });
    shareGroupPics(ov || {});
    latestUpdate = updateTags()[0] || "";
    applyAmmoOv(ov); noticeBar(); updateCount();
  }
  const PIC_KEYS = ["img", "imgs", "picFrame", "picCred", "picTip", "noPic"];
  function shareGroupPics(ov) {
    const snap = x => { if (!origInfo.has(x)) origInfo.set(x, { picFrame: x.picFrame, noPic: x.noPic, picCred: x.picCred, picTip: x.picTip, hidden: x.hidden, special: x.special, gold: x.gold, ecolor: x.ecolor, eglow: x.eglow, stats: x.stats, comment: x.comment, desc: x.desc, tier: x.tier, community: x.community, update: x.update, img: x.img, imgs: x.imgs, cardImg: x.card && x.card.img }); };
    const hasPic = o => !!o && ((Array.isArray(o.imgs) && o.imgs.length) || o.img || (o.stats && ["_PICFRAME", "_NOPIC", "_PICCREDIT", "_PICTIP", "_PICLINK"].some(k => o.stats[k])));
    entries.filter(x => x.isCard && x.card && x.card.kind === "group").forEach(ce => {
      const c = ce.card, all = [ce, ...c.members];
      const src = all.filter(x => hasPic(ov[x.id])).sort((a, b) => (ov[b.id].updated || 0) - (ov[a.id].updated || 0))[0];
      if (!src) return;
      all.forEach(x => { if (x === src) return; snap(x); PIC_KEYS.forEach(k => { if (src[k] === undefined) delete x[k]; else x[k] = Array.isArray(src[k]) ? src[k].slice() : src[k]; }); });
      snap(ce);
      const first = src.noPic ? "" : (src.imgs && src.imgs[0]) || src.img;
      if (first !== undefined) c.img = first;
    });
  }
  async function loadOverrides() {
    if (!API) return;
    try {
      const [st, r] = await api("GET", "/api/overrides");
      if (st !== 200) return;
      if (JSON.stringify(r) === JSON.stringify(overrides)) return;
      const effWas = effectsVisible();
      overrides = r; save("pda-overrides-v1", r);
      if (addedSig(r) !== ADDED_SIG) {
        if (!touched || adm.reloadAfter) { location.reload(); return true; }
        toast("New entries were added to the site. Reload the page to see them.");
      }
      applyOverrides(r);
      if (effWas !== effectsVisible()) { if (!effectsVisible() && ui.tab === "effects") ui.tab = "tools"; renderTabs(); }
      keepScroll(render);
    } catch {}
  }
  let touched = false;
  document.addEventListener("pointerdown", () => { touched = true; }, { once: true, capture: true });
  document.addEventListener("keydown", () => { touched = true; }, { once: true, capture: true });
  const communityHTML = e => !e ? "" : (amAdmin() && !viewOnly ? `<div class="stat gap"><button class="mini-btn go" data-admquick="${esc(e.id)}">EDIT AS ADMIN${e.section !== "tools" ? " / ADD PICTURE" : ""}</button></div>` : "") + (e.update ? `<div class="stat gap"><i style="color:#ff9cf0">ADDED IN</i>: ${esc(e.update)}</div>` : "") +
    (e.community ? `<div class="stat${e.update ? "" : " gap"}"><i style="color:#8de08d">COMMUNITY</i>: <span class="dim">some info here was sent in by players and approved</span></div>` : "");

  const KEY_COUNTS = pk("pda-counts-v1");
  let counts = migrateIds(load(KEY_COUNTS, {}), KEY_COUNTS);
  const countOf1 = id => counts[trackOf(id)] || (isFound(id) ? 1 : 0);
  function setCount(id, n) {
    const t = trackOf(id); n = Math.max(0, Math.min(99999, n | 0));
    if (n) counts[t] = n; else delete counts[t];
    save(KEY_COUNTS, counts);
    if (n && !isFound(id)) change([id], true);
  }
  function countHTML(e) {
    if (e.unknown || viewOnly) return "";
    const n = countOf1(e.id);
    return `<div class="stat gap timesfound"><i style="color:#f3c400">TIMES FOUND</i>: <button class="mini-btn" data-cnt="-1" data-cntid="${esc(e.id)}" title="One less"${n ? "" : " disabled"}>−</button> <b>${n}</b> <button class="mini-btn" data-cnt="1" data-cntid="${esc(e.id)}" title="Found it again">+</button></div>`;
  }

  let adm = { status: "new", rows: null, counts: {}, msg: "", edit: null, announce: false, changes: null, blocks: null, ann: null };
  async function checkAdmin() {
    if (!API || !adminSess) { setAdmin(false); return; }
    try {
      const [st, r] = await api("GET", "/api/admin/check"); adm.announce = !!(r && r.announce);
      const ok = st === 200 && r.admin;
      if (st === 200 && !ok) { adminSess = null; save(KEY_ADMIN, null); toast("Your admin sign-in ran out. Sign in again from SETTINGS."); }
      setAdmin(ok);
    } catch {}
  }
  function setAdmin(on) {
    const want = ["missing", "cloud", "manual", "settings", "community", ...(on ? ["admin"] : [])];
    const was = effectsVisible();
    if (want.join() !== BOTTOM_TABS.join()) { BOTTOM_TABS = want; if (!on && ui.tab === "admin") ui.tab = "community"; renderTabs(); }
    if (was !== effectsVisible()) { if (!effectsVisible() && ui.tab === "effects") { ui.tab = "tools"; render(); } renderTabs(); }
  }
  const admDraft = {};
  async function saveSub(id, status, onlyNote) {
    const n = screen.querySelector(`[data-admnoteid="${id}"]`), note = n ? n.value.trim() : (admDraft[id] != null ? admDraft[id] : "");
    let st = 0, r = {};
    try { [st, r] = await api("PUT", "/api/admin/submissions/" + id, { status, note }); } catch {}
    if (st !== 200) { play("warn"); toast((r && r.error) || "Couldn't save. Try again."); return; }
    delete admDraft[id];
    const row = (adm.rows || []).find(x => String(x.id) === String(id)); if (row) row.note = note;
    play(onlyNote ? "confirm" : "click");
    if (onlyNote) { toast(note ? "Comment saved. The sender sees it on their SUBMIT tab." : "Comment removed."); keepScroll(render); }
    else loadAdmin();
  }
  screen.addEventListener("input", ev => {
    const n = ev.target.closest && ev.target.closest("[data-admnoteid]"); if (!n) return;
    const id = n.dataset.admnoteid, row = (adm.rows || []).find(x => String(x.id) === id);
    admDraft[id] = n.value;
    const dirty = !row || n.value.trim() !== (row.note || "");
    const box = n.closest(".admcom"), btn = box && box.querySelector("[data-admnotesave]"), stEl = box && box.querySelector(".admcomst");
    if (btn) btn.hidden = !dirty;
    if (stEl) stEl.textContent = dirty ? "Not saved yet." : row && row.note ? "Saved. The sender can see it." : "";
  });
  screen.addEventListener("keydown", ev => {
    const n = ev.target.closest && ev.target.closest("[data-admnoteid]");
    if (n && ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); const row = (adm.rows || []).find(x => String(x.id) === n.dataset.admnoteid); if (row) saveSub(row.id, row.status, true); }
  });
  async function loadAdmin() {
    if (adm.status === "history") { try { const [st, r] = await api("GET", "/api/admin/changes"); adm.changes = st === 200 ? r : []; adm.msg = st === 200 ? "" : r.error || "Couldn't load."; } catch { adm.msg = "Couldn't reach the server."; } if (ui.tab === "admin") keepScroll(render); return; }
    if (adm.status === "blocked") { try { const [st, r] = await api("GET", "/api/admin/blocks"); adm.blocks = st === 200 ? r : []; adm.msg = st === 200 ? "" : r.error || "Couldn't load."; } catch { adm.msg = "Couldn't reach the server."; } if (ui.tab === "admin") keepScroll(render); return; }
    try { const [st, r] = await api("GET", "/api/admin/submissions?status=" + adm.status); if (st === 200) { adm.rows = r.rows; adm.counts = r.counts || {}; adm.msg = ""; } else adm.msg = r.error || "Couldn't load."; }
    catch { adm.msg = "Couldn't reach the server."; }
    if (ui.tab === "admin") keepScroll(render);
  }
  const safeLink = u => /^https?:\/\//i.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a>` : esc(u);
  const statsToText = st => Object.entries(st || {}).map(([k, v]) => `${k}: ${v}`).join("\n");
  function textToStats(t) { const o = {}; String(t).split(/\n/).forEach(l => { const m = l.match(/^\s*([^:]{1,40}?)\s*:\s*(.+?)\s*$/); if (m) o[m[1].toUpperCase()] = m[2]; }); return o; }
  let imgRowN = 0, imgRowGun = false;
  function setFrame(fm, f) {
    fm.dataset.touched = "1";
    fm.dataset.fx = f.x = Math.max(0, Math.min(100, f.x)); fm.dataset.fy = f.y = Math.max(0, Math.min(100, f.y)); fm.dataset.fz = f.z = Math.max(1, Math.min(4, f.z));
    const img = fm.querySelector("img"); if (img) { img.style.objectPosition = `${f.x}% ${f.y}%`; img.style.transform = `scale(${f.z})`; img.style.transformOrigin = `${f.x}% ${f.y}%`; }
    const sl = fm.parentElement.querySelector("[data-framez]"); if (sl && +sl.value !== f.z) sl.value = f.z;
  }
  const getFrame = fm => ({ x: +fm.dataset.fx, y: +fm.dataset.fy, z: +fm.dataset.fz });
  document.addEventListener("pointerdown", ev => {
    const fm = ev.target.closest && ev.target.closest("[data-framer]"); if (!fm) return;
    ev.preventDefault(); fm.setPointerCapture(ev.pointerId); fm.classList.add("dragging");
    const r = fm.getBoundingClientRect(), st = getFrame(fm), x0 = ev.clientX, y0 = ev.clientY;
    const move = e => setFrame(fm, { x: st.x - (e.clientX - x0) / r.width * 100 * 1.5 / st.z, y: st.y - (e.clientY - y0) / r.height * 100 * 1.5 / st.z, z: st.z });
    const up = () => { fm.classList.remove("dragging"); fm.removeEventListener("pointermove", move); fm.removeEventListener("pointerup", up); fm.removeEventListener("pointercancel", up); };
    fm.addEventListener("pointermove", move); fm.addEventListener("pointerup", up); fm.addEventListener("pointercancel", up);
  });
  document.addEventListener("wheel", ev => { const fm = ev.target.closest && ev.target.closest("[data-framer]"); if (!fm) return; ev.preventDefault(); const f = getFrame(fm); f.z = Math.round((f.z - ev.deltaY * 0.002) * 100) / 100; setFrame(fm, f); }, { passive: false });
  document.addEventListener("input", ev => { const sl = ev.target.closest && ev.target.closest("[data-framez]"); if (!sl) return; const fm = sl.closest(".framewrap").querySelector("[data-framer]"); const f = getFrame(fm); f.z = +sl.value; setFrame(fm, f); });
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-framereset]"); if (!b) return; const fm = b.closest(".framewrap").querySelector("[data-framer]"), d = (fm.dataset.def || "50 0 1").split(" ").map(Number); setFrame(fm, { x: d[0], y: d[1], z: d[2] }); if (wk.edit) wkLive(); });
  const imgRowHTML = (u, fr) => { const k = "admImg" + (imgRowN++), f = fr || { x: 50, y: imgRowGun ? 50 : 0, z: 1 }; return `<div class="imgitem"><div class="imgrow"><input id="${k}" data-admimgi value="${esc(u)}" placeholder="https://">${upBtn("#" + k)}<button type="button" class="mini-btn" data-admimgdel title="Remove this picture">✕</button></div>
    <div class="framewrap" data-framewrap="#${k}"${u ? "" : " hidden"}><div class="framer" data-framer${imgRowGun ? ' data-def="50 50 1"' : ""} data-orig="${esc(frameStr(fr))}" data-fx="${f.x}" data-fy="${f.y}" data-fz="${f.z}"><img data-imgprev="#${k}" src="${esc(u)}" alt="" draggable="false"${frameStyle(fr ? f : { x: 50, y: imgRowGun ? 50 : 0, z: 1 })}></div>
    <div class="framectl"><label>ZOOM <input type="range" min="1" max="4" step="0.05" value="${f.z}" data-framez></label><button type="button" class="mini-btn" data-framereset>RESET</button><span class="dim">Drag the picture to move it. This box is the size of the picture on the entry page.</span></div></div></div>`; };
  const upBtn = sel => `<button type="button" class="mini-btn" data-upload="${esc(sel)}" title="Upload a picture from this device">UPLOAD</button>`;
  const IMG_MAX = 1572864;
  async function shrinkImage(file) {
    if (file.type === "image/gif") { if (file.size <= IMG_MAX) return file; throw new Error("That GIF is over 1.5 MB. Use a Giphy or Imgur link instead."); }
    const bmp = await createImageBitmap(file).catch(() => { throw new Error("Couldn't read that picture."); });
    let side = 1600;
    for (let pass = 0; pass < 6; pass++) {
      const k = Math.min(1, side / Math.max(bmp.width, bmp.height)), w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
      const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(bmp, 0, 0, w, h);
      for (const q of [0.86, 0.75, 0.6]) {
        const b = await new Promise(res => c.toBlob(res, "image/webp", q));
        const out = b && b.type === "image/webp" ? b : await new Promise(res => c.toBlob(res, "image/jpeg", q));
        if (out && out.size <= IMG_MAX) return out;
      }
      side = Math.round(side * 0.75);
    }
    throw new Error("That picture is too big.");
  }
  async function uploadImage(file, target) {
    if (!/^image\//.test(file.type)) { toast("Pick a picture file."); play("warn"); return; }
    target.disabled = true; const was = target.placeholder; target.placeholder = "Uploading…"; target.value = "";
    try {
      const blob = await shrinkImage(file);
      const r = await fetch(API + "/api/admin/images", { method: "POST", headers: { "Content-Type": blob.type, Authorization: "Bearer " + adminSess.token }, body: blob });
      const j = await r.json().catch(() => ({}));
      if (r.status === 404) throw new Error("Update the Worker first (paste the new worker.js and Deploy).");
      if (!r.ok || !j.url) throw new Error(j.error || "Upload failed.");
      target.value = j.url; target.dispatchEvent(new Event("change", { bubbles: true })); play("confirm"); toast("Uploaded.");
    } catch (err) { toast(err.message || "Upload failed."); play("warn"); }
    finally { target.disabled = false; target.placeholder = was; }
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-upload]"); if (!b || !amAdmin()) return;
    const target = document.querySelector(b.dataset.upload); if (!target) return;
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/png,image/jpeg,image/webp,image/gif";
    inp.onchange = () => { if (inp.files && inp.files[0]) uploadImage(inp.files[0], target); };
    inp.click();
  });

  function gifLink(u) {
    u = String(u || "").trim(); let m;
    if ((m = u.match(/^https?:\/\/(?:www\.)?giphy\.com\/(?:gifs|stickers|embed)\/(?:[\w-]*-)?([A-Za-z0-9]{8,})\/?(?:[?#].*)?$/))) return { url: `https://media.giphy.com/media/${m[1]}/giphy.gif` };
    if ((m = u.match(/^https?:\/\/(?:media\d*|i)\.giphy\.com\/media\/(?:v1\.[^/]+\/)?([A-Za-z0-9]{8,})\/[\w.-]*\.(?:mp4|webp|gif)(?:[?#].*)?$/))) return { url: `https://media.giphy.com/media/${m[1]}/giphy.gif` };
    if ((m = u.match(/^(https?:\/\/i\.imgur\.com\/\w+)\.(?:gifv|mp4)(?:[?#].*)?$/))) return { url: m[1] + ".gif" };
    if (/^https?:\/\/(?:www\.)?tenor\.com\/(?:[a-z-]+\/)?view\//.test(u)) return { url: "", hint: "That's a Tenor page, not the GIF itself. Open it, right-click the GIF and pick \"Copy image address\" (it starts with media.tenor.com), then paste that." };
    return { url: u };
  }
  function fixGifInput(el) {
    const r = gifLink(el.value); if (r.hint) { toast(r.hint, { ms: 10000 }); play("warn"); return false; }
    if (r.url !== el.value.trim()) { el.value = r.url; toast("Changed that to the GIF's direct link."); }
    return true;
  }
  const isImgLink = u => /^https?:\/\/\S+(\/img\/\S+|\.(png|jpe?g|webp|gif|avif))(\?\S*)?$/i.test(u || "") || /^https?:\/\/(media\d*\.giphy\.com|media\.tenor\.com|c\.tenor\.com)\//i.test(u || "");
  const updateFieldHTML = v => `<label>ADDED IN UPDATE <small>optional, e.g. "Winter 2026": tagged entries get a NEW badge and a filter on CHECKLIST</small><input id="admUpdate" list="admUpdList" maxlength="40" value="${esc(v)}"><datalist id="admUpdList">${updateTags().map(x => `<option value="${esc(x)}">`).join("")}</datalist></label>`;
  function addEditorHTML() {
    const a = adm.edit.add, sec = a.section || "tools";
    const groups = SEC_DATA[sec]().map(g => g.name);
    if (!groups.includes(a.group)) a.group = groups[0];
    const g = SEC_DATA[sec]().find(x => x.name === a.group);
    const slots = (g.items || []).filter(e => e.unknown);
    return `<div class="dbox admedit"><div class="dhead">Add a new entry${adm.edit.sub ? ` (from submission #${adm.edit.sub})` : ""}</div><div class="dform addform">
      <div class="frow"><label>SECTION <select data-admadd="section">${[["tools", "TOOLS"], ["bio", "BIOGRAPHY"], ["docs", "DOCUMENTS"]].map(([v, n]) => `<option value="${v}"${v === sec ? " selected" : ""}>${n}</option>`).join("")}</select></label>
        <label>${sec === "tools" ? "CATEGORY" : "GROUP"} <select data-admadd="group">${SEC_DATA[sec]().map(x => `<option value="${esc(x.name)}"${x.name === a.group ? " selected" : ""}>${x.tab && tabOf(x.tab) ? esc(tabOf(x.tab).name.toUpperCase()) + " › " : ""}${esc(x.name)}</option>`).join("")}</select></label>
        ${sec === "tools" ? `<label>TIER <input type="number" min="1" max="9" data-admadd="tier" value="${esc(a.tier || "")}"></label>` : ""}</div>
      <label>NAME <small>exactly as the PDA shows it</small><input data-admadd="name" maxlength="80" value="${esc(a.name || "")}"></label>
      ${slots.length ? `<label>FILLS A ??? SLOT? <small>pick one if this is one of the unknown entries, so the total stays right</small><select data-admadd="replace"><option value="">No, it's an extra entry</option>${slots.map(e => `<option value="${esc(e.id)}"${e.id === a.replace ? " selected" : ""}>??? in ${esc(e.group)}${e.tier ? " tier " + e.tier : ""}</option>`).join("")}</select></label>` : ""}
      ${sec === "tools" ? `<label>STATS <small>one per line, e.g. STRENGTH: 1.2x (optional)</small><textarea data-admadd="stats" rows="6">${esc(a.stats || "")}</textarea>
        <label>COMMENT</label><textarea data-admadd="comment" rows="4">${esc(a.comment || "")}</textarea>`
      : `<label>DESCRIPTION</label><textarea data-admadd="desc" rows="5">${esc(a.desc || "")}</textarea>
        <label>PICTURE <small>paste an https:// link or press UPLOAD</small></label><div class="imgrow"><input data-admadd="img" value="${esc(a.img || "")}" placeholder="https://">${upBtn('[data-admadd="img"]')}</div><img class="subimg" data-imgprev='[data-admadd="img"]' src="${esc(a.img || "")}" alt=""${a.img ? "" : " hidden"}>`}
      <label>ADDED IN UPDATE <small>optional</small><input data-admadd="update" list="admUpdList" maxlength="40" value="${esc(a.update || "")}"><datalist id="admUpdList">${updateTags().map(x => `<option value="${esc(x)}">`).join("")}</datalist></label>
      <div class="btnrow"><button class="pbtn" id="admAddGo">ADD ENTRY${adm.edit.sub ? " + MARK DONE" : ""}</button><button class="pbtn" id="admCancel">CANCEL</button></div>
      <p class="dim">The page reloads after adding so the new entry shows up. It appears for everyone within a minute.</p>
    </div></div>`;
  }
  const entryName = id => {
    if (id === "site|notice") return "Site notice";
    if (id.startsWith("a|")) { const a = ammoAll.find(x => x.id === id); return (a ? a.name : id.split("|").pop()) + " (ammo)"; }
    const e = findEntry(id); return e ? e.name : id.split("|").pop();
  };
  function changeSummary(c) {
    const a = c.after ? JSON.parse(c.after) : null, b = c.before ? JSON.parse(c.before) : null, src = a || b || {};
    const parts = [];
    if (src.add) parts.push("new entry");
    if (src.ammoAdd) parts.push("new ammo");
    if (JSON.stringify((a || {}).ammo) !== JSON.stringify((b || {}).ammo)) { const ks = new Set([...Object.keys((a || {}).ammo || {}), ...Object.keys((b || {}).ammo || {})]); parts.push([...ks].map(k => (AMMO_KEYS.find(x => x[0] === k) || [k, k])[1].toLowerCase()).join(", ")); }
    if (JSON.stringify((a || {}).notice) !== JSON.stringify((b || {}).notice)) parts.push((a && a.notice) ? `"${a.notice.text.slice(0, 50)}"` : "notice");
    ["stats", "comment", "desc", "tier", "update", "imgs", "img"].forEach(k => { if (JSON.stringify((a || {})[k]) !== JSON.stringify((b || {})[k])) parts.push({ stats: "stats", comment: "comment", desc: "description", tier: "tier", update: "update tag", imgs: "pictures", img: "pictures" }[k]); });
    return [...new Set(parts)].join(", ") || "no visible change";
  }
  function historyHTML() {
    if (adm.changes === null) { adm.changes = []; loadAdmin(); }
    if (!adm.changes.length) return '<p class="dim">No changes yet. Everything published, edited, removed or undone shows up here.</p>';
    return `<div class="frlist hist">${adm.changes.map(c => `<div class="frrow"><b>${esc(entryName(c.entry))}</b><span>${esc(c.what)} <span class="dim">(${esc(changeSummary(c))})</span></span><span class="dim">${esc(c.by)} · ${esc(ago(c.t * 1000))}</span><span class="frbtns"><button class="mini-btn" data-admundo="${c.id}" title="Put this entry back the way it was before this change">UNDO</button></span></div>`).join("")}</div>`;
  }
  function blocksHTML() {
    if (adm.blocks === null) { adm.blocks = []; loadAdmin(); }
    if (!adm.blocks.length) return '<p class="dim">Nobody is blocked. Use BLOCK SENDER on a submission to stop someone spamming.</p>';
    return `<div class="frlist">${adm.blocks.map(x => `<div class="frrow"><b>${x.account ? esc(x.account) : "sender"}</b><span class="dim">${x.byip ? "blocked by connection" : ""}${x.byip && x.account ? " + " : ""}${x.account ? "account" : ""}${x.note ? " · " + esc(x.note) : ""}</span><span class="dim">by ${esc(x.by)} · ${esc(ago(x.created * 1000))}</span><span class="frbtns"><button class="mini-btn" data-admunblock="${x.id}">UNBLOCK</button></span></div>`).join("")}</div>`;
  }
  function setupHTML(full) {
    if (adm.setup === undefined) { adm.setup = null; api("GET", "/api/admin/setup").then(([st, r]) => { adm.setup = st === 200 && r && r.tables && Array.isArray(r.tables.missing) ? r : { old: true }; if (ui.tab === "admin") keepScroll(render); }).catch(() => {}); }
    const s = adm.setup; if (!s) return "";
    if (s.old) return `<div class="setupbox bad"><b>SERVER SETUP:</b> the Worker is running older code than the site. Paste the newest <code>worker.js</code> into the Worker and Deploy.</div>`;
    const rows = [["Database tables", s.tables.missing.length ? `missing ${s.tables.missing.join(", ")}: run ${s.tables.fix} in the D1 console` : "", true],
      ["New-submission pings (DISCORD_WEBHOOK)", s.ping ? "" : "off (optional)", false],
      ["Discord announcements (ANNOUNCE_WEBHOOK)", s.announce ? "" : "off (optional): README step 6.3", false]];
    const allOk = rows.every(r => !r[1]);
    if (!full && !rows.some(r => r[1] && r[2])) return "";
    return `<details class="setupbox${rows.some(r => r[1] && r[2]) ? " bad" : ""}" open><summary><b>SERVER SETUP</b> ${rows.filter(r => !r[1]).length}/${rows.length} on</summary>${rows.map(([n, msg]) => `<div>${msg ? "✗" : "✓"} ${esc(n)}${msg ? ` <span class="dim">· ${esc(msg)}</span>` : ""}</div>`).join("")}</details>`;
  }
  function announceHTML() {
    if (!adm.ann) return "";
    const tags = updateTags(), upd = adm.ann.update || tags[0] || "";
    const names = upd ? entries.concat(people).filter(e => e.update === upd).map(e => e.name).filter((n, i, a) => a.indexOf(n) === i) : [];
    return `<div class="dbox admedit"><div class="dhead">Announce on Discord</div><div class="dform">
      ${tags.length ? `<label>UPDATE <select data-annupd>${tags.map(x => `<option${x === upd ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></label>
      <label>MESSAGE <small>optional, shown above the list</small><textarea id="annMsg" rows="3" maxlength="1500">${esc(adm.ann.msg || "")}</textarea></label>
      <p class="dim">Will list ${names.length} entr${names.length === 1 ? "y" : "ies"}: ${esc(names.join(", ")) || "none tagged yet"}</p>
      <div class="btnrow"><button class="pbtn" id="annGo"${names.length ? "" : " disabled"}>POST TO DISCORD</button><button class="pbtn" id="annCancel">CANCEL</button></div>`
      : `<p class="dim">Tag entries with an update first (ADDED IN UPDATE in the editor). Then you can post the list here.</p><div class="btnrow"><button class="pbtn" id="annCancel">CLOSE</button></div>`}
    </div></div>`;
  }
  function ammoEditorHTML() {
    const ed = adm.edit, isNew = ed.ammo === "";
    const a = !isNew && ammoAll.find(x => x.id === ed.ammo);
    const pub = !isNew && overrides[ed.ammo];
    const items = ammoAll.map(x => ({ v: x.id, label: x.name, group: x.caliber }));
    const cals = [...new Set(AMMO.groups.map(g => g.caliber))];
    const raw = a ? a.raw : {};
    return `<div class="dbox admedit"><div class="dhead">${isNew ? "Add an ammo type" : "Correct an ammo type"}</div><div class="dform">
      ${isNew ? `<div class="frow"><label>CALIBER <select id="ammoCal">${cals.map(c => `<option${c === ed.cal ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></label><label class="grow">NAME <input id="ammoName" maxlength="80" placeholder="as the game shows it"></label></div>`
        : `<label>AMMO</label>${pickerHTML("admammo", { items, placeholder: a ? `${a.name}  (type to change)` : "Type an ammo name…", onPick: v => { adm.edit.ammo = v; keepScroll(render); } })}`}
      ${isNew || a ? `<div class="ammogrid">${AMMO_KEYS.map(([k, l]) => `<label>${l}<input data-ammof="${k}" maxlength="40" value="${esc(raw[k] || "")}"${a && AMMO_ORIG.some(g => g.items.some(i => ammoId(g.caliber, i.name) === a.id && i.raw[k] !== raw[k])) ? ' class="changed"' : ""}></label>`).join("")}</div>
        <p class="dim">Type values like the chart does: 1.5x for multipliers, 0.25 or 25% for percentages, True/False, LVL 1 for bleed. Leave a box empty for "none". A * after armor pen means true damage on a direct hit.</p>
        <label>NOTE <small>optional, shown when hovering the ✎ mark (e.g. "tested in game")</small><input id="ammoNote" maxlength="300" value="${esc((pub && pub.note) || "")}"></label>
        <div class="btnrow"><button class="pbtn" id="ammoGo">${isNew ? "ADD AMMO" : "PUBLISH CORRECTION"}</button>${pub ? '<button class="pbtn danger" id="ammoUndo">BACK TO THE CHART\'S NUMBERS</button>' : ""}<button class="pbtn" id="admCancel">CANCEL</button></div>` : ""}
    </div></div>`;
  }
  function noticeEditorHTML() {
    const o = overrides["site|notice"], n = (o && o.notice) || { text: "", level: "info" };
    return `<div class="dbox admedit"><div class="dhead">Site notice</div><div class="dform">
      <p class="dim">A bar at the top of the site for everyone (an update dropped, maintenance, a giveaway...). Each person can close it; publishing a new one shows it again.</p>
      <label>MESSAGE<textarea id="noticeText" rows="3" maxlength="400">${esc(n.text)}</textarea></label>
      <label>STYLE <select id="noticeLevel">${[["info", "Info (blue)"], ["update", "Update (green)"], ["warn", "Warning (yellow)"]].map(([v, l]) => `<option value="${v}"${v === n.level ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      <div class="btnrow"><button class="pbtn" id="noticeGo">PUBLISH NOTICE</button>${o ? '<button class="pbtn danger" id="noticeOff">TAKE IT DOWN</button>' : ""}<button class="pbtn" id="admCancel">CANCEL</button></div>
    </div></div>`;
  }
  let admStats = null;
  const PHONES = [["SMALL PHONE", 360, 740], ["IPHONE", 390, 844], ["BIG PHONE", 430, 932], ["TABLET", 820, 1180]];
  function phonePreview(w, h) {
    let box = $("#phoneprev");
    if (!box) {
      box = document.createElement("div"); box.id = "phoneprev";
      box.innerHTML = `<div class="ppbar"><select id="ppSize">${PHONES.map(([n, pw, ph]) => `<option value="${pw}x${ph}">${n} ${pw}×${ph}</option>`).join("")}</select><button class="mini-btn" id="ppRot">ROTATE</button><button class="mini-btn" id="ppReload">RELOAD</button><span class="dim" id="ppInfo"></span><button class="mini-btn" id="ppClose">✕ CLOSE</button></div><div class="ppstage"><div class="ppphone"><iframe id="ppFrame" title="Phone preview"></iframe></div></div>`;
      document.body.appendChild(box);
      const fr = $("#ppFrame");
      fr.src = location.origin + location.pathname.replace(/(e\/[^/]+\/|damage\/)$/, "");
      $("#ppSize").onchange = () => { const [a, b] = $("#ppSize").value.split("x").map(Number); box.dataset.w = a; box.dataset.h = b; fit(); };
      $("#ppRot").onclick = () => { [box.dataset.w, box.dataset.h] = [box.dataset.h, box.dataset.w]; fit(); };
      $("#ppReload").onclick = () => { try { fr.contentWindow.location.reload(); } catch { fr.src = fr.src; } };
      const close = () => { box.remove(); removeEventListener("resize", fit); removeEventListener("keydown", esc_); };
      const esc_ = e => { if (e.key === "Escape") close(); };
      $("#ppClose").onclick = () => { play("back"); close(); };
      box.onclick = e => { if (e.target === box) close(); };
      addEventListener("resize", fit); addEventListener("keydown", esc_);
    }
    box.dataset.w = w; box.dataset.h = h; $("#ppSize").value = `${w}x${h}`;
    function fit() {
      const b = $("#phoneprev"); if (!b) return;
      const pw = +b.dataset.w, ph = +b.dataset.h, ph2 = $(".ppphone"), st = $(".ppstage").getBoundingClientRect();
      const k = Math.min(1, (st.height - 20) / (ph + 24), (st.width - 20) / (pw + 24));
      ph2.style.width = pw + "px"; ph2.style.height = ph + "px"; ph2.style.transform = `scale(${k})`;
      $("#ppInfo").textContent = `${pw} × ${ph}${k < 1 ? ` · shown at ${Math.round(k * 100)}%` : ""}`;
    }
    fit();
  }
  function testingHTML() {
    return `<h4 class="admh4">PHONE PREVIEW</h4>
      <div class="btnrow">${PHONES.map(([n, w, h]) => `<button class="mini-btn" data-phoneprev="${w}x${h}">${n} <span class="dim">${w}×${h}</span></button>`).join("")}</div>
      <p class="dim">Opens the site in a phone-sized window, with your saves and admin sign-in. You can click around in it.</p>
      <h4 class="admh4">BOOT-UP SCREEN</h4>
      <div class="btnrow"><button class="mini-btn" data-admboot="0">PLAY</button><button class="mini-btn" data-admboot="3000">SLOW LOAD (3 S)</button><button class="mini-btn" data-admboot="8000">VERY SLOW LOAD (8 S)</button></div>
      <p class="dim">Plays even if turned off in SETTINGS.</p>
      <h4 class="admh4">AMMO CHART ALERT</h4>
      ${ammoStatusHTML()}
      <div class="btnrow"><button class="mini-btn" data-ammotest>SEND TEST ALERT</button></div>
      <p class="dim">Posts a test message in the Discord channel. Real alerts ping everyone; the test doesn't.</p>
      <h4 class="admh4">DISCORD PREVIEW</h4>
      ${pickerHTML("admprev", { placeholder: adm.prev && adm.prev.label ? `${adm.prev.label}  (type to change)` : "Type an entry, or pick Main site…", onPick: v => loadPreview(v),
        items: [{ v: "", label: "Main site", group: "" }, ...entries.filter(x => !x.unknown).map(x => ({ v: x.id, label: x.name, group: { tools: x.group, bio: "BIOGRAPHY", docs: "DOCUMENTS" }[x.section] }))] })}
      ${adm.prev ? discordPreviewHTML(adm.prev) : `<p class="dim">Shows what Discord will show, from the live preview files. New cards appear after the daily update.</p>`}`;
  }
  document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches("[data-admtest]")) adm.testOpen = e.target.open; }, true);
  async function loadPreview(id) {
    const e = id && byId.get(id);
    const url = id ? entryURL(id) : ROOT;
    adm.prev = { label: e ? e.name : "Main site", url, loading: true };
    keepScroll(render);
    try {
      const r = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) throw new Error(r.status === 404 ? "No preview yet. It's made in the next daily update." : "Couldn't load it (" + r.status + ").");
      const doc = new DOMParser().parseFromString(await r.text(), "text/html");
      const m = k => { const el = doc.querySelector(`meta[property="${k}"], meta[name="${k}"]`); return el ? el.getAttribute("content") : ""; };
      if (!m("og:title")) throw new Error("No preview yet. It's made in the next daily update.");
      adm.prev = { label: adm.prev.label, url, site: m("og:site_name"), title: m("og:title"), desc: m("og:description"), img: m("og:image"), color: (doc.querySelector('meta[name="theme-color"]') || {}).content || "#202225", big: m("twitter:card") === "summary_large_image" };
    } catch (err) { adm.prev = { label: adm.prev.label, url, err: err.message || "Couldn't load it." }; }
    if (ui.tab === "admin") keepScroll(render);
  }
  function discordPreviewHTML(p) {
    if (p.loading) return '<p class="dim">Loading…</p>';
    if (p.err) return `<p class="dim">${esc(p.err)}</p>`;
    const img = p.img ? p.img + (p.img.includes("?") ? "&" : "?") + "t=" + Date.now() : "";
    return `<div class="dcembed" style="--dc:${esc(p.color)}"><div class="dcsite">${esc(p.site)}</div><a class="dctitle" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a>${p.desc ? `<div class="dcdesc">${esc(p.desc)}</div>` : ""}${img ? `<img class="dcimg${p.big ? "" : " small"}" src="${esc(img)}" alt="">` : ""}</div>`;
  }
  function statsHTML() {
    if (admStats === null) { admStats = {}; api("GET", "/api/admin/stats").then(([st, r]) => { admStats = st === 200 ? r : { err: 1 }; if (ui.tab === "admin") keepScroll(render); }).catch(() => {}); }
    const s = admStats; if (!s || s.players == null) return "";
    const real = entries.filter(e => !e.unknown);
    let rare = "", common = "";
    if (rarity && rarity.players) {
      const by = real.map(e => [e, (rarity.counts[e.id] || 0) / rarity.players]).sort((a, b) => a[1] - b[1]);
      const fmt = l => l.map(([e, r]) => `${esc(e.name)} <span class="dim">${Math.round(r * 100)}%</span>`).join(", ");
      rare = fmt(by.slice(0, 6)); common = fmt(by.slice(-6).reverse());
    }
    return `<details class="setupbox statsbox" open><summary><b>SITE STATS</b> ${s.players} players counted · ${s.active7} active this week · ${s.subsNew} submissions waiting</summary>
      <div>${s.active1} active today · about ${s.avgFound} finds each · ${s.subsWeek} submissions this week. "Players" means browsers sharing their finds anonymously.</div>
      ${rare ? `<div><b>Rarest:</b> ${rare}</div><div><b>Most found:</b> ${common}</div>` : ""}
</details>`;
  }
  function catsEditorHTML() {
    const c = adm.edit.cats, where = c.where || "t";
    const isDoc = where === "d" || where.startsWith("x:");
    const sec = { t: "TOOLS", b: "BIOGRAPHY", d: "DOCUMENTS" };
    const mine = Object.entries(overrides).filter(([id]) => isStructId(id) && !/^.\|@ren\|/.test(id)).map(([id, o]) => {
      const st = o.stats || {}, tab = id.startsWith("d|@tab|");
      const g = !tab && SEC_DATA[{ t: "tools", b: "bio", d: "docs" }[id[0]]]().find(x => x.custom === id);
      const n = tab ? PDA_DATA.documents.filter(x => x.tab === id.slice(7)).length : g ? (g.items || []).filter(e => !e.unknown).length : 0;
      const place = tab ? "TAB" : `${st._TAB && tabOf(st._TAB) ? tabOf(st._TAB).name.toUpperCase() : sec[id[0]]}${st._KIND ? " · " + st._KIND : ""}`;
      return `<div class="frrow"><b>${esc(st._NAME || id)}</b><span class="dim">${esc(place)} · ${n} ${tab ? "categor" + (n === 1 ? "y" : "ies") : n === 1 ? "entry" : "entries"}</span><span></span><span class="frbtns"><button class="mini-btn danger" data-admcatdel="${esc(id)}" data-admcatn="${n}">DELETE</button></span></div>`;
    }).join("");
    return `<div class="dbox admedit"><div class="dhead">Categories and tabs</div><div class="dform">
      ${mine ? `<div class="frlist">${mine}</div>` : '<p class="dim">No custom categories or tabs yet.</p>'}
      ${catEditHTML()}
      <h3 class="ph3">NEW CATEGORY //</h3>
      <div class="frow"><label>IN <select id="catWhere">${[["t", "TOOLS"], ["b", "BIOGRAPHY"], ["d", "DOCUMENTS"], ...CUSTOM_TABS.map(t => ["x:" + t.key, t.name.toUpperCase()])].map(([v, n]) => `<option value="${esc(v)}"${v === where ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
        <label>NAME <input id="catName" maxlength="40"></label>
        ${isDoc ? `<label>TYPE <select id="catKind"><option value="note">Notes</option><option value="location">Locations</option><option value="misc">Misc</option></select></label>` : ""}
        ${where !== "t" ? `<label>COLOUR <input type="color" id="catColor" value="${isDoc ? "#f2e86b" : "#9ad0ff"}"></label>` : ""}</div>
      <div class="btnrow"><button class="pbtn" id="catGo">ADD CATEGORY</button></div>
      <h3 class="ph3">NEW TAB //</h3>
      <div class="frow"><label>NAME <input id="tabName" maxlength="20"></label><label>COLOUR <input type="color" id="tabColor" value="#f2e86b"></label></div>
      <div class="btnrow"><button class="pbtn" id="tabGo">ADD TAB</button><button class="pbtn" id="admCancel">CLOSE</button></div>
      <p class="dim">A new tab sits next to DOCUMENTS. Add categories to it above, then entries with ADD NEW ENTRY (section DOCUMENTS). The page reloads after each change.</p>
    </div></div>`;
  }
  function catEditHTML() {
    const c = adm.edit.cats;
    const all = [["t", "TOOLS", PDA_DATA.tools], ["b", "BIOGRAPHY", PDA_DATA.biography], ["d", "DOCUMENTS", PDA_DATA.documents]].flatMap(([L, sn, list]) => list.map(g => ({ v: `${L}|${slug(g.key || g.name)}`, L, g, label: `${g.tab && tabOf(g.tab) ? tabOf(g.tab).name.toUpperCase() : sn} › ${g.name}` })));
    const tabs = CUSTOM_TABS.map(t => ({ v: "tab|" + t.key, t, label: `TAB › ${t.name.toUpperCase()}` }));
    const pick = all.concat(tabs).find(x => x.v === c.pick) || all[0];
    c.pick = pick.v;
    const edited = pick.g && overrides[`${pick.L}|@ren|${slug(pick.g.key)}`];
    const col = pick.t ? pick.t.color : pick.g.color;
    const showCol = pick.t || pick.L !== "t";
    return `<h3 class="ph3">EDIT A CATEGORY OR TAB //</h3>
      <div class="frow"><label>WHICH <select id="catPick">${all.concat(tabs).map(x => `<option value="${esc(x.v)}"${x.v === pick.v ? " selected" : ""}>${esc(x.label)}</option>`).join("")}</select></label></div>
      <div class="frow"><label>NAME <input id="catEdName" maxlength="40" value="${esc(pick.t ? pick.t.name : pick.g.name)}"></label>
        ${showCol ? `<label>COLOUR <input type="color" id="catEdColor" value="${esc(okColor(col) || (pick.L === "d" ? "#f2e86b" : "#dddddd"))}"></label>` : ""}</div>
      <div class="btnrow"><button class="pbtn" id="catEdGo">SAVE</button>${edited ? '<button class="pbtn" id="catEdReset">UNDO MY CHANGES</button>' : ""}</div>
      ${pick.g && pick.g.key !== pick.g.name ? `<p class="dim">Original name: ${esc(pick.g.key)}</p>` : ""}
      <p class="dim">Changes the name and colour only. Entries and everyone's progress stay the same.</p>`;
  }
  const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function makeZip(files) {
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)), dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate());
    files.forEach(([name, data]) => {
      const nb = enc.encode(name), b = typeof data === "string" ? enc.encode(data) : data;
      let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); c = (c ^ 0xffffffff) >>> 0;
      const h = new DataView(new ArrayBuffer(30));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x800, 2], [8, 0, 2], [10, dt, 2], [12, dd, 2], [14, c, 4], [18, b.length, 4], [22, b.length, 4], [26, nb.length, 2], [28, 0, 2]].forEach(([o, v, n]) => n === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true));
      const ch = new DataView(new ArrayBuffer(46));
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x800, 2], [10, 0, 2], [12, dt, 2], [14, dd, 2], [16, c, 4], [20, b.length, 4], [24, b.length, 4], [28, nb.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]].forEach(([o, v, n]) => n === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true));
      parts.push(h, nb, b); cen.push(ch, nb); off += 30 + nb.length + b.length;
    });
    const size = cen.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, off, 4]].forEach(([o, v, n]) => n === 4 ? e.setUint32(o, v, true) : e.setUint16(o, v, true));
    return new Blob([...parts, ...cen, e], { type: "application/zip" });
  }
  let zipping = false;
  async function siteZip(btn) {
    if (zipping) return; zipping = true;
    const say = t => { btn.textContent = t; };
    try {
      say("GETTING THE FILE LIST…");
      const m = location.hostname.match(/^([^.]+)\.github\.io$/), owner = m ? m[1] : "sleepyplinko";
      const repo = (new URL(document.baseURI).pathname.split("/").filter(Boolean)[0]) || "pdatracker";
      const tr = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`, { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null);
      if (!tr || !Array.isArray(tr.tree)) throw new Error("Couldn't get the file list from GitHub. Try again in a bit.");
      const paths = tr.tree.filter(x => x.type === "blob" && !/^e\/.+\//.test(x.path) && !/^damage\//.test(x.path)).map(x => x.path);
      const files = [], miss = [];
      let done = 0, i = 0;
      const work = async () => { while (i < paths.length) { const p = paths[i++]; const r = await fetch(new URL(p, document.baseURI), { cache: "no-store" }).catch(() => null); if (r && r.ok) files.push(["site/" + p, new Uint8Array(await r.arrayBuffer())]); else miss.push(p); say(`ZIPPING ${++done}/${paths.length}…`); } };
      await Promise.all(Array.from({ length: 8 }, work));
      const ov = API ? await api("GET", "/api/overrides").then(([st, r]) => st === 200 ? r : null).catch(() => null) : null;
      files.push(["published-info.json", JSON.stringify({ app: "onc-pda-tracker", kind: "published-info", at: new Date().toISOString(), overrides: ov || overrides }, null, 1)]);
      say("GETTING UPLOADED PICTURES…");
      const imgs = [...new Set((JSON.stringify(ov || overrides).match(/https?:\/\/[^"\s]+\/img\/[0-9a-f]{16}\.(?:webp|png|jpg|gif)/g) || []))];
      for (const u of imgs) { const r = await fetch(u).catch(() => null); if (r && r.ok) files.push(["uploads/" + u.split("/").pop(), new Uint8Array(await r.arrayBuffer())]); else miss.push(u); }
      if (API) {
        say("GETTING SUBMISSIONS…");
        const subs = {}; for (const x of ["new", "done", "rejected"]) { const [st, r] = await api("GET", "/api/admin/submissions?status=" + x).catch(() => [0]); if (st === 200) subs[x] = r.rows; }
        files.push(["submissions.json", JSON.stringify(subs, null, 1)]);
        const [hs, h] = await api("GET", "/api/admin/changes").catch(() => [0]); if (hs === 200) files.push(["history.json", JSON.stringify(h, null, 1)]);
      }
      files.push(["README.txt", `Once A Normal Tracker backup, ${new Date().toISOString()}\n\nsite/ = every site file\npublished-info.json = what admins published (same as DOWNLOAD BACKUP)\nuploads/ = pictures uploaded through ADMIN\nsubmissions.json = player submissions (latest 200 per status)\nhistory.json = recent admin changes\n${miss.length ? "\nCouldn't get:\n" + miss.join("\n") + "\n" : ""}`]);
      say("SAVING…");
      const a = document.createElement("a"); a.href = URL.createObjectURL(makeZip(files)); a.download = `once-a-normal-tracker-${today()}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      play("confirm"); toast(miss.length ? `Saved. ${miss.length} file${miss.length === 1 ? "" : "s"} couldn't be fetched (listed in README.txt).` : "Saved.", { ms: 6000 });
    } catch (e) { toast(e.message || "Couldn't make the backup.", { ms: 7000 }); play("warn"); }
    zipping = false; say("DOWNLOAD THE WHOLE SITE");
  }
  async function catDelete(id, n) {
    if (n) { toast(id.startsWith("d|@tab|") ? "Delete the categories in this tab first." : `Remove its ${n} ${n === 1 ? "entry" : "entries"} first (EDIT → REMOVE PUBLISHED INFO).`, { ms: 7000 }); play("warn"); return; }
    const [st] = await api("DELETE", "/api/admin/overrides/" + encodeURIComponent(id)).catch(() => [0]);
    if (st !== 200) { toast("Couldn't delete it."); play("warn"); return; }
    delete overrides[id]; save("pda-overrides-v1", overrides); play("deselect"); toast("Deleted. Reloading…"); setTimeout(() => location.reload(), 600);
  }
  function readAddForm() { if (!adm.edit || !adm.edit.add) return; screen.querySelectorAll("[data-admadd]").forEach(el => { adm.edit.add[el.dataset.admadd] = el.value; }); }
  function adminEditorHTML() {
    const ed = adm.edit; if (!ed) return "";
    if (ed.add) return addEditorHTML();
    if (ed.ammo !== undefined) return ammoEditorHTML();
    if (ed.notice) return noticeEditorHTML();
    if (ed.cats) return catsEditorHTML();
    if (ed.manual) return manualEditorHTML();
    const e = ed.entry && findEntry(ed.entry);
    const items = entries.filter(x => !x.unknown).map(x => ({ v: x.id, label: x.name, group: x.section === "docs" ? contextOf(x).split(" › ")[0] : { tools: x.group, bio: "BIOGRAPHY" }[x.section] }));
    const isTool = e && e.section === "tools", isPerson = e && e.section === "bio";
    const target = isPerson && e.isCard ? e.card.members[0] : e;
    const pub = e && overrides[e.id];
    return `<div class="dbox admedit"><div class="dhead">Publish info${ed.sub ? ` (from submission #${ed.sub})` : ""}</div><div class="dform">
      <label>ENTRY</label>${pickerHTML("admentry", { items, placeholder: e ? `${e.name}  (type to change)` : "Type the entry this is for…", onPick: v => { adm.edit.entry = v; keepScroll(render); } })}
      ${e ? `${isTool ? `<label>STATS <small>one per line, e.g. STRENGTH: 1.2x · lines you leave out keep their old value</small><textarea id="admStats" rows="10">${esc(statsToText(e.stats))}</textarea>
          <label>COMMENT</label><textarea id="admComment" rows="5">${esc(e.comment || "")}</textarea>
          <label>TIER <input type="number" id="admTier" min="1" max="9" value="${esc(e.tier)}"></label>`
        : `<label>DESCRIPTION</label><textarea id="admDesc" rows="7">${esc((target && (target.desc || DESC[target.name])) || (e.section === "docs" ? DOC_DESC : DESC)[e.name] || "")}</textarea>
`}

          <label>PICTURES <small>${target && target.card && target.card.kind === "group" && target.card.members.length > 1 ? `shared by everyone in ${esc(target.card.name)}; ` : ""}the first one shows on the tile; paste an https:// link or press UPLOAD (Discord links can expire)</small></label>
          <div id="admImgs"${target && target.section === "tools" ? ' class="gunimgs"' : ""}>${(() => { imgRowGun = !!(target && target.section === "tools"); const cur = imagesOf(target, target && target.card).map(x => x.src); const l = [...cur]; if (ed.img && !l.includes(ed.img)) l.push(ed.img); const fr = imagesOf(target, target && target.card); return (l.length ? l : [""]).map((u, k) => imgRowHTML(u, fr[k] && fr[k].src === u ? fr[k].frame : null)).join(""); })()}</div>
          <button type="button" class="mini-btn" data-admimgadd>+ ANOTHER PICTURE</button>
        ${updateFieldHTML(pub && pub.update || e.update || "")}
        <label class="chk"><input type="checkbox" id="admHidden"${e.hidden ? " checked" : ""}> HIDDEN <small>still shows, but doesn't count toward anyone's PDA</small></label>
        ${(() => { const cur = e.special ? "red" : e.gold ? "gold" : e.ecolor === "#ff3a3a" && e.eglow ? "red" : e.ecolor === "#f0c060" && !e.eglow ? "gold" : e.ecolor ? "custom" : "";
          return `<label>COLOUR <small>how the tile looks once found</small></label><div class="colrow"><select id="admStyle">${[["", "Normal"], ["red", "Red, glowing"], ["gold", "Gold"], ["custom", "Custom"]].map(([v, n]) => `<option value="${v}"${v === cur ? " selected" : ""}>${n}</option>`).join("")}</select>
          <span id="admCustom"${cur === "custom" ? "" : " hidden"}><input type="color" id="admColor" value="${esc(e.ecolor || "#7ad7ff")}"> <label class="chk"><input type="checkbox" id="admGlow"${e.eglow ? " checked" : ""}> GLOW</label></span></div>`; })()}
        <div class="frow"><label class="grow">PICTURE CREDIT <small>shows as PIC: … on the picture</small><input id="admPicCred" maxlength="60" value="${esc((e.picCred || {}).text || "")}" placeholder="${e.picCredit ? "OANC Wiki (default)" : "e.g. YourName"}"></label>
          <label class="grow">CREDIT LINK <small>optional</small><input id="admPicLink" maxlength="120" value="${esc((e.picCred || {}).url || "")}" placeholder="https://"></label></div>
        <label>PICTURE HOVER TEXT <small>shown when you hover the picture; blank = "Click to enlarge"</small><input id="admPicTip" maxlength="120" value="${esc(e.picTip || "")}"></label>
        <div class="btnrow"><button class="pbtn" id="admPublish">PUBLISH${ed.sub ? " + MARK DONE" : ""}</button>${pub ? '<button class="pbtn danger" id="admUnpub">REMOVE PUBLISHED INFO</button>' : ""}<button class="pbtn" id="admCancel">CANCEL</button></div>
        <p class="dim">Published info shows on everyone's site within a minute. It's stored on your server, separate from data.js.</p>` : ""}
    </div></div>`;
  }
  const shKey = t => String(t || "").toLowerCase().replace(/[^a-z0-9]/g, "").replace(/mm/g, "m");
  const shItem = t => String(t || "").toLowerCase().replace(/^5\.46x39/, "5.45x39").replace(/m{2,}/g, "mm").replace(/[^a-z0-9.\/+]/g, "");
  const shSame = (k, x, y) => { x = String(x == null ? "" : x).trim(); y = String(y == null ? "" : y).trim(); if (x.toLowerCase() === y.toLowerCase()) return true; const a = ammoNum(x), b = ammoNum(y); if (a != null && b != null && a === b && !/[%*]/.test(x + y)) return true; return k === "alert" && (a || 0) === (b || 0); };
  function sheetDiff() {
    const d = adm.sheet; if (!d || !d.sheets) return null;
    const out = { changes: [], adds: [], gone: [] };
    Object.entries(d.sheets).forEach(([name, sh]) => {
      const g = AMMO.groups.find(x => x.sheet === name) || AMMO.groups.find(x => x.sheet && shKey(x.sheet) === shKey(name)) || AMMO.groups.find(x => shKey(x.caliber) === shKey(sh.caliber));
      const cal = g ? g.caliber : sh.caliber;
      const have = new Map(g ? g.items.map(a => [shItem(a.name), a]) : []), seen = new Set();
      sh.items.forEach(it => {
        const a = have.get(shItem(it.name)); seen.add(shItem(it.name));
        if (!a) { out.adds.push({ cal, name: it.name, raw: it.raw, newCal: !g, sheet: name }); return; }
        const cf = new Map((a.fix || []).map(f => [f.key, f.was]));
        const diffs = {}; AMMO_KEYS.forEach(([k]) => { if (k in it.raw && !shSame(k, a.raw[k], it.raw[k]) && !(cf.has(k) && shSame(k, cf.get(k), it.raw[k]))) diffs[k] = [a.raw[k] || "", it.raw[k]]; });
        if (Object.keys(diffs).length) out.changes.push({ id: ammoId(cal, a.name), name: a.name, cal, raw: it.raw, diffs, fixed: !!a.edited || !!(a.fix && Object.keys(diffs).some(k => cf.has(k))) });
      });
      if (g) g.items.forEach(a => { if (!seen.has(shItem(a.name))) out.gone.push(`${a.name} (${cal})`); });
    });
    return out;
  }
  function ammoAlertHTML() {
    if (adm.sheet === undefined) { adm.sheet = null; fetch("e/ammo-sheet-data.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => { adm.sheet = j || false; if (ui.tab === "admin") keepScroll(render); }).catch(() => { adm.sheet = false; }); }
    const x = sheetDiff(); if (!x || !(x.changes.length + x.adds.length)) return "";
    const lab = k => (AMMO_KEYS.find(([kk]) => kk === k) || [k, k])[1];
    const rows = [...x.changes.map((c, i) => `<label class="shrow"><input type="checkbox" data-shc="${i}"${c.fixed ? "" : " checked"}> <b>${esc(c.name)}</b> <span class="dim">${esc(c.cal)}</span>: ${Object.entries(c.diffs).map(([k, [o, n]]) => `${esc(lab(k))} ${esc(o || "(empty)")} &rarr; ${esc(n || "(empty)")}`).join(", ")}${c.fixed ? ' <span class="dim">(corrected before, so it\'s unticked)</span>' : ""}</label>`),
      ...x.adds.map((c, i) => `<label class="shrow"><input type="checkbox" data-sha="${i}" checked> <b>NEW: ${esc(c.name)}</b> <span class="dim">${esc(c.cal)}${c.newCal ? " (new caliber)" : ""}</span></label>`)].join("");
    const n = x.changes.length + x.adds.length;
    return `<div class="msg ammochk">&#x26A0;&#xFE0E; <b>The ammo chart has ${n} change${n === 1 ? "" : "s"} the site doesn't have yet.</b>
      <div class="shlist">${rows}</div>${x.gone.length ? `<div class="dim">In the site but not in the chart anymore (left as they are): ${esc(x.gone.join(", "))}</div>` : ""}
      <div class="btnrow"><button class="mini-btn go" data-admsheetgo>UPDATE THE TICKED AMMO</button></div></div>`;
  }
  async function sheetApply() {
    const x = sheetDiff(); if (!x) return;
    const ch = [...screen.querySelectorAll("[data-shc]:checked")].map(i => x.changes[+i.dataset.shc]).filter(Boolean);
    const ad = [...screen.querySelectorAll("[data-sha]:checked")].map(i => x.adds[+i.dataset.sha]).filter(Boolean);
    if (!ch.length && !ad.length) { toast("Tick at least one."); play("warn"); return; }
    const orig = new Map(AMMO_ORIG.flatMap(g => g.items.map(i => [ammoId(g.caliber, i.name), i.raw])));
    const jobs = [...ch.map(c => { const o = overrides[c.id] || {}, base = orig.get(c.id), full = Object.assign({}, base || {}, o.ammo || {}, c.raw);
        const ammo = {}; Object.entries(full).forEach(([k, v]) => { if (!base || (base[k] || "") !== v) ammo[k] = v; });
        return [c.id, { ...(o.ammoAdd ? { ammoAdd: o.ammoAdd } : {}), ammo, note: "From the ammo chart.", stats: { _SHEET: "YES" } }]; }),
      ...ad.map(c => [ammoId(c.cal, c.name), { ammoAdd: { caliber: c.cal, name: c.name }, ammo: c.raw, note: "From the ammo chart.", stats: { _SHEET: "YES", ...(c.newCal ? { _SHEETNAME: c.sheet } : {}) } }])];
    toast(`Updating ${jobs.length} ammo…`);
    let ok = 0;
    for (const [id, data] of jobs) {
      const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(id), { data }).catch(() => [0, {}]);
      if (st === 200) { overrides[id] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; ok++; }
    }
    save("pda-overrides-v1", overrides); applyOverrides(overrides);
    play(ok === jobs.length ? "confirm" : "warn"); toast(ok === jobs.length ? `Updated ${ok} ammo from the chart. Everyone's calculator updates within a minute.` : `Updated ${ok} of ${jobs.length}. Try again for the rest.`);
    keepScroll(render);
  }
  function ammoStatusHTML() {
    const a = adm.ammoCheck;
    if (a === null) return '<p class="dim">Checking…</p>';
    if (!a) return '<p class="dim">No check has run yet.</p>';
    if (!a.ok) return `<p class="dim">Couldn't read the chart${a.failedSince ? " since " + esc(a.failedSince.slice(0, 10)) : ""}. The sheet may not be shared publicly.</p>`;
    { const x = sheetDiff(); if (x && x.changes.length + x.adds.length) return `<p class="dim">${x.changes.length + x.adds.length} ammo changes are waiting. See the yellow box at the top.</p>`; }
    return '<p class="dim">The chart matches the site. Checked every hour.</p>';
  }
  function renderAdmin() {
    if (!API || !adminSess) { screen.innerHTML = '<div class="results"><p class="none">Sign in as an admin from SETTINGS.</p></div>'; return; }
    if (adm.rows === null) { adm.rows = []; loadAdmin(); }
    if (adm.ammoCheck === undefined) { adm.ammoCheck = null; fetch("e/ammo-sheet.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => { adm.ammoCheck = j || false; if (ui.tab === "admin") keepScroll(render); }).catch(() => { adm.ammoCheck = false; }); }
    const st = ["new", "done", "rejected"];
    const list = (adm.rows || []).map(r => {
      const e = r.entry && entries.find(x => x.name.toLowerCase() === r.entry.toLowerCase());
      return `<div class="subcard"><div class="subhead"><b>#${r.id} · ${esc(r.kind)}${r.entry ? ": " + esc(r.entry) : ""}</b><span class="dim">${esc(r.who || "anonymous")}${r.account ? ` (account ${esc(r.account)})` : ""} · ${new Date(r.created * 1000).toLocaleString()}</span></div>
        ${r.text ? `<div class="subtext">${esc(r.text)}</div>` : ""}${r.link ? `<div class="sublink">${safeLink(r.link)}</div>${isImgLink(r.link) ? `<a href="${esc(r.link)}" target="_blank" rel="noopener noreferrer"><img class="subimg" src="${esc(r.link)}" alt="" loading="lazy"></a>` : ""}` : ""}
        ${(() => { const d = admDraft[r.id], v = d != null ? d : r.note || "", dirty = d != null && d !== (r.note || ""); return `<div class="admcom"><label>COMMENT FOR THE SENDER <small>shows on their SUBMIT tab</small></label><textarea class="admnote" data-admnoteid="${r.id}" maxlength="500" rows="2" placeholder="Optional, e.g. why it wasn't added. Ctrl+Enter saves.">${esc(v)}</textarea><div class="admcomrow"><button class="mini-btn go" data-admnotesave="${r.id}"${dirty ? "" : " hidden"}>SAVE COMMENT</button><span class="dim admcomst">${dirty ? "Not saved yet." : r.note ? "Saved. The sender can see it." : ""}</span></div></div>`; })()}
        <div class="btnrow"><button class="mini-btn go" data-admedit="${r.id}" data-admentry="${esc(e ? e.id : "")}" data-admimg="${isImgLink(r.link) ? esc(r.link) : ""}">PUBLISH INFO…</button><button class="mini-btn go" data-admaddnew="${r.id}" data-admname="${esc(e ? "" : r.entry || "")}">ADD AS NEW ENTRY…</button>${r.status !== "done" ? `<button class="mini-btn" data-admst="done" data-admid="${r.id}">DONE</button>` : ""}${r.status !== "rejected" ? `<button class="mini-btn" data-admst="rejected" data-admid="${r.id}">REJECT</button>` : ""}${r.status !== "new" ? `<button class="mini-btn" data-admst="new" data-admid="${r.id}">BACK TO NEW</button>` : ""}<button class="mini-btn danger" data-admdel="${r.id}">DELETE</button><button class="mini-btn danger" data-admblock="${r.id}" title="Stop this person sending anything else, and reject the rest of what they sent">BLOCK SENDER</button></div></div>`;
    }).join("");
    const pubs = Object.entries(overrides).filter(([id]) => !isStructId(id) && !id.startsWith("d|@")).map(([id, o]) => {
      if (id === "site|notice") return { id, name: "SITE NOTICE", group: (o.notice && o.notice.text || "").slice(0, 60), ok: true, special: "notice" };
      if (id.startsWith("a|")) { const a = ammoAll.find(x => x.id === id); return { id, name: a ? a.name : (o.ammoAdd ? o.ammoAdd.name : id), group: (a ? a.caliber : "") + " · AMMO" + (o.ammoAdd ? " · NEW" : ""), ok: !!a, special: "ammo" }; }
      const e = findEntry(id); return { id, name: e ? e.name : (o.add ? o.add.name : id), group: (e ? e.group : (o.add ? o.add.group : "")) + (o.stats && o.stats.HIDDEN ? " · HIDDEN" : ""), added: !!o.add, update: o.update, ok: !!e }; })
      .sort((a, b) => collator.compare(a.name, b.name));
    const page = adm.page || "inbox";
    const pages = [["inbox", `INBOX${adm.counts.new ? ` <span class="admbadge">${adm.counts.new}</span>` : ""}`], ["edit", "EDIT"], ["site", "SITE"], ["history", "HISTORY"], ["testing", "TESTING"]];
    const btn = (attr, label, extra = "") => `<button class="admtool" ${attr}${extra}>${label}</button>`;
    let body;
    const back = `<div class="btnrow admback"><button class="mini-btn" data-admback>&lsaquo; BACK</button></div>`;
    if (adm.edit) body = back + adminEditorHTML();
    else if (adm.ann) body = back + announceHTML();
    else if (page === "edit") body = `
      <div class="admtools">
        ${btn("data-admnew", "EDIT AN ENTRY")}${btn('data-admaddnew=""', "ADD A NEW ENTRY")}${btn('data-admammo=""', "FIX AMMO")}${btn("data-admammoadd", "ADD AMMO")}${btn("data-admcats", "CATEGORIES AND TABS")}${btn("data-admmanual", "EDIT MANUAL")}
      </div>
      <h3 class="ph3">PUBLISHED <small class="dim">${pubs.length}</small></h3>
      ${pubs.length > 8 ? `<input class="admfilter" id="pubFilter" placeholder="Filter published…" value="${esc(adm.pubFilter || "")}">` : ""}
      ${pubs.length ? `<div class="frlist">${pubs.map(e => `<div class="frrow" data-pubname="${esc((e.name + " " + e.group).toLowerCase())}"><b>${esc(e.name)}</b><span class="dim">${esc(e.group)}${e.added ? " · NEW ENTRY" : ""}${e.update ? " · " + esc(e.update) : ""}${e.ok ? "" : " · not showing (category not found)"}</span><span></span><span class="frbtns">${e.special === "notice" ? `<button class="mini-btn" data-admnotice>EDIT</button>` : e.special === "ammo" ? `<button class="mini-btn" data-admammo="${esc(e.id)}">EDIT</button>` : `<button class="mini-btn" data-admedit="" data-admentry="${esc(e.id)}">EDIT</button>`}</span></div>`).join("")}</div>` : '<p class="dim">Nothing published yet.</p>'}`;
    else if (page === "site") body = `
      <div class="admtools">
        ${btn("data-admnotice", "SITE NOTICE")}${adm.announce ? btn("data-admann", "ANNOUNCE ON DISCORD") : ""}${btn("data-admbackup", "DOWNLOAD BACKUP")}${btn("data-admsitezip", "DOWNLOAD THE WHOLE SITE")}
      </div>
      <p class="dim">BACKUP = only what admins published. WHOLE SITE = a .zip with every site file, published info, uploaded pictures, submissions and history.</p>
      ${statsHTML()}
      ${setupHTML(true)}`;
    else if (page === "history") body = `${adm.msg ? `<div class="msg admerr">${esc(adm.msg)}</div>` : ""}${historyHTML()}`;
    else if (page === "testing") body = testingHTML();
    else body = `
      <div class="chips">${st.map(x => `<button class="chip-btn" data-admtab="${x}" aria-pressed="${adm.status === x}">${x.toUpperCase()} ${adm.counts[x] || 0}</button>`).join("")}<button class="chip-btn" data-admtab="blocked" aria-pressed="${adm.status === "blocked"}">BLOCKED</button></div>
      ${adm.msg ? `<div class="msg admerr">${esc(adm.msg)}</div>` : ""}
      ${adm.status === "blocked" ? blocksHTML() : (list || `<p class="dim">Nothing here.</p>`)}`;
    screen.innerHTML = `<div class="results admin">
      <div class="admnav">${pages.map(([k, l]) => `<button class="admpage" data-admpage="${k}" aria-pressed="${!adm.edit && !adm.ann && page === k}">${l}</button>`).join("")}<button class="admpage admrefresh" data-admreload title="Reload everything">&#x21bb;&#xFE0E;</button></div>
      ${setupHTML(false)}
      ${ammoAlertHTML()}
      <div class="admbody">${body}</div>
    </div>`;
    if (adm.edit || adm.ann) { const k = adm.edit ? JSON.stringify(Object.keys(adm.edit)) + (adm.edit.entry || "") : "ann"; if (adm._open !== k) { adm._open = k; screen.scrollTop = 0; } } else adm._open = null;
    { const f = $("#pubFilter"); if (f) { const run = () => { adm.pubFilter = f.value; const q = f.value.trim().toLowerCase(); screen.querySelectorAll("[data-pubname]").forEach(r => { r.hidden = !!q && !r.dataset.pubname.includes(q); }); }; f.oninput = run; run(); } }
    const on = (id, fn) => { const el = $("#" + id); if (el) el.onclick = fn; };
    on("admCancel", () => { adm.edit = null; play("back"); keepScroll(render); });
    on("admUnpub", async () => {
      const id = adm.edit.entry; const [st] = await api("DELETE", "/api/admin/overrides/" + encodeURIComponent(id)).catch(() => [0]);
      if (st === 200) { const wasAdd = overrides[id] && overrides[id].add; delete overrides[id]; save("pda-overrides-v1", overrides); if (wasAdd) { location.reload(); return; } applyOverrides(overrides); toast("Removed."); adm.edit = null; keepScroll(render); } else toast("Couldn't remove it.");
    });
    on("admPublish", async () => {
      const e = findEntry(adm.edit.entry); if (!e) return;
      const data = {};
      if (e.section === "tools") { data.stats = textToStats($("#admStats").value); data.comment = $("#admComment").value; const t = +$("#admTier").value; if (t && t !== e.tier) data.tier = t; }
      else data.desc = $("#admDesc").value;
      {
        if (![...screen.querySelectorAll("[data-admimgi]")].every(fixGifInput)) return;
        const ims = [...screen.querySelectorAll("[data-admimgi]")].map(x => x.value.trim()).filter(Boolean);
        if (ims.some(u => !/^(https?:\/\/|images\/)/.test(u))) { toast("Picture links have to start with https://"); play("warn"); return; }
        const orig = imagesOf(origInfo.has(e) ? { img: origInfo.get(e).img, imgs: origInfo.get(e).imgs } : e).map(x => x.src);
        if (ims.length && JSON.stringify(ims) !== JSON.stringify(orig)) data.imgs = ims;
        if (!ims.length && orig.length) data.stats = { ...(data.stats || {}), _NOPIC: "YES" };
        { const fr = [...screen.querySelectorAll("[data-admimgi]")].filter(x => x.value.trim()).map(x => { const fm = screen.querySelector(`[data-framewrap='#${x.id}'] [data-framer]`); return !fm ? "" : fm.dataset.touched ? frameStr(parseFrame([fm.dataset.fx, fm.dataset.fy, fm.dataset.fz].join(" "))) : (fm.dataset.orig || ""); });
          const t = fr.join("|").replace(/\|+$/, ""), cur = String(e.picFrame || e.frame || "");
          if (t !== cur.replace(/\|+$/, "")) data.stats = { ...(data.stats || {}), _PICFRAME: t || "50 50 1" }; }
      }
      const up = $("#admUpdate").value.trim(); if (up) data.update = up;
      { const c = $("#admPicCred").value.trim(), l = $("#admPicLink").value.trim(), tp = $("#admPicTip").value.trim();
        if (l && !/^https?:\/\/\S+$/i.test(l)) { toast("The credit link needs to start with https://"); play("warn"); return; }
        if (c || tp) data.stats = { ...(data.stats || {}), ...(c ? { _PICCREDIT: c, ...(l ? { _PICLINK: l } : {}) } : {}), ...(tp ? { _PICTIP: tp } : {}) }; }
      { const h0 = (origInfo.has(e) ? origInfo.get(e) : e).hidden, h = $("#admHidden").checked; if (h !== !!h0) data.stats = { ...(data.stats || {}), HIDDEN: h ? "YES" : "NO" }; }
      { const o0 = origInfo.has(e) ? origInfo.get(e) : e, base = o0.special ? "red" : o0.gold ? "gold" : "", v = $("#admStyle").value;
        if (v === "custom") data.stats = { ...(data.stats || {}), _STYLE: $("#admColor").value, ...($("#admGlow").checked ? { _GLOW: "YES" } : {}) };
        else if (v !== base) data.stats = { ...(data.stats || {}), _STYLE: v || "normal" }; }
      if (overrides[e.id] && overrides[e.id].add) data.add = overrides[e.id].add;
      const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(e.id), { data }).catch(() => [0, {}]);
      if (st !== 200) { toast(r.error || "Couldn't publish."); play("warn"); return; }
      if (adm.edit.sub) await api("PUT", "/api/admin/submissions/" + adm.edit.sub, { status: "done" }).catch(() => {});
      overrides[e.id] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; save("pda-overrides-v1", overrides); applyOverrides(overrides);
      play("confirm"); toast(`Published for ${e.name}.`); adm.edit = null; loadAdmin();
    });
    const pubAmmo = async (id, data, msg) => {
      const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(id), { data }).catch(() => [0, {}]);
      if (st !== 200) { toast(r.error || "Couldn't publish."); play("warn"); return false; }
      overrides[id] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; save("pda-overrides-v1", overrides); applyOverrides(overrides);
      play("confirm"); toast(msg); adm.edit = null; keepScroll(render); return true;
    };
    const ammoFields = () => Object.fromEntries([...screen.querySelectorAll("[data-ammof]")].map(i => [i.dataset.ammof, i.value.trim()]));
    on("ammoGo", async () => {
      const f = ammoFields(); if (!f.base || ammoNum(f.base) == null) { toast("Base damage has to be a number."); play("warn"); return; }
      const note = $("#ammoNote").value.trim();
      if (adm.edit.ammo === "") {
        const cal = $("#ammoCal").value, name = $("#ammoName").value.trim(); if (!name) { toast("Type the ammo's name."); play("warn"); return; }
        if (ammoAll.some(a => a.id === ammoId(cal, name))) { toast("That ammo is already in the chart. Use FIX AMMO to change it."); play("warn"); return; }
        await pubAmmo(ammoId(cal, name), { ammoAdd: { caliber: cal, name }, ammo: f, note }, `Added ${name}.`);
      } else {
        const a = ammoAll.find(x => x.id === adm.edit.ammo);
        const orig = AMMO_ORIG.flatMap(g => g.items.map(i => [ammoId(g.caliber, i.name), i])).find(([id]) => id === a.id);
        const diff = {}; Object.entries(f).forEach(([k, v]) => { if (!orig || (orig[1].raw[k] || "") !== v) diff[k] = v; });
        if (!Object.keys(diff).length && !note) { toast("Nothing changed from the chart."); play("warn"); return; }
        await pubAmmo(a.id, { ammo: diff, note }, `Corrected ${a.name}. Everyone's calculator updates within a minute.`);
      }
    });
    on("ammoUndo", async () => {
      const id = adm.edit.ammo; const [st] = await api("DELETE", "/api/admin/overrides/" + encodeURIComponent(id)).catch(() => [0]);
      if (st === 200) { delete overrides[id]; save("pda-overrides-v1", overrides); applyOverrides(overrides); play("deselect"); toast("Back to the chart's numbers."); adm.edit = null; keepScroll(render); } else toast("Couldn't remove it.");
    });
    bindManualEditor();
    on("noticeGo", async () => {
      const text = $("#noticeText").value.trim(); if (!text) { toast("Write the notice first."); play("warn"); return; }
      await pubAmmo("site|notice", { text, level: $("#noticeLevel").value }, "Notice is up. Everyone sees it within a minute.");
    });
    on("noticeOff", async () => {
      const [st] = await api("DELETE", "/api/admin/overrides/site%7Cnotice").catch(() => [0]);
      if (st === 200) { delete overrides["site|notice"]; save("pda-overrides-v1", overrides); noticeBar(); play("deselect"); toast("Notice taken down."); adm.edit = null; keepScroll(render); } else toast("Couldn't take it down.");
    });
    on("annCancel", () => { adm.ann = null; play("back"); keepScroll(render); });
    on("annGo", async () => {
      const upd = (screen.querySelector("[data-annupd]") || {}).value || "", msg = $("#annMsg").value;
      const names = entries.concat(people).filter(e => e.update === upd).map(e => e.name).filter((n, i, a) => a.indexOf(n) === i);
      const [st, r] = await api("POST", "/api/admin/announce", { update: upd, names, message: msg }).catch(() => [0, {}]);
      if (st !== 200) { toast(r.error || "Couldn't post it."); play("warn"); return; }
      adm.ann = null; play("confirm"); toast("Posted to Discord."); keepScroll(render);
    });
    const putStruct = async (id, stats, msg) => {
      const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(id), { data: { stats }, what: "category" }).catch(() => [0, {}]);
      if (st !== 200) { toast(r.error || "Couldn't save."); play("warn"); return; }
      overrides[id] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; save("pda-overrides-v1", overrides);
      play("confirm"); toast(msg + " Reloading…"); setTimeout(() => location.reload(), 600);
    };
    const sSel = $("#admStyle"); if (sSel) sSel.onchange = () => { $("#admCustom").hidden = sSel.value !== "custom"; };
    const pSel = $("#catPick"); if (pSel) pSel.onchange = () => { adm.edit.cats.pick = pSel.value; play("click"); keepScroll(render); };
    on("catEdGo", async () => {
      const v = adm.edit.cats.pick || "", name = $("#catEdName").value.trim(), colEl = $("#catEdColor");
      if (!name) { toast("Type a name."); play("warn"); return; }
      if (v.startsWith("tab|")) {
        const t = CUSTOM_TABS.find(x => "tab|" + x.key === v); if (!t) return;
        await putStruct(t.id, { ...((overrides[t.id] || {}).stats || {}), _NAME: name, _COLOR: colEl ? colEl.value : t.color }, "Saved.");
        return;
      }
      const [L, key] = [v[0], v.slice(2)];
      const list = { t: PDA_DATA.tools, b: PDA_DATA.biography, d: PDA_DATA.documents }[L];
      const g = list.find(x => slug(x.key || x.name) === key); if (!g) return;
      if (list.some(x => x !== g && (slug(x.name) === slug(name) || slug(x.key || x.name) === slug(name)))) { toast("There's already a category with that name."); play("warn"); return; }
      const stats = {};
      if (name !== g.key) stats._NAME = name;
      if (colEl && L !== "t" && colEl.value !== okColor(g.origColor)) stats._COLOR = colEl.value;
      const id = `${L}|@ren|${key}`;
      if (!Object.keys(stats).length) { if (overrides[id]) await catDelete(id, 0); else { toast("Nothing changed."); play("warn"); } return; }
      await putStruct(id, stats, "Saved.");
    });
    on("catEdReset", async () => { const v = adm.edit.cats.pick || ""; await catDelete(`${v[0]}|@ren|${v.slice(2)}`, 0); });
    const wSel = $("#catWhere"); if (wSel) wSel.onchange = () => { adm.edit.cats.where = wSel.value; play("click"); keepScroll(render); };
    on("catGo", async () => {
      const where = $("#catWhere").value, name = $("#catName").value.trim(); if (!name) { toast("Type a name."); play("warn"); return; }
      const L = where.startsWith("x:") ? "d" : where, list = { t: PDA_DATA.tools, b: PDA_DATA.biography, d: PDA_DATA.documents }[L];
      if (list.some(g => slug(g.name) === slug(name) || slug(g.key || g.name) === slug(name))) { toast("There's already a category with that name."); play("warn"); return; }
      const stats = { _NAME: name };
      if ($("#catColor")) stats._COLOR = $("#catColor").value;
      if (L === "d") stats._KIND = $("#catKind").value;
      if (where.startsWith("x:")) stats._TAB = where.slice(2);
      await putStruct(`${L}|@cat|${slug(name)}`, stats, `Added ${name}.`);
    });
    on("tabGo", async () => {
      const name = $("#tabName").value.trim(); if (!name) { toast("Type a name."); play("warn"); return; }
      if (CUSTOM_TABS.some(t => slug(t.name) === slug(name)) || TABS.includes(slug(name))) { toast("There's already a tab with that name."); play("warn"); return; }
      await putStruct(`d|@tab|${slug(name)}`, { _NAME: name, _COLOR: $("#tabColor").value }, `Added the ${name.toUpperCase()} tab.`);
    });
    on("admAddGo", async () => {
      readAddForm(); const a = adm.edit.add, sec = a.section || "tools";
      const name = (a.name || "").trim(), tier = +a.tier;
      if (!name || name === "???") { toast("Type the entry's name."); play("warn"); return; }
      if (sec === "tools" && !(tier >= 1 && tier <= 9) && !a.replace) { toast("Pick a tier from 1 to 9."); play("warn"); return; }
      const g = SEC_DATA[sec]().find(x => x.name === a.group);
      const id = `${SEC_LETTER[sec]}|${slug(g.key || g.name)}|${slug(name)}`;
      if (findEntry(id)) { toast(`${name} is already in ${g.name}. Use EDIT ANY ENTRY to change it.`); play("warn"); return; }
      const slot = a.replace && findEntry(a.replace);
      const data = { add: { section: sec, group: g.key || g.name, name, tier: sec === "tools" ? (slot ? slot.tier : tier) : undefined, replace: a.replace || undefined } };
      if (sec === "tools") { const st = textToStats(a.stats || ""); if (Object.keys(st).length) data.stats = st; if ((a.comment || "").trim()) data.comment = a.comment; }
      else { if ((a.img || "").trim()) { const g = gifLink(a.img); if (g.hint) { toast(g.hint, { ms: 10000 }); play("warn"); return; } a.img = g.url; }
        if ((a.desc || "").trim()) data.desc = a.desc; if ((a.img || "").trim()) { if (!/^https?:\/\//.test(a.img.trim())) { toast("The picture link has to start with https://"); play("warn"); return; } data.imgs = [a.img.trim()]; } }
      if ((a.update || "").trim()) data.update = a.update.trim();
      const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(id), { data }).catch(() => [0, {}]);
      if (st !== 200) { toast(r.error || "Couldn't add it."); play("warn"); return; }
      if (adm.edit.sub) await api("PUT", "/api/admin/submissions/" + adm.edit.sub, { status: "done" }).catch(() => {});
      overrides[id] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; save("pda-overrides-v1", overrides);
      play("confirm"); toast(`Added ${name}. Reloading…`); setTimeout(() => location.reload(), 600);
    });
  }

  const BOOT_HTML = ($("#bootscr") || {}).outerHTML || "";
  function runBoot(o = {}) {
    if (o.force && !$("#bootscr") && BOOT_HTML) $(".window").insertAdjacentHTML("afterbegin", BOOT_HTML);
    const el = $("#bootscr");
    if (!el) return Promise.resolve();
    const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!o.force && (settings.bootAnim === false || reduced || viewOnly)) { el.remove(); return Promise.resolve(); }
    const log = $("#btLog"), bar = $("#btBar");
    const sec = list => countOf(list), all = countOf(entries);
    const rows = [
      ["POWER", "OK"],
      ["DISPLAY", "OK"],
      ["AUDIO", settings.sound ? "OK" : "MUTED"],
      ["TOOLS", sec(PDA_DATA.tools.flatMap(c => c.items)).join(" / ")],
      ["BIOGRAPHY", sec(PDA_DATA.biography.flatMap(g => g.items)).join(" / ")],
      ["DOCUMENTS", sec(PDA_DATA.documents.flatMap(g => g.items)).join(" / ")],
      ["DATABANKS", `${all[0]} / ${all[1]} FOUND`]
    ];
    const line = ([k, v]) => `<span class="bt-k">&gt; ${k}</span> ${".".repeat(Math.max(2, 14 - k.length))} <b>${esc(v)}</b>`;
    return new Promise(resolve => {
      let i = 0, timer = null, ended = false;
      const draw = () => { log.innerHTML = rows.slice(0, i).map(line).join("\n") + (i < rows.length ? `${i ? "\n" : ""}<span class="bt-cur">_</span>` : `\n<span class="bt-ok">READY</span>`); bar.style.width = (i / rows.length * 100) + "%"; };
      const finish = () => {
        if (ended) return; ended = true; clearTimeout(timer);
        ["pointerdown", "keydown"].forEach(t => removeEventListener(t, skip, true));
        i = rows.length; draw();
        el.classList.add("bt-off");
        setTimeout(() => { el.remove(); resolve(); }, 420);
      };
      const skip = e => { if (e.type === "keydown" && ["Shift", "Control", "Alt", "Meta"].includes(e.key)) return; finish(); };
      ["pointerdown", "keydown"].forEach(t => addEventListener(t, skip, true));
      const tick = () => { i++; draw(); timer = setTimeout(i < rows.length ? tick : finish, i < rows.length ? 115 : 380); };
      const start = () => { if (ended) return; el.classList.add("bt-run"); if (o.force) play("pdaOpen"); timer = setTimeout(tick, 180); };
      if (o.hold) { const t0 = Date.now(), fake = () => { if (ended) return; const f = Math.min(1, (Date.now() - t0) / o.hold); if (window.bootLoad) bootLoad(100 * (1 - Math.pow(1 - f, 2)), ["DATA", "TEXT", "AMMO", "SYSTEM"][Math.min(3, Math.floor(f * 4))]); if (f < 1) timer = setTimeout(fake, 60); else start(); }; fake(); } else start();
    });
  }
  document.addEventListener("click", e => {
    const aq = e.target.closest("[data-admquick]");
    if (aq && amAdmin()) { play("click"); adm.edit = { entry: aq.dataset.admquick }; ui.tab = "admin"; detail = null; cancelTier(); persistUI(); if (query) clearSearch(false); renderTabs(); render(); const sc = screen.querySelector(".results"); if (sc) sc.scrollTop = 0; return; }
  });

  const KEY_SNOOZE = pk("pda-backup-snooze-v1");
  function backupNag() {
    const el = $("#backupbar"); if (!el) return;
    const snooze = load(KEY_SNOOZE, 0);
    const show = !viewOnly && sinceBackup >= 25 && sinceBackup >= snooze;
    el.hidden = !show;
    if (show) el.innerHTML = `<span>&#9888;&#xFE0E; You've marked <b>${sinceBackup}</b> things since your last backup. Progress only lives in this browser.</span><button class="mini-btn go" data-bkdl>DOWNLOAD BACKUP</button><button class="mini-btn" data-bklater title="Remind me after 25 more">LATER</button>`;
  }
  document.addEventListener("click", e => {
    if (e.target.closest("[data-bkdl]")) { doExport(); toast("Backup downloaded."); backupNag(); }
    else if (e.target.closest("[data-bklater]")) { save(KEY_SNOOZE, sinceBackup + 25); play("back"); backupNag(); }
  });

  let xfer = null;
  const xferLink = code => `${ROOT}#get=${code}`;
  function transferSendHTML() {
    return xfer ? `<div class="xfer"><div class="xcode">${esc(xfer.code.slice(0, 4))}-${esc(xfer.code.slice(4))}</div><div id="xqr" class="xqr"></div>
          <div class="btnrow"><input id="xferOut" readonly value="${esc(xfer.link)}"><button class="pbtn" id="copyXfer">${I.share} COPY LINK</button></div>
          <p class="dim">Scan the QR code with your phone's camera, or send yourself the link. It's a snapshot: make a new one if you mark more here.</p></div>`
        : `<div class="btnrow"><button class="pbtn" id="makeXfer">MAKE TRANSFER LINK</button></div>`;
  }
  function wireTransfer() {
    const mk = $("#makeXfer");
    if (mk) mk.onclick = async () => {
      mk.disabled = true; mk.textContent = "MAKING…";
      try {
        const [st, r] = await api("POST", "/api/transfer", { data: backupData() });
        if (st !== 201) { toast(st === 404 ? "Transfer links aren't switched on yet: the site's server needs updating (an admin has to deploy the newest worker.js)." : r.error || "Couldn't make a link right now.", { ms: 8000 }); play("warn"); mk.disabled = false; mk.textContent = "MAKE TRANSFER LINK"; return; }
        xfer = { code: r.code, link: xferLink(r.code), expires: r.expires }; play("confirm"); keepScroll(render);
      } catch { toast("Couldn't reach the server."); play("warn"); mk.disabled = false; mk.textContent = "MAKE TRANSFER LINK"; }
    };
    const cp = $("#copyXfer");
    if (cp) cp.onclick = async () => { play("click"); try { await navigator.clipboard.writeText(xfer.link); toast("Transfer link copied."); } catch { $("#xferOut").select(); toast("Link selected. Press Ctrl+C to copy."); } };
    const qr = $("#xqr"); if (qr && xfer) drawQR(qr, xfer.link);
    const gt = $("#getXfer");
    if (gt) gt.onclick = () => { const v = $("#xferIn").value.trim(); const m = v.match(/#get=([2-9A-Za-z]{8})/) || v.replace(/[\s-]/g, "").match(/^([2-9A-Za-z]{8})$/); if (!m) { toast("That doesn't look like a transfer code."); play("warn"); return; } fetchTransfer(m[1]); };
  }
  function drawQR(el, text) {
    const go = () => { try { el.innerHTML = window.PDA_QR(text); } catch { el.remove(); } };
    if (window.PDA_QR) return go();
    const sc = document.createElement("script"); sc.src = "qr.js"; sc.onload = go; sc.onerror = () => el.remove(); document.head.appendChild(sc);
  }
  async function fetchTransfer(code) {
    code = code.toUpperCase();
    try {
      const [st, r] = await api("GET", "/api/transfer/" + code);
      if (st !== 200) { toast(st === 404 && /^Not found\.?$/.test(r.error || "") ? "Transfer links aren't switched on yet: the site's server needs updating (an admin has to deploy the newest worker.js)." : r.error || "Couldn't get that transfer.", { ms: 8000 }); play("warn"); return; }
      showTransferPrompt(r.data);
    } catch { toast("Couldn't reach the server."); play("warn"); }
  }
  function showTransferPrompt(data) {
    const inN = Object.keys((data && data.found) || {}).length, hereN = Object.keys(found).length;
    let el = $("#xferdlg"); if (!el) { el = document.createElement("div"); el.id = "xferdlg"; document.body.appendChild(el); }
    el.innerHTML = `<div class="tourbox" role="dialog" aria-label="Copy PDA"><div class="dhead">Copy a PDA onto this device</div>
      <div class="tourbody"><p>The transfer has <b>${inN}</b> found. This device has <b>${hereN}</b>.</p>
      <p><b>REPLACE</b> makes this device exactly like the other one. <b>COMBINE</b> keeps everything here and adds what the other device found.</p></div>
      <div class="tourbtns"><button class="mini-btn" data-xno>CANCEL</button><button class="mini-btn" data-xdo="merge">COMBINE</button><button class="mini-btn go" data-xdo="replace">REPLACE</button></div></div>`;
    el.hidden = false; play("open");
    el.onclick = ev => {
      const d = ev.target.closest("[data-xdo]");
      if (d) { try { const n = applyBackup(data, d.dataset.xdo); play("confirm"); toast(`Done: this device now has ${n} found.`, { ms: 6000 }); } catch { toast("That transfer couldn't be read."); play("warn"); } el.hidden = true; keepScroll(render); return; }
      if (ev.target.closest("[data-xno]") || ev.target === el) { el.hidden = true; play("back"); }
    };
  }
  function checkTransferHash() {
    const m = location.hash.match(/^#get=([2-9A-Za-z]{8})$/); if (!m) return false;
    history.replaceState(null, "", ROOT_PATH + location.search);
    fetchTransfer(m[1]); return true;
  }

  function renderCloud(msg = "", bad = false) {
    screen.innerHTML = `
      <div class="settings cloud2">
        <h3>Backup</h3>
        <div class="ccards"><div class="ccard wide"><div class="cct">SAVE A COPY</div><p>Your progress only lives in this browser. Download a backup now and then.</p>
          <div class="btnrow"><button class="pbtn" id="exp">${I.download} DOWNLOAD BACKUP</button><button class="pbtn" id="imp">${I.upload} UPLOAD BACKUP</button></div>
          <div class="msg" id="cmsg" style="${bad ? "color:#ff7a7a" : ""}">${esc(msg)}</div></div></div>
        ${API ? `<h3>Move to another device</h3>
        <div class="ccards"><div class="ccard"><div class="cct">SEND FROM HERE</div><p>Makes a link, code and QR code. Lasts 24 hours.</p>${transferSendHTML()}</div>
          <div class="ccard"><div class="cct">GET ON THIS DEVICE</div><p>Type the code or paste the link from your other device.</p>
            <div class="btnrow"><input id="xferIn" placeholder="like K7Q3-M2PX, or the link" maxlength="300"><button class="pbtn" id="getXfer">GET</button></div></div></div>` : ""}
        <h3>Add finds fast</h3>
        <div class="ccards"><div class="ccard"><div class="cct">FROM SCREENSHOTS</div><p>Drop or paste screenshots of your in-game PDA. You check the list before anything is marked.</p>${importHTML()}</div>
          <div class="ccard"><div class="cct">FROM A LIST</div><p>Paste names, one per line.</p>
            <textarea id="bulkIn" class="bulkin" rows="5" placeholder="AK74&#10;Plate Carrier Vest&#10;10rnd ADV Mag&#10;..."></textarea>
            <div class="btnrow"><button class="pbtn" id="bulkGo">MARK FOUND</button></div><div class="msg" id="bulkMsg"></div></div></div>
        <h3>Share</h3>
        <div class="ccards"><div class="ccard"><div class="cct">SHARE YOUR PDA</div><p>A read-only link to your checklist. Make a new one when you find more.</p>
            <div class="btnrow"><input id="shareOut" readonly value="${esc(shareLink())}"><button class="pbtn" id="copyShare">${I.share} COPY</button></div></div>
          <div class="ccard"><div class="cct">COMPARE WITH A FRIEND</div><p>Paste their share link to see what they have that you don't.</p>
            <div class="btnrow"><input id="friendIn" placeholder="their link" value=""><button class="pbtn" id="doCompare">COMPARE</button>${friend ? '<button class="pbtn danger" id="stopCompare">STOP</button>' : ""}</div></div></div>
        ${friend ? `<div class="ccompare">${compareHTML()}</div>` : ""}
        ${API ? `<h3>Found by %</h3>${accountHTML()}` : ""}
      </div>`;
    $("#exp").onclick = () => { play("click"); doExport(); $("#cmsg").textContent = "Backup downloaded."; };
    wireAccount(); wireImport(); wireTransfer();
    $("#bulkGo").onclick = () => {
      const r = bulkMark($("#bulkIn").value);
      if (!r) return;
      $("#bulkMsg").innerHTML = `Marked <b>${r.marked}</b> new${r.already ? ` · ${r.already} were already found` : ""}${r.miss.length ? `<br><span style="color:#ff9a7a">No match for ${r.miss.length}:</span> ${r.miss.slice(0, 40).map(esc).join(", ")}${r.miss.length > 40 ? "…" : ""}` : ""}`;
    };
    $("#imp").onclick = () => { play("click"); $("#importFile").click(); };
    $("#copyShare").onclick = async () => {
      play("click");
      const inp = $("#shareOut");
      try { await navigator.clipboard.writeText(inp.value); toast("Share link copied."); }
      catch { inp.select(); try { document.execCommand("copy"); } catch {} toast("Link selected. Press Ctrl+C to copy."); }
    };
    $("#doCompare").onclick = () => {
      const f = parseShare($("#friendIn").value);
      if (!f) { play("warn"); toast("That doesn't look like a PDA share link."); return; }
      friend = f; save(KEY_FRIEND, friend); play("confirm"); render();
    };
    const stop = $("#stopCompare"); if (stop) stop.onclick = () => { friend = null; save(KEY_FRIEND, null); play("back"); render(); };
  }
  const backupData = () => ({ app: "onc-pda-tracker", v: 3, user, found, notes, log: history_, counts, loadout });

  function applyBackup(data, mode) {
    if (!data || typeof data.found !== "object") throw new Error("not a backup");
    const inFound = {}; Object.keys(data.found).forEach(k => { if (data.found[k]) inFound[MOVED[k] || k] = 1; });
    if (mode === "merge") {
      found = Object.assign({}, found, inFound);
      if (data.notes && typeof data.notes === "object") { Object.entries(data.notes).forEach(([k, v]) => { if (v && !notes[k]) notes[k] = v; }); save(KEY_NOTES, notes); }
      if (data.counts && typeof data.counts === "object") { Object.entries(data.counts).forEach(([k, v]) => { counts[k] = Math.max(counts[k] || 0, +v || 0); }); save(KEY_COUNTS, counts); }
      if (data.loadout && Array.isArray(data.loadout.items) && !loadout.items.length) { loadout = data.loadout; save(KEY_LOAD, loadout); }
      if (!user && typeof data.user === "string") { user = data.user; save(KEY_USER, user); }
    } else {
      found = inFound;
      if (typeof data.user === "string") { user = data.user; save(KEY_USER, user); }
      notes = data.notes && typeof data.notes === "object" ? data.notes : {}; save(KEY_NOTES, notes);
      counts = data.counts && typeof data.counts === "object" ? data.counts : {}; save(KEY_COUNTS, counts);
      if (data.loadout && Array.isArray(data.loadout.items)) { loadout = data.loadout; save(KEY_LOAD, loadout); }
      if (Array.isArray(data.log)) { history_ = data.log.slice(0, 60); save(KEY_LOG, history_); }
    }
    undoStack.length = 0; sinceBackup = 0; save(KEY_SINCE, 0);
    save(KEY_FOUND, found); updateCount(); renderTabs(); scheduleSync();
    return Object.keys(found).length;
  }
  $("#importFile").addEventListener("change", async ev => {
    const file = ev.target.files[0]; ev.target.value = "";
    if (!file) return;
    try {
      const n = applyBackup(JSON.parse(await file.text()), "replace"); play("confirm");
      renderCloud(`Restored ${n} entries.`);
    } catch {
      play("warn");
      renderCloud("That file isn't a PDA backup.", true);
    }
  });

  function compareHTML() {
    if (!friend) return "";
    const nm = friend.name || "Your friend";
    const theyHave = sortEntries(entries.filter(e => friend.set[e.id] && !found[e.id]));
    const youHave = sortEntries(entries.filter(e => found[e.id] && !friend.set[e.id]));
    const both = entries.filter(e => found[e.id] && friend.set[e.id]).length;
    return `<div class="compare">
      <div class="leftsum">Comparing with <b>${esc(nm)}</b>: you both have ${both} · ${esc(nm)} has ${countOf(entries.filter(e => friend.set[e.id]))[0]} / ${countOf(entries)[1]}</div>
      <div class="sgroup"><div class="tier-head">${esc(nm.toUpperCase())} HAS, YOU DON'T<small>${theyHave.length}</small></div>${theyHave.map(e => resultHTML(e)).join("") || '<p class="cat-note">Nothing. You have everything they do.</p>'}</div>
      <div class="sgroup"><div class="tier-head">YOU HAVE, ${esc(nm.toUpperCase())} DOESN'T<small>${youHave.length}</small></div>${youHave.map(e => resultHTML(e)).join("") || '<p class="cat-note">Nothing.</p>'}</div>
    </div>`;
  }

  function openIssue(title, body) {
    const url = `${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body + "\n\n_Sent from the PDA tracker._")}`;
    window.open(url, "_blank", "noopener");
  }
  function openSuggest(e, kind) {
    if (!e) return;
    const nm = e.unknown ? `${e.group}${e.tier ? " tier " + e.tier : ""} ??? (unknown)` : e.name;
    draft = Object.assign({}, draft, { entry: nm, kind: kind || "Wrong info", text: draft.entry === nm ? draft.text : "" });
    formMsg = null; detail = null; ui.tab = "community"; persistUI(); renderTabs(); render();
    const ta = screen.querySelector("[name=ctext]"); if (ta) ta.focus();
  }
  const CL_ID = "d|@changelog|text";
  const clBase = () => (typeof PDA_CHANGELOG === "object" && PDA_CHANGELOG) || [];
  const clHash = t => { let h = 5381; for (const c of String(t)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36).slice(-5); };
  const clText = log => log.map(b => `# ${b.date}\n${(b.items || []).join("\n")}`).join("\n\n");
  const clParse = t => { const out = []; t.split("\n").map(l => l.trim()).filter(Boolean).forEach(l => { const m = l.match(/^#\s*(.+)$/); if (m) out.push({ date: m[1], items: [] }); else { if (!out.length) out.push({ date: "", items: [] }); out[out.length - 1].items.push(l.replace(/^[-*]\s+/, "")); } }); return out; };
  const clCfg = () => { try { const j = JSON.parse((overrides[CL_ID] || {}).desc || "null"); return j && typeof j.text === "string" ? { text: j.text, seen: Array.isArray(j.seen) ? j.seen : [] } : null; } catch { return null; } };
  function changelogData() {
    const base = clBase(), cfg = clCfg();
    if (!cfg) return base;
    const log = clParse(cfg.text), seen = new Set(cfg.seen);
    base.slice().reverse().forEach(b => { const fresh = (b.items || []).filter(i => !seen.has(clHash(i))); if (!fresh.length) return;
      let blk = log.find(x => x.date === b.date); if (!blk) { blk = { date: b.date, items: [] }; const at = log.findIndex(x => x.date < b.date); log.splice(at < 0 ? log.length : at, 0, blk); }
      blk.items.unshift(...fresh); });
    return log;
  }
  function changelogHTML() {
    const log = changelogData(), admin = amAdmin() && !viewOnly;
    if (!log.length && !admin) return "";
    return `<h3>-=-=- CHANGELOG -=-=-</h3><div class="changelog">${log.map(b => `<div class="clb"><b>${esc(b.date)}</b><ul>${b.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul></div>`).join("")}</div>
      ${admin ? `<details class="helpw helpadmin"><summary>EDIT CHANGELOG <small>admins</small></summary><div class="dform">
        <label>CHANGELOG <small># date starts a day; one change per line; newest first</small><textarea id="clText" rows="14" maxlength="7000">${esc(clText(log))}</textarea></label>
        <div class="btnrow"><button class="pbtn" id="clSave">SAVE</button>${clCfg() ? '<button class="pbtn danger" id="clReset">RESET TO DEFAULT</button>' : ""}</div>
      </div></details>` : ""}`;
  }
  async function saveChangelog(text) {
    const seen = clBase().flatMap(b => (b.items || []).map(clHash));
    const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(CL_ID), { data: { desc: JSON.stringify({ text, seen }) }, what: "changelog" }).catch(() => [0, {}]);
    if (st !== 200) { toast(r.error || "Couldn't save."); play("warn"); return; }
    overrides[CL_ID] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; save("pda-overrides-v1", overrides); play("confirm"); toast("Changelog saved."); keepScroll(render);
  }
  async function resetChangelog() {
    const [st] = await api("DELETE", "/api/admin/overrides/" + encodeURIComponent(CL_ID)).catch(() => [0]);
    if (st !== 200) { toast("Couldn't reset."); play("warn"); return; }
    delete overrides[CL_ID]; save("pda-overrides-v1", overrides); play("confirm"); toast("Changelog reset."); keepScroll(render);
  }

  const FORM = (typeof PDA_FORM === "object" && PDA_FORM) || {};
  const webhookURL = (() => {
    if (FORM.discordWebhook) return FORM.discordWebhook;
    const h = FORM.hook; if (!h || !h.p) return "";
    try { const b = atob(h.p.join("")); let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b.charCodeAt(i) ^ h.k[i % h.k.length]); return [...s].reverse().join(""); }
    catch { return ""; }
  })();
  const hasDiscord = () => /^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(webhookURL);
  const hasW3F = () => !!(FORM.web3formsKey && FORM.web3formsKey.trim());
  const hasServer = () => !!API;
  const formLive = () => hasServer() || hasDiscord() || hasW3F();
  async function sendServer(d, botcheck) {
    const [st, r] = await api("POST", "/api/submit", { kind: d.kind, entry: d.entry, text: d.text, link: d.link, name: d.name, botcheck });
    if (st !== 200 && st !== 201) { const e = new Error(r.error || "server " + st); e.user = st >= 400 && st < 500; throw e; }
    if (r.token && /^[0-9a-f]{24}$/.test(r.token)) { sentCodes = [r.token, ...sentCodes].slice(0, 50); save(KEY_SENT, sentCodes); }
  }
  const KIND_COLOR = { "Description": 0x4fd8ff, "Stats": 0xffe14d, "Picture": 0xff79e0, "Missing entry": 0x6cff6c, "Wrong info": 0xff8a3c, "Site bug": 0xff3b3b, "Idea": 0xb48aff };
  const clip = (t, n) => { t = String(t || ""); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
  async function sendDiscord(d) {
    const e = d.entry && entries.find(x => x.name.toLowerCase() === d.entry.toLowerCase());
    const fields = [{ name: "Type", value: d.kind, inline: true }, { name: "Entry", value: clip(d.entry || "-", 200), inline: true }];
    if (e) fields.push({ name: "Where", value: clip(contextOf(e), 200), inline: true });
    if (d.link) fields.push({ name: "Link", value: clip(d.link, 1000) });
    fields.push({ name: "From", value: clip(d.name || "anonymous", 100), inline: true });
    const res = await fetch(webhookURL, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "PDA Tracker",

        content: /^\d{5,25}$/.test(FORM.pingUserId || "") ? `<@${FORM.pingUserId}> new submission` : undefined,
        allowed_mentions: { parse: [], users: /^\d{5,25}$/.test(FORM.pingUserId || "") ? [FORM.pingUserId] : [] },
        embeds: [{ title: clip(`${d.kind}${d.entry ? ": " + d.entry : ""}`, 250), description: clip(d.text || "(no details)", 4000),
          color: KIND_COLOR[d.kind] || 0xe6e18a, fields, footer: { text: "PDA tracker submission" }, timestamp: new Date().toISOString() }]
      })
    });
    if (!res.ok) throw new Error("discord " + res.status);
  }
  async function sendW3F(d) {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: FORM.web3formsKey.trim(), subject: `${FORM.subject || "PDA submission"}: ${d.kind}${d.entry ? " — " + d.entry : ""}`,
        from_name: d.name || "PDA tracker visitor", type: d.kind, entry: d.entry || "-", details: d.text || "-", link: d.link || "-", botcheck: false })
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || j.success === false) throw new Error(j.message || res.status);
  }
  let draft = { kind: "Description", entry: "", text: "", link: "", name: "" };

  const KEY_SENT = "pda-sent-v1";
  let sentCodes = load(KEY_SENT, []);
  let mySubs = null, subsAll = false;
  async function loadMySubs() {
    if (!API || !sentCodes.length) { mySubs = []; return; }
    try { const [st, r] = await api("GET", "/api/substatus?t=" + sentCodes.slice(0, 50).join(",")); if (st === 200) mySubs = r.sort((a, b) => b.created - a.created); } catch {}
    if (ui.tab === "community") keepScroll(render);
  }
  function mySubsHTML() {
    if (!hasServer()) return "";
    if (mySubs === null) { mySubs = []; loadMySubs(); }
    if (!mySubs.length) return "";
    const st = { new: ["WAITING", "#ffd23a"], done: ["ADDED", "#6cff6c"], rejected: ["NOT ADDED", "#ff7a7a"] };
    return `<h3>-=-=- WHAT YOU SENT -=-=-</h3><p class="cat-note">Only this browser can see this list.</p><div class="frlist mysubs">${(subsAll ? mySubs : mySubs.slice(0, 3)).map(r => `<div class="frrow"><b>${esc(r.kind)}${r.entry ? ": " + esc(r.entry) : ""}</b><span class="dim">${esc(new Date(r.created * 1000).toLocaleDateString())}</span><span class="substat" style="color:${(st[r.status] || st.new)[1]}">${(st[r.status] || st.new)[0]}</span>${r.note ? `<span class="subnote">${esc(r.note)}</span>` : ""}</div>`).join("")}</div>${mySubs.length > 3 ? `<div class="subsmore"><button class="mini-btn" data-subsall>${subsAll ? "SHOW LESS" : `SHOW ALL (${mySubs.length})`}</button></div>` : ""}`;
  }
  let formMsg = null;
  function contribHTML() {
    const names = [...new Set(entries.filter(e => !e.unknown).map(e => e.name))].sort(collator.compare);
    const kinds = ["Description", "Stats", "Picture", "Missing entry", "Wrong info", "Site bug", "Idea", "Other"];
    return `<form class="contrib" autocomplete="off" novalidate>
      <p>Send missing info or a better picture.${formLive() ? " No account needed." : " (Opens GitHub, which needs an account.)"}</p>
      <div class="frow"><label>WHAT IS IT?<select name="ckind">${kinds.map(k => `<option${k === draft.kind ? " selected" : ""}>${k}</option>`).join("")}</select></label>
        <label class="grow">WHICH ENTRY? <small>(optional)</small><input name="centry" list="centries" value="${esc(draft.entry)}" placeholder="start typing a name"><datalist id="centries">${names.map(n => `<option value="${esc(n)}">`).join("")}</datalist></label></div>
      <label>DETAILS<textarea name="ctext" rows="6" placeholder="Paste the description or stats, or describe what's wrong.">${esc(draft.text)}</textarea></label>
      <div class="frow"><label class="grow">PICTURE OR VIDEO LINK <small>(optional: Imgur, Discord, YouTube, Google Drive…)</small><input name="clink" type="url" value="${esc(draft.link)}" placeholder="https://"></label>
        <label>YOUR NAME <small>(optional, for credit)</small><input name="cname" maxlength="40" value="${esc(draft.name || user || "")}" placeholder="Roblox name"></label></div>
      <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="btnrow"><button class="pbtn" type="submit" data-contrib>${formLive() ? "SEND" : "OPEN ON GITHUB"}</button>
        ${formMsg ? `<span class="fmsg ${formMsg.ok ? "ok" : "bad"}">${esc(formMsg.text)}</span>` : ""}</div>
    </form>`;
  }

  const NOT_ADDED = [["WORST COMPANY PEOPLE WE DON'T HAVE", ["Augustus Bartholomew", "WC Obliterator", "WC Elite Tank", "WC Golem"]]];
  const notAdded = () => { const have = new Set(entries.concat(people).map(e => slug(e.name))); return NOT_ADDED.map(([t, l]) => [t, l.filter(n => !have.has(slug(n)))]).filter(([, l]) => l.length); };
  function helpWanted() {
    const tools = entries.filter(e => e.section === "tools" && !e.unknown && e.gkey !== "AMMO" && !e.stats && e.comment === undefined);
    const bios = entries.filter(e => e.section === "bio" && !e.unknown);
    const mem = e => (e.card && e.card.members && e.card.members.length) ? e.card.members : [e];
    const noDesc = bios.filter(e => !mem(e).some(m => m.desc || DESC[m.name]) && !DESC[e.name] && !(e.card && e.card.desc));
    const noStats = bios.filter(e => !mem(e).some(m => Object.keys(m.base || {}).length || Object.keys(m.skills || {}).length || (m.loadout || []).length));
    const noWeight = entries.filter(e => e.section === "tools" && !e.unknown && !["AMMO", "GEARS"].includes(e.gkey) && e.stats && e.stats.WEIGHT == null);
    const docs = entries.filter(e => e.section === "docs" && !e.unknown && !e.desc && !DOC_DESC[e.name] && !imagesOf(e).length);
    const unknown = entries.filter(e => e.unknown);
    const noPic = bios.filter(e => !e.hidden && !(e.card && e.card.kind === "group" && !e.isCard) && !imagesOf(e, e.card && e.card.entry, e.card).length);
    const hc = helpCfg(), skip = new Set(hc.skip);
    return [["unknown", "UNKNOWN ENTRIES (???)", unknown, "name and info", "Missing entry"], ["tools", "WEAPONS & ITEMS WITH NO STATS OR COMMENT", tools, "stats and comment", "Stats"],
            ["weight", "WEAPONS MISSING THEIR WEIGHT", noWeight, "weight", "Stats"], ["desc", "PEOPLE WITH NO DESCRIPTION", noDesc, "description", "Description"],
            ["stats", "PEOPLE WITH NO STATS", noStats, "stats", "Stats"], ["pics", "PEOPLE WITH NO PICTURE", noPic, "picture", "Picture"],
            ["docs", "DOCUMENTS WITH NO PICTURE OR TEXT", docs, "picture or text", "Picture"]]
      .map(([k, t, l, w, kind]) => [k, t, l.filter(e => !skip.has(e.id)), w, kind]).filter(([k, , l]) => l.length && (amAdmin() || !hc.off.includes(k)));
  }
  const HELP_ID = "d|@help|cfg";
  const helpCfg = () => { try { const j = JSON.parse((overrides[HELP_ID] || {}).desc || "{}"); return { off: Array.isArray(j.off) ? j.off : [], skip: Array.isArray(j.skip) ? j.skip : [], extra: typeof j.extra === "string" ? j.extra : "" }; } catch { return { off: [], skip: [], extra: "" }; } };
  async function saveHelpCfg(cfg, msg) {
    const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(HELP_ID), { data: { desc: JSON.stringify(cfg) }, what: "help wanted" }).catch(() => [0, {}]);
    if (st !== 200) { toast(r.error || "Couldn't save."); play("warn"); return false; }
    overrides[HELP_ID] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; save("pda-overrides-v1", overrides); play("confirm"); if (msg) toast(msg); keepScroll(render); return true;
  }
  function helpHTML() {
    const groups = helpWanted(), hc = helpCfg(), admin = amAdmin();
    const extra = hc.extra.split("\n").map(l => l.trim()).filter(Boolean);
    if (!groups.length && !extra.length && !notAdded().length && !admin) return "";
    return `<h3>-=-=- HELP WANTED -=-=-</h3>
      <p class="cat-note">Missing info. Have it? Press SEND.</p>
      <div class="helprow helpgeneral"><span>Higher quality versions of the pictures already on the site are welcome too.</span><span></span><button class="mini-btn" data-helpreq="Higher quality picture for: " data-hkind="Picture">SEND</button></div>
      ${notAdded().map(([t, l]) => `<details class="helpw"><summary>${esc(t)} <small>${l.length}</small></summary><div class="helplist">${l.map(n => `<div class="helprow"><b>${esc(n)}</b><span class="dim">not on the site yet</span><button class="mini-btn" data-helpreq="${esc(n)}" data-hkind="Missing entry">SEND</button></div>`).join("")}</div></details>`).join("")}
      ${extra.length ? `<details class="helpw" open><summary>REQUESTS <small>${extra.length}</small></summary><div class="helplist">${extra.map(l => `<div class="helprow"><span>${esc(l)}</span><span></span><button class="mini-btn" data-helpreq="${esc(l)}">SEND</button></div>`).join("")}</div></details>` : ""}
      ${groups.map(([key, title, list, what, kind]) => { const off = hc.off.includes(key); return `<details class="helpw${off ? " helpoff" : ""}"><summary>${esc(title)} <small>${list.length}</small>${admin ? `<button class="mini-btn" data-helpgrp="${key}" title="${off ? "Show this list to everyone again" : "Hide this whole list from everyone"}">${off ? "HIDDEN · SHOW" : "HIDE LIST"}</button>` : ""}</summary>${key === "pics" ? (() => { const ex = entries.find(x => x.name === "WC gobloing"); return `<p class="cat-note">A screenshot of them in game would work, here's an ${ex ? `<button class="linkish" data-open="${esc(ex.id)}">example</button>` : "example"}.</p>`; })() : ""}<div class="helplist">${sortEntries(list).map(e =>
        `<div class="helprow">${e.unknown ? `<b>???</b>` : `<button class="linkish" data-${{ tools: "open-tool", bio: "open", docs: "open-doc" }[e.section]}="${esc(e.id)}">${esc(e.name)}</button>`}<span class="dim">${esc(e.group)}${e.tier ? " · T" + e.tier : ""}</span><span class="frbtns">${admin ? `<button class="mini-btn" data-helpskip="${esc(e.id)}" title="Not needed: take it off this list">✕</button>` : ""}<button class="mini-btn" data-suggest="${esc(e.id)}" data-skind="${esc(kind)}" title="Send the ${esc(what)} for ${esc(label(e))}">SEND</button></span></div>`).join("")}</div></details>`; }).join("")}
      ${admin ? `<details class="helpw helpadmin"><summary>EDIT HELP WANTED <small>admins</small></summary><div class="dform">
        <label>EXTRA REQUESTS <small>one per line; shows at the top for everyone</small><textarea id="helpExtra" rows="4" maxlength="3000">${esc(hc.extra)}</textarea></label>
        <div class="btnrow"><button class="pbtn" id="helpExtraGo">SAVE</button></div>
        ${hc.skip.length ? `<label>TAKEN OFF THE LISTS</label><div class="maplist">${hc.skip.map(id => `<button class="mini-btn" data-helpunskip="${esc(id)}" title="Put it back">${esc((byId.get(id) || { name: id }).name)} ↺</button>`).join("")}</div>` : ""}
      </div></details>` : ""}`;
  }
  function renderCommunity() {
    screen.innerHTML = `<div class="manual community">
      <h3>-=-=- SEND IN INFO -=-=-</h3>
      ${ARCHIVED && !amAdmin() ? `<p class="cat-note">This site is no longer updated (since ${esc(ARCHIVED)}), so sending in info is closed.</p>` : contribHTML()}
      ${mySubsHTML()}
      ${ARCHIVED && !amAdmin() ? "" : helpHTML()}
      ${changelogHTML()}
    </div>`;
  }
  function readForm(f) {
    draft = { kind: f.ckind.value, entry: f.centry.value.trim(), text: f.ctext.value.trim(), link: gifLink(f.clink.value).url || f.clink.value.trim(), name: f.cname.value.trim() };
    return draft;
  }
  let sending = false;
  async function submitForm(f) {
    const d = readForm(f);
    if (!d.text && !d.link) { formMsg = { ok: false, text: "Write some details or add a link first." }; play("warn"); return keepScroll(render); }
    if (!formLive()) {
      openIssue(`[${d.kind}] ${d.entry || "General"}`, `**What:** ${d.kind}\n**Entry:** ${d.entry || "-"}\n${d.link ? `**Link:** ${d.link}\n` : ""}${d.name ? `**From:** ${d.name}\n` : ""}\n${d.text}`);
      return;
    }
    if (sending) return;
    if (Date.now() - (window.__pdaLastSend || 0) < 15000) { formMsg = { ok: false, text: "Just sent one! Wait a few seconds before sending another." }; play("warn"); return keepScroll(render); }
    if (f.botcheck.checked) return;
    sending = true; formMsg = { ok: true, text: "Sending…" }; keepScroll(render);
    try {
      let sent = false;
      if (hasServer()) { try { await sendServer(d, false); sent = true; } catch (err) { if (err.user || (!hasDiscord() && !hasW3F())) throw err; } }
      if (!sent && hasDiscord()) { try { await sendDiscord(d); sent = true; } catch (err) { if (!hasW3F()) throw err; } }
      if (!sent) await sendW3F(d);
      window.__pdaLastSend = Date.now();
      formMsg = { ok: true, text: "Sent! Thanks — it'll be reviewed and added." };
      draft = { kind: d.kind, entry: "", text: "", link: "", name: d.name }; loadMySubs();
      play("confirm");
    } catch (err) {
      formMsg = { ok: false, text: err && err.user ? err.message : "Couldn't send right now. Check your connection and try again." };
      play("warn");
    }
    sending = false; keepScroll(render);
  }

  const EFF_ID = "d|@effects|main", EFF_PRE = "d|@eff|";
  const effCfg = () => { const o = overrides[EFF_ID] || {}; return { pub: !!(o.stats && o.stats._PUBLIC === "YES") }; };
  function effectsVisible() { try { return amAdmin() || effCfg().pub; } catch { return false; } }
  const effView = { kind: "all", q: "", open: "", edit: null, closed: new Set(), shut: new Set() };
  const effNum = v => v == null || v === "" || !isFinite(+v) ? "" : String(Math.round(+v * 1000) / 1000);
  const EFF_KIND = { debuff: "BAD", buff: "GOOD", cure: "CURES" };
  const EFF_ICONS = new Set(["Bleed", "Burn", "Poison", "Fracture", "Weakness", "Enervated", "Stun", "PassiveHealing", "IronSkin", "Superskin", "Overcharge", "Invigorated", "Energized", "Motivated", "Bandaid", "Splint", "FocusVitamin", "Violas", "Fragile", "AmethystAmulet", "LapisAmulet", "EmeraldAmulet"]);
  function effEntry(name) { const k = String(name || "").toLowerCase().replace(/\s*\(.*$/, "").replace(/[^a-z0-9]/g, ""); const m = e => !e.unknown && e.name.toLowerCase().replace(/[^a-z0-9]/g, "") === k; return k ? entries.find(m) || people.find(m) || null : null; }
  const effLink = n => { const ent = effEntry(n); return ent ? `<button class="linkish" data-effopen="${esc(ent.id)}">${esc(n)}</button>` : esc(n); };
  const EFF_ADD = { Burn: [{ name: "Havoc Hotsauce", kind: "item", amount: 15, tick: 0.4, length: 60 }], IronSkin: [{ name: "Havoc Hotsauce", kind: "item", amount: 100, length: 60 }, { name: "PTA-Recovery Ampule", kind: "item", amount: 50, length: 30 }], Energized: [{ name: "Havoc Hotsauce", kind: "item", length: 30 }] };
  function causesHTML(e) {
    const k = effNorm(e.name), out = [];
    effList().filter(x => !x.removed).forEach(x => (x.sources || []).forEach(z => { if (effNorm(String(z.name || "").replace(/\s*\(.*$/, "")) === k) out.push([x, z]); }));
    const n = v => String(+v);
    return out.map(([x, z]) => {
      const amt = z.amount != null && z.amount !== "" ? (z.tick ? `${n(z.amount)}/${n(z.tick)}s` : `+${n(z.amount)}${x.amountLabel ? " " + x.amountLabel : ""}`) : "";
      const len = z.length ? `for ${n(z.length)}s` : z.note ? z.note : "";
      const val = [amt, len].filter(Boolean).join(" ");
      const does = e.gkey === "GEARS" && (x.does || []).length ? `<ul class="causes">${x.does.map(d => `<li>${esc(d)}</li>`).join("")}</ul>` : "";
      return `<div class="stat gap"><button class="linkish causeln" data-gotoeff="${esc(x.key)}" title="Open on the EFFECTS page"><i style="color:${esc(x.color || "#ddd")}">CAUSES ${esc(String(x.title || x.key).toUpperCase())}</i></button>${val ? ": " + esc(val) : ""}</div>${does}`;
    }).join("");
  }
  function effOv(key) { const o = overrides[EFF_PRE + key]; if (!o || typeof o.desc !== "string" || !o.desc) return null; try { const j = JSON.parse(o.desc); return j && typeof j === "object" ? j : null; } catch { return null; } }
  function effList() {
    const base = (typeof PDA_EFFECTS === "undefined" ? [] : PDA_EFFECTS).map(e => { const o = effOv(e.key); const x = o ? { ...e, ...o, key: e.key, edited: true } : e, add = (EFF_ADD[e.key] || []).filter(a => !(x.sources || []).some(z => effNorm(z.name) === effNorm(a.name))); return add.length ? { ...x, sources: (x.sources || []).concat(add) } : x; });
    const extra = Object.keys(overrides).filter(id => id.startsWith(EFF_PRE) && !base.some(e => EFF_PRE + e.key === id)).map(id => { const o = effOv(id.slice(EFF_PRE.length)); return o ? { does: [], removedBy: [], immune: [], sources: [], notes: [], ...o, key: id.slice(EFF_PRE.length), custom: true, edited: true } : null; }).filter(Boolean);
    return base.concat(extra).filter(e => !e.removed || amAdmin());
  }
  function bleedRounds() {
    const out = {}; ((typeof PDA_AMMO !== "undefined" && PDA_AMMO.groups) || []).forEach(g => g.items.forEach(a => { const m = /LVL\s*(\d+)/i.exec(a.raw && a.raw.bleed || ""); if (m && +m[1] > 1) (out[m[1]] = out[m[1]] || []).push(a.name); }));
    return Object.entries(out).sort((x, y) => +y[0] - +x[0]);
  }
  function effGivers(key) {
    const base = (typeof PDA_EFFECTS === "undefined" ? [] : PDA_EFFECTS).find(x => x.key === key), out = (base && base.givers || []).map(g => ({ ...g }));
    if (key === "Bleed") bleedRounds().forEach(([lv, l]) => l.forEach(n => { if (!out.some(g => g.name === n)) out.push({ name: n, kind: "ammo", note: "bleed LVL " + lv }); }));
    return out;
  }
  const effNorm = t => String(t || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  function effStatus(raw, e) {
    const parts = String(raw || "").match(/[^,(]+(\([^)]*\))?/g) || [], want = [effNorm(e.title), effNorm(e.key)];
    for (const p of parts) { const m = /^\s*([^(]+?)\s*(?:\(([^)]*)\))?\s*$/.exec(p); if (!m || !want.includes(effNorm(m[1]))) continue;
      const out = {}, inner = m[2] || "", rate = /([\d.]+)\s*\/\s*([\d.]+)\s*s/.exec(inner), secs = [...inner.matchAll(/([\d.]+)\s*s\b/g)].map(x => +x[1]);
      if (rate) { out.amount = +rate[1]; out.tick = +rate[2]; }
      const len = rate ? secs.slice(1).pop() : secs.pop(); if (len != null) out.length = len;
      return out; }
    return null;
  }
  function effLookup(name, e) {
    const k = effNorm(name); if (!k) return null;
    const known = effGivers(e.key).find(g => effNorm(g.name) === k); if (known) { const { name: _, ...rest } = known; return rest; }
    const a = ammoAll.find(x => effNorm(x.name) === k);
    if (a) { const st = effStatus(a.raw && a.raw.statuses, e); return { kind: "ammo", ...(st || {}) }; }
    const ent = entries.find(x => x.section === "tools" && effNorm(x.name) === k);
    if (ent) return { kind: ent.gkey === "GEARS" ? "gear" : ent.gkey === "AMMO" ? "ammo" : "item" };
    if (people.some(x => effNorm(x.name) === k)) return { kind: "npc" };
    return null;
  }
  function effPickList(e, have) {
    const seen = new Set(have.map(effNorm)), known = new Set(effGivers(e.key).map(g => effNorm(g.name))), out = [];
    entries.filter(x => x.section === "tools" && !x.unknown).forEach(x => { const k = effNorm(x.name); if (seen.has(k)) return; seen.add(k); out.push({ name: x.name, group: known.has(k) ? "KNOWN TO CAUSE IT" : (x.group || "TOOLS"), note: "" }); });
    people.filter(x => !x.unknown).forEach(x => { const k = effNorm(x.name); if (seen.has(k)) return; seen.add(k); out.push({ name: x.name, group: known.has(k) ? "KNOWN TO CAUSE IT" : "PEOPLE: " + (x.group || ""), note: "" }); });
    return out.sort((x, y) => (y.group === "KNOWN TO CAUSE IT") - (x.group === "KNOWN TO CAUSE IT"));
  }
  function effEditHTML(e) {
    const d = effView.edit.draft, n = v => esc(v == null ? "" : String(v));
    return `<div class="effbody effedit">
      <div class="effgrid">
        <label>NAME <input data-effd="title" value="${n(d.title)}" maxlength="60"></label>
        <label>TYPE <select data-effd="kind">${Object.entries(EFF_KIND).map(([k, l]) => `<option value="${k}"${d.kind === k ? " selected" : ""}>${l}</option>`).join("")}</select></label>
        <label>COLOUR <input type="color" data-effd="color" value="${n(d.color || "#ffffff")}"></label>
      </div>
      <label>IN-GAME DESCRIPTION <textarea data-effd="desc" rows="2" maxlength="500">${n(d.desc)}</textarea></label>
      <label>WHAT IT DOES <span class="dim">(one per line)</span><textarea data-effd="does" rows="4" maxlength="2000">${n((d.does || []).join("\n"))}</textarea></label>
      <div class="effgrid">
        <label>REMOVED BY <span class="dim">(commas)</span><input data-effd="removedBy" value="${n((d.removedBy || []).join(", "))}" maxlength="300"></label>
        <label>IMMUNE WITH <span class="dim">(commas)</span><input data-effd="immune" value="${n((d.immune || []).join(", "))}" maxlength="300"></label>
      </div>
      <label>NOTES <span class="dim">(one per line)</span><textarea data-effd="notes" rows="2" maxlength="1500">${n((d.notes || []).join("\n"))}</textarea></label>
      ${d.bleedLevels ? `<label>BLEED LEVEL ON BULLETS: EXPLANATION <span class="dim">(one per line)</span><textarea data-effd="bleedLevels" rows="5" maxlength="2000">${n(d.bleedLevels.join("\n"))}</textarea></label>
      <label>BLEED LEVEL ON BULLETS: EXAMPLES <span class="dim">(one per line, LEVEL then a colon then the rounds, e.g. "LVL 2: .40 S&amp;W JHP"; empty = fill in from the ammo chart by itself)</span><textarea data-effd="bleedExamples" rows="6" maxlength="3000">${n((d.bleedExamples && d.bleedExamples.length ? d.bleedExamples : bleedRounds().map(([lv, l]) => `LVL ${lv}: ${l.join(", ")}`)).join("\n"))}</textarea></label>` : ""}
      <label>NUMBER COLUMN NAME <span class="dim">(e.g. DAMAGE, HEAL; blank hides it)</span><input data-effd="amountLabel" value="${n(d.amountLabel)}" maxlength="20"></label>
      <div class="dim effsrchead">WHAT CAUSES IT</div>
      <div class="dtable"><table class="efftab effsrcedit"><thead><tr><th>NAME</th><th>TYPE</th><th>${n(d.amountLabel || "NUMBER")}</th><th>EVERY (s)</th><th>LASTS (s)</th><th></th></tr></thead><tbody>
        ${(d.sources || []).map((s, i) => `<tr>
          <td><input data-effs="${i}" data-f="name" value="${n(s.name)}" maxlength="80"></td>
          <td><select data-effs="${i}" data-f="kind">${[["item", "ITEM"], ["ammo", "AMMO"], ["gear", "GEAR"], ["npc", "NPC"], ["other", "OTHER"]].map(([k, l]) => `<option value="${k}"${s.kind === k ? " selected" : ""}>${l}</option>`).join("")}</select></td>
          <td><input data-effs="${i}" data-f="amount" value="${n(s.amount)}" inputmode="decimal" size="5"></td>
          <td><input data-effs="${i}" data-f="tick" value="${n(s.tick)}" inputmode="decimal" size="5"></td>
          <td><input data-effs="${i}" data-f="length" value="${n(s.length)}" inputmode="decimal" size="5"></td>
          <td><button class="mini-btn danger" data-effsdel="${i}">REMOVE</button></td></tr>`).join("")}
      </tbody></table></div>
      ${(() => { const left = effPickList(e, (d.sources || []).map(s => s.name));
        return `<label>ADD SOMETHING THAT CAUSES IT <span class="dim">(its numbers fill in by themselves when they're known)</span></label>${pickerHTML("effsrc", { label: "Add a source", placeholder: "Type an item, gear, mag or person with a PDA page…",
          items: left.map((g, i) => ({ v: String(i), label: g.name + (g.note ? "  (" + g.note + ")" : ""), group: g.group })),
          onPick: v => { effReadDraft(); const g = left[+v]; if (!g) return; const cur = effList().find(x => x.key === effView.edit.key) || e; effView.edit.draft.sources = [...(effView.edit.draft.sources || []), { name: g.name, kind: "item", ...(effLookup(g.name, cur) || {}) }]; play("click"); keepScroll(render); } })}`; })()}
      <div class="btnrow"><button class="mini-btn" data-effsadd>+ ADD BY HAND</button></div>
      <div class="btnrow"><button class="pbtn" data-effsave>SAVE</button><button class="pbtn" data-effcancel>CANCEL</button>
        ${e.edited ? `<button class="pbtn danger" data-effreset>${e.custom ? "DELETE EFFECT" : "UNDO MY EDITS"}</button>` : ""}
        ${!e.custom ? `<button class="pbtn" data-effhide>${d.removed ? "SHOW EFFECT" : "HIDE EFFECT"}</button>` : ""}</div>
    </div>`;
  }
  function renderEffects() {
    if (!effectsVisible()) { ui.tab = "tools"; renderTabs(); render(); return; }
    const admin = amAdmin(), cfg = effCfg(), q = effView.q.trim().toLowerCase();
    const KIND = { all: "ALL", ...EFF_KIND };
    const all = effList();
    const list = all.filter(e => (effView.kind === "all" || e.kind === effView.kind) && (!q || (e.title + " " + e.desc + " " + (e.does || []).join(" ") + " " + (e.sources || []).map(s => s.name).join(" ")).toLowerCase().includes(q)));
    const setup = admin ? `<div class="dbox"><div class="dhead">Status effects settings<span class="hright dim">admins only</span></div><div class="dform">
        <label class="chk"><input type="checkbox" id="effPub"${cfg.pub ? " checked" : ""}> SHOW THE EFFECTS TAB TO EVERYONE</label>
        <div class="btnrow"><button class="pbtn" id="effSave">SAVE</button><button class="pbtn" data-effnew>+ NEW EFFECT</button></div>
        <p class="dim">Only admins can see the EFFECTS tab until you tick the box. Open an effect and press EDIT to change it or its sources.</p></div></div>` : "";
    const has = v => v != null && v !== "";
    const srcRow = (e, s, idx, c) => { const ent = effEntry(s.name), per = has(s.amount) && +s.tick ? +s.amount / +s.tick : null, amt = has(s.amount) ? (e.key === "IronSkin" ? "+" : "") + effNum(s.amount) : "";
      return `<tr><td>${ent ? `<button class="linkish" data-effopen="${esc(ent.id)}">${esc(s.name)}</button>` : esc(s.name)}${s.note ? ` <span class="dim">${esc(s.note)}</span>` : ""}${amAdmin() ? ` <button class="linkish effx" data-effsrm="${esc(e.key)}|${idx}" title="Remove this from the list">✕</button>` : ""}</td><td class="dim">${esc((s.kind || "").toUpperCase())}</td>${c.amt ? `<td>${amt}</td>` : ""}${c.tick ? `<td>${has(s.tick) ? effNum(s.tick) + "s" : ""}</td><td>${per != null ? effNum(per) + "/s" : ""}</td>` : ""}${c.len ? `<td>${has(s.length) ? effNum(s.length) + "s" : ""}</td>` : ""}</tr>`; };
    const card = e => { const editing = effView.edit && effView.edit.key === e.key, open = editing || !!q || !effView.closed.has(e.key), shut = k => !q && effView.shut.has(e.key + "|" + k);
      const src = e.sources || [], ticks = src.some(s => has(s.tick)), cols = { amt: !!e.amountLabel && src.some(s => has(s.amount)), tick: ticks, len: src.some(s => has(s.length)) }, bl = e.key !== "Bleed" ? [] : e.bleedExamples && e.bleedExamples.length ? e.bleedExamples.map(x => { const m = /^\s*(?:LVL|LEVEL)?\s*([^:]+?)\s*:\s*(.*)$/i.exec(x); return m ? [m[1], m[2].split(",").map(y => y.trim()).filter(Boolean)] : ["", [x]]; }) : bleedRounds();
      return `<div class="effcard${open ? " open" : ""}${e.removed ? " effhidden" : ""}" data-effkey="${esc(e.key)}" style="--ec:${esc(e.color || "#ffffff")}">
        <button class="effhead" data-efftoggle="${esc(e.key)}">${EFF_ICONS.has(e.key) ? `<img class="efficon" src="images/effects/${e.key.toLowerCase()}.webp?v=2" alt="" loading="lazy">` : "<i></i>"}<b>${esc((e.title || "").toUpperCase())}</b><span class="effkind">${EFF_KIND[e.kind] || ""}</span>${e.removed ? '<span class="effkind">HIDDEN</span>' : ""}<span class="dim efflead">${esc(e.desc || "")}</span></button>
        ${open ? (editing ? effEditHTML(e) : `<div class="effbody">
          ${(e.does || []).length ? `<ul class="effdoes">${e.does.map(d => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}
          ${(e.removedBy || []).length ? `<p><span class="dim">REMOVED BY</span> ${e.removedBy.map(effLink).join(", ")}</p>` : ""}
          ${(e.immune || []).length ? `<p><span class="dim">IMMUNE WITH</span> ${e.immune.map(effLink).join(", ")}</p>` : ""}
          ${(e.notes || []).map(n => `<p class="dim">${esc(n)}</p>`).join("")}
          ${src.length ? `<details class="effmore" data-effshut="${esc(e.key)}|src"${shut("src") ? "" : " open"}><summary>WHAT CAUSES IT <small>${src.length}</small></summary>
            <div class="dtable"><table class="efftab"><thead><tr><th>FROM</th><th></th>${cols.amt ? `<th>${esc(e.amountLabel)}</th>` : ""}${cols.tick ? "<th>EVERY</th><th>PER SEC</th>" : ""}${cols.len ? "<th>LASTS</th>" : ""}</tr></thead><tbody>${src.map((s, i) => srcRow(e, s, i, cols)).join("")}</tbody></table></div>
          </details>` : ""}
          ${e.table && (e.table.rows || []).length ? `<details class="effmore" data-effshut="${esc(e.key)}|tb"${shut("tb") ? "" : " open"}><summary>${esc(e.table.title || "TABLE")}</summary>
            <div class="dtable"><table class="efftab bltab"><thead><tr>${(e.table.head || []).map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${e.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
          </details>` : ""}
          ${e.bleedLevels && (e.bleedLevels.length || bl.length) ? `<details class="effmore" data-effshut="${esc(e.key)}|bl"${shut("bl") ? "" : " open"}><summary>BLEED LEVEL ON BULLETS <small>${bl.reduce((t, [, l]) => t + l.length, 0)}</small></summary>
            ${e.bleedLevels.map(n => `<p>${esc(n)}</p>`).join("")}
            ${bl.length ? `<div class="dtable"><table class="efftab bltab"><thead><tr><th>LEVEL</th><th>ROUNDS</th></tr></thead><tbody>${bl.map(([lv, l]) => `<tr><td>${lv ? "LVL " + esc(lv) : ""}</td><td>${l.map(esc).join(", ")}</td></tr>`).join("")}</tbody></table></div>` : ""}
          </details>` : ""}
          ${admin ? `<div class="btnrow"><button class="mini-btn" data-effedit="${esc(e.key)}">EDIT</button>${e.edited ? '<span class="dim">edited</span>' : ""}</div>` : ""}
        </div>`) : ""}</div>`; };
    screen.innerHTML = `<div class="results effpage">
      <div class="chips">${Object.entries(KIND).map(([k, l]) => `<button class="chip-btn" data-effkind="${k}" aria-pressed="${effView.kind === k}">${l}</button>`).join("")}<input class="mapq effq" id="effQ" placeholder="Find an effect or item…" value="${esc(effView.q)}"></div>
      <p class="cat-note">Walk speed effects multiply together: Overcharge ×1.9 with Weakness ×0.7 is ×1.33.</p>
      ${list.length ? list.map(card).join("") : '<div class="empty-cat"><b>NOTHING MATCHES</b></div>'}
      ${setup}</div>`;
    bindEffects();
  }
  function effReadDraft() {
    const ed = effView.edit; if (!ed) return; const d = ed.draft, lines = v => v.split("\n").map(x => x.trim()).filter(Boolean), list = v => v.split(",").map(x => x.trim()).filter(Boolean);
    screen.querySelectorAll("[data-effd]").forEach(el => { const f = el.dataset.effd, v = el.value;
      d[f] = ["does", "notes", "bleedLevels", "bleedExamples"].includes(f) ? lines(v) : ["removedBy", "immune"].includes(f) ? list(v) : f === "amountLabel" ? v.trim().toUpperCase() : v.trim(); });
    screen.querySelectorAll("[data-effs]").forEach(el => { const s = d.sources[+el.dataset.effs]; if (!s) return; const f = el.dataset.f, v = el.value.trim();
      if (["amount", "tick", "length"].includes(f)) { if (v === "") delete s[f]; else s[f] = isFinite(+v) ? +v : v; } else s[f] = v; });
  }
  async function effPut(id, data, msg) {
    const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(id), { data, what: "effects" }).catch(() => [0, {}]);
    if (st !== 200) { toast(r.error || "Couldn't save."); play("warn"); return false; }
    overrides[id] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; save("pda-overrides-v1", overrides); play("confirm"); toast(msg); return true;
  }
  async function effDel(id, msg) {
    const [st] = await api("DELETE", "/api/admin/overrides/" + encodeURIComponent(id)).catch(() => [0]);
    if (st !== 200) { toast("Couldn't do that right now."); play("warn"); return false; }
    delete overrides[id]; save("pda-overrides-v1", overrides); play("confirm"); toast(msg); return true;
  }
  function effPayload(d) {
    const keep = ["title", "kind", "color", "desc", "does", "removedBy", "immune", "notes", "bleedLevels", "bleedExamples", "amountLabel", "sources", "removed"], o = {};
    if (d.bleedExamples && d.bleedExamples.join("\n") === bleedRounds().map(([lv, l]) => `LVL ${lv}: ${l.join(", ")}`).join("\n")) d = { ...d, bleedExamples: [] };
    keep.forEach(k => { if (d[k] !== undefined) o[k] = d[k]; });
    o.sources = (o.sources || []).filter(s => s.name).map(s => { const x = { name: s.name, kind: s.kind || "other" }; if (s.note) x.note = s.note; ["amount", "tick", "length"].forEach(k => { if (s[k] !== undefined && s[k] !== "") x[k] = s[k]; }); return x; });
    return JSON.stringify(o);
  }
  function bindEffects() {
    const q = document.getElementById("effQ");
    if (q) q.oninput = () => { effView.q = q.value; const pos = q.selectionStart; keepScroll(render); const n = document.getElementById("effQ"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
    const saveBtn = document.getElementById("effSave");
    if (saveBtn) saveBtn.onclick = async () => { if (await effPut(EFF_ID, { desc: "", stats: { _PUBLIC: $("#effPub").checked ? "YES" : "NO" } }, "Saved.")) { renderTabs(); keepScroll(render); } };
    const on = (sel, fn) => screen.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b));
    on("[data-effkind]", b => { effView.kind = b.dataset.effkind; play("click"); keepScroll(render); });
    on("[data-efftoggle]", b => { if (effView.edit) return; const k = b.dataset.efftoggle; if (effView.closed.has(k)) effView.closed.delete(k); else effView.closed.add(k); play("click"); keepScroll(render); });
    screen.querySelectorAll("[data-effshut]").forEach(dt => dt.addEventListener("toggle", () => { if (dt.open) effView.shut.delete(dt.dataset.effshut); else effView.shut.add(dt.dataset.effshut); }));
    on("[data-effopen]", b => openEntry({ id: b.dataset.effopen }));
    on("[data-effedit]", b => { const e = effList().find(x => x.key === b.dataset.effedit); if (!e) return; effView.edit = { key: e.key, draft: JSON.parse(JSON.stringify(e)) }; effView.open = e.key; play("click"); keepScroll(render); });
    on("[data-effcancel]", () => { if (effView.edit.isNew) delete overrides[EFF_PRE + effView.edit.key]; effView.edit = null; play("back"); keepScroll(render); });
    on("[data-effsadd]", () => { effReadDraft(); effView.edit.draft.sources = [...(effView.edit.draft.sources || []), { name: "", kind: "item" }]; keepScroll(render); });
    screen.querySelectorAll('[data-effs][data-f="name"]').forEach(el => el.onchange = () => { effReadDraft(); const d = effView.edit.draft, src = d.sources[+el.dataset.effs], cur = effList().find(x => x.key === effView.edit.key);
      if (!src || !cur) return; const f = effLookup(src.name, cur); if (!f) return; let changed = false;
      ["amount", "tick", "length"].forEach(k => { if ((src[k] === undefined || src[k] === "") && f[k] != null) { src[k] = f[k]; changed = true; } }); if (f.kind && f.kind !== src.kind) { src.kind = f.kind; changed = true; }
      if (changed) { play("click"); keepScroll(render); } });
    on("[data-effsdel]", b => { effReadDraft(); effView.edit.draft.sources.splice(+b.dataset.effsdel, 1); keepScroll(render); });
    on("[data-effsave]", async () => { effReadDraft(); const d = effView.edit.draft; if (!d.title) { toast("Give it a name."); play("warn"); return; }
      const body = effPayload(d); if (body.length > 7900) { toast("That's too long to save. Trim some text or sources."); play("warn"); return; }
      if (await effPut(EFF_PRE + effView.edit.key, { desc: body }, "Effect saved.")) { effView.edit = null; keepScroll(render); } });
    on("[data-effhide]", async () => { effReadDraft(); const d = effView.edit.draft; d.removed = !d.removed;
      if (await effPut(EFF_PRE + effView.edit.key, { desc: effPayload(d) }, d.removed ? "Hidden from visitors." : "Shown again.")) { effView.edit = null; keepScroll(render); } });
    on("[data-effreset]", async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "SURE?"; play("warn"); return; }
      if (await effDel(EFF_PRE + effView.edit.key, "Back to the original.")) { effView.edit = null; keepScroll(render); } });
    on("[data-effsrm]", async b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "REMOVE?"; play("warn"); return; }
      const [key, i] = b.dataset.effsrm.split("|"), e = effList().find(x => x.key === key); if (!e) return;
      const d = JSON.parse(JSON.stringify(e)); d.sources.splice(+i, 1);
      if (await effPut(EFF_PRE + key, { desc: effPayload(d) }, "Removed.")) keepScroll(render); });
    on("[data-effnew]", () => { const key = "new-" + Date.now().toString(36); effView.edit = { key, isNew: true, draft: { title: "", kind: "debuff", color: "#ffffff", desc: "", does: [], removedBy: [], immune: [], notes: [], sources: [], amountLabel: "" } };
      effView.open = key; effView.kind = "all"; effView.q = "";
      overrides[EFF_PRE + key] = { desc: JSON.stringify({ title: "NEW EFFECT", kind: "debuff", color: "#ffffff", sources: [] }) }; play("click"); keepScroll(render); });
  }
  const MAP_ID = "d|@map|main";
  const mapCfg = () => { const o = overrides[MAP_ID] || {}; return { img: typeof o.desc === "string" ? o.desc.trim() : "", pub: !!(o.stats && o.stats._PUBLIC === "YES") }; };
  function mapVisible() { try { return amAdmin() || (mapCfg().pub && !!mapCfg().img); } catch { return false; } }
  const mapPins = () => Object.entries(overrides).filter(([id]) => id.startsWith("d|@pin|")).map(([id, o]) => { const st = o.stats || {}; return { id, x: +st._X || 0, y: +st._Y || 0, label: st._LABEL || "", entry: st._ENTRY || "", color: okColor(st._COLOR) || "#ffd23f", note: o.desc || "" }; });
  const mapView = { z: 1, x: 0, y: 0, sel: "", edit: null, placing: false, q: "" };
  function renderMap() {
    if (!mapVisible()) { ui.tab = "tools"; renderTabs(); render(); return; }
    const cfg = mapCfg(), admin = amAdmin(), pins = mapPins(), sel = pins.find(p => p.id === mapView.sel);
    const ed = mapView.edit;
    const setup = admin ? `<div class="dbox"><div class="dhead">Map settings<span class="hright dim">admins only</span></div><div class="dform">
        <label>MAP PICTURE LINK <input id="mapImg" value="${esc(cfg.img)}" placeholder="https://… .png / .jpg / .webp"></label>
        <label class="chk"><input type="checkbox" id="mapPub"${cfg.pub ? " checked" : ""}> SHOW THE MAP TAB TO EVERYONE</label>
        <div class="btnrow"><button class="pbtn" id="mapSave">SAVE</button></div>
        <p class="dim">Only admins can see the MAP tab until you tick the box. Pins: press ADD PIN, then click the map.</p></div></div>` : "";
    if (!cfg.img) { screen.innerHTML = `<div class="results mappage">${setup}<div class="empty-cat"><b>NO MAP YET</b>${admin ? "Paste a picture link above." : ""}</div></div>`; bindMap(); return; }
    const list = pins.filter(p => !mapView.q || (p.label + " " + p.note).toLowerCase().includes(mapView.q.toLowerCase())).sort((a, b) => collator.compare(a.label, b.label));
    const ent = sel && sel.entry ? byId.get(sel.entry) : null;
    const pop = sel && !ed ? `<div class="mappop"><b style="color:${sel.color}">${esc(sel.label || "Pin")}</b>${sel.note ? `<p>${esc(sel.note).replace(/\n/g, "<br>")}</p>` : ""}
        <div class="btnrow">${ent ? `<button class="mini-btn" data-mapopen="${esc(ent.id)}">OPEN ${esc(ent.name.toUpperCase())}</button>` : ""}${admin ? `<button class="mini-btn" data-mapedit="${esc(sel.id)}">EDIT</button>` : ""}<button class="mini-btn" data-mapclose>CLOSE</button></div></div>` : "";
    const form = ed ? `<div class="mappop mapform"><b>${ed.id ? "EDIT PIN" : "NEW PIN"}</b>
        <label>NAME <input id="pinLabel" maxlength="100" value="${esc(ed.label || "")}"></label>
        <label>LINKS TO ENTRY</label>${pickerHTML("mappin", { label: "Entry", placeholder: ed.entry && byId.get(ed.entry) ? `${byId.get(ed.entry).name}  (type to change)` : "Optional: type an entry name…", onPick: v => { mapView.edit.entry = v; mapView.edit.label = (document.getElementById("pinLabel") || {}).value || mapView.edit.label; mapView.edit.note = (document.getElementById("pinNote") || {}).value ?? mapView.edit.note; if (!mapView.edit.label && byId.get(v)) mapView.edit.label = byId.get(v).name; keepScroll(render); },
          items: [{ v: "", label: "None", group: "" }, ...entries.filter(x => !x.unknown).map(x => ({ v: x.id, label: x.name, group: x.section === "docs" ? "DOCUMENTS" : x.section === "bio" ? "BIOGRAPHY" : x.group }))] })}
        <label>COLOUR <input type="color" id="pinColor" value="${esc(ed.color || "#ffd23f")}"></label>
        <label>NOTE <textarea id="pinNote" rows="3" maxlength="2000">${esc(ed.note || "")}</textarea></label>
        <div class="btnrow"><button class="pbtn" id="pinSave">SAVE PIN</button>${ed.id ? '<button class="pbtn danger" id="pinDel">DELETE</button>' : ""}<button class="pbtn" data-mapclose>CANCEL</button></div></div>` : "";
    screen.innerHTML = `<div class="results mappage">
      <div class="maptools"><button class="mini-btn" data-mapzoom="1.4" title="Zoom in">+</button><button class="mini-btn" data-mapzoom="0.7" title="Zoom out">−</button><button class="mini-btn" data-mapzoom="0" title="Reset">RESET</button>${admin ? `<button class="mini-btn${mapView.placing ? " on" : ""}" data-mapplace>${mapView.placing ? "CLICK THE MAP…" : "ADD PIN"}</button>` : ""}<span class="dim">Drag to move · scroll to zoom</span></div>
      <div class="mapwrap"><div class="mapview${mapView.placing ? " placing" : ""}" id="mapView"><div class="mapinner" id="mapInner" style="transform:translate(${mapView.x}px,${mapView.y}px) scale(${mapView.z})"><img src="${esc(cfg.img)}" alt="Map" draggable="false">
        ${pins.map(p => `<button class="mappin${p.id === mapView.sel ? " on" : ""}" data-pin="${esc(p.id)}" style="left:${p.x}%;top:${p.y}%;--pc:${p.color}" title="${esc(p.label)}"><i></i><span>${esc(p.label)}</span></button>`).join("")}
        ${ed && !ed.id ? `<span class="mappin ghost" style="left:${ed.x}%;top:${ed.y}%;--pc:${esc(ed.color || "#ffd23f")}"><i></i></span>` : ""}</div></div>${pop}${form}</div>
      ${pins.length ? `<div class="dbox"><div class="dhead">Pins <span class="hright"><input class="mapq" id="mapQ" placeholder="Find a pin…" value="${esc(mapView.q)}"></span></div><div class="maplist">${list.map(p => `<button class="mini-btn" data-pin="${esc(p.id)}"><i style="background:${p.color}"></i>${esc(p.label || "Pin")}</button>`).join("") || '<span class="dim">No pins match.</span>'}</div></div>` : ""}
      ${setup}</div>`;
    bindMap();
  }
  function bindMap() {
    bindMapForms();
    const v = $("#mapView"), inner = $("#mapInner"); if (!v || !inner) return;
    const apply = () => { inner.style.transform = `translate(${mapView.x}px,${mapView.y}px) scale(${mapView.z})`; inner.style.setProperty("--iz", 1 / mapView.z); };
    apply();
    const img = inner.querySelector("img");
    const fit = () => { if (!img.naturalWidth) return; const k = Math.min(v.clientWidth / img.naturalWidth, v.clientHeight / img.naturalHeight); mapView.z = k; mapView.x = (v.clientWidth - img.naturalWidth * k) / 2; mapView.y = (v.clientHeight - img.naturalHeight * k) / 2; apply(); mapView.fitted = true; };
    mapView.fitFn = fit;
    if (!mapView.fitted) { if (img.complete && img.naturalWidth) fit(); else img.addEventListener("load", fit, { once: true }); }
    const zoomAt = (f, cx, cy) => { const z = Math.max(0.05, Math.min(12, mapView.z * f)); const k = z / mapView.z; mapView.x = cx - (cx - mapView.x) * k; mapView.y = cy - (cy - mapView.y) * k; mapView.z = z; apply(); };
    v.addEventListener("wheel", ev => { ev.preventDefault(); const r = v.getBoundingClientRect(); zoomAt(ev.deltaY < 0 ? 1.15 : 1 / 1.15, ev.clientX - r.left, ev.clientY - r.top); }, { passive: false });
    const pts = new Map(); let moved = false, start = null, pinch = null;
    v.addEventListener("pointerdown", ev => { if (ev.target.closest(".mappin")) return; v.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, [ev.clientX, ev.clientY]); moved = false; start = [ev.clientX, ev.clientY, mapView.x, mapView.y];
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: mapView.z }; } });
    v.addEventListener("pointermove", ev => { if (!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()], r = v.getBoundingClientRect(), d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt(pinch.z * d / pinch.d / mapView.z, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); moved = true; return; }
      if (start && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) > 4) moved = true;
      if (moved && start && pts.size === 1) { mapView.x = start[2] + ev.clientX - start[0]; mapView.y = start[3] + ev.clientY - start[1]; apply(); } });
    const up = ev => { if (!pts.has(ev.pointerId)) return; pts.delete(ev.pointerId); if (pts.size < 2) pinch = null;
      if (!moved && pts.size === 0 && mapView.placing) { const r = inner.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width * 100, y = (ev.clientY - r.top) / r.height * 100;
        if (x >= 0 && x <= 100 && y >= 0 && y <= 100) { mapView.placing = false; mapView.sel = ""; mapView.edit = { x: +x.toFixed(2), y: +y.toFixed(2), label: "", entry: "", color: "#ffd23f", note: "" }; play("click"); render(); } }
      if (pts.size === 0) start = null; };
    v.addEventListener("pointerup", up); v.addEventListener("pointercancel", up);
    const q = $("#mapQ"); if (q) q.oninput = () => { mapView.q = q.value; const l = screen.querySelector(".maplist"); if (!l) return; const pins = mapPins().filter(p => !mapView.q || (p.label + " " + p.note).toLowerCase().includes(mapView.q.toLowerCase())).sort((a, b) => collator.compare(a.label, b.label)); l.innerHTML = pins.map(p => `<button class="mini-btn" data-pin="${esc(p.id)}"><i style="background:${p.color}"></i>${esc(p.label || "Pin")}</button>`).join("") || '<span class="dim">No pins match.</span>'; };
  }
  function bindMapForms() {
    const put = async (id, data, msg) => { const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(id), { data, what: "map" }).catch(() => [0, {}]);
      if (st !== 200) { toast(r.error || "Couldn't save."); play("warn"); return false; }
      overrides[id] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; save("pda-overrides-v1", overrides); play("confirm"); toast(msg); return true; };
    const on = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
    on("mapSave", async () => { const img = $("#mapImg").value.trim(); if (img && !/^https:\/\/\S+$/i.test(img)) { toast("Use an https:// picture link."); play("warn"); return; }
      if (await put(MAP_ID, { desc: img, stats: { _PUBLIC: $("#mapPub").checked ? "YES" : "NO" } }, "Map saved.")) { mapView.fitted = false; renderTabs(); keepScroll(render); } });
    on("pinSave", async () => { const ed = mapView.edit; if (!ed) return;
      const label = $("#pinLabel").value.trim(), note = $("#pinNote").value.trim(), color = $("#pinColor").value;
      if (!label && !ed.entry) { toast("Give the pin a name."); play("warn"); return; }
      const id = ed.id || "d|@pin|" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const p0 = ed.id ? mapPins().find(p => p.id === ed.id) : null;
      if (await put(id, { desc: note, stats: { _X: String(p0 ? p0.x : ed.x), _Y: String(p0 ? p0.y : ed.y), _LABEL: label || (byId.get(ed.entry) || {}).name || "Pin", _ENTRY: ed.entry || "", _COLOR: color } }, "Pin saved.")) { mapView.edit = null; mapView.sel = id; keepScroll(render); } });
    on("pinDel", async () => { const ed = mapView.edit; if (!ed || !ed.id) return; const b = $("#pinDel"); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "SURE?"; play("warn"); return; }
      const [st] = await api("DELETE", "/api/admin/overrides/" + encodeURIComponent(ed.id)).catch(() => [0]); if (st !== 200) { toast("Couldn't delete it."); play("warn"); return; }
      delete overrides[ed.id]; save("pda-overrides-v1", overrides); mapView.edit = null; mapView.sel = ""; play("deselect"); toast("Pin deleted."); keepScroll(render); });
  }
  document.addEventListener("click", ev => {
    if (ui.tab !== "map") return;
    const t = ev.target;
    const z = t.closest("[data-mapzoom]"); if (z) { const v = $("#mapView"), f = +z.dataset.mapzoom; if (!f) { if (mapView.fitFn) { mapView.fitFn(); play("click"); return; } mapView.z = 1; mapView.x = mapView.y = 0; } else { const k = Math.max(0.05, Math.min(12, mapView.z * f)) / mapView.z, cx = v.clientWidth / 2, cy = v.clientHeight / 2; mapView.x = cx - (cx - mapView.x) * k; mapView.y = cy - (cy - mapView.y) * k; mapView.z *= k; } const i = $("#mapInner"); if (i) { i.style.transform = `translate(${mapView.x}px,${mapView.y}px) scale(${mapView.z})`; i.style.setProperty("--iz", 1 / mapView.z); } play("click"); return; }
    if (t.closest("[data-mapplace]")) { mapView.placing = !mapView.placing; mapView.edit = null; play("click"); keepScroll(render); return; }
    const pin = t.closest("[data-pin]"); if (pin) { mapView.sel = mapView.sel === pin.dataset.pin && pin.closest(".mapview") ? "" : pin.dataset.pin; mapView.edit = null; play("click");
      if (!pin.closest(".mapview")) { const p = mapPins().find(x => x.id === mapView.sel), v = $("#mapView"), i = $("#mapInner"); if (p && v && i) { const w = i.offsetWidth, h = i.offsetHeight; mapView.x = v.clientWidth / 2 - p.x / 100 * w * mapView.z; mapView.y = v.clientHeight / 2 - p.y / 100 * h * mapView.z; } }
      keepScroll(render); return; }
    const ed = t.closest("[data-mapedit]"); if (ed) { const p = mapPins().find(x => x.id === ed.dataset.mapedit); if (p) mapView.edit = { ...p }; play("click"); keepScroll(render); return; }
    if (t.closest("[data-mapclose]")) { mapView.sel = ""; mapView.edit = null; mapView.placing = false; play("back"); keepScroll(render); return; }
    const op = t.closest("[data-mapopen]"); if (op) { openEntry({ id: op.dataset.mapopen }); return; }
  });

  const MANUAL_ID = "d|@manual|text";
  const MANUAL_DEFAULT = `== GUIDE ==
# Mark something found
Press the star on it. Shift + star marks a range.
# Mark a lot at once
Click a TIER bar or the tab you're on, or double-click a category.
# Undo
Ctrl+Z, or UNDO on the message at the bottom.
# See what's missing
MISSING next to search, or the CHECKLIST tab.
# Stats
Click an entry. Cards with variants count as one find.
# Search
Names or stats, like "9x19mm" or "tier 5". ENTER marks the top result.
# Keep going
FOUND + NEXT (N) marks and opens the next missing one. NEXT MISSING (M) skips.
# Compare weapons
COMPARE + on up to 3 weapons, then VIEW.
# Share
LINK copies a link to a page. CLOUD has a link to your whole PDA.
# Don't lose progress
It's saved in this browser only. Back it up in CLOUD.
# Send info
SUBMIT, or FIX? on any page. No account needed.
== KEYS ==
- ARROWS - MOVE
- SPACE - MARK
- ENTER - OPEN
- CTRL + Z - UNDO
- / - SEARCH
- ESC - BACK
== ABOUT ==
Fan-made. Not affiliated with the game. ??? means the name isn't known yet.
Built with AI (Claude).`;
  const manualText = () => { const o = overrides[MANUAL_ID]; return o && typeof o.desc === "string" && o.desc.trim() ? o.desc : MANUAL_DEFAULT; };
  const manLinks = s => {
    const re = /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)])/g;
    let out = "", i = 0, m;
    while ((m = re.exec(s))) {
      const url = m[2] || m[3];
      out += esc(s.slice(i, m.index)) + `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(m[1] || url)}</a>`;
      i = re.lastIndex;
    }
    return out + esc(s.slice(i));
  };
  const manualHTML = (t, extra = "") => {
    const secs = []; let sec = null, card = null;
    t.split("\n").map(l => l.trim()).filter(Boolean).forEach(l => {
      let m;
      if ((m = l.match(/^==\s*(.+?)\s*==$/))) { sec = { t: m[1], intro: [], cards: [], keys: [] }; secs.push(sec); card = null; return; }
      if (!sec) { sec = { t: "", intro: [], cards: [], keys: [] }; secs.push(sec); }
      if ((m = l.match(/^#\s*(.+)$/))) { card = { h: m[1], ps: [] }; sec.cards.push(card); return; }
      if ((m = l.match(/^-\s+(.+)$/))) { const k = m[1].match(/^(.+?)\s+-\s+(.+)$/); sec.keys.push(k ? [k[1], k[2]] : [m[1], ""]); return; }
      (card ? card.ps : sec.intro).push(l);
    });
    for (const x of [...secs]) { const k = x.cards.findIndex(c => /credit/i.test(c.h)); if (k < 0) continue; const [c] = x.cards.splice(k, 1); secs.unshift({ t: c.h, cred: true, intro: c.ps, cards: [], keys: [] }); break; }
    const nav = secs.filter(x => x.t).length > 1 || extra ? `<div class="mannav">${secs.map((x, i) => x.t ? `<button class="mini-btn" data-manjump="${i}">${manLinks(x.t)}</button>` : "").join("")}${extra}</div>` : "";
    return nav + secs.map((x, i) => `${x.t ? `<h3 id="man-${i}">${manLinks(x.t)}</h3>` : ""}
      ${x.intro.length ? `<div class="${x.cred ? "mancred" : "manintro"}">${x.intro.map(p => `<p>${manLinks(p)}</p>`).join("")}</div>` : ""}
      ${x.cards.length ? `<div class="ccards">${x.cards.map(c => `<div class="ccard"><div class="cct">${manLinks(c.h)}</div>${c.ps.map(p => `<p>${manLinks(p)}</p>`).join("")}</div>`).join("")}</div>` : ""}
      ${x.keys.length ? `<div class="mankeys">${x.keys.map(([k, v]) => `<div class="mkey"><kbd>${manLinks(k)}</kbd><span>${manLinks(v)}</span></div>`).join("")}</div>` : ""}`).join("");
  };
  function renderManual() {
    if (adm.edit && adm.edit.manual && amAdmin()) {
      screen.innerHTML = `<div class="results manedpage">${manualEditorHTML()}</div>`;
      bindManualEditor();
      const c = $("#admCancel"); if (c) c.onclick = () => { adm.edit = null; play("back"); render(); };
      return;
    }
    const edit = amAdmin() ? '<button class="mini-btn go manedbtn" data-admmanual>&#9998;&#xFE0E; EDIT THIS PAGE</button>' : "";
    screen.innerHTML = `<div class="settings cloud2 manual2">${manualHTML(manualText(), edit)}</div>`;
    screen.querySelectorAll("[data-manjump]").forEach(b => b.onclick = () => { const h = $("#man-" + b.dataset.manjump); if (h) { play("click"); h.scrollIntoView({ behavior: "smooth", block: "start" }); } });
  }
  function bindManualEditor() {
    const on = (id, fn) => { const el = $("#" + id); if (el) el.onclick = fn; };
    { const mt = $("#manText"); if (mt) mt.oninput = () => { adm.edit.text = mt.value; const pv = screen.querySelector(".manprev"); if (pv) pv.innerHTML = manualHTML(mt.value); }; }
    on("manGo", async () => {
      const text = $("#manText").value.trim(); if (!text) { toast("Write something first."); play("warn"); return; }
      const [st, r] = await api("PUT", "/api/admin/overrides/" + encodeURIComponent(MANUAL_ID), { data: { desc: text }, what: "manual" }).catch(() => [0, {}]);
      if (st !== 200) { toast(r.error || "Couldn't save."); play("warn"); return; }
      overrides[MANUAL_ID] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; save("pda-overrides-v1", overrides);
      adm.edit = null; play("confirm"); toast("Information page updated."); keepScroll(render);
    });
    on("manReset", async () => {
      const [st] = await api("DELETE", "/api/admin/overrides/" + encodeURIComponent(MANUAL_ID)).catch(() => [0]);
      if (st !== 200) { toast("Couldn't reset it."); play("warn"); return; }
      delete overrides[MANUAL_ID]; save("pda-overrides-v1", overrides); adm.edit = null; play("deselect"); toast("Information page is back to the default."); keepScroll(render);
    });
  }
  function manualEditorHTML() {
    const t = adm.edit.text != null ? adm.edit.text : manualText();
    return `<div class="dbox admedit"><div class="dhead">Information page</div><div class="dform">
      <p class="dim">== TITLE == makes a section. # Heading makes a heading. - TEXT makes a key line. Anything else is a paragraph. [words](https://link) makes a link.</p>
      <label>TEXT<textarea id="manText" rows="18" maxlength="8000">${esc(t)}</textarea></label>
      <div class="btnrow"><button class="pbtn" id="manGo">PUBLISH</button>${overrides[MANUAL_ID] ? '<button class="pbtn danger" id="manReset">BACK TO DEFAULT</button>' : ""}<button class="pbtn" id="admCancel">CANCEL</button></div>
      <h4 class="admh4">PREVIEW</h4><div class="settings cloud2 manual2 manprev">${manualHTML(t)}</div>
    </div></div>`;
  }


  let admForm = false;
  function renderSettings() {
    const sw = (key, text) => `
      <div class="srow"><div class="onoff">
        <button class="on" data-set="${key}" data-val="1" aria-pressed="${!!settings[key]}">ON</button>
        <button class="off" data-set="${key}" data-val="0" aria-pressed="${!settings[key]}">OFF</button>
      </div><span class="slbox"><span class="slbl">${text}</span></span></div>`;
    const note = t => `<div class="snote">${t}</div>`;
    screen.innerHTML = `
      <div class="settings">
        <h3>Sound</h3>
        ${note("Clicks and beeps copied from the game's PDA.")}
        ${sw("sound", "Sound effects?")}
        ${sw("hoverSound", "Play a sound when hovering over things?")}
        <div class="srow"><input type="range" id="vol" min="0" max="100" step="5" value="${settings.volume}" aria-label="Volume"><span class="slbox"><span class="slbl">Volume: <b id="volv">${settings.volume}</b>%</span></span></div>
        <h3>Display</h3>
        ${note("How locked entries and pages look.")}
        ${sw("lockedNames", "Show names on locked entries?")}
        ${sw("missingPics", "Show pictures of people you haven't found yet?")}
        ${sw("crt", "Old monitor (CRT) effect?")}
        ${sw("bootAnim", "Boot-up screen when the site opens?")}
        ${sw("pageAnim", "Slide between pages, like the in-game PDA?")}
        <div class="srow"><input type="range" id="tscale" min="80" max="140" step="10" value="${settings.textScale || 100}" aria-label="Text size"><span class="slbox"><span class="slbl">Text size: <b id="tscalev">${settings.textScale || 100}</b>%</span></span></div>
        ${sw("cbMode", "Colour-blind friendly marks?")}
        <div class="srow dim"></div>
        <h3>Checking off</h3>
        ${note("Safety nets for marking things.")}
        ${sw("confirmUnmark", "Ask before unmarking something?")}
        ${sw("kbMode", "Keyboard mode? (press ? for keys)")}
        <h3 id="otsec">Calculator: one-tap check</h3>
        <div class="snote otnote">Ammo marked won't cause the weapon to signify it can one tap.</div>
        <div class="srow otbar"><input id="otq" type="search" placeholder="Find ammo, e.g. POLEVA" aria-label="Find ammo"><span class="dim" id="otcount">${Object.keys(settings.otSkip || {}).length} left out</span><button class="pbtn" id="otclear">CLEAR ALL</button></div>
        <div class="otlist">${AMMO.groups.map((g, gi) => { const rows = ammoAll.filter(a => a.key.split(":")[0] === String(gi)); if (!rows.length) return ""; const n = rows.filter(a => (settings.otSkip || {})[a.key]).length;
          return `<details class="otgrp" data-otg="${gi}"><summary>${esc(g.caliber)}<span class="otn">${n ? n + " off" : ""}</span></summary><div class="otrows"><span class="otall"><button class="mini-btn" data-otall="1">TICK ALL</button><button class="mini-btn" data-otall="0">UNTICK ALL</button></span>${rows.map(a => `<label class="chk" data-otname="${esc(a.name.toLowerCase())}"><input type="checkbox" data-otkey="${esc(a.key)}"${(settings.otSkip || {})[a.key] ? " checked" : ""}> ${esc(a.name)}</label>`).join("")}</div></details>`; }).join("")}</div>
        <h3>App</h3>
        ${note("Works offline in its own window.")}
        <div class="srow">${isStandalone() ? '<span class="dim">You\'re using the installed app.</span>' : `<button class="pbtn" data-install>INSTALL AS AN APP</button><span class="dim">${installEvt ? "Your browser supports one-click install." : isIOS ? "On iPhone/iPad: Safari → Share → Add to Home Screen." : "Or use your browser's menu: Add to Home screen."}</span>`}</div>
        ${API ? `<h3>Admin</h3>${adminSess ? `<div class="srow"><span>Signed in as admin <b>${esc(adminSess.name)}</b>.</span><button class="pbtn" id="admOut">SIGN OUT</button></div>`
          : admForm ? `<form id="admLogin" class="accform" autocomplete="on">
            <input id="admName" name="username" autocomplete="username" placeholder="username" maxlength="40">
            <input id="admPass" name="password" type="password" autocomplete="current-password" placeholder="password">
            <div class="btnrow"><button class="pbtn" type="submit">SIGN IN</button><button class="pbtn" type="button" id="admFormX">CANCEL</button><span class="msg" id="admMsg"></span></div></form>`
            : `<div class="srow"><button class="pbtn" id="admOpen">ADMIN SIGN-IN</button><span class="dim">For the people who run this site. Signing in shows the ADMIN tab.</span></div>`}` : ""}
        <h3>Data</h3>
        ${note("Saved in this browser only. Clearing browser data deletes it.")}
        <div class="srow"><button class="pbtn" id="bkNow">DOWNLOAD BACKUP</button><span class="dim">${sinceBackup ? `${sinceBackup} change${sinceBackup === 1 ? "" : "s"} since your last backup.` : "Backed up."} Upload it again in CLOUD.</span></div>
        <div class="srow"><button class="pbtn danger" id="reset">RESET ALL PROGRESS</button><span id="rmsg" style="font-size:13px;color:#aaa"></span></div>
      </div>`;
    const ao2 = $("#admOpen"); if (ao2) ao2.onclick = () => { admForm = true; play("click"); keepScroll(render); const n = $("#admName"); if (n) n.focus(); };
    const ax = $("#admFormX"); if (ax) ax.onclick = () => { admForm = false; play("back"); keepScroll(render); };
    const al = $("#admLogin");
    if (al) al.onsubmit = async ev => {
      ev.preventDefault(); const msg = $("#admMsg"); msg.textContent = "Signing in…";
      try {
        const [st, r] = await api("POST", "/api/admin/login", { name: $("#admName").value.trim(), password: $("#admPass").value });
        if (st !== 200) { msg.textContent = r.error || "Couldn't sign in."; play("warn"); return; }
        adminSess = { name: r.name, token: r.token }; save(KEY_ADMIN, adminSess); admForm = false; play("confirm");
        await checkAdmin(); ui.tab = "admin"; persistUI(); renderTabs(); render(); toast(`Signed in as admin ${r.name}.`);
      } catch { msg.textContent = "Couldn't reach the server."; play("warn"); }
    };
    const ao = $("#admOut");
    if (ao) ao.onclick = async () => { play("back"); try { await api("POST", "/api/logout"); } catch {} adminSess = null; save(KEY_ADMIN, null); setAdmin(false); toast("Signed out."); keepScroll(render); };
    $("#bkNow").onclick = () => { play("click"); doExport(); toast("Backup downloaded."); backupNag(); keepScroll(render); };
    document.querySelectorAll(".settings input[type=range]").forEach(r => { const f = () => r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%"); f(); r.addEventListener("input", f); });
    const otUpd = () => { const sk = settings.otSkip || {}; $("#otcount").textContent = Object.keys(sk).length + " left out"; screen.querySelectorAll(".otgrp").forEach(g => { const n = [...g.querySelectorAll("[data-otkey]")].filter(c => c.checked).length; g.querySelector(".otn").textContent = n ? n + " off" : ""; }); };
    screen.querySelectorAll("[data-otkey]").forEach(c => c.onchange = () => { const sk = settings.otSkip = { ...(settings.otSkip || {}) }; if (c.checked) sk[c.dataset.otkey] = true; else delete sk[c.dataset.otkey]; save(KEY_SET, settings); play("click"); otUpd(); });
    { const q = $("#otq"); if (q) q.oninput = () => { const v = q.value.trim().toLowerCase(); screen.querySelectorAll(".otgrp").forEach(g => { let any = false; const cal = g.querySelector("summary").textContent.toLowerCase(); g.querySelectorAll("[data-otname]").forEach(l => { const ok = !v || l.dataset.otname.includes(v) || cal.includes(v); l.hidden = !ok; any = any || ok; }); g.hidden = !any; g.open = !!v && any; }); }; }
    screen.querySelectorAll("[data-otall]").forEach(b => b.onclick = () => { const on = b.dataset.otall === "1", sk = settings.otSkip = { ...(settings.otSkip || {}) }; b.closest(".otgrp").querySelectorAll("label:not([hidden]) [data-otkey]").forEach(c => { c.checked = on; if (on) sk[c.dataset.otkey] = true; else delete sk[c.dataset.otkey]; }); save(KEY_SET, settings); play("click"); otUpd(); });
    { const b = $("#otclear"); if (b) b.onclick = () => { settings.otSkip = {}; save(KEY_SET, settings); play("click"); screen.querySelectorAll("[data-otkey]").forEach(c => c.checked = false); otUpd(); }; }
    const ts = $("#tscale");
    ts.addEventListener("input", () => { settings.textScale = +ts.value; $("#tscalev").textContent = ts.value; save(KEY_SET, settings); applyScale(); });
    ts.addEventListener("change", () => play("click"));
    const vol = $("#vol");
    vol.addEventListener("input", () => { settings.volume = +vol.value; $("#volv").textContent = vol.value; save(KEY_SET, settings); });
    vol.addEventListener("change", () => play("click"));
    $("#reset").onclick = ev => {
      const b = ev.currentTarget;
      if (b.dataset.armed) {
        change(Object.keys(found), false, "reset all progress"); play("unmarked");
        b.textContent = "RESET ALL PROGRESS"; delete b.dataset.armed;
        $("#rmsg").textContent = "Progress cleared.";
      } else {
        play("warn");
        b.dataset.armed = "1"; b.textContent = "CLICK AGAIN TO CONFIRM";
        $("#rmsg").textContent = "This clears every checkmark. Download a backup first if you want one.";
      }
    };
  }

  const SCROLLERS = "#grid, .cards, .results, .erows, .manual, .settings, .cloud-body";
  function keepScroll(fn) {
    const sc = screen.querySelector(SCROLLERS);
    const y = sc ? sc.scrollTop : 0;
    const st = screen.querySelector(".subtabs"); const sx = st ? st.scrollLeft : 0;
    keeping = true; try { fn(); } finally { keeping = false; }
    const st2 = screen.querySelector(".subtabs"); if (st2) st2.scrollLeft = sx;
    const s2 = screen.querySelector(SCROLLERS);
    if (s2) s2.scrollTop = y;
  }

  let scrollTimer = 0;
  screen.addEventListener("scroll", ev => {
    const t = ev.target; if (!t.matches || !t.matches(SCROLLERS)) return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const vk = viewKey(); if (!vk) return;
      if (t.scrollTop > 0) ui.scroll[vk] = Math.round(t.scrollTop); else delete ui.scroll[vk];
      const ks = Object.keys(ui.scroll); if (ks.length > 40) delete ui.scroll[ks[0]];
      persistUI();
    }, 200);
  }, true);
  function flash(id) {
    const el = screen.querySelector(`[data-entry="${CSS.escape(id)}"]`);
    if (el) el.classList.add("flash");
  }
  const openDetail = (type, id) => { play("open"); imgIndex = 0; detail = { type, id }; render(); };

  function handleStar(star, shift) {
    const id = star.dataset.star;
    if (settings.confirmUnmark && !shift && isFound(id) && !viewOnly) {
      const nm = (byId.get(trackOf(id)) || byId.get(id) || {}).name || "this";
      play("warn");
      toast(`Unmark ${nm}?`, { action: () => doStar(id, false), actionLabel: "UNMARK", ms: 6000 });
      return;
    }
    doStar(id, shift);
  }
  function doStar(id, shift) {
    if (shift && lastStar && !detail) {
      const order = [...screen.querySelectorAll("[data-entry]")].map(el => trackOf(el.dataset.entry));
      const a = order.indexOf(trackOf(lastStar.id)), b = order.indexOf(trackOf(id));
      if (a >= 0 && b >= 0) {
        const ids = order.slice(Math.min(a, b), Math.max(a, b) + 1);
        if (change(ids, lastStar.on, "a shift-click range")) play(lastStar.on ? "marked" : "unmarked");
        keepScroll(render); return;
      }
    }
    const on = toggle(id);
    lastStar = { id, on };
    if (detail) { render(); return; }
    const focusedEntry = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.entry;
    keepScroll(render);
    flash(id);
    if (focusedEntry) { const el = screen.querySelector(`[data-entry="${CSS.escape(focusedEntry)}"]`); if (el) el.focus({ preventScroll: true }); }
  }

  screen.addEventListener("click", ev => {
    const t = ev.target;

    if (pendingTier && !t.closest("[data-tier-yes],[data-tier-no],[data-tier],[data-bio],[data-docs],[data-cat],[data-unlockall]")) { cancelTier(); }

    const star = t.closest("[data-star]");
    if (star) { ev.preventDefault(); ev.stopPropagation(); handleStar(star, ev.shiftKey); return; }

    if (t.closest(".zoomable")) { openLightbox(); return; }
    if (t.closest("[data-random]")) { randomMissing(); return; }
    const nxb = t.closest("[data-next]");
    if (nxb) { goNext(byId.get(nxb.dataset.next)); return; }
    const mn = t.closest("[data-marknext]");
    if (mn) { markAndNext(mn.dataset.marknext); return; }
    if (t.closest("[data-ladd]")) { const sel = screen.querySelector("[data-lpick]"); if (sel && sel.value) loadoutAdd(sel.value); else toast("Pick something first."); return; }
    { const b = t.closest("[data-lplus],[data-lminus],[data-lremove]");
      if (b) { const i = +(b.dataset.lplus ?? b.dataset.lminus ?? b.dataset.lremove), it = loadout.items[i]; if (!it) return;
        if (b.dataset.lplus != null) { it[1]++; play("marked"); }
        else if (b.dataset.lminus != null && it[1] > 1) { it[1]--; play("unmarked"); }
        else { loadout.items.splice(i, 1); play("unmarked"); }
        saveLoad(); keepScroll(render); return; } }
    { const b = t.closest("[data-lmark]");
      if (b) { const p = byId.get(b.dataset.lmark) || people.find(x => x.id === b.dataset.lmark); if (!p) return;
        const { fixed, random } = loadoutParts(p);
        if (random.length) { loadPick = p.id; play("click"); keepScroll(render); return; }
        if (change(fixed.map(x => x.id), true, `${p.name}'s gear`)) play("marked"); keepScroll(render); return; } }
    if (t.closest("[data-lmarkcancel]")) { loadPick = null; play("back"); keepScroll(render); return; }
    { const b = t.closest("[data-lmarkgo]");
      if (b) { const p = byId.get(b.dataset.lmarkgo) || people.find(x => x.id === b.dataset.lmarkgo); if (!p) return;
        const { fixed } = loadoutParts(p);
        const picked = [...screen.querySelectorAll("[data-lpickid]:checked:not(:disabled)")].map(c => c.dataset.lpickid);
        loadPick = null;
        if (change([...fixed.map(x => x.id), ...picked], true, `${p.name}'s gear`)) play("marked"); else { play("click"); toast("Nothing new to mark."); }
        keepScroll(render); return; } }
    { const pp = t.closest("[data-phoneprev]"); if (pp && amAdmin()) { const [w, h] = pp.dataset.phoneprev.split("x").map(Number); play("click"); phonePreview(w, h); return; } }
    { const bb = t.closest("[data-admboot]"); if (bb && amAdmin()) { runBoot({ force: true, hold: +bb.dataset.admboot }); return; } }
    { const row = t.closest("[data-dmgammo]"); if (row) { const v = row.dataset.dmgammo, isB = v.startsWith("b."); dmgSet(isB ? "b.ammo" : "ammo", isB ? v.slice(2) : v); persistUI(); play("click"); keepScroll(render); return; } }
    { const b = t.closest("[data-incgun]"); if (b) { incSet("gun", b.dataset.incgun); const st = incState(), p = people.find(x => x.id === st.npc), m = fireModes(byId.get(st.gun))[0], pool = m && !m.melee ? m.cals.flatMap(ammoFor) : []; const a = npcAmmoNames(p).map(n => findAmmo(pool, n)).find(Boolean); if (a) st.ammo = a.key; persistUI(); play("click"); keepScroll(render); return; } }
    { const b = t.closest("[data-incammo]"); if (b) { incSet("ammo", b.dataset.incammo); play("click"); keepScroll(render); return; } }
    { const b = t.closest("[data-incnosh]"); if (b) { const st = incState(), id = b.dataset.incnosh; st.noSh = st.noSh.includes(id) ? st.noSh.filter(x => x !== id) : [...st.noSh, id]; persistUI(); play("click"); keepScroll(render); return; } }
    { const b = t.closest("[data-incgeardel]"); if (b) { const st = incState(); st.gear = st.gear.filter((_, i) => i !== +b.dataset.incgeardel); persistUI(); play("unmarked"); keepScroll(render); return; } }
    { const b = t.closest("[data-incsetload]"); if (b) { const x = armorSets[+b.dataset.incsetload]; if (x) { const st = incState(); ["hp", "def", "sa", "sh", "ss"].forEach(k => { st[k] = String(x[k] == null ? INC_DEF[k] : x[k]); }); st.gear = (x.gear || []).filter(id => byId.has(id)); st.noSh = (x.noSh || []).slice(); st.fxDef = !!x.fxDef; st.fxSkin = !!x.fxSkin; st.skinAmt = x.skinAmt || ""; persistUI(); play("click"); keepScroll(render); } return; } }
    { const b = t.closest("[data-incsetdel]"); if (b) { const i = +b.dataset.incsetdel; if (armorSets[i]) { toast(`Deleted "${armorSets[i].name}".`); armorSets.splice(i, 1); save(KEY_ARMOR, armorSets); play("unmarked"); keepScroll(render); } return; } }
    if (t.closest("[data-incsetsave]")) { const st = incState(); const name = (($("#incSetName") || {}).value || "").trim().slice(0, 30); if (!name) { toast("Type a name for the set first."); play("warn"); return; } const x = { name, hp: st.hp, def: st.def, sa: st.sa, sh: st.sh, ss: st.ss, gear: st.gear.slice(), noSh: st.noSh.slice(), fxDef: !!st.fxDef, fxSkin: !!st.fxSkin, skinAmt: st.skinAmt || "" }; const i = armorSets.findIndex(y => y.name.toLowerCase() === name.toLowerCase()); if (i >= 0) armorSets[i] = x; else armorSets.push(x); save(KEY_ARMOR, armorSets); play("confirm"); toast("Saved."); keepScroll(render); return; }
    if (t.closest("[data-incclear]")) { const st = incState(); Object.assign(st, { def: "0", sa: "0", sh: "0", ss: "0", gear: [], noSh: [], fxDef: false, fxSkin: false }); persistUI(); play("back"); keepScroll(render); return; }
    if (t.closest("[data-dmgpre]")) { const d = ui.dmg = dmgState(); d.pre = !d.pre; persistUI(); play(d.pre ? "click" : "back"); keepScroll(render); return; }
    if (t.closest("[data-dmgvs]")) { const d = ui.dmg = dmgState(); d.vs = !d.vs; if (d.vs && !d.b.gun && !d.b.ammo) d.b = { ...d.b, gun: d.gun, mode: d.mode, str: d.str }; persistUI(); play(d.vs ? "click" : "back"); keepScroll(render); return; }
    if (t.closest("[data-dmgswap]")) { const d = ui.dmg = dmgState(); const keys = Object.keys(ATK_DEF), a = {}; keys.forEach(k => { a[k] = d[k]; d[k] = d.b[k]; }); d.b = a; persistUI(); play("switch"); keepScroll(render); return; }
    if (t.closest("[data-dmgshare]")) { const url = dmgLink(); play("click"); (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast("Link to this calculation copied.")).catch(() => toast(url, { ms: 12000 })); return; }
    if (t.closest("[data-otset]")) { detail = null; ui.tab = "settings"; persistUI(); play("click"); renderTabs(); render(); requestAnimationFrame(() => { const el = $("#otsec"); if (el) { el.scrollIntoView({ block: "start" }); const q = $("#otq"); if (q) q.focus({ preventScroll: true }); } }); return; }
    { const b = t.closest("[data-dmgcalc]"); if (b) { const d = ui.dmg = dmgState(); d.gun = b.dataset.dmgcalc; d.mode = 0; d.ammo = ""; d.hits = ""; detail = null; ui.tab = "damage"; persistUI(); play("click"); renderTabs(); render(); return; } }
    { const b = t.closest("[data-cnt]"); if (b) { const id = b.dataset.cntid; setCount(id, countOf1(id) + +b.dataset.cnt); play("click"); keepScroll(render); return; } }
    if (t.closest("[data-admback]")) { adm.edit = null; adm.ann = null; play("back"); keepScroll(render); return; }
    { const b = t.closest("[data-admpage]"); if (b) { adm.page = b.dataset.admpage; adm.edit = null; adm.ann = null; adm.status = adm.page === "history" ? "history" : (adm.status === "history" ? "new" : adm.status); adm.rows = null; adm.changes = null; adm.blocks = null; adm.msg = ""; play("click"); render(); screen.scrollTop = 0; return; } }
    { const b = t.closest("[data-admtab]"); if (b) { adm.status = b.dataset.admtab; adm.rows = null; adm.changes = null; adm.blocks = null; play("click"); render(); return; } }
    if (t.closest("[data-admreload]")) { play("click"); admStats = null; adm.setup = undefined; adm.ammoCheck = undefined; adm.rows = null; adm.changes = null; adm.blocks = null; loadOverrides(); render(); toast("Reloaded."); return; }
    if (t.closest("[data-admnew]")) { adm.edit = { sub: null, entry: null }; play("click"); keepScroll(render); return; }
    { const b = t.closest("[data-admedit]"); if (b) { adm.edit = { sub: b.dataset.admedit ? +b.dataset.admedit : null, entry: b.dataset.admentry || null, img: b.dataset.admimg || "" }; play("click"); render(); const sc = screen.querySelector(".results"); if (sc) sc.scrollTop = 0; return; } }
    { const b = t.closest("[data-admaddnew]"); if (b) { const sub = b.dataset.admaddnew ? +b.dataset.admaddnew : null; const row = sub && (adm.rows || []).find(x => x.id === sub);
        adm.edit = { sub, add: { section: "tools", name: b.dataset.admname || "", img: row && isImgLink(row.link) ? row.link : "", stats: row && row.kind === "Stats" ? row.text : "", desc: row && row.kind === "Description" ? row.text : "" } };
        play("click"); render(); const sc = screen.querySelector(".results"); if (sc) sc.scrollTop = 0; return; } }
    if (t.closest("[data-subsall]")) { subsAll = !subsAll; play("click"); keepScroll(render); return; }
    { const b = t.closest("[data-admst]"); if (b) { saveSub(b.dataset.admid, b.dataset.admst); return; } }
    { const b = t.closest("[data-admnotesave]"); if (b) { const r = (adm.rows || []).find(x => String(x.id) === b.dataset.admnotesave); if (r) saveSub(r.id, r.status, true); return; } }
    { const b = t.closest("[data-admammo]"); if (b) { adm.edit = { ammo: b.dataset.admammo || null }; play("click"); render(); const sc = screen.querySelector(".results"); if (sc) sc.scrollTop = 0; return; } }
    if (t.closest("[data-admsheetgo]")) { sheetApply(); return; }
    if (t.closest("[data-admammoadd]")) { adm.edit = { ammo: "" }; play("click"); render(); const sc = screen.querySelector(".results"); if (sc) sc.scrollTop = 0; return; }
    if (t.closest("[data-admmanual]") && amAdmin()) { adm.edit = { manual: true }; if (ui.tab !== "manual") ui.tab = "admin"; detail = null; persistUI(); play("click"); renderTabs(); render(); const sc = screen.querySelector(".results"); if (sc) sc.scrollTop = 0; return; }
    if (t.closest("[data-admcats]")) { adm.edit = { cats: {} }; play("click"); render(); const sc = screen.querySelector(".results"); if (sc) sc.scrollTop = 0; return; }
    { const b = t.closest("[data-admcatdel]"); if (b) { if (!+b.dataset.admcatn && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = "SURE?"; play("warn"); return; } catDelete(b.dataset.admcatdel, +b.dataset.admcatn); return; } }
    if (t.closest("[data-admnotice]")) { adm.edit = { notice: true }; play("click"); render(); const sc = screen.querySelector(".results"); if (sc) sc.scrollTop = 0; return; }
    { const z = t.closest("[data-admsitezip]"); if (z) { play("click"); siteZip(z); return; } }
    if (t.closest("[data-admbackup]")) { play("click"); const blob = new Blob([JSON.stringify({ app: "onc-pda-tracker", kind: "published-info", at: new Date().toISOString(), overrides }, null, 1)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `pda-published-info-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); return; }
    if (t.closest("[data-admann]")) { adm.ann = { update: "", msg: "" }; play("click"); keepScroll(render); return; }
    if (t.closest("[data-admimgadd]")) { const box = $("#admImgs"); if (box) { box.insertAdjacentHTML("beforeend", imgRowHTML("")); play("click"); } return; }
    { const b = t.closest("[data-admimgdel]"); if (b) { const it = b.closest(".imgitem"); const box = $("#admImgs"); if (box && box.children.length > 1) it.remove(); else { const i = it.querySelector("input"); i.value = ""; const pv = it.querySelector("img"); pv.hidden = true; } play("unmarked"); return; } }
    { const b = t.closest("[data-admundo]"); if (b) {
        if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = "SURE?"; play("warn"); return; }
        api("POST", `/api/admin/changes/${b.dataset.admundo}/undo`).then(([st, r]) => {
          if (st !== 200) { toast(r.error || "Couldn't undo."); play("warn"); return; }
          const wasAdd = !!(overrides[r.entry] && overrides[r.entry].add), nowAdd = !!(r.data && r.data.add);
          if (r.data) overrides[r.entry] = { ...r.data, updated: Math.floor(Date.now() / 1000) }; else delete overrides[r.entry];
          save("pda-overrides-v1", overrides);
          if (wasAdd !== nowAdd) { location.reload(); return; }
          applyOverrides(overrides); play("confirm"); toast(`Undone: ${entryName(r.entry)} is back to how it was.`); adm.changes = null; keepScroll(render);
        }); return; } }
    { const b = t.closest("[data-admblock]"); if (b) {
        if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = "BLOCK + REJECT ALL THEIR SUBMISSIONS?"; play("warn"); return; }
        api("POST", "/api/admin/blocks", { sub: +b.dataset.admblock, purge: true }).then(([st, r]) => { if (st !== 201) { toast(r.error || "Couldn't block."); play("warn"); return; } play("unmarked"); toast("Blocked. They can't send anything else."); loadAdmin(); }); return; } }
    { const b = t.closest("[data-admunblock]"); if (b) { api("DELETE", "/api/admin/blocks/" + b.dataset.admunblock).then(() => { play("click"); toast("Unblocked."); loadAdmin(); }); return; } }
    { const b = t.closest("[data-admdel]"); if (b) { if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = "SURE?"; play("warn"); return; } api("DELETE", "/api/admin/submissions/" + b.dataset.admdel).then(() => { play("unmarked"); loadAdmin(); }); return; } }
    if (t.closest("[data-lclear]")) { if (loadout.items.length) { loadout.items = []; saveLoad(); play("unmarked"); render(); toast("Cleared."); } return; }
    if (t.closest("[data-lcopy]")) { play("click"); const txt = loadoutText(); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast("Copied.")).catch(() => toast(txt, { ms: 12000 })); return; }
    if (t.closest("[data-copylist]")) { play("click"); const txt = missingText(); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast("Missing list copied.")).catch(() => toast("Couldn't copy. Try PRINT instead.")); return; }
    if (t.closest("[data-printlist]")) { play("click"); printList(); return; }
    const cmpb = t.closest("[data-cmp]");
    if (cmpb) {
      const id = cmpb.dataset.cmp, i = ui.cmp.indexOf(id);
      if (i >= 0) ui.cmp.splice(i, 1);
      else { if (ui.cmp.length >= 3) { toast("You can compare up to 3 weapons. Remove one first."); play("warn"); return; } ui.cmp.push(id); }
      play("click"); persistUI(); render(); return;
    }
    const rm = t.closest("[data-cmprm]");
    if (rm) { ui.cmp = ui.cmp.filter(x => x !== rm.dataset.cmprm); play("back"); persistUI(); render(); return; }
    if (t.closest("[data-cmpclear]")) { ui.cmp = []; detail = null; play("back"); persistUI(); render(); return; }
    const lk = t.closest("[data-link]");
    if (lk) {
      const url = entryURL(lk.dataset.link);
      play("click");
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast("Link to this page copied.")).catch(() => toast(url, { ms: 12000 }));
      return;
    }
    { const hg = t.closest("[data-helpgrp]"); if (hg && amAdmin()) { ev.preventDefault(); const c = helpCfg(), k = hg.dataset.helpgrp; c.off = c.off.includes(k) ? c.off.filter(x => x !== k) : [...c.off, k]; saveHelpCfg(c, c.off.includes(k) ? "List hidden from everyone." : "List shown again."); return; } }
    { const hs = t.closest("[data-helpskip]"); if (hs && amAdmin()) { const c = helpCfg(); c.skip = [...new Set([...c.skip, hs.dataset.helpskip])]; saveHelpCfg(c, "Taken off the list."); return; } }
    { const hu = t.closest("[data-helpunskip]"); if (hu && amAdmin()) { const c = helpCfg(); c.skip = c.skip.filter(x => x !== hu.dataset.helpunskip); saveHelpCfg(c, "Put back."); return; } }
    if (t.closest("[data-ammotest]") && amAdmin()) {
      api("POST", "/api/admin/ammo-test", {}).then(([st, r]) => { if (st === 200) { toast("Sent. Check Discord."); play("confirm"); } else { toast(st === 404 ? "Update the Worker first (backend README step 9)." : (r && r.error) || "Couldn't send."); play("warn"); } }).catch(() => { toast("Couldn't send."); play("warn"); });
      return;
    }
    if (t.closest("#clSave") && amAdmin()) { const v = $("#clText").value.trim(); if (!v) { toast("Write something first."); play("warn"); return; } saveChangelog(v); return; }
    if (t.closest("#clReset") && amAdmin()) { resetChangelog(); return; }
    if (t.closest("#helpExtraGo") && amAdmin()) { const c = helpCfg(); c.extra = $("#helpExtra").value.trim(); saveHelpCfg(c, "Requests saved."); return; }
    { const hr = t.closest("[data-helpreq]"); if (hr) { play("click"); draft = Object.assign({}, draft, { entry: "", kind: hr.dataset.hkind || "Other", text: hr.dataset.helpreq + "\n\n" }); formMsg = null; ui.tab = "community"; persistUI(); render(); const ta = screen.querySelector("[name=ctext]"); if (ta) ta.focus(); const f = screen.querySelector(".community"); if (f) f.scrollIntoView(); return; } }
    const sg = t.closest("[data-suggest]");
    if (sg) { play("click"); openSuggest(byId.get(sg.dataset.suggest), sg.dataset.skind); return; }
    if (t.closest("[data-tclear]")) { ui.tsort = ""; ui.cal = ""; ui.tierMin = ""; ui.tmin = ""; ui.tmax = ""; play("back"); persistUI(); render(); return; }
    const ct = t.closest("[data-contrib]");
    if (ct) { ev.preventDefault(); submitForm(ct.closest("form")); return; }

    const bt = t.closest("[data-btab]");
    if (bt) { play("click"); ui.btab = bt.dataset.btab; persistUI(); render(); if (ui.btab === "notes") { const ta = screen.querySelector(".notes"); if (ta) ta.focus(); } return; }
    const st = t.closest("[data-stype]");
    if (st) { play("click"); ui.stype = st.dataset.stype; persistUI(); render(); return; }

    const arrow = t.closest("[data-img]");
    if (arrow) { play("click"); imgIndex += +arrow.dataset.img; render(); return; }

    if (t.closest("[data-unlockall]")) { askTier("all"); keepScroll(render); return; }
    const yes = t.closest("[data-tier-yes]");
    if (yes) { applyTier(yes.dataset.tierYes); keepScroll(render); return; }
    if (t.closest("[data-tier-no]")) { play("back"); cancelTier(); keepScroll(render); return; }
    const tierBtn = t.closest("[data-tier]");
    if (tierBtn) { askTier(tierBtn.dataset.tier); keepScroll(render); return; }

    const ge = t.closest("[data-gotoeff]");
    if (ge && effectsVisible()) { const k = ge.dataset.gotoeff; play("transition"); ui.tab = "effects"; detail = null; effView.q = ""; effView.kind = "all"; effView.closed.delete(k); persistUI(); renderTabs(); render(); setTimeout(() => { const c = document.querySelector(`[data-effkey="${CSS.escape(k)}"]`); if (c) c.scrollIntoView({ block: "start" }); }, 60); return; }
    const tool = t.closest("[data-open-tool]") || t.closest("[data-tool]");
    if (tool) { openDetail("tool", tool.dataset.openTool || tool.dataset.tool); return; }
    const doc = t.closest("[data-open-doc]") || t.closest("[data-docnav]");
    if (doc) { if (doc.dataset.docnav) { play("click"); detail = { type: "doc", id: doc.dataset.docnav }; render(); } else openDetail("doc", doc.dataset.openDoc); return; }
    const member = t.closest("[data-member]") || t.closest(".arrow[data-person]");
    if (member) { play("click"); imgIndex = 0; detail = { type: "person", id: member.dataset.member || member.dataset.person }; softNav = true; render(); return; }
    const person = t.closest("[data-open]") || t.closest("[data-person]");
    if (person) { openDetail("person", person.dataset.open || person.dataset.person); return; }

    const set = t.closest("[data-set]");
    if (set) { settings[set.dataset.set] = set.dataset.val === "1"; save(KEY_SET, settings); render(); play("click"); return; }
    const cat = t.closest("[data-cat]");
    if (cat && +cat.dataset.cat >= 0 && +cat.dataset.cat === ui.cat && !viewOnly && Date.now() - lastCatClick < 450) { lastCatClick = 0; askTier(`tab:tools:${ui.cat}`); keepScroll(render); const g = $("#grid"); if (g) g.scrollTop = 0; return; }
    if (cat) { lastCatClick = Date.now(); if (pendingTier) cancelTier(); }
    if (cat) { play(+cat.dataset.cat === ui.cat ? "click" : "switch"); if (ui.cat !== +cat.dataset.cat) ui.cal = ""; ui.cat = +cat.dataset.cat;
      { const nc = PDA_DATA.tools[ui.cat]; if (nc && ui.tsort && !nc.items.some(e => statNum(e, ui.tsort) != null)) { ui.tsort = ""; ui.tmin = ""; ui.tmax = ""; } } persistUI(); render(); const g = $("#grid"); if (g) g.scrollTop = 0; return; }

    const bio = t.closest("[data-bio]");
    if (bio) {
      if (+bio.dataset.bio === ui.bio) { askTier(`tab:bio:${ui.bio}`); keepScroll(render); return; }
      play("switch"); ui.bio = +bio.dataset.bio; persistUI(); render(); return;
    }
    const docs = t.closest("[data-docs]");
    if (docs) {
      if (+docs.dataset.docs === ui.docs) { askTier(`tab:docs:${ui.docs}`); keepScroll(render); return; }
      play("switch"); ui.docs = +docs.dataset.docs; persistUI(); render(); return;
    }
    if (t.closest("#ret")) { play(detail && detail.type === "person" ? "bioClose" : "close"); wk.fs = false; detail = null; render(); return; }
  });
  screen.addEventListener("change", ev => {
    const sel = ev.target;
    if (sel.matches("[data-tsort]")) { ui.tsort = sel.value; ui.tmin = ""; ui.tmax = ""; }
    else if (sel.matches("[data-tiermin]")) ui.tierMin = sel.value;
    else if (sel.matches("[data-tmin]")) ui.tmin = sel.value.trim();
    else if (sel.matches("[data-tmax]")) ui.tmax = sel.value.trim();
    else if (sel.matches("[data-cal]")) ui.cal = sel.value;
    else if (sel.matches("[data-inc]")) { incSet(sel.dataset.inc, sel.type === "checkbox" ? sel.checked : sel.value); play("click"); keepScroll(render); return; }
    else if (sel.matches("[data-dmg]")) {
      dmgSet(sel.dataset.dmg, sel.type === "checkbox" ? sel.checked : sel.value);
      persistUI(); play("click"); keepScroll(render); return;
    }
    else if (sel.matches('[data-admadd="section"], [data-admadd="group"]')) { readAddForm(); if (sel.dataset.admadd === "section") adm.edit.add.group = ""; play("click"); keepScroll(render); return; }
    else if (sel.matches("[data-annupd]")) { adm.ann.update = sel.value; adm.ann.msg = ($("#annMsg") || {}).value || ""; keepScroll(render); return; }
    else if (sel.matches("[data-admimgi]")) { fixGifInput(sel); const pv = screen.querySelector(`[data-imgprev='#${sel.id}']`); const wrap = screen.querySelector(`[data-framewrap='#${sel.id}']`); if (pv) { const u = sel.value.trim(), ok = /^https?:\/\/\S+$|^images\//.test(u); if (wrap) wrap.hidden = !ok; else pv.hidden = !ok; if (ok) pv.src = u; } return; }
    else if (sel.matches("[data-leftupd]")) { ui.leftUpd = sel.value; persistUI(); play("click"); render(); return; }
    else if (sel.matches("[data-lpick]")) { if (sel.value) loadoutAdd(sel.value); return; }
    else if (sel.matches("[data-lbase]")) { loadout.base = sel.value.trim(); saveLoad(); play("click"); keepScroll(render); return; }
    else if (sel.matches("[data-lfound]")) { ui.loadFound = sel.checked; play("click"); persistUI(); keepScroll(render); return; }
    else return;
    play("click"); persistUI(); render();
  });

  screen.addEventListener("keydown", ev => { const th = ev.target.closest && ev.target.closest(".tier-head[data-tier]"); if (th && (ev.key === "Enter" || ev.key === " ") && ev.target === th) { ev.preventDefault(); askTier(th.dataset.tier); keepScroll(render); } });
  screen.addEventListener("mousedown", ev => { if (ev.target.closest && ev.target.closest(".hstar, .sres-star, .sres-ic, .tile, .card, .doc, .subtab, .cat")) ev.preventDefault(); });
  screen.addEventListener("submit", ev => { if (!ev.target.matches("form.contrib")) return; ev.preventDefault(); submitForm(ev.target); });

  screen.addEventListener("input", ev => { const f = ev.target.closest && ev.target.closest("form.contrib"); if (f) readForm(f); });

  screen.addEventListener("input", ev => {
    const ta = ev.target.closest && ev.target.closest("[data-note]");
    if (!ta) return;
    const id = ta.dataset.note;
    if (ta.value.trim()) notes[id] = ta.value; else delete notes[id];
    save(KEY_NOTES, notes);
  });

  function moveFocus(key) {
    const els = [...screen.querySelectorAll("[data-entry]")].filter(el => el.offsetParent);
    if (!els.length) return;
    const cur = document.activeElement && document.activeElement.closest && document.activeElement.closest("[data-entry]");
    if (!cur || !els.includes(cur)) { els[0].focus({ preventScroll: true }); revealInList(els[0]); return; }
    let next;
    if (key === "ArrowRight") next = els[els.indexOf(cur) + 1];
    else if (key === "ArrowLeft") next = els[els.indexOf(cur) - 1];
    else {
      const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, dir = key === "ArrowDown" ? 1 : -1;
      let best = Infinity;
      els.forEach(el => {
        if (el === cur) return;
        const q = el.getBoundingClientRect(), dy = (q.top - r.top) * dir;
        if (dy < 4) return;
        const d = dy * 3 + Math.abs(q.left + q.width / 2 - cx);
        if (d < best) { best = d; next = el; }
      });
    }
    if (next) { next.focus({ preventScroll: true }); revealInList(next); }
  }
  document.addEventListener("keydown", e => {
    const tag = document.activeElement && document.activeElement.tagName;
    const typing = /INPUT|TEXTAREA|SELECT/.test(tag);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !typing) { e.preventDefault(); undo(); return; }
    if (typing) return;
    if (e.key === "?") { e.preventDefault(); toggleKeys(); return; }
    if ((e.key === "r" || e.key === "R") && !e.ctrlKey && !e.metaKey) { e.preventDefault(); randomMissing(); return; }
    if ((e.key === "[" || e.key === "]") && !detail && !query) {
      e.preventDefault(); const d = e.key === "]" ? 1 : -1;
      if (ui.tab === "tools") { const n = PDA_DATA.tools.length; ui.cat = ((ui.cat < 0 ? 0 : ui.cat) + d + n) % n; }
      else if (ui.tab === "biography") { const n = PDA_DATA.biography.length; ui.bio = ((ui.bio < 0 ? 0 : ui.bio) + d + n) % n; }
      else if (docTab() !== null) { const l = docGroups(docTab()).map(x => x[1]); if (!l.length) return; const n = l.length; ui.docs = l[(Math.max(0, l.indexOf(ui.docs)) + d + n) % n]; }
      else return;
      kbFocus = null; play("click"); persistUI(); render(); const g = $("#grid"); if (g) g.scrollTop = 0; return;
    }
    if ((e.key === "f" || e.key === "F") && !e.ctrlKey && !e.metaKey) {
      const el = document.activeElement && document.activeElement.closest && document.activeElement.closest("[data-entry]");
      const st = el && el.querySelector("[data-star]"); if (st) { e.preventDefault(); handleStar(st, false); } return;
    }
    if (detail && !e.ctrlKey && !e.metaKey && (e.key === "n" || e.key === "N")) { const b = screen.querySelector("[data-marknext]"); if (b) { e.preventDefault(); markAndNext(b.dataset.marknext); } return; }
    if (detail && !e.ctrlKey && !e.metaKey && (e.key === "m" || e.key === "M")) { const b = screen.querySelector("[data-next]"); if (b) { e.preventDefault(); goNext(byId.get(b.dataset.next)); } return; }
    if (e.key.startsWith("Arrow")) {
      if (detail && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        const imgs = screen.querySelectorAll("[data-img]");
        if (imgs.length) { e.preventDefault(); imgIndex += e.key === "ArrowRight" ? 1 : -1; play("click"); render(); }
        return;
      }
      if (!detail) { e.preventDefault(); moveFocus(e.key); }
      return;
    }
    if (e.key === " ") {
      const el = document.activeElement && document.activeElement.closest && document.activeElement.closest("[data-entry]");
      const st = el && el.querySelector("[data-star]");
      if (st) { e.preventDefault(); handleStar(st, e.shiftKey); }
      else if (document.activeElement && document.activeElement.classList.contains("hstar")) { e.preventDefault(); handleStar(document.activeElement, e.shiftKey); }
    }
  });

  let sw0 = null;
  screen.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") sw0 = { x: e.clientX, y: e.clientY, t: e.target }; });
  screen.addEventListener("pointerup", e => {
    if (!sw0) return;
    const dx = e.clientX - sw0.x, dy = e.clientY - sw0.y, tgt = sw0.t; sw0 = null;
    if (Math.abs(dx) < 50 || Math.abs(dy) > 40 || !detail) return;
    const step = dx < 0 ? 1 : -1;
    if (tgt.closest(".preview") && screen.querySelector("[data-img]")) { imgIndex += step; play("click"); render(); return; }
    if (tgt.closest(".edata")) {
      const tabs = [...screen.querySelectorAll("[data-member]")];
      const i = tabs.findIndex(b => b.classList.contains("on"));
      const nxt = tabs[i + step];
      if (nxt) { play("click"); imgIndex = 0; detail = { type: "person", id: nxt.dataset.member }; render(); }
    }
  });

  function syncToolbar() {
    const ss = $("#sortSel"); if (ss) ss.value = ui.sort;
    document.querySelectorAll("[data-compact]").forEach(b => b.setAttribute("aria-pressed", !!ui.compact));
    document.querySelectorAll("[data-hidedone]").forEach(b => b.setAttribute("aria-pressed", !!ui.hideDone));
    document.querySelectorAll("[data-view]").forEach(b => b.setAttribute("aria-pressed", ui.view === b.dataset.view));
    document.querySelectorAll("[data-filter]").forEach(b => b.setAttribute("aria-pressed", ui.filter === b.dataset.filter));
  }
  document.querySelector(".viewtools").addEventListener("click", e => {
    const v = e.target.closest("[data-view]"), f = e.target.closest("[data-filter]");
    if (e.target.closest("[data-compact]")) { ui.compact = !ui.compact; }
    else if (e.target.closest("[data-hidedone]")) { ui.hideDone = !ui.hideDone; toast(ui.hideDone ? "Finished tiers, tabs and categories are hidden." : "Showing finished ones again."); }
    else if (v) { ui.view = v.dataset.view; }
    else if (f) { ui.filter = f.dataset.filter; }
    else return;
    play("click"); persistUI(); detail = null; render();
  });

  $("#sortSel").addEventListener("change", e => { ui.sort = e.target.value; play("click"); persistUI(); keepScroll(render); });

  const KEYS = [["← ↑ → ↓", "Move between entries"], ["SPACE", "Mark found / missing"], ["ENTER", "Open"], ["SHIFT + STAR", "Mark a range"],
    ["CTRL + Z", "Undo"], ["/", "Search"], ["ESC", "Back / clear search / close"], ["← →  on a page", "Previous / next picture"], ["R", "Random missing entry"], ["F", "Same as SPACE"], ["[  ]", "Previous / next category or tab"], ["N  on a page", "Mark found + open next missing"], ["M  on a page", "Next missing"], ["?", "This list"]];
  const keysEl = document.createElement("div"); keysEl.className = "lightbox keysbox"; keysEl.hidden = true; document.body.appendChild(keysEl);
  function toggleKeys() {
    if (!keysEl.hidden) { keysEl.hidden = true; return; }
    play("open");
    keysEl.innerHTML = `<div class="keys"><div class="dhead">Keyboard Shortcuts<button class="return" data-kclose>CLOSE</button></div><table>${KEYS.map(([k, d]) => `<tr><th>${k}</th><td>${d}</td></tr>`).join("")}</table></div>`;
    keysEl.hidden = false;
  }
  keysEl.addEventListener("click", e => { if (e.target.closest("[data-kclose]") || !e.target.closest(".keys")) { keysEl.hidden = true; play("back"); } });
  document.addEventListener("keydown", e => { if (!keysEl.hidden && e.key === "Escape") { e.stopImmediatePropagation(); keysEl.hidden = true; } }, true);

  const lb = document.createElement("div"); lb.className = "lightbox"; lb.hidden = true; document.body.appendChild(lb);
  function drawLightbox() {
    const n = curImgs.length; if (!n) return closeLightbox();
    const i = ((imgIndex % n) + n) % n, im = curImgs[i];
    const credLine = im.cred ? `Picture: ${im.cred.url ? `<a href="${esc(im.cred.url)}" target="_blank" rel="noopener">${esc(im.cred.text)}</a>` : esc(im.cred.text)}` : PIC_CREDITS[im.credit] ? `Picture: <a href="${esc(PIC_CREDITS[im.credit].url)}" target="_blank" rel="noopener">${esc(PIC_CREDITS[im.credit].name)}</a>` : "";
    lb.innerHTML = `<figure><img src="${esc(im.src)}" alt="">${im.caption || credLine ? `<figcaption>${im.caption ? esc(im.caption) : ""}${credLine ? `${im.caption ? " · " : ""}${credLine}` : ""}</figcaption>` : ""}</figure>
      ${n > 1 ? `<button class="lbnav prev" data-lb="-1">&#9664;</button><button class="lbnav next" data-lb="1">&#9654;</button><span class="lbcount">${i + 1} / ${n}</span>` : ""}
      <button class="lbclose" data-lb="x">×</button>`;
  }
  function openLightbox() { if (!curImgs.length) return; play("open"); drawLightbox(); lb.hidden = false; }
  function closeLightbox() { lb.hidden = true; lb.innerHTML = ""; }
  lb.addEventListener("click", e => {
    const b = e.target.closest("[data-lb]");
    if (b && b.dataset.lb !== "x") { imgIndex += +b.dataset.lb; play("click"); render(); drawLightbox(); return; }
    if (b || !e.target.closest("figure img")) { play("back"); closeLightbox(); }
  });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") { e.stopImmediatePropagation(); closeLightbox(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.stopImmediatePropagation(); e.preventDefault(); imgIndex += e.key === "ArrowRight" ? 1 : -1; render(); drawLightbox(); }
  }, true);

  const toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status");
  const nagEl = document.createElement("div"); nagEl.className = "toast nag"; nagEl.setAttribute("role", "status");
  document.body.append(toastEl, nagEl);
  function toast(msg, o = {}) {
    const el = o.nag ? nagEl : toastEl;
    el.innerHTML = `<span>${esc(msg)}</span>${o.undo ? '<button data-t="undo">UNDO</button>' : ""}${o.action ? `<button data-t="act">${esc(o.actionLabel || "OK")}</button>` : ""}<button data-t="x" aria-label="Close">×</button>`;
    el._act = o.action || null;
    el.classList.add("on");
    clearTimeout(el._timer); el._timer = setTimeout(() => el.classList.remove("on"), o.ms || 5000);
  }
  [toastEl, nagEl].forEach(el => el.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.t === "undo") undo();
    else if (b.dataset.t === "act" && el._act) el._act();
    el.classList.remove("on");
  }));

  const bannerEl = $("#banner");
  function renderBanner() {
    if (viewOnly) {
      bannerEl.hidden = false;
      bannerEl.innerHTML = `<span>VIEWING <b>${esc(viewOnly.name || "SOMEONE")}</b>'S PDA${viewOnly.live ? " (LIVE)" : ""} · READ-ONLY · ${countOf(entries)[0]} / ${countOf(entries)[1]} FOUND</span>
        <span><button data-b="compare">COMPARE WITH MINE</button><button data-b="exit">EXIT</button></span>`;
    } else if (friend) {
      const n = entries.filter(e => friend.set[e.id] && !found[e.id]).length;
      bannerEl.hidden = false;
      bannerEl.innerHTML = `<span>COMPARING WITH <b>${esc(friend.name || "A FRIEND")}</b> · THEY HAVE ${n} YOU DON'T</span>
        <span><button data-b="show">SHOW</button><button data-b="stop">STOP</button></span>`;
    } else bannerEl.hidden = true;
  }
  function leaveView() { viewOnly = null; try { history.replaceState(null, "", ROOT_PATH + location.search); } catch { location.hash = ""; } }
  bannerEl.addEventListener("click", e => {
    const b = e.target.closest("[data-b]"); if (!b) return;
    play("click");
    if (b.dataset.b === "exit") leaveView();
    if (b.dataset.b === "compare") { friend = viewOnly; save(KEY_FRIEND, friend); leaveView(); ui.tab = "cloud"; }
    if (b.dataset.b === "show") { ui.tab = "cloud"; detail = null; if (query) clearSearch(false); }
    if (b.dataset.b === "stop") { friend = null; save(KEY_FRIEND, null); }
    persistUI(); updateCount(); renderTabs(); render();
  });

  const tipEl = document.createElement("div");
  tipEl.className = "tip"; tipEl.setAttribute("role", "tooltip");
  document.body.appendChild(tipEl);
  let tipFor = null;
  function placeTip(x, y) {
    const r = tipEl.getBoundingClientRect();
    let left = x + 14, top = y + 16;
    if (left + r.width > innerWidth - 6) left = x - r.width - 10;
    if (top + r.height > innerHeight - 6) top = y - r.height - 10;
    tipEl.style.left = Math.max(6, left) + "px"; tipEl.style.top = Math.max(6, top) + "px";
  }
  document.addEventListener("pointermove", ev => {
    const el = ev.target.closest && ev.target.closest("[data-tip]");
    if (el !== tipFor) {
      tipFor = el;
      if (el && el.dataset.tip) { tipEl.textContent = el.dataset.tip; tipEl.classList.add("on"); }
      else tipEl.classList.remove("on");
    }
    if (tipFor) placeTip(ev.clientX, ev.clientY);
  });
  document.addEventListener("pointerleave", () => { tipFor = null; tipEl.classList.remove("on"); });

  document.addEventListener("pointerdown", ev => {
    if (ev.pointerType === "mouse") return;
    const el = ev.target.closest && ev.target.closest("[data-tip]");
    if (el && el.dataset.tip) { tipFor = el; tipEl.textContent = el.dataset.tip; tipEl.classList.add("on"); placeTip(ev.clientX, ev.clientY); }
    else { tipFor = null; tipEl.classList.remove("on"); }
  });
  screen.addEventListener("scroll", () => { tipFor = null; tipEl.classList.remove("on"); }, true);

  screen.addEventListener("wheel", e => {
    const strip = e.target.closest(".subtabs, .mtabs, .cats");
    if (!strip || strip.scrollWidth <= strip.clientWidth + 1) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { strip.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });

  let stripX = { sub: 0, cats: 0 };
  screen.addEventListener("scroll", e => {
    if (e.target.classList && e.target.classList.contains("subtabs")) stripX.sub = e.target.scrollLeft;
    if (e.target.classList && e.target.classList.contains("cats")) stripX.cats = e.target.scrollLeft;
  }, true);
  new MutationObserver(() => {
    const st = screen.querySelector(".subtabs"), ct = screen.querySelector(".cats");
    if (st) { st.scrollLeft = stripX.sub; const a = st.querySelector('[aria-selected="true"]'); if (a) revealInStrip(a); }
    if (ct && ct.scrollWidth > ct.clientWidth) { ct.scrollLeft = stripX.cats; const a = ct.querySelector('[aria-selected="true"]'); if (a) revealInStrip(a); }
  }).observe(screen, { childList: true });

  if (!sessionStart || !Array.isArray(sessionStart.ids)) { sessionStart = { f: countOf(entries)[0], t: (sessionStart && sessionStart.t) || Date.now(), ids: Object.keys(found) }; try { sessionStorage.setItem("pda-session-" + PROF.active, JSON.stringify(sessionStart)); } catch {} }
  if (Object.keys(found).length && !progress[today()]) snapProgress();
  if (/^#v=/.test(location.hash)) viewOnly = parseShare(location.hash);
  else if (/^#u=/.test(location.hash) && API) { viewOnly = { name: decodeURIComponent(location.hash.slice(3)), set: {}, live: true }; openProfileLink(viewOnly.name); }
  else if (/^#dmg=/.test(location.hash)) {
    if (readDmgLink(location.hash)) persistUI(); else setTimeout(() => toast("That damage calculator link is broken or out of date."), 300);
    try { history.replaceState(null, "", ROOT_PATH + location.search); } catch {}
  }
  else if (location.hash === "#damage") { ui.tab = "damage"; detail = null; persistUI(); }
  else if (/^#e=/.test(location.hash)) {
    const id = byHash.get(location.hash.slice(3, 8));
    const e = id && byId.get(id);
    if (e) {
      detail = { type: { tools: "tool", bio: "person", docs: "doc" }[e.section], id };
      ui.tab = entryTab(e);
      if (e.section === "tools") ui.cat = e.catIndex; else if (e.section === "bio") ui.bio = e.groupIndex; else ui.docs = e.groupIndex;
    }
    try { history.replaceState(null, "", ROOT_PATH + location.search); } catch {}
  } else if (ui.detail && (ui.detail.type === "compare" || (syncLocs(), byId.has(ui.detail.id)))) detail = ui.detail;
  if (PROF.active !== "Main") setTimeout(() => toast(`Using save profile "${PROF.active}". Switch it on the Profile tab.`), 300);

  window.addEventListener("hashchange", () => {
    if (!/^#dmg=/.test(location.hash)) return;
    if (readDmgLink(location.hash)) { persistUI(); renderTabs(); render(); } else toast("That damage calculator link is broken or out of date.");
    try { history.replaceState(null, "", ROOT_PATH + location.search); } catch {}
  });
  if (API) applyOverrides(overrides);
  try { renderTabs(); updateCount(); render(); }
  catch (err) { console.error(err); for (const k of Object.keys(ui)) delete ui[k]; Object.assign(ui, UI_DEF()); detail = null; persistUI(); renderTabs(); updateCount(); render(); }
  noticeBar();
  const bootDone = runBoot();
  backupNag();
  if (!API) checkSince();
  if (API) {
    setAdmin(!!adminSess && ui.tab === "admin");
    loadRarity(); loadOverrides().then(reloading => { if (!reloading) checkSince(); }); loadServerInfo();
    if (adminSess) checkAdmin();
    scheduleSync(3000);
    window.addEventListener("online", () => scheduleSync(500));
    checkTransferHash();
    window.addEventListener("hashchange", () => { if (checkTransferHash()) return; const m = location.hash.match(/^#u=(.+)$/); if (m) { detail = null; viewOnly = { name: decodeURIComponent(m[1]), set: {}, live: true }; openProfileLink(viewOnly.name); } });
  }

})();
