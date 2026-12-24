/**
 * LongDrive — Purple Coverflow edition
 * Mehul's personal music player. Vanilla JS, no frameworks.
 *
 * Preview build: audio streams from the live GitHub Pages site so this
 * folder can be opened anywhere and Mehul's real songs play.
 * When this UI is deployed INTO the longdrive repo, set AUDIO_BASE to ""
 * (empty) so tracks load relative to the site itself.
 */
"use strict";

/* ════════════════════════════════════════════════════════════════════════
   AUDIO BASE — the one switch between preview and in-repo deployment.
   Preview:  "https://7dayscreation.github.io/longdrive/"
   In repo:  ""   (relative paths, same origin)
   ════════════════════════════════════════════════════════════════════════ */
const AUDIO_BASE = "";

const AUDIO_CACHE_NAME = "longdrive-audio-cache-v1";

/* Coverflow order is fixed by the approved design:
   Liked · Devotional · Old Is Gold (centre) · Jivan Ni Pagdhare · Trikal Sandhya */
const PLAYLISTS = [
  {
    key: "liked", label: "Liked Songs", mono: "♥",
    art: "linear-gradient(150deg,#b85c8a,#6d3b8a)",
    bg: "linear-gradient(180deg,#8a6bb8 0%,#5b4396 36%,#2a1d5e 70%,#171238 100%)",
    tagline: "Jo dil ko chhu jaye, wo yahan."
  },
  {
    key: "devotional", label: "Devotional", mono: "De",
    art: "linear-gradient(150deg,#e8a33d,#b85c38)",
    bg: "linear-gradient(180deg,#9a7bc0 0%,#6d4f9e 34%,#33205e 70%,#171238 100%)",
    tagline: "Subah ki shanti, drive ke saath."
  },
  {
    key: "old-is-gold", label: "Old Is Gold", mono: "OG",
    art: "linear-gradient(150deg,#8f86e8,#4b4396)",
    bg: "linear-gradient(180deg,#7b72c9 0%,#4b4396 34%,#241d5e 68%,#171238 100%)",
    tagline: "57 songs, ek lambi drive ke liye."
  },
  {
    key: "jivan-ni-pagdhare", label: "Jivan Ni Pagdhare", mono: "Ji",
    art: "linear-gradient(150deg,#5b8e7d,#2f5d6b)",
    bg: "linear-gradient(180deg,#6f7fc4 0%,#44549e 36%,#1f2a5e 70%,#121238 100%)",
    tagline: "Jivan ni pagdhare, dhire dhire."
  },
  {
    key: "trikal-sandhya", label: "Trikal Sandhya", mono: "Tr",
    art: "linear-gradient(150deg,#5a4a9e,#241d5e)",
    bg: "linear-gradient(180deg,#6a63b8 0%,#3d3486 36%,#1d1850 70%,#100d30 100%)",
    tagline: "Sandhya ka sukoon, har roz."
  }
];
const DEFAULT_PLAYLIST_INDEX = 2; /* Old Is Gold, centre card */

const EQ_PRESETS = {
  /* [lowShelf dB, peaking dB, highShelf dB] */
  Flat:      { label: "Flat",          gains: [0, 0, 0] },
  BassBoost: { label: "Bass Boost",    gains: [7, -1, 1] },
  Vocal:     { label: "Vocal Clarity", gains: [-2, 5, 2] },
  Acoustic:  { label: "Acoustic",      gains: [3, 1, 4] },
  Treble:    { label: "Treble Air",    gains: [-2, 0, 7] }
};

/* Embedded copy of playlist.json so the preview also works from file://
   (fetch of a local JSON is blocked there). When served over http(s) the
   live playlist.json is fetched first and this is only a fallback. */
