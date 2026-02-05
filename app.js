// Nick’s Joke Generator (offline-first)
// Online source (optional): https://v2.jokeapi.dev/ (safe-mode, single type)

const $ = (sel) => document.querySelector(sel);
const els = {
  jokeText: $('#jokeText'),
  pillSource: $('#pillSource'),
  pillCategory: $('#pillCategory'),
  btnNew: $('#btnNew'),
  btnCopy: $('#btnCopy'),
  btnShare: $('#btnShare'),
  btnFav: $('#btnFav'),
  btnClearFav: $('#btnClearFav'),
  btnRandomFav: $('#btnRandomFav'),
  category: $('#category'),
  autoToggle: $('#autoToggle'),
  interval: $('#interval'),
  preferApi: $('#preferApi'),
  favsList: $('#favsList'),
  favsEmpty: $('#favsEmpty'),
  toast: $('#toast'),
  btnMore: $('#btnMore'),
  moreDialog: $('#moreDialog'),
  moreClose: $('#moreClose'),
  btnAbout: $('#btnAbout'),
  aboutDialog: $('#aboutDialog'),
  aboutClose: $('#aboutClose')
};

/**
 * Offline jokes dataset
 * - clean-only
 * - single-line (no NSFW)
 */
const OFFLINE_JOKES = [
  { category: 'Programming', text: 'Why do programmers confuse Halloween and Christmas? Because OCT 31 == DEC 25.' },
  { category: 'Programming', text: 'I told my computer I needed a break… it said “No problem — I’ll go to sleep.”' },
  { category: 'Programming', text: 'A SQL query walks into a bar, walks up to two tables and asks: “Can I join you?”' },
  { category: 'Programming', text: 'Debugging is like being a detective… but the suspect is your own code.' },
  { category: 'Programming', text: 'I tried to write a joke in binary… but it was too long to decode.' },

  { category: 'Dad', text: 'I used to hate facial hair… but then it grew on me.' },
  { category: 'Dad', text: 'I’m reading a book on anti-gravity. It’s impossible to put down.' },
  { category: 'Dad', text: 'I don’t trust stairs. They’re always up to something.' },
  { category: 'Dad', text: 'I told my suitcase there will be no vacation this year. Now I’m dealing with emotional baggage.' },
  { category: 'Dad', text: 'I used to play piano by ear. Now I use my hands.' },

  { category: 'Pun', text: 'I wondered why the baseball was getting bigger. Then it hit me.' },
  { category: 'Pun', text: 'I’m on a seafood diet. I see food and I eat it.' },
  { category: 'Pun', text: 'I asked the librarian if the library had books on glue. She said, “They’re in the sticky section.”' },
  { category: 'Pun', text: 'I got fired from the calendar factory. All I did was take a day off.' },
  { category: 'Pun', text: 'I used to be afraid of hurdles, but I got over it.' },

  { category: 'One-liners', text: 'My Wi‑Fi went down for five minutes, so I had to talk to my family. They seem nice.' },
  { category: 'One-liners', text: 'I’m not lazy — I’m just on energy-saving mode.' },
  { category: 'One-liners', text: 'I told my fridge a joke… it couldn’t stop chilling.' },
  { category: 'One-liners', text: 'I’d tell you a construction joke, but I’m still working on it.' },
  { category: 'One-liners', text: 'I’m great at multitasking. I can waste time, be unproductive, and procrastinate all at once.' },

  { category: 'Work', text: 'My boss said “Dress for the job you want,” so I showed up in pajamas: professional napper.' },
  { category: 'Work', text: 'I have a meeting about having fewer meetings. It’s scheduled for an hour.' },
  { category: 'Work', text: 'I love deadlines. I like the whooshing sound they make as they fly by.' },
  { category: 'Work', text: 'At work, my “can-do attitude” is mostly me saying “can do… tomorrow.”' },
  { category: 'Work', text: 'My to-do list is just a list of things I will not do today.' },

  { category: 'Animals', text: 'Why don’t elephants use computers? They’re afraid of the mouse.' },
  { category: 'Animals', text: 'What do you call a fish wearing a bowtie? Sofishticated.' },
  { category: 'Animals', text: 'Why did the scarecrow win an award? Because he was outstanding in his field.' },
  { category: 'Animals', text: 'What do you call a bear with no teeth? A gummy bear.' },
  { category: 'Animals', text: 'Why did the chicken join a band? Because it had the drumsticks.' },

  { category: 'Science', text: 'Why can’t you trust atoms? They make up everything.' },
  { category: 'Science', text: 'I would tell a chemistry joke, but I know I wouldn’t get a reaction.' },
  { category: 'Science', text: 'Parallel lines have so much in common. It’s a shame they’ll never meet.' },
  { category: 'Science', text: 'I tried to catch fog yesterday. Mist.' },
  { category: 'Science', text: 'Why did the photon check a suitcase? It was traveling light.' },

  { category: 'Food', text: 'Why did the tomato blush? Because it saw the salad dressing.' },
  { category: 'Food', text: 'I butter believe it: toast is just bread’s glow-up.' },
  { category: 'Food', text: 'I’m friends with all my leftovers. We have great chemistry — especially at midnight.' },
  { category: 'Food', text: 'What did one plate say to the other plate? “Lunch is on me.”' },
  { category: 'Food', text: 'Why did the coffee taste like dirt? Because it was ground this morning.' },

  { category: 'Life', text: 'I tried to make a belt out of watches… it was a waist of time.' },
  { category: 'Life', text: 'I used to be a baker, but I couldn’t make enough dough.' },
  { category: 'Life', text: 'I started a band called “999 Megabytes”… we still haven’t got a gig.' },
  { category: 'Life', text: 'I used to be indecisive. Now I’m not sure.' },
  { category: 'Life', text: 'My phone and I have a great relationship — it keeps telling me it needs more space.' },
];