const FALLBACK_PLAYLIST = {"generated":"2026-12-21T13:12:18.689Z","playlists":[{"folder":"Jivan ni Pagdhare","label":"Jivan Ni Pagdhare","tracks":[{"id":0,"folder":"Jivan ni Pagdhare","filename":"01_Track.mp3","title":"Track 01","path":"music/Jivan ni Pagdhare/01_Track.mp3"},{"id":1,"folder":"Jivan ni Pagdhare","filename":"02_Track.mp3","title":"Track 02","path":"music/Jivan ni Pagdhare/02_Track.mp3"},{"id":2,"folder":"Jivan ni Pagdhare","filename":"03_Track.mp3","title":"Track 03","path":"music/Jivan ni Pagdhare/03_Track.mp3"},{"id":3,"folder":"Jivan ni Pagdhare","filename":"04_Track.mp3","title":"Track 04","path":"music/Jivan ni Pagdhare/04_Track.mp3"},{"id":4,"folder":"Jivan ni Pagdhare","filename":"05_Track.mp3","title":"Track 05","path":"music/Jivan ni Pagdhare/05_Track.mp3"},{"id":5,"folder":"Jivan ni Pagdhare","filename":"06_Track.mp3","title":"Track 06","path":"music/Jivan ni Pagdhare/06_Track.mp3"},{"id":6,"folder":"Jivan ni Pagdhare","filename":"07_Track.mp3","title":"Track 07","path":"music/Jivan ni Pagdhare/07_Track.mp3"},{"id":7,"folder":"Jivan ni Pagdhare","filename":"08_Track.mp3","title":"Track 08","path":"music/Jivan ni Pagdhare/08_Track.mp3"},{"id":8,"folder":"Jivan ni Pagdhare","filename":"09_Track.mp3","title":"Track 09","path":"music/Jivan ni Pagdhare/09_Track.mp3"},{"id":9,"folder":"Jivan ni Pagdhare","filename":"10_Track.mp3","title":"Track 10","path":"music/Jivan ni Pagdhare/10_Track.mp3"},{"id":10,"folder":"Jivan ni Pagdhare","filename":"11_Track.mp3","title":"Track 11","path":"music/Jivan ni Pagdhare/11_Track.mp3"},{"id":11,"folder":"Jivan ni Pagdhare","filename":"12_Track.mp3","title":"Track 12","path":"music/Jivan ni Pagdhare/12_Track.mp3"},{"id":12,"folder":"Jivan ni Pagdhare","filename":"13_Track.mp3","title":"Track 13","path":"music/Jivan ni Pagdhare/13_Track.mp3"}]},{"folder":"Old is Gold","label":"Old Is Gold","tracks":[{"id":13,"folder":"Old is Gold","filename":"Aaj Purani Raahon Se - raag.fm.mp3","title":"Aaj Purani Raahon Se Raag.Fm","path":"music/Old is Gold/Aaj Purani Raahon Se - raag.fm.mp3"},{"id":14,"folder":"Old is Gold","filename":"Aasman Se Aaya Farishta - raag.fm.mp3","title":"Aasman Se Aaya Farishta Raag.Fm","path":"music/Old is Gold/Aasman Se Aaya Farishta - raag.fm.mp3"},{"id":15,"folder":"Old is Gold","filename":"Akele Akele Kahan Ja Rahe Ho - raag.fm.mp3","title":"Akele Akele Kahan Ja Rahe Ho Raag.Fm","path":"music/Old is Gold/Akele Akele Kahan Ja Rahe Ho - raag.fm.mp3"},{"id":16,"folder":"Old is Gold","filename":"Chura Liya Hai Tumne Jo Dil Ko (Yaadon Ki Baaraat) - raag.fm.mp3","title":"Chura Liya Hai Tumne Jo Dil Ko (Yaadon Ki Baaraat) Raag.Fm","path":"music/Old is Gold/Chura Liya Hai Tumne Jo Dil Ko (Yaadon Ki Baaraat) - raag.fm.mp3"},{"id":17,"folder":"Old is Gold","filename":"Dheere Dheere Chal Chand - raag.fm.mp3","title":"Dheere Dheere Chal Chand Raag.Fm","path":"music/Old is Gold/Dheere Dheere Chal Chand - raag.fm.mp3"},{"id":18,"folder":"Old is Gold","filename":"Dil Hoom Hoom Kare (Male) - raag.fm.mp3","title":"Dil Hoom Hoom Kare (Male) Raag.Fm","path":"music/Old is Gold/Dil Hoom Hoom Kare (Male) - raag.fm.mp3"},{"id":19,"folder":"Old is Gold","filename":"Dil Hoon Hoon Kare (Female) - raag.fm.mp3","title":"Dil Hoon Hoon Kare (Female) Raag.Fm","path":"music/Old is Gold/Dil Hoon Hoon Kare (Female) - raag.fm.mp3"},{"id":20,"folder":"Old is Gold","filename":"Ek Ladki Bheegi Bhagi Si (Revival) - raag.fm.mp3","title":"Ek Ladki Bheegi Bhagi Si (Revival) Raag.Fm","path":"music/Old is Gold/Ek Ladki Bheegi Bhagi Si (Revival) - raag.fm.mp3"},{"id":21,"folder":"Old is Gold","filename":"Ham Hain Rahi Pyar Ke - raag.fm.mp3","title":"Ham Hain Rahi Pyar Ke Raag.Fm","path":"music/Old is Gold/Ham Hain Rahi Pyar Ke - raag.fm.mp3"},{"id":22,"folder":"Old is Gold","filename":"Husn Pahadon Ka.mp3","title":"Husn Pahadon Ka","path":"music/Old is Gold/Husn Pahadon Ka.mp3"},{"id":23,"folder":"Old is Gold","filename":"Jai Jai Shiv Shankar - raag.fm.mp3","title":"Jai Jai Shiv Shankar Raag.Fm","path":"music/Old is Gold/Jai Jai Shiv Shankar - raag.fm.mp3"},{"id":24,"folder":"Old is Gold","filename":"Mere Sang Sang Aaya Teri Yaadon Ka Mela - raag.fm.mp3","title":"Mere Sang Sang Aaya Teri Yaadon Ka Mela Raag.Fm","path":"music/Old is Gold/Mere Sang Sang Aaya Teri Yaadon Ka Mela - raag.fm.mp3"},{"id":25,"folder":"Old is Gold","filename":"Sun Sahiba Sun.mp3","title":"Sun Sahiba Sun","path":"music/Old is Gold/Sun Sahiba Sun.mp3"},{"id":26,"folder":"Old is Gold","filename":"Sunja Aa Thandi Hawa - raag.fm.mp3","title":"Sunja Aa Thandi Hawa Raag.Fm","path":"music/Old is Gold/Sunja Aa Thandi Hawa - raag.fm.mp3"},{"id":27,"folder":"Old is Gold","filename":"Tujhe Bulayen Yeh Meri Bahen.mp3","title":"Tujhe Bulayen Yeh Meri Bahen","path":"music/Old is Gold/Tujhe Bulayen Yeh Meri Bahen.mp3"},{"id":28,"folder":"Old is Gold","filename":"Tujhe Jeevan Ki Dor Se - raag.fm.mp3","title":"Tujhe Jeevan Ki Dor Se Raag.Fm","path":"music/Old is Gold/Tujhe Jeevan Ki Dor Se - raag.fm.mp3"},{"id":29,"folder":"Old is Gold","filename":"Tumhari Nazar Kyon Khafa Ho Gayi - raag.fm.mp3","title":"Tumhari Nazar Kyon Khafa Ho Gayi Raag.Fm","path":"music/Old is Gold/Tumhari Nazar Kyon Khafa Ho Gayi - raag.fm.mp3"},{"id":30,"folder":"Old is Gold","filename":"Yeh Ankhen Dekh Kar.mp3","title":"Yeh Ankhen Dekh Kar","path":"music/Old is Gold/Yeh Ankhen Dekh Kar.mp3"},{"id":31,"folder":"Old is Gold","filename":"Zindagi Ke Safar Mein - raag.fm.mp3","title":"Zindagi Ke Safar Mein Raag.Fm","path":"music/Old is Gold/Zindagi Ke Safar Mein - raag.fm.mp3"}]},{"folder":"Trikal Sandhya","label":"Trikal Sandhya","tracks":[{"id":32,"folder":"Trikal Sandhya","filename":"01_Track.mp3","title":"Track 01","path":"music/Trikal Sandhya/01_Track.mp3"},{"id":33,"folder":"Trikal Sandhya","filename":"02_Track.mp3","title":"Track 02","path":"music/Trikal Sandhya/02_Track.mp3"},{"id":34,"folder":"Trikal Sandhya","filename":"03_Track.mp3","title":"Track 03","path":"music/Trikal Sandhya/03_Track.mp3"},{"id":35,"folder":"Trikal Sandhya","filename":"04_Track.mp3","title":"Track 04","path":"music/Trikal Sandhya/04_Track.mp3"}]},{"folder":"devotional","label":"Devotional","tracks":[{"id":36,"folder":"devotional","filename":"Abhale Thi Utari Maa - Hema Desai.mp3","title":"Abhale Thi Utari Maa Hema Desai","path":"music/devotional/Abhale Thi Utari Maa - Hema Desai.mp3"},{"id":37,"folder":"devotional","filename":"Ame Mahiyara re  - Narsnih Mehta.mp3","title":"Ame Mahiyara Re Narsnih Mehta","path":"music/devotional/Ame Mahiyara re  - Narsnih Mehta.mp3"},{"id":38,"folder":"devotional","filename":"Bajrang Baan.mp3","title":"Bajrang Baan","path":"music/devotional/Bajrang Baan.mp3"},{"id":39,"folder":"devotional","filename":"Dhuni Re Dhakhavi - LO-FI Version.mp3","title":"Dhuni Re Dhakhavi LO FI Version","path":"music/devotional/Dhuni Re Dhakhavi - LO-FI Version.mp3"},{"id":40,"folder":"devotional","filename":"Hamuman Vandana.mp3","title":"Hamuman Vandana","path":"music/devotional/Hamuman Vandana.mp3"},{"id":41,"folder":"devotional","filename":"Hanuman Chalisa.mp3","title":"Hanuman Chalisa","path":"music/devotional/Hanuman Chalisa.mp3"},{"id":42,"folder":"devotional","filename":"Jay adhya Shakti.mp3","title":"Jay Adhya Shakti","path":"music/devotional/Jay adhya Shakti.mp3"},{"id":43,"folder":"devotional","filename":"Jevo Gano Tevo Tamaro-Mataji Stuti.mp3","title":"Jevo Gano Tevo Tamaro Mataji Stuti","path":"music/devotional/Jevo Gano Tevo Tamaro-Mataji Stuti.mp3"},{"id":44,"folder":"devotional","filename":"Kasumbi no rang - Zaverchand Meghani.mp3","title":"Kasumbi No Rang Zaverchand Meghani","path":"music/devotional/Kasumbi no rang - Zaverchand Meghani.mp3"},{"id":45,"folder":"devotional","filename":"Lunawada Song.mp3","title":"Lunawada Song","path":"music/devotional/Lunawada Song.mp3"},{"id":46,"folder":"devotional","filename":"Maae Garbo Koravyo - Hema Desai.mp3","title":"Maae Garbo Koravyo Hema Desai","path":"music/devotional/Maae Garbo Koravyo - Hema Desai.mp3"},{"id":47,"folder":"devotional","filename":"Madi Taru Kanku Kharyu-Asha Bhosle.mp3","title":"Madi Taru Kanku Kharyu Asha Bhosle","path":"music/devotional/Madi Taru Kanku Kharyu-Asha Bhosle.mp3"},{"id":48,"folder":"devotional","filename":"Mune Ekli Jani Ne Kane Chhedi Re.mp3","title":"Mune Ekli Jani Ne Kane Chhedi Re","path":"music/devotional/Mune Ekli Jani Ne Kane Chhedi Re.mp3"},{"id":49,"folder":"devotional","filename":"Mune gamto kanudo.mp3","title":"Mune Gamto Kanudo","path":"music/devotional/Mune gamto kanudo.mp3"},{"id":50,"folder":"devotional","filename":"Pratham Pehla - Ganesh Bhajan.mp3","title":"Pratham Pehla Ganesh Bhajan","path":"music/devotional/Pratham Pehla - Ganesh Bhajan.mp3"},{"id":51,"folder":"devotional","filename":"Ramraksha Stotram.mp3","title":"Ramraksha Stotram","path":"music/devotional/Ramraksha Stotram.mp3"},{"id":52,"folder":"devotional","filename":"Tahuko Hemant Chauhan.mp3","title":"Tahuko Hemant Chauhan","path":"music/devotional/Tahuko Hemant Chauhan.mp3"},{"id":53,"folder":"devotional","filename":"Tara Dukh Ne Khankheri Nakh-original.mp3","title":"Tara Dukh Ne Khankheri Nakh Original","path":"music/devotional/Tara Dukh Ne Khankheri Nakh-original.mp3"},{"id":54,"folder":"devotional","filename":"Tara Dukh Ne Khankheri Nakh.mp3","title":"Tara Dukh Ne Khankheri Nakh","path":"music/devotional/Tara Dukh Ne Khankheri Nakh.mp3"},{"id":55,"folder":"devotional","filename":"દુધે તે ભરી તલાવડી  Asha Bhosle.mp3","title":"દુધે તે ભરી તલાવડી Asha Bhosle","path":"music/devotional/દુધે તે ભરી તલાવડી  Asha Bhosle.mp3"},{"id":56,"folder":"devotional","filename":"મેરુ તો ડગે - Meru To Dage.mp3","title":"મેરુ તો ડગે Meru To Dage","path":"music/devotional/મેરુ તો ડગે - Meru To Dage.mp3"}]}]};

const state = {
  tracks: [],               /* all real + local tracks */
  playlistIndex: DEFAULT_PLAYLIST_INDEX,
  searchQuery: "",
  currentTrackId: null,
  queueIds: [],             /* ids in the list the current track was picked from */
  isPlaying: false,
  isShuffle: false,
  repeatMode: 0,            /* 0 off · 1 all · 2 one */
  volume: 0.8,
  isMuted: false,
  playbackRate: 1,
  likedIds: new Set(),
  recentIds: [],
  cachedPaths: new Set(),
  blobUrls: new Map(),
  eqPreset: "Flat",
  sleepTimer: null,
  sleepEndsAt: null,
  sleepEndOfTrack: false,
  driveMode: false,
  view: "home",
  scrubbing: false
};

/* ── DOM ─────────────────────────────────────────────────────────────── */
const $ = (id) => document.getElementById(id);
const audio = $("audio");
const els = {
  ambient: $("ambient"), coverflow: $("coverflow"), tagline: $("tagline"),
  flowDots: $("flow-dots"), search: $("search-input"),
  listTitle: $("list-title"), listSub: $("list-sub"),
  trackList: $("track-list"), empty: $("empty-state"),
  emptyText: $("empty-text"), emptySub: $("empty-sub"),
  saveOfflineText: $("btn-save-offline-text"),
  pillTitle: $("pill-title"), pillSub: $("pill-sub"), pillThumb: $("pill-thumb"),
  pillTime: $("pill-time"), road: $("road-progress"), roadFill: $("road-fill"),
  libraryGrid: $("library-grid"), libraryTotal: $("library-total"),
  recentList: $("recent-list"), recentEmpty: $("recent-empty"),
  npArt: $("np-art"), npMono: $("np-mono"), npKicker: $("np-kicker"),
  npTitle: $("np-title"), npArtist: $("np-artist"),
  npSeek: $("np-seek-slider"), npElapsed: $("np-time-elapsed"),
  npRemaining: $("np-time-remaining"),
  cacheCount: $("cache-count"), cacheDesc: $("cache-desc"),
  toast: $("toast"), fileInput: $("file-input")
};

/* ── Small helpers ───────────────────────────────────────────────────── */
function cleanTitle(title) {
  return String(title || "")
    .replace(/\s*Raag\.Fm\s*$/i, "")
    .replace(/\s*-\s*raag\.fm\s*$/i, "")
    .trim();
}
function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ":" + String(s).padStart(2, "0");
}
function playlistDef() { return PLAYLISTS[state.playlistIndex]; }
function trackById(id) { return state.tracks.find((t) => String(t.id) === String(id)); }
function currentTrack() { return trackById(state.currentTrackId); }
function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
function readStore(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

let toastTimer = null;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2600);
}

/* Which coverflow playlist does a track belong to? */
function playlistKeyForTrack(track) {
  const label = (track.folderLabel || "").toLowerCase();
  const folder = (track.folder || "").toLowerCase();
  if (label.includes("old is gold") || folder.includes("old is gold")) return "old-is-gold";
  if (label.includes("devotional") || folder === "devotional") return "devotional";
  if (label.includes("jivan") || folder.includes("jivan")) return "jivan-ni-pagdhare";
  if (label.includes("trikal") || folder.includes("trikal")) return "trikal-sandhya";
  return "local";
}
function defForTrack(track) {
  if (!track) return PLAYLISTS[DEFAULT_PLAYLIST_INDEX];
  const key = playlistKeyForTrack(track);
  return PLAYLISTS.find((p) => p.key === key) || PLAYLISTS[DEFAULT_PLAYLIST_INDEX];
}

/* Tracks visible in the current coverflow playlist (+ search filter). */
function visibleTracks() {
  const key = playlistDef().key;
  let list;
  if (key === "liked") {
    list = state.tracks.filter((t) => state.likedIds.has(String(t.id)));
  } else {
    list = state.tracks.filter((t) => playlistKeyForTrack(t) === key);
  }
  const q = state.searchQuery.trim().toLowerCase();
  if (q) {
    list = list.filter((t) =>
      t.title.toLowerCase().includes(q) ||
      (t.artist || "").toLowerCase().includes(q) ||
      (t.folderLabel || "").toLowerCase().includes(q));
  }
  return list;
}
function playlistCount(key) {
  if (key === "liked") return state.tracks.filter((t) => state.likedIds.has(String(t.id))).length;
  return state.tracks.filter((t) => playlistKeyForTrack(t) === key).length;
}

/* ── Data loading ────────────────────────────────────────────────────── */
function normalizePlaylistData(data) {
  const tracks = [];
  if (!data || !Array.isArray(data.playlists)) return tracks;
  data.playlists.forEach((pl) => {
    const folderLabel = pl.label || pl.folder || "Playlist";
    (pl.tracks || []).forEach((tr) => {
      tracks.push({
        /* Same id scheme as the original player, so liked/recents saved
           on the live site keep working after this UI is deployed. */
        id: "pl-" + tr.folder + "-" + tr.id,
        title: cleanTitle(tr.title),
        artist: tr.artist || folderLabel,
        album: tr.album || folderLabel,
        folder: tr.folder,
        folderLabel: folderLabel,
        filename: tr.filename,
        path: tr.path
      });
    });
  });
  return tracks;
}