// JokeAPI categories (safe-mode compatible)
const API_CATEGORIES = ['Any', 'Programming', 'Misc', 'Pun', 'Christmas'];

const BANNED_API_CATEGORIES = new Set(['Dark', 'Spooky']);
// Extra-local “clean only” filter (belt & suspenders for online jokes)
const SENSITIVE_TEXT_RE = new RegExp(
  String.raw`\b(` +
    [
      // violence / death
      'kill','killed','killing','murder','murdered','suicide','die','died','dead','death',
      'stab','stabbed','shoot','shot','gun','blood',
      // adult / explicit
      'sex','nude','porn',
      // hate / harassment (very small set; API already filters a lot)
      'slur','racist',
      // drugs
      'cocaine','heroin','meth','weed','overdose','drug','drugs'
    ].join('|') +
  String.raw`)\b`,
  'i'
);

function isJokeClean(text) {
  const t = String(text ?? '').trim();
  if (!t) return false;
  // If it matches sensitive topics, reject it.
  if (SENSITIVE_TEXT_RE.test(t)) return false;
  return true;
}

const STORAGE_KEY = 'ng_favs_v1';

let state = {
  current: null, // { id, text, category, source }
  timer: null,
  favs: loadFavs()
};

init();

function init() {
  hydrateCategories();
  wireEvents();
  renderFavs();

  const shared = readSharedJokeFromUrl();
  if (shared) {
    setCurrentJoke({
      id: hash(shared.text),
      text: shared.text,
      category: shared.category || 'Shared',
      source: 'Link'
    });
  } else {
    // show a first joke quickly
    generateJoke();
  }
}

function hydrateCategories() {
  const offlineCats = [...new Set(OFFLINE_JOKES.map(j => j.category))].sort((a,b)=>a.localeCompare(b));
  const all = new Set(['Any', ...offlineCats, ...API_CATEGORIES]);

  els.category.innerHTML = '';
  for (const c of [...all].sort((a,b)=>{
    if (a==='Any') return -1;
    if (b==='Any') return 1;
    return a.localeCompare(b);
  })) {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    els.category.appendChild(opt);
  }
  els.category.value = 'Any';
}

function wireEvents() {
  els.btnNew.addEventListener('click', generateJoke);

  els.btnCopy.addEventListener('click', async () => {
    if (!state.current) return;
    await copyText(state.current.text);
    toast('Copied');
  });

  els.btnShare.addEventListener('click', async () => {
    if (!state.current) return;
    const url = makeShareUrl(state.current);

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Nick’s Joke Generator',
          text: state.current.text,
          url
        });
        toast('Shared');
      } catch {
        // user cancelled or share failed — fall back quietly
        await copyText(url);
        toast('Link copied');
      }
    } else {
      await copyText(url);
      toast('Link copied');
    }
  });

  els.btnFav.addEventListener('click', () => {
    if (!state.current) return;
    toggleFav(state.current);
    renderFavs();
    syncFavButton();
  });

  els.btnClearFav.addEventListener('click', () => {
    if (!state.favs.length) return;
    const ok = confirm('Clear all favourites?');
    if (!ok) return;
    state.favs = [];
    saveFavs(state.favs);
    renderFavs();
    syncFavButton();
    toast('Favourites cleared');
  });

  els.btnRandomFav.addEventListener('click', () => {
    if (!state.favs.length) {
      toast('No favourites yet');
      return;
    }
    const pick = state.favs[Math.floor(Math.random() * state.favs.length)];
    setCurrentJoke({ ...pick, source: 'Favourites' });
    toast('From favourites');
  });

  els.autoToggle.addEventListener('change', () => {
    if (els.autoToggle.checked) startAuto();
    else stopAuto();
  });

  els.interval.addEventListener('change', () => {
    if (els.autoToggle.checked) startAuto(true);
  });

  els.category.addEventListener('change', () => {
    if (els.autoToggle.checked) {
      // keep timing but generate immediately on category change
      generateJoke();
    }
  });

  // More (Options + Favourites in one place)
  els.btnMore?.addEventListener('click', () => {
    if (!els.moreDialog) return;
    try {
      els.moreDialog.showModal();
    } catch {
      // If <dialog> unsupported, just scroll user to the footer About.
      toast('More');
    }
  });

  els.moreClose?.addEventListener('click', () => {
    els.moreDialog?.close();
  });

  els.moreDialog?.addEventListener('click', (e) => {
    if (e.target === els.moreDialog) els.moreDialog.close();
  });

  // About (subtle, no clutter)
  els.btnAbout?.addEventListener('click', () => {
    if (!els.aboutDialog) return;
    try {
      els.aboutDialog.showModal();
    } catch {
      // If <dialog> unsupported, fall back to basic alert
      alert('Made by Pickle 🥒 — Nick\'s OpenClaw.');
    }
  });

  els.aboutClose?.addEventListener('click', () => {
    els.aboutDialog?.close();
  });

  els.aboutDialog?.addEventListener('click', (e) => {
    // click outside inner card closes
    if (e.target === els.aboutDialog) els.aboutDialog.close();
  });
}