async function loadTracks() {
  let tracks = [];
  try {
    const res = await fetch("playlist.json?t=" + Date.now());
    if (!res.ok) throw new Error("HTTP " + res.status);
    tracks = normalizePlaylistData(await res.json());
  } catch (e) {
    tracks = [];
  }
  if (!tracks.length && FALLBACK_PLAYLIST) {
    tracks = normalizePlaylistData(FALLBACK_PLAYLIST);
  }
  state.tracks = tracks;
}

function restoreSettings() {
  try {
    const liked = readStore("pmp_liked");
    if (liked) state.likedIds = new Set(JSON.parse(liked).map(String));
    const recents = readStore("pmp_recents");
    if (recents) state.recentIds = JSON.parse(recents).map(String);
    const vol = readStore("pmp_volume");
    if (vol !== null && !isNaN(parseFloat(vol))) state.volume = Math.min(1, Math.max(0, parseFloat(vol)));
    const shuffle = readStore("pmp_shuffle");
    if (shuffle !== null) state.isShuffle = shuffle === "1";
    const repeat = readStore("pmp_repeat");
    if (repeat !== null) state.repeatMode = Math.min(2, Math.max(0, parseInt(repeat, 10) || 0));
    const eq = readStore("pmp_eq");
    if (eq && EQ_PRESETS[eq]) state.eqPreset = eq;
    const speed = readStore("pmp_speed");
    if (speed && !isNaN(parseFloat(speed))) state.playbackRate = parseFloat(speed);
    const playlist = readStore("pmp_playlist_index");
    if (playlist !== null) {
      const idx = parseInt(playlist, 10);
      if (idx >= 0 && idx < PLAYLISTS.length) state.playlistIndex = idx;
    }
  } catch (e) {}
  audio.volume = state.volume;
  audio.playbackRate = state.playbackRate;
}

/* ── Rendering: coverflow ────────────────────────────────────────────── */
function coverflowOffsetPx() {
  const cardW = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--card-w")) || 136;
  return cardW * 0.62;
}

function renderCoverflow() {
  els.coverflow.innerHTML = "";
  const offsetPx = coverflowOffsetPx();
  PLAYLISTS.forEach((pl, i) => {
    const off = i - state.playlistIndex;
    const count = playlistCount(pl.key);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "cf-card" + (off === 0 ? " is-centre" : "");
    card.setAttribute("role", "tab");
    card.setAttribute("aria-selected", off === 0 ? "true" : "false");
    card.setAttribute("aria-label", pl.label + ", " + count + " songs");
    const x = off * offsetPx;
    const ry = off === 0 ? 0 : (off < 0 ? 34 : -34);
    const sc = off === 0 ? 1 : (Math.abs(off) === 1 ? 0.86 : 0.72);
    card.style.transform = "translateX(" + x + "px) rotateY(" + ry + "deg) scale(" + sc + ")";
    card.style.zIndex = String(10 - Math.abs(off));
    card.style.opacity = Math.abs(off) > 2 ? "0" : (off === 0 ? "1" : "0.85");
    card.style.pointerEvents = Math.abs(off) > 2 ? "none" : "auto";
    card.innerHTML =
      '<div class="cf-art" style="background:' + pl.art + '">' +
        '<div class="cf-mono">' + pl.mono + "</div>" +
      "</div>" +
      "<b>" + pl.label + "</b>" +
      "<span>" + (pl.key === "liked" && count === 0 ? "Your favourites" : count + (count === 1 ? " song" : " songs")) + "</span>";
    card.addEventListener("click", () => selectPlaylist(i));
    els.coverflow.appendChild(card);
  });

  els.flowDots.innerHTML = PLAYLISTS.map((_, i) =>
    '<i class="' + (i === state.playlistIndex ? "on" : "") + '"></i>').join("");
  els.tagline.textContent = playlistDef().tagline;
  els.ambient.style.background = playlistDef().bg;
}

function selectPlaylist(index, opts) {
  const keepSearch = opts && opts.keepSearch;
  state.playlistIndex = Math.max(0, Math.min(PLAYLISTS.length - 1, index));
  if (!keepSearch && state.searchQuery) {
    state.searchQuery = "";
    els.search.value = "";
  }
  store("pmp_playlist_index", String(state.playlistIndex));
  renderCoverflow();
  renderTrackList();
  renderLibrary();
}

/* Swipe / drag on the coverflow (touch + mouse) */
function initCoverflowSwipe() {
  let startX = null;
  els.coverflow.addEventListener("pointerdown", (e) => { startX = e.clientX; });
  els.coverflow.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) < 42) return;
    selectPlaylist(state.playlistIndex + (dx < 0 ? 1 : -1));
  });
  els.coverflow.addEventListener("pointercancel", () => { startX = null; });
}

/* ── Rendering: track list ───────────────────────────────────────────── */
const HEART_SVG = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.9-10-9.3C.4 8.6 2.2 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4c.9-1.3 2.3-2.4 4.3-2.4 3.5 0 5.3 3.6 3.7 6.7C19.5 16.1 12 21 12 21z" transform="scale(.92) translate(1 0)"/></svg>';

function trackRow(track, index, queueIds) {
  const def = defForTrack(track);
  const isCurrent = String(track.id) === String(state.currentTrackId);
  const isLiked = state.likedIds.has(String(track.id));
  const isCached = track.path && (track.path.startsWith("blob:") || state.cachedPaths.has(track.path));
  const row = document.createElement("div");
  row.className = "track-row" + (isCurrent ? " is-active" : "") + (isCurrent && state.isPlaying ? " is-playing" : "");
  row.setAttribute("data-id", track.id);
  row.setAttribute("role", "button");
  row.setAttribute("tabindex", "0");
  row.setAttribute("aria-label", "Play " + track.title);
  row.innerHTML =
    '<span class="track-num">' + String(index + 1).padStart(2, "0") + "</span>" +
    '<span class="track-thumb" style="background:' + def.art + '">' + def.mono + "</span>" +
    '<span class="track-main"><b></b><span></span></span>' +
    (isCached && !track.path.startsWith("blob:") ? '<span class="offline-badge">Offline</span>' : "") +
    '<span class="eq-bars" aria-hidden="true"><i></i><i></i><i></i></span>' +
    '<button type="button" class="heart-btn' + (isLiked ? " liked" : "") + '" aria-label="' +
      (isLiked ? "Remove from Liked Songs" : "Add to Liked Songs") + '">' + HEART_SVG + "</button>";
  row.querySelector(".track-main b").textContent = track.title;
  row.querySelector(".track-main span").textContent =
    track.folderLabel + (track.artist && track.artist !== track.folderLabel ? " · " + track.artist : "");

  row.addEventListener("click", (e) => {
    if (e.target.closest(".heart-btn")) return;
    if (isCurrent) { togglePlayPause(); return; }
    playTrack(track.id, true, queueIds);
  });
  row.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); row.click(); }
  });
  row.querySelector(".heart-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    toggleLike(track.id);
  });
  return row;
}

function renderTrackList() {
  const def = playlistDef();
  const list = visibleTracks();
  const total = playlistCount(def.key);
  els.listTitle.textContent = def.label;
  els.listSub.textContent = state.searchQuery
    ? list.length + " of " + total + " songs"
    : total + (total === 1 ? " song" : " songs");

  els.trackList.innerHTML = "";
  const queueIds = list.map((t) => String(t.id));
  list.forEach((track, i) => els.trackList.appendChild(trackRow(track, i, queueIds)));

  if (!list.length) {
    els.empty.hidden = false;
    if (state.searchQuery) {
      els.emptyText.textContent = "“" + state.searchQuery + "” nahi mila.";
      els.emptySub.textContent = "Doosra naam try karo, ya playlist badlo.";
    } else if (def.key === "liked") {
      els.emptyText.textContent = "Abhi koi liked song nahi hai.";
      els.emptySub.textContent = "Kisi song par dil wala button dabao, wo yahan aa jayega.";
    } else {
      els.emptyText.textContent = "Is playlist mein abhi songs nahi hain.";
      els.emptySub.textContent = "";
    }
  } else {
    els.empty.hidden = true;
  }
  updateSaveOfflineButton();
}

function updateSaveOfflineButton() {
  const list = visibleTracks().filter((t) => t.path && !t.path.startsWith("blob:"));
  const allCached = list.length > 0 && list.every((t) => state.cachedPaths.has(t.path));
  els.saveOfflineText.textContent = allCached ? "Saved offline ✓" : "Save offline";
}

/* ── Rendering: library + recents ────────────────────────────────────── */
function renderLibrary() {
  const realCount = state.tracks.filter((t) => !String(t.id).startsWith("local-")).length;
  els.libraryTotal.textContent = realCount + " songs";
  els.libraryGrid.innerHTML = "";
  PLAYLISTS.forEach((pl, i) => {
    const count = playlistCount(pl.key);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "lib-card";
    card.innerHTML =
      '<div class="lib-art" style="background:' + pl.art + '"><span>' + pl.mono + "</span></div>" +
      "<b>" + pl.label + "</b>" +
      "<small>" + (pl.key === "liked" && count === 0 ? "Your favourites" : count + (count === 1 ? " song" : " songs")) + "</small>";
    card.addEventListener("click", () => { selectPlaylist(i); setView("home"); });
    els.libraryGrid.appendChild(card);
  });

  const recents = state.recentIds.map(trackById).filter(Boolean).slice(0, 10);
  els.recentList.innerHTML = "";
  const queueIds = recents.map((t) => String(t.id));
  recents.forEach((track, i) => els.recentList.appendChild(trackRow(track, i, queueIds)));
  els.recentEmpty.style.display = recents.length ? "none" : "block";
}

/* ── Rendering: pill + now playing sync ──────────────────────────────── */
const PLAY_PATH = "M8 5v14l11-7z";
const PAUSE_PATH = "M7 4h4v16H7zM13 4h4v16h-4z";

function syncNowPlaying() {
  const track = currentTrack();
  const def = defForTrack(track);
  const title = track ? track.title : "Select a song";
  const sub = track ? def.label + (track.artist && track.artist !== track.folderLabel ? " · " + track.artist : "") : "LongDrive";

  els.pillTitle.textContent = title;
  els.pillSub.textContent = sub;
  els.pillThumb.textContent = def.mono;
  els.pillThumb.style.background = def.art;

  els.npArt.style.background = def.art;
  els.npArt.classList.toggle("is-playing", state.isPlaying);
  els.npMono.textContent = def.mono;
  els.npKicker.textContent = def.label.toUpperCase();
  els.npTitle.textContent = title;
  els.npArtist.textContent = track ? (track.artist || def.label) : "LongDrive";

  const icon = state.isPlaying ? PAUSE_PATH : PLAY_PATH;
  $("pill-play-icon").innerHTML = '<path d="' + icon + '"/>';
  $("np-play-icon").innerHTML = '<path d="' + icon + '"/>';

  const liked = track ? state.likedIds.has(String(track.id)) : false;
  $("btn-pill-like").classList.toggle("liked", liked);
  $("btn-pill-like").setAttribute("aria-pressed", liked ? "true" : "false");
  $("btn-np-like").classList.toggle("is-on", liked);
  $("btn-np-like").setAttribute("aria-pressed", liked ? "true" : "false");
  $("btn-np-like-text").textContent = liked ? "Liked" : "Like";

  document.title = track && state.isPlaying
    ? "▶ " + track.title + " · LongDrive"
    : "LongDrive — Mehul's Personal Collection";
  syncToggleButtons();
  updateProgressUI();
}

function syncToggleButtons() {
  [["btn-pill-shuffle"], ["btn-np-shuffle"]].forEach(([id]) => {
    const btn = $(id);
    btn.classList.toggle("is-on", state.isShuffle);
    btn.setAttribute("aria-pressed", state.isShuffle ? "true" : "false");
  });
  [["btn-pill-repeat", "pill-repeat-badge"], ["btn-np-repeat", "np-repeat-badge"]].forEach(([id, badgeId]) => {
    const btn = $(id);
    btn.classList.toggle("is-on", state.repeatMode > 0);
    btn.setAttribute("aria-pressed", state.repeatMode > 0 ? "true" : "false");
    $(badgeId).hidden = state.repeatMode !== 2;
  });
}

function updateProgressUI() {
  const dur = audio.duration || 0;
  const cur = audio.currentTime || 0;
  const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
  els.roadFill.style.width = pct + "%";
  els.road.style.setProperty("--head", pct + "%");
  els.road.setAttribute("aria-valuenow", String(Math.round(pct)));
  els.pillTime.textContent = formatTime(cur);
  if (!state.scrubbing) {
    els.npSeek.value = dur > 0 ? String(Math.round((cur / dur) * 1000)) : "0";
    els.npSeek.style.setProperty("--fill", pct + "%");
  }
  els.npElapsed.textContent = formatTime(cur);
  els.npRemaining.textContent = "-" + formatTime(Math.max(0, dur - cur));
  if ("mediaSession" in navigator && dur > 0 && navigator.mediaSession.setPositionState) {
    try {
      navigator.mediaSession.setPositionState({
        duration: dur, playbackRate: audio.playbackRate, position: Math.min(cur, dur)
      });
    } catch (e) {}
  }
}

function refreshLists() {
  renderCoverflow();
  renderTrackList();
  renderLibrary();
  syncNowPlaying();
}

/* ── Audio URL + offline cache ───────────────────────────────────────── */
function trackUrl(track) {
  if (!track || !track.path) return "";
  if (track.path.startsWith("blob:") || track.path.startsWith("data:")) return track.path;
  return AUDIO_BASE + encodeURI(track.path);
}

async function getPlayableUrl(track) {
  if (!track || !track.path) return "";
  if (track.path.startsWith("blob:") || track.path.startsWith("data:")) return track.path;
  if (state.blobUrls.has(track.path)) return state.blobUrls.get(track.path);
  if ("caches" in window) {
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const cached = await cache.match(trackUrl(track));
      if (cached) {
        const url = URL.createObjectURL(await cached.blob());
        state.blobUrls.set(track.path, url);
        state.cachedPaths.add(track.path);
        return url;
      }
    } catch (e) {}
  }
  return trackUrl(track);
}

async function initAudioCache() {
  if (!("caches" in window)) { updateCacheUI(); return; }
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const keys = await cache.keys();
    keys.forEach((req) => {
      try {
        const url = new URL(req.url);
        const marker = "/music/";
        const at = url.pathname.indexOf(marker);
        if (at >= 0) state.cachedPaths.add(decodeURI(url.pathname.slice(at + 1)));
      } catch (e) {}
    });
  } catch (e) {}
  updateCacheUI();
}