async function generateJoke() {
  const category = els.category.value || 'Any';
  const preferApi = !!els.preferApi.checked;

  els.btnNew.disabled = true;
  els.btnNew.textContent = 'Generating…';

  try {
    let joke = null;

    if (preferApi) {
      joke = await fetchApiJoke(category);
    }

    if (!joke) {
      joke = pickOfflineJoke(category);
    }

    setCurrentJoke(joke);
  } finally {
    els.btnNew.disabled = false;
    els.btnNew.textContent = 'Generate joke';
  }
}

function pickOfflineJoke(category) {
  const pool = category === 'Any'
    ? OFFLINE_JOKES
    : OFFLINE_JOKES.filter(j => j.category === category);

  const item = (pool.length ? pool : OFFLINE_JOKES)[Math.floor(Math.random() * (pool.length ? pool.length : OFFLINE_JOKES.length))];

  return {
    id: hash(item.category + '|' + item.text),
    text: item.text,
    category: item.category,
    source: 'Offline'
  };
}

async function fetchApiJoke(category) {
  // JokeAPI supports a limited set of categories; if user picks a custom offline category,
  // we still try “Any” online and rely on the offline filter for exact category.
  const apiCategory = API_CATEGORIES.includes(category) ? category : 'Any';
  const url = new URL(`https://v2.jokeapi.dev/joke/${encodeURIComponent(apiCategory)}`);
  url.searchParams.set('type', 'single');
  url.searchParams.set('safe-mode', '');
  url.searchParams.set('lang', 'en');

  // Extra safeguard: blacklist some themes (still safe-mode, but we keep it extra clean)
  url.searchParams.set('blacklistFlags', 'nsfw,religious,political,racist,sexist,explicit');

  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(url.toString(), { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.error) return null;
    if (data.type !== 'single' || !data.joke) return null;

    const text = String(data.joke).trim();
    const cat = data.category || apiCategory;

    // If anything feels off, fall back to offline immediately.
    if (BANNED_API_CATEGORIES.has(cat)) return null;
    if (!isJokeClean(text)) return null;

    return {
      id: hash('api|' + (data.id ?? text)),
      text,
      category: cat,
      source: 'Online'
    };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

function setCurrentJoke(joke) {
  state.current = joke;
  els.jokeText.textContent = joke.text;
  els.pillSource.textContent = joke.source;
  els.pillCategory.textContent = joke.category || '—';
  syncFavButton();

  // Update address bar to remove old share params once a new joke is generated
  // but keep the page clean (no hard navigation).
  if (!location.search) return;
  try {
    const u = new URL(location.href);
    u.searchParams.delete('j');
    u.searchParams.delete('c');
    history.replaceState({}, '', u.toString());
  } catch {}
}

function syncFavButton() {
  const isFav = state.current ? state.favs.some(f => f.id === state.current.id) : false;
  els.btnFav.setAttribute('aria-pressed', String(isFav));
  els.btnFav.title = isFav ? 'Favourited' : 'Favourite';
  els.btnFav.setAttribute('aria-label', isFav ? 'Favourited' : 'Favourite');
  els.btnFav.innerHTML = `<span class="icon" aria-hidden="true">${isFav ? '★' : '☆'}</span>`;
}

function toggleFav(joke) {
  const idx = state.favs.findIndex(f => f.id === joke.id);
  if (idx >= 0) {
    state.favs.splice(idx, 1);
    saveFavs(state.favs);
    toast('Removed from favourites');
    return;
  }

  state.favs.unshift({
    id: joke.id,
    text: joke.text,
    category: joke.category,
    source: joke.source
  });
  state.favs = state.favs.slice(0, 200);
  saveFavs(state.favs);
  toast('Added to favourites');
}

function renderFavs() {
  els.favsList.innerHTML = '';
  els.favsEmpty.hidden = state.favs.length !== 0;

  for (const fav of state.favs) {
    const li = document.createElement('li');
    li.className = 'fav';

    const top = document.createElement('div');
    top.className = 'fav__top';

    const p = document.createElement('p');
    p.className = 'fav__text';
    p.textContent = fav.text;

    const actions = document.createElement('div');
    actions.style.display = 'flex';
    actions.style.gap = '8px';

    const btnUse = document.createElement('button');
    btnUse.type = 'button';
    btnUse.className = 'iconbtn';
    btnUse.title = 'Use this joke';
    btnUse.setAttribute('aria-label', 'Use this joke');
    btnUse.innerHTML = '<span class="icon" aria-hidden="true">↺</span>';
    btnUse.addEventListener('click', () => {
      setCurrentJoke({ ...fav, source: 'Favourites' });
      toast('Loaded favourite');
    });

    const btnRemove = document.createElement('button');
    btnRemove.type = 'button';
    btnRemove.className = 'iconbtn';
    btnRemove.title = 'Remove from favourites';
    btnRemove.setAttribute('aria-label', 'Remove from favourites');
    btnRemove.innerHTML = '<span class="icon" aria-hidden="true">×</span>';
    btnRemove.addEventListener('click', () => {
      state.favs = state.favs.filter(f => f.id !== fav.id);
      saveFavs(state.favs);
      renderFavs();
      syncFavButton();
      toast('Removed');
    });

    actions.append(btnUse, btnRemove);
    top.append(p, actions);

    const meta = document.createElement('div');
    meta.className = 'fav__meta';

    const cat = document.createElement('span');
    cat.textContent = `Category: ${fav.category || '—'}`;

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'iconbtn';
    copy.title = 'Copy joke';
    copy.setAttribute('aria-label', 'Copy joke');
    copy.innerHTML = '<span class="icon" aria-hidden="true">⧉</span>';
    copy.addEventListener('click', async () => {
      await copyText(fav.text);
      toast('Copied');
    });

    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'iconbtn';
    link.title = 'Copy share link';
    link.setAttribute('aria-label', 'Copy share link');
    link.innerHTML = '<span class="icon" aria-hidden="true">🔗</span>';
    link.addEventListener('click', async () => {
      const url = makeShareUrl(fav);
      await copyText(url);
      toast('Link copied');
    });

    meta.append(cat, copy, link);

    li.append(top, meta);
    els.favsList.appendChild(li);
  }
}

function startAuto(restart = false) {
  const sec = clamp(parseInt(els.interval.value, 10) || 10, 3, 120);
  els.interval.value = String(sec);

  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }

  if (!restart) toast(`Auto: every ${sec}s`);
  state.timer = setInterval(() => generateJoke(), sec * 1000);
}

function stopAuto() {
  if (state.timer) clearInterval(state.timer);
  state.timer = null;
  toast('Auto off');
}

function loadFavs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFavs(favs) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(favs)); } catch {}
}