function updateCacheUI() {
  const count = state.cachedPaths.size;
  els.cacheCount.textContent = count + " saved";
  els.cacheDesc.textContent = count > 0
    ? count + " song(s) saved on this device for zero-network driving."
    : "Save songs on this device for zero-network playback on long drives.";
  updateSaveOfflineButton();
}

async function cacheTrack(track) {
  if (!track || !track.path || track.path.startsWith("blob:") || !("caches" in window)) return false;
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const url = trackUrl(track);
    if (await cache.match(url)) { state.cachedPaths.add(track.path); return true; }
    const res = await fetch(url);
    if (!res.ok) return false;
    const blob = await res.blob();
    await cache.put(url, new Response(blob, {
      headers: { "Content-Type": blob.type || "audio/mpeg" }
    }));
    state.blobUrls.set(track.path, URL.createObjectURL(blob));
    state.cachedPaths.add(track.path);
    return true;
  } catch (e) {
    return false;
  }
}

async function savePlaylistOffline() {
  const list = visibleTracks().filter((t) => t.path && !t.path.startsWith("blob:"));
  if (!list.length) { showToast("Is playlist mein save karne ko songs nahi hain."); return; }
  if (!("caches" in window)) { showToast("Is browser mein offline save available nahi hai."); return; }
  showToast("Saving " + list.length + " songs for offline drive…");
  let done = 0;
  for (const track of list) {
    els.saveOfflineText.textContent = "Saving " + (done + 1) + "/" + list.length + "…";
    if (await cacheTrack(track)) done++;
  }
  updateCacheUI();
  renderTrackList();
  showToast(done === list.length
    ? "✓ " + done + " songs saved. Zero network par bhi chalenge."
    : done + " of " + list.length + " songs saved.");
}

async function clearAudioCache() {
  if ("caches" in window) {
    try { await caches.delete(AUDIO_CACHE_NAME); } catch (e) {}
  }
  state.cachedPaths.clear();
  state.blobUrls.forEach((url) => URL.revokeObjectURL(url));
  state.blobUrls.clear();
  updateCacheUI();
  renderTrackList();
  showToast("Offline cache cleared.");
}

/* ── Web Audio EQ ──────────────────────────────────────────────────────
   The audio host (GitHub Pages) sends Access-Control-Allow-Origin: *,
   and the <audio> element uses crossorigin="anonymous", so routing
   through Web Audio is safe and will not silence playback. The graph is
   created lazily on the first user-initiated play. If anything fails,
   we simply never create the graph and audio plays direct. */
const eq = { ctx: null, filters: [], ready: false, failed: false };

function initEq() {
  if (eq.ready || eq.failed) {
    if (eq.ctx && eq.ctx.state === "suspended") eq.ctx.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { eq.failed = true; return; }
    eq.ctx = new AC();
    const source = eq.ctx.createMediaElementSource(audio);
    const low = eq.ctx.createBiquadFilter();
    low.type = "lowshelf"; low.frequency.value = 200;
    const mid = eq.ctx.createBiquadFilter();
    mid.type = "peaking"; mid.frequency.value = 1000; mid.Q.value = 0.9;
    const high = eq.ctx.createBiquadFilter();
    high.type = "highshelf"; high.frequency.value = 6000;
    eq.filters = [low, mid, high];
    source.connect(low); low.connect(mid); mid.connect(high);
    high.connect(eq.ctx.destination);
    eq.ready = true;
    applyEqGains();
    if (eq.ctx.state === "suspended") eq.ctx.resume().catch(() => {});
  } catch (e) {
    eq.failed = true;
    console.warn("EQ unavailable, playing direct:", e);
  }
}

function applyEqGains() {
  if (!eq.ready) return;
  const gains = (EQ_PRESETS[state.eqPreset] || EQ_PRESETS.Flat).gains;
  eq.filters.forEach((filter, i) => {
    filter.gain.setTargetAtTime(gains[i], eq.ctx.currentTime, 0.03);
  });
}

function setEqPreset(preset, announce) {
  if (!EQ_PRESETS[preset]) preset = "Flat";
  state.eqPreset = preset;
  store("pmp_eq", preset);
  applyEqGains();
  const label = EQ_PRESETS[preset].label;
  $("np-eq-label").textContent = label;
  $("settings-eq-value").textContent = label;
  document.querySelectorAll(".preset-btn[data-preset]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-preset") === preset);
  });
  if (announce) showToast("EQ: " + label);
}

/* ── Playback ────────────────────────────────────────────────────────── */
async function playTrack(id, autoplay, queueIds) {
  const track = trackById(id);
  if (!track) return;
  if (queueIds && queueIds.length) state.queueIds = queueIds.slice();
  if (!state.queueIds.includes(String(track.id))) {
    state.queueIds = visibleTracks().map((t) => String(t.id));
    if (!state.queueIds.includes(String(track.id))) state.queueIds = [String(track.id)];
  }
  state.currentTrackId = String(track.id);
  store("pmp_last_track", String(track.id));

  state.recentIds = [String(track.id), ...state.recentIds.filter((r) => r !== String(track.id))].slice(0, 30);
  store("pmp_recents", JSON.stringify(state.recentIds));

  const url = await getPlayableUrl(track);
  if (String(state.currentTrackId) !== String(track.id)) return; /* user skipped fast */
  if (audio.src !== url) audio.src = url;
  audio.playbackRate = state.playbackRate;
  audio.volume = state.isMuted ? 0 : state.volume;

  syncNowPlaying();
  renderTrackList();
  renderLibrary();
  updateMediaSession(track);

  if (autoplay) {
    initEq();
    try { await audio.play(); }
    catch (e) { /* autoplay policy / load error: UI stays paused */ }
  }
  syncNowPlaying();
}

function togglePlayPause() {
  if (!state.currentTrackId) {
    const list = visibleTracks();
    if (list.length) playTrack(list[0].id, true, list.map((t) => String(t.id)));
    return;
  }
  if (audio.paused) {
    initEq();
    audio.play().catch(() => showToast("Song load nahi ho raha, network check karo."));
  } else {
    audio.pause();
  }
}

function queueTracks() {
  const fromQueue = state.queueIds.map(trackById).filter(Boolean);
  return fromQueue.length ? fromQueue : visibleTracks();
}

function playNext(manual) {
  const queue = queueTracks();
  if (!queue.length) return;
  const idx = queue.findIndex((t) => String(t.id) === String(state.currentTrackId));
  if (state.isShuffle && queue.length > 1) {
    let next = queue[Math.floor(Math.random() * queue.length)];
    while (String(next.id) === String(state.currentTrackId)) {
      next = queue[Math.floor(Math.random() * queue.length)];
    }
    playTrack(next.id, true, state.queueIds);
    return;
  }
  const isLast = idx === queue.length - 1;
  if (isLast && !manual && state.repeatMode === 0) {
    audio.pause();
    audio.currentTime = 0;
    syncNowPlaying();
    return;
  }
  const next = queue[(idx + 1) % queue.length];
  playTrack(next.id, true, state.queueIds);
}

function playPrev() {
  /* Restart the song if we're a few seconds in, like most players. */
  if (audio.currentTime > 4) { audio.currentTime = 0; return; }
  const queue = queueTracks();
  if (!queue.length) return;
  const idx = queue.findIndex((t) => String(t.id) === String(state.currentTrackId));
  const prev = queue[(idx - 1 + queue.length) % queue.length];
  playTrack(prev.id, true, state.queueIds);
}

function toggleShuffle() {
  state.isShuffle = !state.isShuffle;
  store("pmp_shuffle", state.isShuffle ? "1" : "0");
  syncToggleButtons();
  showToast(state.isShuffle ? "Shuffle On" : "Shuffle Off");
}

function toggleRepeat() {
  state.repeatMode = (state.repeatMode + 1) % 3;
  store("pmp_repeat", String(state.repeatMode));
  syncToggleButtons();
  showToast(["Repeat Off", "Repeat All", "Repeat One"][state.repeatMode]);
}

function toggleLike(id) {
  const key = String(id);
  if (state.likedIds.has(key)) {
    state.likedIds.delete(key);
    showToast("Liked se hataya.");
  } else {
    state.likedIds.add(key);
    showToast("Liked Songs mein add ho gaya ♥");
  }
  store("pmp_liked", JSON.stringify([...state.likedIds]));
  refreshLists();
}

function seekToFraction(frac) {
  const dur = audio.duration || 0;
  if (!dur) return;
  audio.currentTime = Math.max(0, Math.min(dur, frac * dur));
  updateProgressUI();
}

function setVolume(value, announce) {
  state.volume = Math.max(0, Math.min(1, value));
  if (state.volume > 0) state.isMuted = false;
  audio.volume = state.isMuted ? 0 : state.volume;
  store("pmp_volume", String(state.volume));
  syncVolumeUI();
  if (announce) showToast("Volume " + Math.round(state.volume * 100) + "%");
}
function toggleMute() {
  state.isMuted = !state.isMuted;
  audio.volume = state.isMuted ? 0 : state.volume;
  syncVolumeUI();
  showToast(state.isMuted ? "Muted" : "Volume " + Math.round(state.volume * 100) + "%");
}
function syncVolumeUI() {
  const pct = Math.round((state.isMuted ? 0 : state.volume) * 100);
  [$("np-volume-slider"), $("settings-volume-slider")].forEach((slider) => {
    slider.value = String(pct);
    slider.style.setProperty("--fill", pct + "%");
  });
}

function setSpeed(rate) {
  state.playbackRate = rate;
  audio.playbackRate = rate;
  store("pmp_speed", String(rate));
  [$("np-speed-select"), $("settings-speed-select")].forEach((sel) => { sel.value = String(rate); });
}

/* ── Sleep timer ─────────────────────────────────────────────────────── */
function setSleepTimer(value) {
  cancelSleepTimer(false);
  document.querySelectorAll(".preset-btn[data-timer]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-timer") === String(value));
  });
  if (value === "track") {
    state.sleepEndOfTrack = true;
    syncTimerLabels("End of track");
    showToast("Sleep timer: song khatam hote hi band.");
    return;
  }
  const minutes = parseInt(value, 10) || 0;
  if (!minutes) {
    syncTimerLabels("Off");
    return;
  }
  state.sleepEndsAt = Date.now() + minutes * 60 * 1000;
  syncTimerLabels(minutes + " min");
  state.sleepTimer = setTimeout(() => {
    audio.pause();
    cancelSleepTimer(false);
    document.querySelectorAll(".preset-btn[data-timer]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-timer") === "0");
    });
    syncTimerLabels("Off");
    showToast("Sleep timer: music band. Good night 🌙");
  }, minutes * 60 * 1000);
  showToast("Sleep timer: " + minutes + " minute mein band hoga.");
}
function cancelSleepTimer(syncButtons) {
  if (state.sleepTimer) clearTimeout(state.sleepTimer);
  state.sleepTimer = null;
  state.sleepEndsAt = null;
  state.sleepEndOfTrack = false;
  if (syncButtons !== false) syncTimerLabels("Off");
}
function syncTimerLabels(text) {
  $("np-timer-label").textContent = text;
  $("settings-timer-value").textContent = text;
}

/* ── Media Session (lock screen / car controls) ──────────────────────── */
function updateMediaSession(track) {
  if (!("mediaSession" in navigator) || !track) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist || "LongDrive",
      album: track.folderLabel || "LongDrive"
    });
    navigator.mediaSession.setActionHandler("play", () => { initEq(); audio.play().catch(() => {}); });
    navigator.mediaSession.setActionHandler("pause", () => audio.pause());
    navigator.mediaSession.setActionHandler("previoustrack", playPrev);
    navigator.mediaSession.setActionHandler("nexttrack", () => playNext(true));
    navigator.mediaSession.setActionHandler("seekto", (details) => {
      if (details.seekTime !== undefined && audio.duration) audio.currentTime = details.seekTime;
    });
  } catch (e) {}
}

/* ── Views, Drive Mode, sheets ───────────────────────────────────────── */
function setView(view) {
  state.view = view;
  document.querySelectorAll(".view").forEach((el) => {
    el.classList.toggle("is-active", el.id === "view-" + view);
  });
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-view") === view);
  });
  if (view === "library") renderLibrary();
  if (view === "playing") syncNowPlaying();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setDriveMode(on) {
  state.driveMode = on;
  document.body.classList.toggle("drive", on);
  const btn = $("btn-drive");
  btn.classList.toggle("on", on);
  btn.textContent = on ? "DRIVE ON" : "DRIVE MODE";
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  if (on) setView("home");
  showToast(on ? "Drive Mode On — bade controls, no distraction." : "Drive Mode Off");
}

function openSheet(id) {
  closeSheets();
  $(id).hidden = false;
  $("sheet-backdrop").hidden = false;
}
function closeSheets() {
  $("sheet-eq").hidden = true;
  $("sheet-timer").hidden = true;
  $("sheet-backdrop").hidden = true;
}

/* ── Local files ─────────────────────────────────────────────────────── */
function addLocalFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) =>
    f.type.startsWith("audio/") || /\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(f.name));
  if (!files.length) return;
  const newTracks = files.map((file, i) => ({
    id: "local-" + Date.now() + "-" + i,
    title: cleanTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ")),
    artist: "Local Audio File",
    album: "Local Imports",
    folder: "Local Imports",
    folderLabel: "Local Imports",
    filename: file.name,
    path: URL.createObjectURL(file)
  }));
  state.tracks = [...newTracks, ...state.tracks];
  showToast(newTracks.length + (newTracks.length > 1 ? " songs" : " song") + " add ho gaye.");
  setView("home");
  playTrack(newTracks[0].id, true, newTracks.map((t) => String(t.id)));
  renderLibrary();
}