async function copyText(text) {
  const s = String(text ?? '');
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(s);
  }
  // fallback
  const ta = document.createElement('textarea');
  ta.value = s;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } finally { document.body.removeChild(ta); }
}

function toast(msg) {
  els.toast.hidden = false;
  els.toast.textContent = msg;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => {
    els.toast.hidden = true;
  }, 1800);
}

function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

function hash(str) {
  // small, stable hash (FNV-1a)
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'j_' + (h >>> 0).toString(16);
}

function makeShareUrl(joke) {
  const u = new URL(location.href);
  u.searchParams.set('j', base64UrlEncode(joke.text));
  if (joke.category) u.searchParams.set('c', base64UrlEncode(joke.category));
  return u.toString();
}

function readSharedJokeFromUrl() {
  try {
    const u = new URL(location.href);
    const j = u.searchParams.get('j');
    if (!j) return null;
    const c = u.searchParams.get('c');
    const text = base64UrlDecode(j);
    const category = c ? base64UrlDecode(c) : undefined;
    if (!text) return null;
    return { text, category };
  } catch {
    return null;
  }
}

function base64UrlEncode(str) {
  const bytes = new TextEncoder().encode(String(str));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  const b64 = btoa(binary);
  return b64.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function base64UrlDecode(b64url) {
  let b64 = String(b64url).replaceAll('-', '+').replaceAll('_', '/');
  const pad = b64.length % 4;
  if (pad) b64 += '='.repeat(4 - pad);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