/* ── Events ──────────────────────────────────────────────────────────── */
function initEvents() {
  initCoverflowSwipe();

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.getAttribute("data-view")));
  });

  $("btn-drive").addEventListener("click", () => setDriveMode(!state.driveMode));

  els.search.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderTrackList();
  });

  $("btn-shuffle-play").addEventListener("click", () => {
    const list = visibleTracks();
    if (!list.length) { showToast("Is playlist mein songs nahi hain."); return; }
    if (!state.isShuffle) toggleShuffle();
    const pick = list[Math.floor(Math.random() * list.length)];
    playTrack(pick.id, true, list.map((t) => String(t.id)));
  });
  $("btn-save-offline").addEventListener("click", savePlaylistOffline);
  $("btn-save-current-playlist").addEventListener("click", savePlaylistOffline);
  $("btn-clear-cache").addEventListener("click", clearAudioCache);

  /* Pill */
  $("btn-pill-play").addEventListener("click", togglePlayPause);
  $("btn-pill-next").addEventListener("click", () => playNext(true));
  $("btn-pill-prev").addEventListener("click", playPrev);
  $("btn-pill-shuffle").addEventListener("click", toggleShuffle);
  $("btn-pill-repeat").addEventListener("click", toggleRepeat);
  $("btn-pill-like").addEventListener("click", () => {
    if (state.currentTrackId) toggleLike(state.currentTrackId);
  });
  $("pill-mini").addEventListener("click", (e) => {
    if (e.target.closest("#road-progress")) return;
    setView("playing");
  });

  /* Road-dash seek: click + drag */
  const roadSeek = (e) => {
    const rect = els.road.getBoundingClientRect();
    seekToFraction((e.clientX - rect.left) / rect.width);
  };
  els.road.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    state.scrubbing = true;
    els.road.classList.add("scrubbing");
    els.road.setPointerCapture(e.pointerId);
    roadSeek(e);
  });
  els.road.addEventListener("pointermove", (e) => { if (state.scrubbing) roadSeek(e); });
  const endScrub = () => { state.scrubbing = false; els.road.classList.remove("scrubbing"); };
  els.road.addEventListener("pointerup", endScrub);
  els.road.addEventListener("pointercancel", endScrub);
  els.road.addEventListener("keydown", (e) => {
    if (!audio.duration) return;
    if (e.key === "ArrowRight") { e.preventDefault(); audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); }
    if (e.key === "ArrowLeft") { e.preventDefault(); audio.currentTime = Math.max(0, audio.currentTime - 5); }
  });

  /* Now Playing */
  $("btn-np-play").addEventListener("click", togglePlayPause);
  $("btn-np-next").addEventListener("click", () => playNext(true));
  $("btn-np-prev").addEventListener("click", playPrev);
  $("btn-np-shuffle").addEventListener("click", toggleShuffle);
  $("btn-np-repeat").addEventListener("click", toggleRepeat);
  $("btn-np-like").addEventListener("click", () => {
    if (state.currentTrackId) toggleLike(state.currentTrackId);
  });
  $("btn-np-eq").addEventListener("click", () => openSheet("sheet-eq"));
  $("btn-np-timer").addEventListener("click", () => openSheet("sheet-timer"));
  $("btn-np-mute").addEventListener("click", toggleMute);
  els.npSeek.addEventListener("input", (e) => {
    state.scrubbing = true;
    seekToFraction(parseInt(e.target.value, 10) / 1000);
    els.npSeek.style.setProperty("--fill", (parseInt(e.target.value, 10) / 10) + "%");
  });
  els.npSeek.addEventListener("change", () => { state.scrubbing = false; updateProgressUI(); });

  /* Volume + speed (both places stay in sync) */
  [$("np-volume-slider"), $("settings-volume-slider")].forEach((slider) => {
    slider.addEventListener("input", (e) => setVolume(parseInt(e.target.value, 10) / 100));
  });
  [$("np-speed-select"), $("settings-speed-select")].forEach((sel) => {
    sel.addEventListener("change", (e) => {
      setSpeed(parseFloat(e.target.value));
      showToast("Speed " + e.target.value + "x");
    });
  });

  /* EQ + timer presets (settings + sheets) */
  document.querySelectorAll(".preset-btn[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => { initEq(); setEqPreset(btn.getAttribute("data-preset"), true); });
  });
  document.querySelectorAll(".preset-btn[data-timer]").forEach((btn) => {
    btn.addEventListener("click", () => setSleepTimer(btn.getAttribute("data-timer")));
  });
  document.querySelectorAll("[data-close-sheet]").forEach((btn) => {
    btn.addEventListener("click", closeSheets);
  });
  $("sheet-backdrop").addEventListener("click", closeSheets);

  /* Local files */
  const openPicker = () => els.fileInput.click();
  $("btn-add-files-library").addEventListener("click", openPicker);
  $("btn-add-files-settings").addEventListener("click", openPicker);
  els.fileInput.addEventListener("change", (e) => {
    addLocalFiles(e.target.files);
    e.target.value = "";
  });

  /* Audio element */
  audio.addEventListener("play", () => { state.isPlaying = true; syncNowPlaying(); renderTrackList(); });
  audio.addEventListener("pause", () => { state.isPlaying = false; syncNowPlaying(); renderTrackList(); });
  audio.addEventListener("timeupdate", updateProgressUI);
  audio.addEventListener("loadedmetadata", updateProgressUI);
  audio.addEventListener("durationchange", updateProgressUI);
  audio.addEventListener("ended", () => {
    if (state.sleepEndOfTrack) {
      cancelSleepTimer(false);
      document.querySelectorAll(".preset-btn[data-timer]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-timer") === "0");
      });
      syncTimerLabels("Off");
      showToast("Sleep timer: song khatam, music band. 🌙");
      state.isPlaying = false;
      syncNowPlaying();
      return;
    }
    if (state.repeatMode === 2) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }
    playNext(false);
  });
  audio.addEventListener("error", () => {
    if (state.currentTrackId && audio.src) {
      showToast("Ye song load nahi ho raha. Network check karke phir try karo.");
    }
  });

  /* Keyboard shortcuts (desktop) */
  window.addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (e.code === "Space") { e.preventDefault(); togglePlayPause(); }
    else if (e.key === "n" || e.key === "N") playNext(true);
    else if (e.key === "p" || e.key === "P") playPrev();
    else if (e.key === "s" || e.key === "S") toggleShuffle();
    else if (e.key === "r" || e.key === "R") toggleRepeat();
    else if (e.key === "l" || e.key === "L") { if (state.currentTrackId) toggleLike(state.currentTrackId); }
    else if (e.key === "m" || e.key === "M") toggleMute();
    else if (e.key === "ArrowRight" && audio.duration) audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
    else if (e.key === "ArrowLeft") audio.currentTime = Math.max(0, audio.currentTime - 5);
    else if (e.key === "ArrowUp") { e.preventDefault(); setVolume(state.volume + 0.05, true); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setVolume(state.volume - 0.05, true); }
    else if (e.key === "Escape") closeSheets();
  });

  /* Coverflow card size changes at breakpoints → re-layout */
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderCoverflow, 150);
  });
}

/* ── Init ────────────────────────────────────────────────────────────── */
async function init() {
  restoreSettings();
  initEvents();
  setEqPreset(state.eqPreset, false);
  setSpeed(state.playbackRate);
  syncVolumeUI();
  syncTimerLabels("Off");
  document.querySelectorAll(".preset-btn[data-timer]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-timer") === "0");
  });

  await loadTracks();
  await initAudioCache();

  renderCoverflow();
  renderTrackList();
  renderLibrary();

  /* Restore last track (paused), else cue the first Old Is Gold song —
     the sample's hero track — without autoplaying. */
  const savedId = readStore("pmp_last_track");
  let cue = savedId ? trackById(savedId) : null;
  if (!cue) {
    const oldGold = state.tracks.filter((t) => playlistKeyForTrack(t) === "old-is-gold");
    cue = oldGold.find((t) => t.title.startsWith("Chura Liya")) || oldGold[0] || state.tracks[0];
  }
  if (cue) {
    const list = visibleTracks();
    await playTrack(cue.id, false, list.length ? list.map((t) => String(t.id)) : [String(cue.id)]);
  }
  syncNowPlaying();
}

document.addEventListener("DOMContentLoaded", init);

/* Small public API for debugging / future embedding. */
window.LongDriveApp = {
  state, PLAYLISTS, AUDIO_BASE, eq,
  selectPlaylist, playTrack, togglePlayPause, playNext, playPrev,
  toggleShuffle, toggleRepeat, toggleLike, setEqPreset, setSleepTimer,
  setDriveMode, setView, visibleTracks, playlistCount,
  addLocalFiles, savePlaylistOffline, clearAudioCache
};
