/* ============================================================
   قرآن وأذكار — تطبيق ويب أوفلاين (PWA)
   البيانات كلها من ملفات JSON محلية + مكتبة adhan لحساب المواقيت
   ============================================================ */
'use strict';

/* نسخة التطبيق الظاهرة للمستخدم — بتتغير مع كل نشر */
const APP_VERSION = '2.3.5';

/* هل إحنا جوه تطبيق أندرويد مبني (WebView)؟ */
const ANDROID_APP = (typeof window.AndroidApp !== 'undefined' && window.AndroidApp && window.AndroidApp.isAndroidApp)
  ? window.AndroidApp : null;

const RECITERS = [
  { id: 'alafasy',  name: 'مشاري العفاسي',        ed: 'ar.alafasy',           br: 128, qc: 'Alafasy/mp3',            base: 'https://everyayah.com/data/Alafasy_128kbps/' },
  { id: 'sudais',   name: 'عبد الرحمن السديس',    ed: 'ar.abdurrahmaansudais', br: 192, qc: 'Sudais/mp3',             base: 'https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/' },
  { id: 'minshawi', name: 'محمد صديق المنشاوي',   ed: 'ar.minshawi',          br: 128, qc: null,                      base: 'https://everyayah.com/data/Minshawy_Murattal_128kbps/' },
  { id: 'husary',   name: 'محمود خليل الحصري',    ed: 'ar.husary',            br: 128, qc: null,                      base: 'https://everyayah.com/data/Husary_128kbps/' },
  { id: 'muaiqly',  name: 'ماهر المعيقلي',        ed: 'ar.mahermuaiqly',      br: 128, qc: null,                      base: 'https://everyayah.com/data/MaherAlMuaiqly128kbps/' },
  { id: 'basit',    name: 'عبد الباسط عبد الصمد', ed: 'ar.abdulbasitmurattal', br: 192, qc: 'AbdulBaset/Murattal/mp3', base: 'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/' }
];

const METHODS = [
  { id: 'Egyptian',            name: 'الهيئة المصرية العامة للمساحة' },
  { id: 'UmmAlQura',           name: 'أم القرى (مكة المكرمة)' },
  { id: 'MuslimWorldLeague',   name: 'رابطة العالم الإسلامي' },
  { id: 'Karachi',             name: 'جامعة العلوم الإسلامية بكراتشي' },
  { id: 'NorthAmerica',        name: 'ISNA (أمريكا الشمالية)' },
  { id: 'Dubai',               name: 'دبي' },
  { id: 'Kuwait',              name: 'الكويت' },
  { id: 'Qatar',               name: 'قطر' },
  { id: 'Singapore',           name: 'سنغافورة' },
  { id: 'Turkey',              name: 'تركيا (ديانت)' },
  { id: 'Tehran',              name: 'طهران' },
  { id: 'MoonsightingCommittee', name: 'لجنة رؤية الهلال' }
];

const CITIES = [
  { name: 'القاهرة',   lat: 30.0444, lon: 31.2357 },
  { name: 'الجيزة',    lat: 30.0131, lon: 31.2089 },
  { name: 'الإسكندرية', lat: 31.2001, lon: 29.9187 },
  { name: 'المنصورة',  lat: 31.0409, lon: 31.3785 },
  { name: 'أسيوط',     lat: 27.1809, lon: 31.1837 },
  { name: 'أسوان',     lat: 24.0889, lon: 32.8998 },
  { name: 'طنطا',      lat: 30.7865, lon: 31.0004 },
  { name: 'بورسعيد',   lat: 31.2653, lon: 32.3019 },
  { name: 'الأقصر',    lat: 25.6872, lon: 32.6396 },
  { name: 'شرم الشيخ', lat: 27.9158, lon: 34.3300 },
  { name: 'الرياض',    lat: 24.7136, lon: 46.6753 },
  { name: 'جدة',       lat: 21.4858, lon: 39.1925 },
  { name: 'مكة المكرمة', lat: 21.3891, lon: 39.8579 },
  { name: 'المدينة المنورة', lat: 24.5247, lon: 39.5692 },
  { name: 'دبي',       lat: 25.2048, lon: 55.2708 },
  { name: 'الدوحة',    lat: 25.2854, lon: 51.5310 },
  { name: 'الكويت',    lat: 29.3759, lon: 47.9774 },
  { name: 'عمّان',     lat: 31.9539, lon: 35.9106 },
  { name: 'بيروت',     lat: 33.8938, lon: 35.5018 },
  { name: 'بغداد',     lat: 33.3152, lon: 44.3661 },
  { name: 'الخرطوم',   lat: 15.5007, lon: 32.5599 },
  { name: 'الدار البيضاء', lat: 33.5731, lon: -7.5898 },
  { name: 'الجزائر',   lat: 36.7538, lon: 3.0588 },
  { name: 'تونس',      lat: 36.8065, lon: 10.1815 },
  { name: 'إستانبول',  lat: 41.0082, lon: 28.9784 },
  { name: 'لندن',      lat: 51.5072, lon: -0.1276 },
  { name: 'باريس',     lat: 48.8566, lon: 2.3522 },
  { name: 'برلين',     lat: 52.5200, lon: 13.4050 },
  { name: 'نيويورك',   lat: 40.7128, lon: -74.0060 },
  { name: 'تورونتو',   lat: 43.6532, lon: -79.3832 }
];

const PRAYERS = [
  { key: 'fajr',    name: 'الفجر' },
  { key: 'sunrise', name: 'الشروق' },
  { key: 'dhuhr',   name: 'الظهر' },
  { key: 'asr',     name: 'العصر' },
  { key: 'maghrib', name: 'المغرب' },
  { key: 'isha',    name: 'العشاء' }
];

const AYAH_OFFSETS = [0,7,293,493,669,789,954,1160,1235,1364,1473,1596,1707,1750,1802,1901,2029,2140,2250,2348,2483,2595,2673,2791,2855,2932,3159,3252,3340,3409,3469,3503,3533,3606,3660,3705,3788,3970,4058,4133,4218,4272,4325,4414,4473,4510,4545,4583,4612,4630,4675,4735,4784,4846,4901,4979,5075,5104,5126,5150,5163,5177,5188,5199,5217,5229,5241,5271,5323,5375,5419,5447,5475,5495,5551,5591,5622,5672,5712,5758,5800,5829,5848,5884,5909,5931,5948,5967,5993,6023,6043,6058,6079,6090,6098,6106,6125,6130,6138,6146,6157,6168,6176,6179,6188,6193,6197,6204,6207,6213,6216,6221,6225,6230];
const PHRASES = ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله', 'أستغفر الله', 'لا حول ولا قوة إلا بالله'];

/* ---------------- storage ---------------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('qp.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('qp.' + k, JSON.stringify(v)); } catch (e) {} }
};

const S = {
  surahs: null,
  theme: store.get('theme', 'dark'),
  qsize: store.get('qsize', 28),
  reciter: store.get('reciter', 'alafasy'),
  method: store.get('method', 'Egyptian'),
  city: store.get('city', 'القاهرة'),
  coords: store.get('coords', { lat: 30.0444, lon: 31.2357, label: 'القاهرة' }),
  autoNext: store.get('autoNext', true),
  adhanOn: store.get('adhanOn', true),
  notifOn: store.get('notifOn', false),
  mode: store.get('mode', 'pages'),
  marks: store.get('marks', []),
  dlAudio: store.get('dlAudio', {}),
  notes: store.get('notes', {}),
  showEn: store.get('showEn', true),
  kfgqpc: store.get('kfgqpc', true),
  adhanVoice: store.get('adhanVoice', 'adhan'),
  daily: store.get('daily', { on: false, time: '09:00', kind: 'ayah', last: '' }),
  wirdRemind: store.get('wirdRemind', { on: false, time: '20:00', last: '' }),
  wird: store.get('wird', { on: false, perDay: 4, days: {}, start: null }),
  last: store.get('last', null),
  tasbih: store.get('tasbih', { count: 0, total: 0, phrase: PHRASES[0], target: 33 }),
  adhkar: store.get('adhkar', {})
};

/* ---------------- helpers ---------------- */
const $ = (sel, root) => (root || document).querySelector(sel);
const view = () => $('#view');
const AR = '٠١٢٣٤٥٦٧٨٩';
const toAr = n => String(n).replace(/[0-9]/g, d => AR[+d]);
const pad3 = n => String(n).padStart(3, '0');

/* ---------------- العلامات وآخر موضع ---------------- */
function saveLast(pos) {
  S.last = Object.assign({ ts: Date.now() }, pos);
  store.set('last', S.last);
}
function isMarked(p) { return S.marks.indexOf(p) >= 0; }
function toggleMark(p) {
  const i = S.marks.indexOf(p);
  if (i >= 0) S.marks.splice(i, 1); else S.marks.push(p);
  S.marks.sort((a, b) => a - b);
  store.set('marks', S.marks);
  return i < 0;
}
function pageNames(p) {
  const pg = PAGE_MAP[p];
  if (!pg) return '';
  return pg.s.map(seg => surahName(seg.s)).join(' • ');
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function showAudioError(msg) {
  const box = document.getElementById('audioErr');
  if (box) { box.textContent = msg; box.hidden = false; }
  toast(msg, 3200);
}

function toast(msg, ms) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, ms || 2200);
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', S.theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', S.theme === 'dark' ? '#0b1a26' : '#f6f7f2');
}
function applyFont() { document.documentElement.style.setProperty('--qsize', S.qsize + 'px'); }

/* ---------------- data ---------------- */
const dataCache = {};
async function getJSON(path) {
  if (dataCache[path]) return dataCache[path];
  const res = await fetch(path, { cache: 'force-cache' });
  if (!res.ok) throw new Error('تعذر تحميل البيانات');
  const j = await res.json();
  dataCache[path] = j;
  return j;
}
const surahFile = n => `data/surah/${pad3(n)}.json`;
const tafsirFile = n => `data/tafsir/${pad3(n)}.json`;

/* ---------------- audio ---------------- */
const player = {
  el: null,
  state: { surah: 0, ayah: 0, reciter: S.reciter, playing: false, srcList: null, srcIdx: 0 },
  init() {
    if (this.el) return this.el;
    let a = document.getElementById('qaudio');
    if (!a) {
      a = new Audio();
      a.id = 'qaudio';
      document.body.appendChild(a);
    }
    a.setAttribute('playsinline', '');
    a.setAttribute('webkit-playsinline', '');
    a.preload = 'auto';
    a.addEventListener('ended', () => {
      if (S.autoNext) this.playNext();
      else this.stop();
    });
    a.addEventListener('play', () => { this.state.playing = true; this.syncUI(); });
    a.addEventListener('pause', () => { this.state.playing = false; this.syncUI(); });
    a.addEventListener('error', () => {
      if (this.tryNextSource()) return;
      this.state.playing = false;
      this.syncUI();
      showAudioError('مش قادر أجيب الصوت. اتأكد من الإنترنت أو جرّب شيخ تاني.');
    });
    this.el = a;
    return a;
  },
  /* three servers, tried in order: islamic.network -> verses.quran.com -> everyayah */
  sources(surah, ayah, reciterId) {
    const r = RECITERS.find(x => x.id === reciterId) || RECITERS[0];
    const g = AYAH_OFFSETS[surah - 1] + ayah;
    const list = [];
    list.push('https://cdn.islamic.network/quran/audio/' + r.br + '/' + r.ed + '/' + g + '.mp3');
    if (r.qc) list.push('https://verses.quran.com/' + r.qc + '/' + pad3(surah) + pad3(ayah) + '.mp3');
    list.push(r.base + pad3(surah) + pad3(ayah) + '.mp3');
    return list;
  },
  url(surah, ayah, reciterId) { return this.sources(surah, ayah, reciterId)[0]; },
  tryNextSource() {
    const st = this.state;
    if (!st.srcList || st.srcIdx >= st.srcList.length - 1) return false;
    st.srcIdx++;
    const a = this.init();
    a.src = st.srcList[st.srcIdx];
    try { a.load(); } catch (e) {}
    const p = a.play();
    if (p && p.catch) p.catch(() => { this.tryNextSource(); });
    return true;
  },
  play(surah, ayah, reciterId) {
    if (audioHub.adhanEl) { try { audioHub.adhanEl.pause(); audioHub.adhanEl.currentTime = 0; } catch (e) {} }
    const a = this.init();
    const rec = reciterId || S.reciter;
    const list = this.sources(surah, ayah, rec);
    this.state.surah = surah;
    this.state.ayah = ayah;
    this.state.reciter = rec;
    this.state.srcList = list;
    this.state.srcIdx = 0;
    this.state.error = null;
    const src = list[0];
    if (a.src !== src) {
      a.src = src;
      try { a.load(); } catch (e) {}
    }
    let p;
    try { p = a.play(); } catch (e) { p = Promise.reject(e); }
    if (p && p.catch) p.catch((err) => {
      this.state.playing = false;
      this.state.error = (err && err.name) || 'error';
      this.syncUI();
      if (this.state.error === 'NotAllowedError') {
        showAudioError('سفاري محتاج ضغطة تانية: اضغط «استماع» مرة كمان');
      } else if (!this.tryNextSource()) {
        showAudioError('الصوت مش شغال. اتأكد من الإنترنت، وإن زرار الصامت مش شغال، وارفع الصوت.');
      }
    });
    this.syncUI();
  },
  toggle(surah, ayah, reciterId) {
    const a = this.init();
    const same = this.state.surah === surah && this.state.ayah === ayah &&
      this.state.reciter === (reciterId || S.reciter) && !a.paused;
    if (same) this.pause(); else this.play(surah, ayah, reciterId);
  },
  pause() { if (this.el) this.el.pause(); },
  stop() { if (this.el) { this.el.pause(); this.el.currentTime = 0; } this.state.playing = false; this.syncUI(); },
  async playPrev() {
    const { surah, ayah } = this.state;
    if (!surah) return;
    if (ayah > 1) { this.play(surah, ayah - 1, this.state.reciter); return; }
    this.stop();
  },
  mediaSession() {
    if (!('mediaSession' in navigator) || !this.state.surah) return;
    try {
      const name = surahName(this.state.surah);
      const rec = (RECITERS.find(r => r.id === this.state.reciter) || {}).name || '';
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: 'سورة ' + name + ' • آية ' + toAr(this.state.ayah),
        artist: rec,
        album: 'قرآن وأذكار',
        artwork: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      });
      navigator.mediaSession.playbackState = this.state.playing ? 'playing' : 'paused';
    } catch (e) {}
  },
  async playNext() {
    const { surah, ayah } = this.state;
    if (!surah) return;
    try {
      const d = await getJSON(surahFile(surah));
      const next = d.ayahs.find(a => a.n === ayah + 1);
      if (next) this.play(surah, next.n, this.state.reciter);
      else this.stop();
    } catch (e) { this.stop(); }
  },
  syncUI() {
    document.querySelectorAll('.mushaf .v.playing').forEach(el => el.classList.remove('playing'));
    document.querySelectorAll('.reciter').forEach(el => el.classList.remove('on'));
    if (this.state.playing) {
      const span = document.querySelector(`.mushaf .v[data-s="${this.state.surah}"][data-n="${this.state.ayah}"]`);
      if (span) span.classList.add('playing');
      const rb = document.querySelector(`.reciter[data-r="${this.state.reciter}"]`);
      if (rb) rb.classList.add('on');
    }
    this.mediaSession();
    if (this.state.playing) {
      const sp = document.querySelector(`.mushaf .v[data-s="${this.state.surah}"][data-n="${this.state.ayah}"]`);
      if (sp) {
        const r = sp.getBoundingClientRect();
        if (r.top < 90 || r.bottom > window.innerHeight - 90) {
          try { sp.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { sp.scrollIntoView(); }
        }
      }
    }
    const btn = document.querySelector('#playBtn');
    if (btn) {
      const on = this.state.playing && this.state.surah === (btn.dataset.s || 0) * 1;
      btn.textContent = on ? 'إيقاف مؤقت' : 'استماع';
    }
    renderMini();
  }
};

/* ---------------- audio hub (stops every sound when leaving a screen) ---------------- */
const audioHub = {
  adhanEl: null,
  stopAll() {
    try { player.stop(); } catch (e) {}
    if (this.adhanEl) { try { this.adhanEl.pause(); this.adhanEl.currentTime = 0; } catch (e) {} }
    document.body.classList.remove('has-mini');
  },
  playAdhan() {
    try { player.pause(); } catch (e) {}
    if (!this.adhanEl) {
      const a = new Audio('audio/' + (S.adhanVoice || 'adhan') + '.mp3');
      a.style.display = 'none';
      a.id = 'adhanAudio';
      document.body.appendChild(a);
      this.adhanEl = a;
    }
    this.adhanEl.currentTime = 0;
    return this.adhanEl.play();
  }
};

let _surahNames = {};
function surahName(n) { return _surahNames[n] || ''; }
function surahLabel(n) { const nm = _surahNames[n]; return nm ? 'سورة ' + nm : 'سورة ' + n; }

function renderMini() {
  const old = document.getElementById('mini');
  if (old) old.remove();
  if (!player.state.playing) { document.body.classList.remove('has-mini'); return; }
  document.body.classList.add('has-mini');
  const st = player.state;
  const r = RECITERS.find(x => x.id === st.reciter);
  const bar = document.createElement('div');
  bar.id = 'mini';
  bar.className = 'miniplayer';
  bar.innerHTML = `<div class="grow"><b>${esc(surahLabel(st.surah))} • آية ${toAr(st.ayah)}</b>
    <small>${esc(r ? r.name : '')}</small></div>
    <button class="icon-btn" id="miniStop" aria-label="إيقاف">✕</button>`;
  document.body.appendChild(bar);
  document.getElementById('miniStop').onclick = () => player.stop();
}

/* ---------------- router ---------------- */
function route() {
  const h = location.hash.replace(/^#\/?/, '') || 'mushaf';
  const parts = h.split('/');
  const page = parts[0], arg = parts[1], arg2 = parts[2];
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === page));
  audioHub.stopAll();
  document.onkeydown = null;
  window.onscroll = null;
  closeSheet(true);
  window.scrollTo(0, 0);
  if (page === 'mushaf') return viewMushaf();
  if (page === 'surah') return viewSurah(+arg, +arg2 || 0);
  if (page === 'search') return viewSearch();
  if (page === 'page') return viewPage(+arg);
  if (page === 'adhkar') return arg ? viewAdhkarCat(+arg) : viewAdhkar();
  if (page === 'tasbih') return viewTasbih();
  if (page === 'prayer') return viewPrayer();
  if (page === 'settings') return viewSettings();
  if (page === 'marks') return viewMarks();
  if (page === 'wird') return viewWird();
  if (page === 'qibla') return viewQibla();
  if (page === 'notes') return viewNotes();
  if (page === 'card-test') return viewCardTest();
  viewMushaf();
}
window.addEventListener('hashchange', route);


/* صفحة اختبار داخلية لصورة الآية (تستخدمها اختبارات المحاكي) */
async function viewCardTest() {
  view().innerHTML = `<div class="loading"><div class="spinner"></div>جاري رسم الكارت…</div>`;
  try {
    if (!Object.keys(_surahNames).length) {
      try { const ss = await getJSON('data/surahs.json'); ss.forEach(x => { _surahNames[x.n] = x.name.replace('سُورَةُ ', '').replace(/^سورة\s*/, '').replace(/ٱ/g, 'ا'); }); } catch (e) {}
    }
    const d = await getJSON(surahFile(27));
    const v = d.ayahs.find(a => a.n === 5);
    const blob = await verseImageBlob(27, 5, v ? v.t : '');
    const url = URL.createObjectURL(blob);
    view().innerHTML = `<div style="padding:8px"><img id="cardOut" src="${url}" style="width:100%;display:block;border-radius:14px"></div>`;
  } catch (e) {
    view().innerHTML = `<div class="empty">تعذر رسم الكارت: ${esc(String(e && e.message || e))}</div>`;
  }
}

/* ---------------- mushaf ---------------- */
async function viewMushaf() {
  view().innerHTML = `<div class="loading"><div class="spinner"></div>جاري تحميل المصحف…</div>`;
  try {
    S.surahs = S.surahs || await getJSON('data/surahs.json');
  } catch (e) {
    view().innerHTML = `<div class="empty">تعذر تحميل بيانات المصحف. تأكد من الاتصال بالإنترنت أول مرة.</div>`;
    return;
  }
  S.surahs.forEach(s => { _surahNames[s.n] = s.name.replace('سُورَةُ ', '').replace(/^سورة\s*/, '').replace(/ٱ/g, 'ا'); });
  const total = S.surahs.reduce((a, s) => a + s.count, 0);
  if (S.mode === 'pages') { try { await loadPages(); } catch (e) {} }
  const last = S.last;
  const resumeHref = last ? (last.mode === 'pages' ? '#/page/' + last.page : '#/surah/' + last.surah) : '';
  const resumeLabel = last ? (last.mode === 'pages' ? 'صفحة ' + toAr(last.page) : surahName(last.surah) + ' • آية ' + toAr(last.ayah)) : '';
  view().innerHTML = `
    ${last ? `<a class="resume-card" href="${resumeHref}">
      <span class="resume-ico">↩</span>
      <span class="grow"><b>كمّل من ${resumeLabel}</b><small>آخر موضع وقفت عنده</small></span>
    </a>` : ''}
    <div class="search">
      <svg viewBox="0 0 24 24" width="18" height="18"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      <input id="surahSearch" type="search" placeholder="ابحث باسم السورة أو رقمها" autocomplete="off">
    </div>
    <a class="btn block" href="#/search" style="margin:2px 0 10px">ابحث في نص القرآن</a>
    <div class="section-title"><h2>فهرس السور</h2><span>${toAr(S.surahs.length)} سورة • ${toAr(total)} آية</span></div>
    <div class="mode-seg">
      <button data-m="pages" class="${S.mode === 'pages' ? 'on' : ''}">قراءة بصفحات (٦٠٤)</button>
      <button data-m="scroll" class="${S.mode === 'scroll' ? 'on' : ''}">قراءة بالآيات</button>
    </div>
    <a class="btn block marks-link" href="#/marks">★ العلامات (${toAr(S.marks.length)})</a>
    <a class="btn block" href="#/wird" style="margin:-6px 0 12px">الورد اليومي والختمة</a>
    <div class="surah-list" id="surahList"></div>
    <div class="footer-credit">
      <div>© ٢٠٢٦ محمد وليد — جميع الحقوق محفوظة</div>
      <div dir="ltr" class="credit-en">© 2026 Mohamed Waleed. All rights reserved.</div>
    </div>`;
  const list = $('#surahList');
  const draw = (q) => {
    const qq = (q || '').trim();
    const items = S.surahs.filter(s => !qq || s.name.includes(qq) || s.en.toLowerCase().includes(qq.toLowerCase()) || String(s.n) === qq);
    list.innerHTML = items.length ? items.map(s => `
      <a class="surah-item" href="${S.mode === 'pages' ? '#/page/' + firstPageOf(s.n) : '#/surah/' + s.n}">
        <span class="surah-num">${toAr(s.n)}</span>
        <span class="surah-meta"><b>${esc(s.name.replace('سُورَةُ ', ''))}</b>
          <small>${s.type === 'Meccan' ? 'مكية' : 'مدنية'} • ${toAr(s.count)} آية</small></span>
        <span class="chip ${s.type === 'Meccan' ? 'gold' : 'accent'}">${s.type === 'Meccan' ? 'مكية' : 'مدنية'}</span>
      </a>`).join('') : `<div class="empty">لا توجد نتائج</div>`;
  };
  draw('');
  $('#surahSearch').addEventListener('input', e => draw(e.target.value));
  document.querySelectorAll('.mode-seg button').forEach(b => {
    b.onclick = () => {
      S.mode = b.dataset.m;
      store.set('mode', S.mode);
      document.querySelectorAll('.mode-seg button').forEach(x => x.classList.toggle('on', x === b));
      draw($('#surahSearch').value);
    };
  });
}

/* ---------------- تنزيل صوت السورة للاستخدام أوفلاين ---------------- */
function audioUrlFor(surah, ayah, reciterId) {
  const r = RECITERS.find(x => x.id === reciterId) || RECITERS[0];
  const g = AYAH_OFFSETS[surah - 1] + ayah;
  return 'https://cdn.islamic.network/quran/audio/' + r.br + '/' + r.ed + '/' + g + '.mp3';
}
function downloadSurahAudio(n, onProgress) {
  return new Promise(async (resolve) => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) { resolve({ ok: false, reason: 'no-sw' }); return; }
    let d;
    try { d = await getJSON(surahFile(n)); } catch (e) { resolve({ ok: false, reason: 'data' }); return; }
    const urls = d.ayahs.map(a => audioUrlFor(n, a.n, S.reciter));
    const id = 'dl-' + n + '-' + Date.now();
    const onMsg = (ev) => {
      const m = ev.data || {};
      if (m.id !== id) return;
      if (m.type === 'CACHE_AUDIO_PROGRESS' && onProgress) onProgress(m.done, m.total);
      if (m.type === 'CACHE_AUDIO_DONE') {
        navigator.serviceWorker.removeEventListener('message', onMsg);
        const ok = (m.ok == null) ? urls.length : m.ok;
        if (ok > 0) {
          S.dlAudio = S.dlAudio || {};
          S.dlAudio[n] = ok;
          store.set('dlAudio', S.dlAudio);
        }
        resolve({ ok: ok === urls.length, okCount: ok, total: urls.length });
      }
    };
    navigator.serviceWorker.addEventListener('message', onMsg);
    navigator.serviceWorker.controller.postMessage({ type: 'CACHE_AUDIO', id, urls });
    setTimeout(() => { navigator.serviceWorker.removeEventListener('message', onMsg); resolve({ ok: false, reason: 'timeout' }); }, 240000);
  });
}

async function viewSurah(n, jumpAyah) {
  if (!n) return viewMushaf();
  view().innerHTML = `<div class="loading"><div class="spinner"></div>جاري فتح السورة…</div>`;
  let d;
  try { d = await getJSON(surahFile(n)); }
  catch (e) { view().innerHTML = `<div class="empty">تعذر تحميل السورة.</div>`; return; }
  const name = surahName(n);
  view().innerHTML = `
    <div class="reader-head">
      <a class="icon-btn" href="#/mushaf" aria-label="رجوع">→</a>
      <div class="name">${esc(name)}</div>
      <div class="fontctl">
        <button id="fMinus" aria-label="تصغير الخط">−</button>
        <span class="val">${toAr(S.qsize)}</span>
        <button id="fPlus" aria-label="تكبير الخط">+</button>
        <button id="modeBtn" aria-label="تبديل نظام القراءة" style="font-size:12px;width:auto;padding:0 8px">صفحات</button>
      </div>
    </div>
    ${n !== 1 && n !== 9 ? `<div class="basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>` : ''}
    <div class="mushaf ${S.kfgqpc ? 'kfgqpc' : ''}" id="mushaf">${d.ayahs.map(a =>
      `<span class="v" data-s="${n}" data-n="${a.n}">${a.t}&nbsp;<span class="ayah-num">${toAr(a.n)}</span></span> `
    ).join('')}</div>
    <div class="row" style="gap:8px;margin-top:18px;align-items:center">
      <select id="selReciterSurah" style="max-width:100%;flex:1">
        ${RECITERS.map(r => `<option value="${r.id}" ${r.id === S.reciter ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
      </select>
    </div>
    <div class="row" style="gap:8px;margin-top:8px">
      <button class="btn grow" id="dlAudioBtn">${S.dlAudio[n] ? 'الصوت منزّل ✓ (إعادة التنزيل)' : 'تنزيل صوت السورة'}</button>
    </div>
    <div class="progress" id="dlBar" hidden><i id="dlBarFill" style="width:0"></i></div>
    <p class="small muted" id="dlMsg" style="margin:6px 2px 0;display:none"></p>
    <div class="row" style="gap:8px;margin-top:8px">
      <button class="btn grow" id="readAll">استماع للسورة كاملة</button>
      <button class="btn grow" id="nextSurah">السورة التالية ←</button>
    </div>`;
  const setSize = (v) => {
    S.qsize = Math.max(18, Math.min(48, v));
    store.set('qsize', S.qsize);
    applyFont();
    const el = $('.fontctl .val'); if (el) el.textContent = toAr(S.qsize);
  };
  saveLast({ mode: 'scroll', surah: n, ayah: 1 });
  let scrollTmr = null;
  window.onscroll = () => {
    clearTimeout(scrollTmr);
    scrollTmr = setTimeout(() => {
      const els = document.querySelectorAll('.v');
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.bottom > 140) { saveLast({ mode: 'scroll', surah: n, ayah: +el.dataset.n }); break; }
      }
    }, 400);
  };
  $('#modeBtn').onclick = () => {
    S.mode = 'pages'; store.set('mode', S.mode);
    const pg = firstPageOf(n);
    location.hash = pg ? `#/page/${pg}` : '#/mushaf';
  };
  $('#fPlus').onclick = () => setSize(S.qsize + 2);
  $('#fMinus').onclick = () => setSize(S.qsize - 2);
  $('#dlAudioBtn').onclick = async () => {
    const bar = $('#dlBar'), fill = $('#dlBarFill'), msg = $('#dlMsg');
    bar.hidden = false; msg.style.display = 'block';
    msg.textContent = 'جاري تنزيل الصوت…';
    const r = await downloadSurahAudio(n, (done, total) => {
      fill.style.width = Math.round(done / total * 100) + '%';
      msg.textContent = 'تم تنزيل ' + toAr(done) + ' من ' + toAr(total);
    });
    if (r.ok) {
      fill.style.width = '100%';
      msg.textContent = 'تم تنزيل صوت السورة كامل (' + toAr(r.okCount) + ' آية) — تشتغل أوفلاين.';
      $('#dlAudioBtn').textContent = 'الصوت منزّل ✓ (إعادة التنزيل)';
      toast('صوت السورة بقى متاح أوفلاين');
    } else {
      fill.style.width = Math.round((r.okCount || 0) / (r.total || 1) * 100) + '%';
      msg.textContent = 'نزّل ' + toAr(r.okCount || 0) + ' من ' + toAr(r.total || 0) + ' آية. اضغط تاني عشان يكمل الباقي.';
    }
  };
  $('#readAll').onclick = () => player.play(n, 1, S.reciter);
  $('#selReciterSurah').onchange = (e) => {
    S.reciter = e.target.value; store.set('reciter', S.reciter);
    if (player.state.surah === n) player.play(n, player.state.ayah, S.reciter);
    toast('الشيخ: ' + (RECITERS.find(r => r.id === S.reciter) || {}).name);
  };
  if (n < 114) $('#nextSurah').onclick = () => { location.hash = `#/surah/${n + 1}`; };
  else $('#nextSurah').style.display = 'none';
  $('#mushaf').addEventListener('click', (e) => {
    const span = e.target.closest('.v');
    if (!span) return;
    openVerse(n, +span.dataset.n, d);
  });
  if (player.state.playing && player.state.surah === n) player.syncUI();
  if (jumpAyah) {
    setTimeout(() => {
      const el = document.querySelector(`.v[data-s="${n}"][data-n="${jumpAyah}"]`);
      if (el) {
        el.classList.add('jump-hl');
        try { el.scrollIntoView({ block: 'center' }); } catch (e) {}
        setTimeout(() => el.classList.remove('jump-hl'), 2600);
      }
    }, 250);
  }
}


/* ---------------- mushaf pages (604) ---------------- */
let PAGES = null, PAGE_MAP = {}, SURAH_FIRST_PAGE = {};
async function loadPages() {
  if (PAGES) return PAGES;
  PAGES = await getJSON('data/pages.json');
  PAGES.forEach(pg => {
    PAGE_MAP[pg.p] = pg;
    pg.s.forEach(seg => { if (!SURAH_FIRST_PAGE[seg.s]) SURAH_FIRST_PAGE[seg.s] = pg.p; });
  });
  return PAGES;
}
function firstPageOf(n) { return SURAH_FIRST_PAGE[n] || 1; }

async function viewPage(p) {
  view().innerHTML = `<div class="loading"><div class="spinner"></div>جاري فتح الصفحة…</div>`;
  try { await loadPages(); }
  catch (e) { view().innerHTML = `<div class="empty">تعذر تحميل صفحات المصحف.</div>`; return; }
  p = Math.max(1, Math.min(604, p || 1));
  const page = PAGE_MAP[p];
  if (!page) { viewMushaf(); return; }
  const texts = {};
  for (const seg of page.s) {
    try { texts[seg.s] = await getJSON(surahFile(seg.s)); } catch (e) {}
  }
  let body = '';
  for (const seg of page.s) {
    const d = texts[seg.s];
    if (!d) continue;
    for (let a = seg.from; a <= seg.to; a++) {
      if (a === 1 && seg.s !== 1 && seg.s !== 9) {
        body += `<div class="basmala" style="font-size:calc(var(--qsize) * .8);margin:4px 0 8px">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>`;
      }
      const v = d.ayahs.find(x => x.n === a);
      if (!v) continue;
      body += `<span class="v" data-s="${seg.s}" data-n="${a}">${v.t}&nbsp;<span class="ayah-num">${toAr(a)}</span></span> `;
    }
  }
  const names = page.s.map(seg => surahName(seg.s)).join(' • ');
  const firstSurah = page.s[0].s;
  view().innerHTML = `
    <div class="reader-head">
      <a class="icon-btn" href="#/mushaf" aria-label="رجوع">→</a>
      <div class="name" style="font-family:var(--font-ui);font-size:14px">${esc(names)}</div>
      <button class="icon-btn mark-btn ${isMarked(p) ? 'on' : ''}" id="markBtn" aria-label="علامة الحفظ">${isMarked(p) ? '★' : '☆'}</button>
      <div class="fontctl">
        <button id="fMinus" aria-label="تصغير الخط">−</button>
        <span class="val">${toAr(S.qsize)}</span>
        <button id="fPlus" aria-label="تكبير الخط">+</button>
        <button id="modeBtn" aria-label="تبديل نظام القراءة" style="font-size:12px;width:auto;padding:0 8px">سكرول</button>
      </div>
    </div>
    <div class="page-shell" id="pageShell">
      <div class="page-head"><span>الجزء ${toAr(page.juz)}</span><span>${esc(names)}</span></div>
      <div class="mushaf ${S.kfgqpc ? 'kfgqpc' : ''}" id="mushaf">${body}</div>
      <div class="page-foot"><span class="page-num">${toAr(p)}</span></div>
    </div>
    <div class="pager">
      <button class="btn" id="prevPage" ${p <= 1 ? 'disabled' : ''}>‹ السابقة</button>
      <div class="jump"><input id="jumpInput" type="number" min="1" max="604" inputmode="numeric" placeholder="${toAr(p)}"><button class="btn" id="jumpBtn">انتقال</button></div>
      <button class="btn" id="nextPage" ${p >= 604 ? 'disabled' : ''}>التالية ›</button>
    </div>
    <p class="small muted" style="text-align:center;margin:10px 0 0">اضغط على أي آية للاستماع أو التفسير • اسحب يمين/شمال لتقليب الصفحة</p>`;

  const setSize = (v) => {
    S.qsize = Math.max(18, Math.min(48, v));
    store.set('qsize', S.qsize);
    applyFont();
    const el = $('.fontctl .val'); if (el) el.textContent = toAr(S.qsize);
  };
  saveLast({ mode: 'pages', page: p });
  $('#markBtn').onclick = () => {
    const added = toggleMark(p);
    const b = $('#markBtn');
    b.textContent = added ? '★' : '☆';
    b.classList.toggle('on', added);
    toast(added ? 'تم تعليم الصفحة ' + toAr(p) : 'تم شيل العلامة من الصفحة ' + toAr(p));
  };
  $('#fPlus').onclick = () => setSize(S.qsize + 2);
  $('#fMinus').onclick = () => setSize(S.qsize - 2);
  $('#modeBtn').onclick = () => { S.mode = 'scroll'; store.set('mode', S.mode); location.hash = `#/surah/${firstSurah}`; };
  if (p > 1) $('#prevPage').onclick = () => { location.hash = `#/page/${p - 1}`; };
  if (p < 604) $('#nextPage').onclick = () => { location.hash = `#/page/${p + 1}`; };
  $('#jumpBtn').onclick = () => {
    const v = parseInt($('#jumpInput').value, 10);
    if (v >= 1 && v <= 604) location.hash = `#/page/${v}`;
    else toast('رقم الصفحة من ١ إلى ٦٠٤');
  };
  $('#mushaf').addEventListener('click', (e) => {
    const span = e.target.closest('.v');
    if (!span) return;
    openVerse(+span.dataset.s, +span.dataset.n, span.textContent.replace(/\s*[٠-٩]+\s*$/, '').trim());
  });
  const shell = $('#pageShell');
  let sx = 0, sy = 0;
  shell.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  shell.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx < 0 && p < 604) location.hash = `#/page/${p + 1}`;
    if (dx > 0 && p > 1) location.hash = `#/page/${p - 1}`;
  });
  document.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' && p < 604) location.hash = `#/page/${p + 1}`;
    if (e.key === 'ArrowRight' && p > 1) location.hash = `#/page/${p - 1}`;
  };
  if (player.state.playing) player.syncUI();
}

/* ---------------- search ---------------- */
function normAr(t) {
  return String(t)
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ').trim();
}
async function buildQIndex(progress) {
  if (S._qidx) return S._qidx;
  const nums = Array.from({ length: 114 }, (_, i) => i + 1);
  const files = {};
  let done = 0;
  for (let i = 0; i < nums.length; i += 12) {
    const batch = nums.slice(i, i + 12);
    await Promise.all(batch.map(async n => { try { files[n] = await getJSON(surahFile(n)); } catch (e) {} }));
    done += batch.length;
    if (progress) progress(Math.min(done, 114));
  }
  const idx = [];
  nums.forEach(n => {
    const d = files[n];
    if (!d) return;
    d.ayahs.forEach(a => idx.push({ s: n, n: a.n, t: a.t, nt: normAr(a.t) }));
  });
  S._qidx = idx;
  return idx;
}
async function viewSearch() {
  view().innerHTML = `
    <div class="reader-head">
      <a class="icon-btn" href="#/mushaf" aria-label="رجوع">→</a>
      <div class="name" style="font-family:var(--font-ui);font-size:15px">البحث في القرآن</div>
      <span class="chip">${toAr(6236)} آية</span>
    </div>
    <div class="search">
      <svg viewBox="0 0 24 24" width="18" height="18"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      <input id="qSearch" type="search" placeholder="اكتب كلمة أو جزء من آية" autocomplete="off">
    </div>
    <div id="qRes"></div>`;
  const input = $('#qSearch');
  const box = $('#qRes');
  box.innerHTML = '<p class="small muted" style="margin-top:12px">اكتب حرفين على الأقل. البحث شغال أوفلاين على نص القرآن كله.</p>';
  let idx = null, tmr = null;
  const ensure = async () => {
    if (idx) return idx;
    box.innerHTML = '<div class="loading"><div class="spinner"></div>جاري تجهيز الفهرس…</div>';
    idx = await buildQIndex(n => { const el = box.querySelector('.loading'); if (el) el.innerHTML = '<div class="spinner"></div>جاري تجهيز الفهرس… ' + toAr(n) + '/١١٤'; });
    return idx;
  };
  const run = async () => {
    const q = normAr(input.value || '');
    if (q.length < 2) { box.innerHTML = '<p class="small muted" style="margin-top:12px">اكتب حرفين على الأقل.</p>'; return; }
    const data = await ensure();
    const hits = data.filter(x => x.nt.indexOf(q) >= 0);
    if (!hits.length) { box.innerHTML = '<p class="small muted" style="margin-top:12px">مفيش نتائج لكلمة «' + esc(input.value) + '».</p>'; return; }
    const shown = hits.slice(0, 80);
    box.innerHTML = `<p class="small muted" style="margin:10px 0 8px">${toAr(hits.length)} نتيجة${hits.length > shown.length ? ' — أول ' + toAr(shown.length) : ''}</p>` +
      shown.map(x => `<a class="res-row" href="#/surah/${x.s}/${x.n}">
        <div class="res-ref">${esc(surahName(x.s))} • آية ${toAr(x.n)}</div>
        <div class="res-text">${esc(x.t)}</div>
      </a>`).join('');
  };
  input.oninput = () => { clearTimeout(tmr); tmr = setTimeout(run, 300); };
  input.focus();
}

/* ---------------- مشاركة الآية كصورة ---------------- */
const _cardFonts = {};
async function cardFont(path) {
  if (_cardFonts[path]) return _cardFonts[path];
  const r = await fetch(path, { cache: 'force-cache' });
  if (!r.ok) throw new Error('font ' + path);
  const buf = new Uint8Array(await r.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  _cardFonts[path] = 'data:font/woff2;base64,' + btoa(bin);
  return _cardFonts[path];
}
function xmlEsc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function wrapArabic(ctx, text, maxWidth) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/* الكارت بيترسم كـSVG (shaping مظبوط للعربي) وبعدين يتحول لصورة PNG.
   الخطوط بتتضمّن base64 جوّه الـSVG عشان تشتغل حتى لو الـWebView بيرسم قبل ما الخط يتحمل. */
async function verseImageBlob(surah, ayah, text) {
  const W = 1080, H = 1350;
  const size = text.length > 420 ? 34 : text.length > 240 ? 40 : 46;
  const lineH = Math.round(size * 1.9);
  const header = surahName(surah) + ' • الآية ' + toAr(ayah);
  const footer = 'قرآن وأذكار';

  const mc = document.createElement('canvas').getContext('2d');
  try {
    if (document.fonts) {
      await document.fonts.load(size + 'px "Amiri Quran"');
      await document.fonts.load('600 34px Cairo');
      await document.fonts.ready;
    }
  } catch (e) {}
  try { mc.direction = 'rtl'; } catch (e) {}
  mc.font = size + 'px "Amiri Quran", "Amiri", serif';
  const lines = wrapArabic(mc, text, W - 460);
  const startY = Math.max(320, Math.round(H / 2 - (lines.length * lineH) / 2));

  try {
    const aq = await cardFont('fonts/amiriquran-400.woff2');
    const ca = await cardFont('fonts/cairo-600.woff2');
    const ha = await cardFont('fonts/uthmanic-hafs.woff2');
    const numSize = Math.round(size * 0.92);
    const tspans = lines.map((l, i) => {
      const isLast = i === lines.length - 1;
      const body = xmlEsc(l) + (isLast ? ` <tspan font-family="CardHafs" font-size="${numSize}">${xmlEsc(toAr(ayah))}</tspan>` : '');
      return `<tspan x="540" dy="${i === 0 ? 0 : lineH}">${body}</tspan>`;
    }).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a26"/><stop offset="1" stop-color="#132c40"/></linearGradient>
<style type="text/css"><![CDATA[
@font-face{font-family:'CardQuran';src:url(${aq}) format('woff2');font-weight:400;font-style:normal;}
@font-face{font-family:'CardCairo';src:url(${ca}) format('woff2');font-weight:600;font-style:normal;}
@font-face{font-family:'CardHafs';src:url(${ha}) format('woff2');font-weight:400;font-style:normal;}
]]></style>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="#d8b46a" stroke-opacity="0.55" stroke-width="6"/>
<text x="540" y="150" text-anchor="middle" direction="rtl" font-family="CardCairo, sans-serif" font-size="34" font-weight="600" fill="#d8b46a">${xmlEsc(header)}</text>
<text x="540" y="${startY}" text-anchor="middle" direction="rtl" font-family="CardQuran, serif" font-size="${size}" fill="#f3f6fa">${tspans}</text>
<text x="540" y="${H - 110}" text-anchor="middle" direction="rtl" font-family="CardCairo, sans-serif" font-size="30" font-weight="600" fill="#d8b46a">${footer}</text>
</svg>`;
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('svg load')); img.src = url; });
    if (img.decode) { try { await img.decode(); } catch (e) {} }
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, W, H);
    const blob = await new Promise(res => c.toBlob(res, 'image/png', 0.95));
    if (blob && blob.size > 3000) return blob;
    throw new Error('svg blank');
  } catch (err) {
    /* احتياطي: رسم مباشر على canvas — الاتجاه بيتظبط قبل أول نص */
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    try { ctx.direction = 'rtl'; } catch (e) {}
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b1a26'); g.addColorStop(1, '#132c40');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(216,180,106,.55)'; ctx.lineWidth = 6;
    ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d8b46a'; ctx.font = '600 34px Cairo, system-ui, sans-serif';
    ctx.fillText(header, W / 2, 150);
    ctx.fillStyle = '#f3f6fa'; ctx.font = size + 'px "Amiri Quran", "Amiri", serif';
    let y = startY;
    lines.forEach((l, i) => {
      const isLast = i === lines.length - 1;
      const line = isLast ? l + ' ' + toAr(ayah) : l;
      ctx.fillText(line, W / 2, y); y += lineH;
    });
    ctx.fillStyle = '#d8b46a'; ctx.font = '600 30px Cairo, system-ui, sans-serif';
    ctx.fillText(footer, W / 2, H - 110);
    return new Promise(res => c.toBlob(res, 'image/png', 0.95));
  }
}
async function shareVerseImage(surah, ayah, text) {
  try {
    toast('جاري تجهيز الصورة…');
    const blob = await verseImageBlob(surah, ayah, text);
    if (!blob) { toast('تعذر تجهيز الصورة'); return; }
    const file = new File([blob], 'ayah-' + surah + '-' + ayah + '.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: surahName(surah) + ' • الآية ' + toAr(ayah) });
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('تم تنزيل الصورة');
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    toast('تعذر تجهيز الصورة');
  }
}

/* ---------------- verse sheet ---------------- */
function closeSheet(silent) {
  const sheet = $('#sheet'), bd = $('#backdrop');
  if (!sheet || sheet.hidden) return;
  sheet.hidden = true; bd.hidden = true;
  document.body.style.overflow = '';
  document.querySelectorAll('.mushaf .v.sel').forEach(el => el.classList.remove('sel'));
}
function openSheet(html) {
  const sheet = $('#sheet'), bd = $('#backdrop');
  sheet.innerHTML = `<div class="sheet-grab"></div><div class="sheet-body">${html}</div>`;
  sheet.hidden = false; bd.hidden = false;
  document.body.style.overflow = 'hidden';
  const sb = sheet.querySelector('.sheet-body'); if (sb) sb.scrollTop = 0;
  bd.onclick = () => closeSheet();
}

async function openVerse(surah, ayah, src) {
  if (!Object.keys(_surahNames).length) {
    try { S.surahs = S.surahs || await getJSON('data/surahs.json'); S.surahs.forEach(s => { _surahNames[s.n] = s.name.replace('سُورَةُ ', '').replace(/^سورة\s*/, '').replace(/ٱ/g, 'ا'); }); } catch (e) {}
  }
  let text = typeof src === 'string' ? src : null;
  if (!text) {
    const d = (src && src.ayahs) ? src : await getJSON(surahFile(surah));
    const v = d.ayahs.find(a => a.n === ayah);
    if (!v) return;
    text = v.t;
  }
  document.querySelectorAll('.mushaf .v.sel').forEach(el => el.classList.remove('sel'));
  const span = document.querySelector(`.mushaf .v[data-s="${surah}"][data-n="${ayah}"]`) ||
               document.querySelector(`.mushaf .v[data-n="${ayah}"]`);
  if (span) span.classList.add('sel');
  openSheet(`
    <div class="row between" style="margin-bottom:10px">
      <h3 style="margin:0">${esc(surahLabel(surah))} • الآية ${toAr(ayah)}</h3>
      <button class="btn ghost" id="closeSheet">إغلاق</button>
    </div>
    <div class="verse-box">${esc(text)}&nbsp;<span class="ayah-num">${toAr(ayah)}</span></div>
    ${S.showEn ? `<div class="en-box" id="enBox" dir="ltr"><span class="loading" style="padding:0"><span class="spinner"></span></span></div>` : ''}
    <h3>اختر الشيخ واستمع</h3>
    <div class="reciter-list">
      ${RECITERS.map(r => `
        <div class="reciter ${player.state.reciter === r.id && player.state.playing && player.state.surah === surah && player.state.ayah === ayah ? 'on' : ''}" data-r="${r.id}">
          <span class="dot"></span>
          <b>${esc(r.name)}</b>
          <button class="play" data-play="${r.id}" aria-label="تشغيل">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg>
          </button>
        </div>`).join('')}
    </div>
    <div class="note" id="audioErr" hidden style="display:none;color:var(--danger);border-color:var(--danger)"></div>
    <div class="row" style="gap:8px;margin-bottom:14px">
      <button class="btn primary grow" id="playBtn" data-s="${surah}">${player.state.playing && player.state.surah === surah && player.state.ayah === ayah ? 'إيقاف مؤقت' : 'استماع'}</button>
      <button class="btn grow" id="copyBtn">نسخ الآية</button>
    </div>
    <button class="btn block" id="shareImgBtn" style="margin-bottom:10px">مشاركة الآية كصورة</button>
    <div class="note-editor" style="margin-bottom:14px">
      <label class="small muted" for="noteBox">ملاحظتي / تدبّري</label>
      <textarea id="noteBox" rows="3" placeholder="اكتب تدبّرك في الآية…" style="width:100%;margin-top:6px;border-radius:12px;padding:10px;background:var(--surface-2);color:var(--text);border:1px solid var(--border);font-family:var(--font-ui)">${esc((S.notes || {})[noteKey(surah, ayah)] || '')}</textarea>
      <div class="row" style="gap:8px;margin-top:8px">
        <button class="btn grow" id="saveNote">حفظ الملاحظة</button>
        <a class="btn grow" href="#/notes" style="text-align:center">كل ملاحظاتي</a>
      </div>
    </div>
    <div class="tafsir" id="tafsirBox">
      <div class="tafsir-head"><span>التفسير الميسر</span><span class="chip" id="tafsirToggle">عرض</span></div>
      <div class="tafsir-body" id="tafsirBody"><div class="loading" style="padding:14px 0"><div class="spinner"></div>جاري التحميل…</div></div>
    </div>
    <p class="small muted" style="margin:6px 2px 0">الصوت ينزل أول مرة وبيتخزن، بعد كده يشتغل بدون إنترنت.</p>
  `);
  $('#closeSheet').onclick = () => closeSheet();
  $('#playBtn').onclick = () => player.toggle(surah, ayah, S.reciter);
  if (S.showEn && $('#enBox')) {
    getJSON('data/translation/' + pad3(surah) + '.json').then(tr => {
      const a = tr.ayahs.find(x => x.n === ayah);
      const box = $('#enBox');
      if (!box) return;
      box.innerHTML = a ? '<span class="en-label">Saheeh International</span><p>' + esc(a.t) + '</p>' : '';
    }).catch(() => { const box = $('#enBox'); if (box) box.innerHTML = ''; });
  }
  $('#saveNote').onclick = () => {
    const v = ($('#noteBox').value || '').trim();
    S.notes = S.notes || {};
    if (v) S.notes[noteKey(surah, ayah)] = v; else delete S.notes[noteKey(surah, ayah)];
    store.set('notes', S.notes);
    toast(v ? 'تم حفظ الملاحظة' : 'تم مسح الملاحظة');
  };
  $('#shareImgBtn').onclick = () => shareVerseImage(surah, ayah, text);
  $('#copyBtn').onclick = async () => {
    const txt = `${text} (${surahName(surah)}: ${ayah})`;
    try { await navigator.clipboard.writeText(txt); toast('تم نسخ الآية'); } catch (e) { toast('تعذر النسخ'); }
  };
  document.querySelectorAll('.reciter .play').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const rid = btn.dataset.play;
      S.reciter = rid; store.set('reciter', rid);
      player.toggle(surah, ayah, rid);
    };
  });
  document.querySelectorAll('.reciter').forEach(row => {
    row.onclick = () => {
      const rid = row.dataset.r;
      S.reciter = rid; store.set('reciter', rid);
      player.play(surah, ayah, rid);
    };
  });
  const tb = $('#tafsirBox');
  $('#tafsirToggle').onclick = async () => {
    tb.classList.toggle('open');
    $('#tafsirToggle').textContent = tb.classList.contains('open') ? 'إخفاء' : 'عرض';
    if (!tb.classList.contains('open') || tb.dataset.loaded) return;
    try {
      const t = await getJSON(tafsirFile(surah));
      const item = t.ayahs.find(a => a.n === ayah);
      $('#tafsirBody').innerHTML = item && item.f
        ? `<p style="margin:0">${esc(item.f)}</p>`
        : `<p class="muted" style="margin:0">لا يوجد تفسير لهذه الآية في المصدر.</p>`;
      tb.dataset.loaded = '1';
    } catch (e) {
      $('#tafsirBody').innerHTML = `<p class="muted" style="margin:0">تعذر تحميل التفسير.</p>`;
    }
  };
}

/* ---------------- adhkar ---------------- */
let ADHKAR = null;
async function viewAdhkar() {
  view().innerHTML = `<div class="loading"><div class="spinner"></div>جاري تحميل الأذكار…</div>`;
  try { ADHKAR = ADHKAR || await getJSON('data/adhkar.json'); }
  catch (e) { view().innerHTML = `<div class="empty">تعذر تحميل الأذكار.</div>`; return; }
  const quick = ADHKAR.findIndex(c => c.name.includes('الصباح والمساء'));
  view().innerHTML = `
    <div class="section-title"><h2>الأذكار والأدعية</h2><span>${toAr(ADHKAR.length)} بابًا</span></div>
    ${quick >= 0 ? `<div class="card pad" style="margin-bottom:12px">
      <div class="row between"><div><b style="font-size:15px">أذكار الصباح والمساء</b>
      <div class="small muted">ابدأ يومك بذكر</div></div>
      <a class="btn gold" href="#/adhkar/${quick}">افتح</a></div></div>` : ''}
    <div class="search">
      <svg viewBox="0 0 24 24" width="18" height="18"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      <input id="adhSearch" type="search" placeholder="ابحث في الأذكار" autocomplete="off">
    </div>
    <div class="cat-list" id="catList"></div>`;
  const draw = (q) => {
    const qq = (q || '').trim();
    const items = ADHKAR.map((c, i) => ({ c, i })).filter(({ c }) => !qq || c.name.includes(qq));
    $('#catList').innerHTML = items.length ? items.map(({ c, i }) => `
      <a class="cat" href="#/adhkar/${i}"><span class="idx">${toAr(i + 1)}</span><b>${esc(c.name)}</b>
      <span class="chip">${toAr(c.items.length)}</span></a>`).join('') : `<div class="empty">لا توجد نتائج</div>`;
  };
  draw('');
  $('#adhSearch').addEventListener('input', e => draw(e.target.value));
}

async function viewAdhkarCat(i) {
  if (!ADHKAR) { try { ADHKAR = await getJSON('data/adhkar.json'); } catch (e) {} }
  const cat = ADHKAR && ADHKAR[i];
  if (!cat) return viewAdhkar();
  const prog = S.adhkar[cat.name] || {};
  view().innerHTML = `
    <div class="reader-head">
      <a class="icon-btn" href="#/adhkar" aria-label="رجوع">→</a>
      <div class="name" style="font-family:var(--font-ui);font-size:15px">${esc(cat.name)}</div>
      <span class="chip gold">${toAr(cat.items.length)} ذكر</span>
    </div>
    <div id="zekrList">${cat.items.map((z, idx) => {
      const done = (prog[idx] || 0);
      const finished = done >= z.c;
      return `<div class="zekr" data-i="${idx}">
        <p>${esc(z.t)}</p>
        <button class="count-btn ${finished ? 'done' : ''}" data-count="${idx}" data-target="${z.c}">
          <b>${finished ? 'تم ✓' : 'اضغط للتسبيح'}</b>
          <span>${toAr(Math.min(done, z.c))} / ${toAr(z.c)}</span>
        </button>
      </div>`;
    }).join('')}</div>`;
  document.querySelectorAll('[data-count]').forEach(btn => {
    btn.onclick = () => {
      const idx = +btn.dataset.count, target = +btn.dataset.target;
      const p = S.adhkar[cat.name] || (S.adhkar[cat.name] = {});
      p[idx] = Math.min((p[idx] || 0) + 1, target);
      store.set('adhkar', S.adhkar);
      if (navigator.vibrate) navigator.vibrate(12);
      const done = p[idx] >= target;
      btn.classList.toggle('done', done);
      btn.querySelector('b').textContent = done ? 'تم ✓' : 'اضغط للتسبيح';
      btn.querySelector('span').textContent = `${toAr(p[idx])} / ${toAr(target)}`;
      if (done) toast('تم الذكر، جزاك الله خيرًا');
    };
  });
}

/* ---------------- tasbih ---------------- */
function viewTasbih() {
  const t = S.tasbih;
  view().innerHTML = `
    <div class="tasbih-wrap">
      <div class="phrase-pick">${PHRASES.map(p =>
        `<button data-p="${esc(p)}" class="${t.phrase === p ? 'on' : ''}">${esc(p)}</button>`).join('')}</div>
      <div class="tasbih-phrase" id="tPhrase">${esc(t.phrase)}</div>
      <button class="tasbih-btn" id="tBtn" aria-label="عدّ">
        <div style="text-align:center">
          <div class="tasbih-count" id="tCount">${toAr(t.count)}</div>
          <div class="tasbih-sub">من ${toAr(t.target)}</div>
        </div>
      </button>
      <div class="target-row">
        ${[33, 100, 1000].map(v => `<button data-t="${v}" class="${t.target === v ? 'on' : ''}">${toAr(v)}</button>`).join('')}
        <button data-t="0">إعادة ضبط</button>
      </div>
      <div class="tasbih-stats">
        <div class="stat"><b id="tTotal">${toAr(t.total)}</b><span>إجمالي التسبيح</span></div>
        <div class="stat"><b>${toAr(t.count)}</b><span>الجلسة الحالية</span></div>
      </div>
    </div>`;
  const btn = $('#tBtn');
  btn.onclick = () => {
    S.tasbih.count++;
    S.tasbih.total++;
    store.set('tasbih', S.tasbih);
    if (navigator.vibrate) navigator.vibrate(10);
    $('#tCount').textContent = toAr(S.tasbih.count);
    $('#tTotal').textContent = toAr(S.tasbih.total);
    const stat = document.querySelectorAll('.tasbih-stats .stat b')[1];
    if (stat) stat.textContent = toAr(S.tasbih.count);
    if (S.tasbih.target && S.tasbih.count % S.tasbih.target === 0) {
      toast('تم ' + toAr(S.tasbih.count) + ' تسبيحة');
      if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
    }
  };
  document.querySelectorAll('[data-p]').forEach(b => {
    b.onclick = () => {
      S.tasbih.phrase = b.dataset.p;
      store.set('tasbih', S.tasbih);
      document.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('on', x === b));
      $('#tPhrase').textContent = S.tasbih.phrase;
    };
  });
  document.querySelectorAll('[data-t]').forEach(b => {
    b.onclick = () => {
      const v = +b.dataset.t;
      if (v === 0) { S.tasbih.count = 0; } else { S.tasbih.target = v; }
      store.set('tasbih', S.tasbih);
      viewTasbih();
    };
  });
}

/* ---------------- prayer times ---------------- */
let prayerTimer = null;

function prayerParams() {
  const A = window.Adhan;
  const fn = A.CalculationMethod[S.method] || A.CalculationMethod.Egyptian;
  const p = fn();
  p.madhab = A.Madhab.Shafi;
  return p;
}
function timesFor(date) {
  const A = window.Adhan;
  const c = new A.Coordinates(S.coords.lat, S.coords.lon);
  return new A.PrayerTimes(c, date, prayerParams());
}
function hijriToday() {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  } catch (e) { return ''; }
}
const fmt = d => d ? d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true }) : '--';
function nextPrayer() {
  const A = window.Adhan;
  const now = new Date();
  let t = timesFor(now);
  const order = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
  for (const [k, name] of order) {
    if (t[k] > now) return { key: k, name, at: t[k] };
  }
  const tomorrow = new Date(now.getTime() + 86400000);
  const t2 = timesFor(tomorrow);
  return { key: 'fajr', name: 'الفجر', at: t2.fajr, tomorrow: true };
}
function countdownText(ms) {
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return `${toAr(h)}:${String(toAr(m)).padStart(2, '٠')}:${String(toAr(ss)).padStart(2, '٠')}`;
}

function viewPrayer() {
  const t = timesFor(new Date());
  const np = nextPrayer();
  view().innerHTML = `
    <div class="prayer-hero">
      <div class="next-label">الصلاة القادمة</div>
      <div class="next-name">${np.name}</div>
      <div class="countdown" id="cd">${countdownText(np.at - new Date())} متبقية</div>
      <div class="meta">
        <span>${esc(S.coords.label)}</span>
        <span>${hijriToday()}</span>
        <span>${esc((METHODS.find(m => m.id === S.method) || {}).name || '')}</span>
      </div>
    </div>
    <div class="times">
      ${PRAYERS.map(p => `
        <div class="time-row ${np.key === p.key ? 'next' : ''}">
          <span class="nm"><i></i>${p.name}</span>
          <span class="val">${fmt(t[p.key])}</span>
        </div>`).join('')}
    </div>
    <div class="field">
      <label>الأذان وقت الصلاة</label>
      <button class="switch ${S.adhanOn ? 'on' : ''}" id="swAdhan" aria-label="الأذان"></button>
    </div>
    <div class="field">
      <label>إشعار على التليفون</label>
      <button class="switch ${S.notifOn ? 'on' : ''}" id="swNotif" aria-label="الإشعارات"></button>
    </div>
    <div class="field">
      <label>طريقة الحساب</label>
      <select id="selMethod">${METHODS.map(m => `<option value="${m.id}" ${m.id === S.method ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>
    </div>
    <div class="field">
      <label>المدينة</label>
      <select id="selCity">${CITIES.map(c => `<option value="${esc(c.name)}" ${c.name === S.coords.label ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
        ${CITIES.some(c => c.name === S.coords.label) ? '' : `<option value="__gps" selected>موقعي الحالي</option>`}</select>
    </div>
    <div class="row" style="gap:8px;margin:10px 0 12px">
      <button class="btn grow" id="btnGps">تحديد موقعي</button>
      <a class="btn grow" href="#/qibla" style="text-align:center">اتجاه القبلة</a>
      <button class="btn grow" id="btnAdhanTest">تجربة صوت الأذان</button>
    </div>
    <div class="note">
      المواقيت بتتحسب على تليفونك من إحداثيات موقعك، فبتشتغل بدون إنترنت.
      <br>
      <b>أندرويد:</b> الإشعار بيوصل والتطبيق شغال أو في الخلفية، وصوت الأذان بيشتغل لو التطبيق مفتوح أو في الخلفية.
      <br>
      <b>آيفون:</b> نظام آبل بيوقف التطبيقات المقفولة تمامًا؛ الإشعار بيوصل والتطبيق شغال، ولما يكون مقفول محتاج إشعارات Push من سيرفر، وآبل مش بتسمح بصوت أذان مخصص في إشعارات الويب (بس نغمة الإشعار العادية). التفاصيل في الإعدادات.
    </div>`;
  const tick = () => {
    const el = $('#cd');
    if (!el) return;
    const np2 = nextPrayer();
    el.textContent = countdownText(np2.at - new Date()) + ' متبقية';
  };
  clearInterval(prayerTimer);
  prayerTimer = setInterval(tick, 1000);
  $('#swAdhan').onclick = (e) => {
    S.adhanOn = !S.adhanOn; store.set('adhanOn', S.adhanOn);
    e.currentTarget.classList.toggle('on', S.adhanOn);
    if (S.adhanOn) { playAdhan(); }
    scheduleAdhan();
  };
  $('#swNotif').onclick = async (e) => {
    if (!S.notifOn) {
      const ok = await askNotifications();
      if (!ok) return;
      S.notifOn = true;
    } else S.notifOn = false;
    store.set('notifOn', S.notifOn);
    e.currentTarget.classList.toggle('on', S.notifOn);
    scheduleAdhan();
  };
  $('#selMethod').onchange = (e) => {
    S.method = e.target.value; store.set('method', S.method);
    viewPrayer(); scheduleAdhan();
  };
  $('#selCity').onchange = (e) => {
    const v = e.target.value;
    if (v === '__gps') return useGPS();
    const c = CITIES.find(x => x.name === v);
    if (c) { S.coords = { lat: c.lat, lon: c.lon, label: c.name }; store.set('coords', S.coords); viewPrayer(); scheduleAdhan(); }
  };
  $('#btnGps').onclick = useGPS;
  $('#btnAdhanTest').onclick = () => playAdhan();
  scheduleAdhan();
}

function useGPS() {
  if (!navigator.geolocation) return toast('الجهاز لا يدعم تحديد الموقع');
  toast('جاري تحديد موقعك…');
  navigator.geolocation.getCurrentPosition(pos => {
    S.coords = { lat: pos.coords.latitude, lon: pos.coords.longitude, label: 'موقعي الحالي' };
    store.set('coords', S.coords);
    viewPrayer(); scheduleAdhan();
    toast('تم تحديد موقعك');
  }, () => toast('تعذر تحديد الموقع. اختر مدينتك من القائمة.'), { timeout: 12000 });
}

function playAdhan() {
  const p = audioHub.playAdhan();
  if (p && p.then) p.then(() => toast('الأذان شغال')).catch(() => toast('المتصفح منع التشغيل التلقائي، اضغط تاني'));
}

async function askNotifications() {
  if (ANDROID_APP) {
    try { ANDROID_APP.askNotificationPermission(); } catch (e) {}
    toast('الإشعارات شغالة على أندرويد — هتوصلك حتى لو التطبيق مقفول');
    return true;
  }
  if (!('Notification' in window)) { toast('المتصفح لا يدعم الإشعارات'); return false; }
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') { toast('الإشعارات مرفوضة من إعدادات المتصفح'); return false; }
  const p = await Notification.requestPermission();
  if (p !== 'granted') { toast('لم يتم السماح بالإشعارات'); return false; }
  toast('تم تشغيل الإشعارات');
  return true;
}

async function showPrayerNotification(title, body) {
  if (ANDROID_APP) return; // الإشعارات على أندرويد بيتولّاها النظام
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification(title, {
      body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
      tag: 'prayer', renotify: true, vibrate: [200, 100, 200]
    });
  } catch (e) {
    try { new Notification(title, { body, icon: 'icons/icon-192.png' }); } catch (e2) {}
  }
}

let adhanTimeouts = [];
function scheduleNativePrayers() {
  if (!ANDROID_APP) return;
  try {
    const now = new Date();
    const list = [];
    if (S.notifOn) {
      for (let d = 0; d < 3; d++) {
        const tt = timesFor(new Date(now.getTime() + d * 86400000));
        [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']].forEach(([k, name]) => {
          const at = tt[k];
          if (at && at.getTime() > now.getTime()) list.push({ name, ts: at.getTime() });
        });
      }
    }
    ANDROID_APP.schedulePrayers(JSON.stringify(list));
  } catch (e) {}
}
function scheduleAdhan() {
  adhanTimeouts.forEach(clearTimeout); adhanTimeouts = [];
  scheduleNativePrayers();
  if (!S.adhanOn && !S.notifOn) return;
  const now = new Date();
  const t = timesFor(now);
  [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']].forEach(([k, name]) => {
    const at = t[k];
    if (!at) return;
    const ms = at - now;
    if (ms > 0 && ms < 12 * 3600 * 1000) {
      adhanTimeouts.push(setTimeout(() => {
        if (S.notifOn) showPrayerNotification('حان وقت صلاة ' + name, `${S.coords.label} • ${fmt(at)}`);
        if (S.adhanOn) playAdhan();
      }, ms));
    }
  });
}

/* ---------------- settings ---------------- */

/* ---------------- القبلة ---------------- */
const KAABA = { lat: 21.4224779, lon: 39.8251832 };
function qiblaBearing(lat, lon) {
  const toRad = d => d * Math.PI / 180, toDeg = r => r * 180 / Math.PI;
  const p1 = toRad(lat), p2 = toRad(KAABA.lat), dl = toRad(KAABA.lon - lon);
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}
function viewQibla() {
  const bearing = qiblaBearing(S.coords.lat, S.coords.lon);
  view().innerHTML = `
    <div class="reader-head">
      <a class="icon-btn" href="#/prayer" aria-label="رجوع">→</a>
      <div class="name" style="font-family:var(--font-ui);font-size:15px">اتجاه القبلة</div>
      <span class="chip accent">${toAr(Math.round(bearing))}°</span>
    </div>
    <div class="qibla-wrap">
      <div class="compass" id="compass">
        <div class="compass-dial" id="dial">
          <span class="c-n">N</span><span class="c-e">E</span><span class="c-s">S</span><span class="c-w">W</span>
          <div class="qibla-arrow" id="qarrow"><svg viewBox="0 0 24 24" width="34" height="34"><path d="M12 2l4 18-4-4-4 4 4-18Z" fill="#d8b46a"/></svg></div>
        </div>
        <div class="compass-center">
          <svg viewBox="0 0 48 48" width="46" height="46" aria-label="الكعبة">
            <rect x="10" y="14" width="28" height="24" rx="2" fill="#1b3147" stroke="#d8b46a" stroke-width="1.6"/>
            <rect x="10" y="14" width="28" height="7" fill="#d8b46a" opacity=".85"/>
            <rect x="10" y="24" width="28" height="2.4" fill="#d8b46a" opacity=".6"/>
            <rect x="21.5" y="33" width="5" height="5" fill="#d8b46a" opacity=".7"/>
          </svg>
        </div>
      </div>
      <p class="small" id="qStatus" style="text-align:center;margin:14px 0 0">اتجاه القبلة من ${esc(S.coords.label)}: ${toAr(Math.round(bearing))}° من الشمال</p>
      <p class="small muted" id="qHint" style="text-align:center;margin:6px 0 0">لو البوصلة مش بتبوّص، وجّه الموبايل بحيث السهم الذهبي يبقى لفوق.</p>
      <div class="row" style="gap:8px;margin-top:14px">
        <button class="btn grow" id="btnQEnable">تشغيل البوصلة</button>
        <a class="btn grow" href="#/prayer" style="text-align:center">مواقيت الصلاة</a>
      </div>
    </div>`;
  const arrow = $('#qarrow'), dial = $('#dial'), status = $('#qStatus');
  arrow.style.transform = `rotate(${bearing}deg)`;
  let listening = false;
  const onOrient = (e) => {
    let heading = null;
    if (typeof e.webkitCompassHeading === 'number') heading = e.webkitCompassHeading;
    else if (typeof e.alpha === 'number') heading = 360 - e.alpha;
    if (heading == null) return;
    dial.style.transform = `rotate(${-heading}deg)`;
    const diff = ((bearing - heading) % 360 + 540) % 360 - 180;
    status.textContent = Math.abs(diff) < 6 ? 'أنت متجه للقبلة ✓' : 'لف الموبايل ' + (diff > 0 ? 'يمين' : 'شمال') + ' ' + toAr(Math.abs(Math.round(diff))) + '°';
  };
  $('#btnQEnable').onclick = async () => {
    if (listening) return;
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const p = await DeviceOrientationEvent.requestPermission();
        if (p !== 'granted') { toast('لازم تسمح بالوصول للحساسات'); return; }
      }
      window.addEventListener('deviceorientationabsolute', onOrient, true);
      window.addEventListener('deviceorientation', onOrient, true);
      listening = true;
      const hint = $('#qHint');
      if (hint) hint.textContent = 'البوصلة شغالة — حرّك الموبايل لحد ما السهم يبقى على القبلة.';
    } catch (e) {
      toast('مش قادر أشغّل البوصلة على الجهاز ده');
    }
  };
}

/* ---------------- الورد اليومي / الختمة ---------------- */
const TOTAL_PAGES = 604;
function todayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function wirdDaysDone() { return Object.keys(S.wird.days || {}).filter(k => S.wird.days[k]).length; }
function wirdStartPage() {
  const done = wirdDaysDone();
  return Math.min(TOTAL_PAGES, 1 + done * S.wird.perDay);
}
function wirdSave() { store.set('wird', S.wird); }

function viewWird() {
  if (!S.wird.start) S.wird.start = todayKey();
  const perDay = S.wird.perDay;
  const totalDays = Math.ceil(TOTAL_PAGES / perDay);
  const done = wirdDaysDone();
  const todayDone = !!(S.wird.days || {})[todayKey()];
  const from = wirdStartPage();
  const to = Math.min(TOTAL_PAGES, from + perDay - 1);
  const left = Math.max(0, totalDays - done);
  const pct = Math.round((done * perDay) / TOTAL_PAGES * 100);
  view().innerHTML = `
    <div class="section-title"><h2>الورد اليومي</h2><span>${toAr(pct)}٪ من المصحف</span></div>
    <div class="card pad" style="margin-bottom:12px">
      <div class="row between"><span class="small">ورد النهاردة</span><b class="small">${todayDone ? 'خلص ✓' : 'صفحة ' + toAr(from) + ' ← ' + toAr(to)}</b></div>
      <div class="progress" style="margin:10px 0 6px"><i style="width:${Math.min(100, Math.round(done / totalDays * 100))}%"></i></div>
      <p class="small muted" style="margin:0">خلصت ${toAr(done)} يوم من ${toAr(totalDays)} • فاضل ${toAr(left)} يوم لختمة كاملة</p>
    </div>
    <div class="settings-group">
      <h3>وردك في اليوم</h3>
      <div class="seg" id="segPerDay">
        ${[2, 4, 6, 8, 10, 20].map(v => `<button data-v="${v}" class="${v === perDay ? 'on' : ''}">${toAr(v)} صفحات</button>`).join('')}
      </div>
    </div>
    <div class="row" style="gap:8px;margin:12px 0">
      <a class="btn grow primary" href="#/page/${from}">افتح ورد النهاردة</a>
      <button class="btn grow" id="btnDoneDay">${todayDone ? 'إلغاء خلاص النهاردة' : 'خلصت ورد النهاردة'}</button>
    </div>
    <p class="small muted" style="margin:0 0 12px">الورد بيتحسب على صفحات المصحف (٦٠٤ صفحة). كل ما تسجّل يوم، باقي الورد بيتقدّم لوحده.</p>
    <a class="btn block" href="#/mushaf">رجوع لفهرس السور</a>`;
  document.querySelectorAll('#segPerDay button').forEach(b => {
    b.onclick = () => { S.wird.perDay = +b.dataset.v; wirdSave(); viewWird(); };
  });
  $('#btnDoneDay').onclick = () => {
    S.wird.days = S.wird.days || {};
    if (S.wird.days[todayKey()]) delete S.wird.days[todayKey()];
    else S.wird.days[todayKey()] = true;
    S.wird.on = true;
    wirdSave();
    toast(S.wird.days[todayKey()] ? 'تم تسجيل ورد النهاردة' : 'اتلغى تسجيل النهاردة');
    viewWird();
  };
}

/* ---------------- الملاحظات والتدبر ---------------- */
function noteKey(s, a) { return s + ':' + a; }
function viewNotes() {
  const keys = Object.keys(S.notes || {}).sort((x, y) => {
    const [s1, a1] = x.split(':').map(Number), [s2, a2] = y.split(':').map(Number);
    return s1 - s2 || a1 - a2;
  });
  view().innerHTML = `
    <div class="section-title"><h2>ملاحظاتي وتدبّري</h2><span>${toAr(keys.length)} ملاحظة</span></div>
    ${keys.length ? keys.map(k => {
      const [s1, a1] = k.split(':').map(Number);
      return `<div class="mark-row" style="align-items:flex-start">
        <a class="grow" href="#/surah/${s1}/${a1}">
          <b>${esc(surahName(s1))} • آية ${toAr(a1)}</b>
          <small style="white-space:pre-wrap;color:var(--text);opacity:.85;font-size:13px;margin-top:6px">${esc(S.notes[k])}</small>
        </a>
        <button class="icon-btn del" data-k="${k}" aria-label="مسح">✕</button>
      </div>`;
    }).join('') : '<div class="empty">مفيش ملاحظات لسه. افتح أي آية واكتب تدبّرك في خانة «ملاحظتي».</div>'}
    <a class="btn block" href="#/mushaf" style="margin-top:12px">رجوع لفهرس السور</a>`;
  document.querySelectorAll('.mark-row .del').forEach(b => {
    b.onclick = () => { delete S.notes[b.dataset.k]; store.set('notes', S.notes); viewNotes(); };
  });
}

/* ---------------- نسخة احتياطية ---------------- */
function exportBackup() {
  const data = {};
  Object.keys(localStorage).forEach(k => {
    if (k.indexOf('qp.') === 0) { try { data[k] = JSON.parse(localStorage.getItem(k)); } catch (e) {} }
  });
  const payload = { app: 'quran-adhkar', exportedAt: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'quran-backup-' + todayKey() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('تم تصدير النسخة الاحتياطية');
}
async function importBackup(file) {
  try {
    const txt = await file.text();
    const p = JSON.parse(txt);
    const data = p && p.data ? p.data : null;
    if (!data) { toast('الملف مش نسخة احتياطية صالحة'); return; }
    const n = Object.keys(data).length;
    if (!confirm('هيتم استرجاع ' + n + ' مجموعة بيانات من النسخة وتستبدل اللي على الجهاز. نكمل؟')) return;
    Object.keys(data).forEach(k => {
      if (k.indexOf('qp.') !== 0) return;
      try { localStorage.setItem(k, JSON.stringify(data[k])); } catch (e) {}
    });
    toast('تم الاسترجاع — جاري إعادة التحميل');
    setTimeout(() => location.reload(), 900);
  } catch (e) {
    toast('تعذر قراءة الملف');
  }
}

function viewMarks() {
  const marks = S.marks.slice().sort((a, b) => a - b);
  view().innerHTML = `
    <div class="section-title"><h2>العلامات</h2><span>${toAr(marks.length)} صفحة معلّمة</span></div>
    ${marks.length ? `
      <div class="marks-list">
        ${marks.map(p => `
          <div class="mark-row">
            <a class="grow" href="#/page/${p}">
              <b>صفحة ${toAr(p)}</b>
              <small>${esc(pageNames(p))}</small>
            </a>
            <button class="icon-btn del" data-p="${p}" aria-label="مسح العلامة">✕</button>
          </div>`).join('')}
      </div>
      <button class="btn block" id="clearMarks" style="margin-top:14px">مسح كل العلامات</button>`
      : `<div class="empty">مفيش صفحات معلّمة لسه. افتح أي صفحة من المصحف ودوس ☆ فوق.</div>`}
    <a class="btn block" href="#/mushaf" style="margin-top:12px">رجوع لفهرس السور</a>`;
  document.querySelectorAll('.mark-row .del').forEach(b => {
    b.onclick = () => {
      const p = +b.dataset.p;
      toggleMark(p);
      toast('تم مسح علامة صفحة ' + toAr(p));
      viewMarks();
    };
  });
  const clear = $('#clearMarks');
  if (clear) clear.onclick = () => {
    S.marks = []; store.set('marks', S.marks);
    toast('تم مسح كل العلامات');
    viewMarks();
  };
}

/* ---------------- التنبيهات اليومية ---------------- */
function randomAyahRef() {
  const day = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const idx = (day * 137) % 6236;
  let surah = 1;
  for (let i = 1; i <= 114; i++) { if (AYAH_OFFSETS[i - 1] <= idx) surah = i; else break; }
  const ayah = idx - AYAH_OFFSETS[surah - 1] + 1;
  return { surah, ayah };
}
function hhmmNow() { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
async function notifyLocal(title, body, tag) {
  if (ANDROID_APP) { try { ANDROID_APP.showToast(title + ' — ' + body); } catch (e) {} return; }
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: tag || 'daily', renotify: true, vibrate: [200, 100, 200] });
  } catch (e) {
    try { new Notification(title, { body, icon: 'icons/icon-192.png' }); } catch (e2) {}
  }
}
async function runDailyReminders(force) {
  const today = todayKey();
  const now = hhmmNow();
  if (S.daily.on && (force || (now >= S.daily.time && S.daily.last !== today))) {
    let body = '';
    if (S.daily.kind === 'ayah') {
      const ref = randomAyahRef();
      try {
        const d = await getJSON(surahFile(ref.surah));
        const v = d.ayahs.find(a => a.n === ref.ayah);
        body = (v ? v.t : '') + ' — ' + surahName(ref.surah) + ': ' + toAr(ref.ayah);
      } catch (e) { body = 'اقرأ وردك من القرآن النهاردة'; }
      await notifyLocal('آية اليوم', body, 'ayah');
    } else {
      const dh = PHRASES[Math.floor(Math.random() * PHRASES.length)];
      await notifyLocal('ذكر اليوم', dh + ' — كرّرها ١٠٠ مرة', 'dhikr');
    }
    S.daily.last = today; store.set('daily', S.daily);
  }
  if (S.wirdRemind.on && (force || (now >= S.wirdRemind.time && S.wirdRemind.last !== today))) {
    const done = !!(S.wird.days || {})[today];
    if (!done) await notifyLocal('تذكير الورد', 'لسه ما خلصتش ورد النهاردة — افتح المصحف وكمّل من صفحة ' + toAr(wirdStartPage()), 'wird');
    S.wirdRemind.last = today; store.set('wirdRemind', S.wirdRemind);
  }
}

function viewSettings() {
  const VER_TEXT = ANDROID_APP ? ANDROID_APP.versionName() : APP_VERSION;
  view().innerHTML = `
    <div class="section-title"><h2>الإعدادات</h2><span>الكل محفوظ على جهازك</span></div>
    <div class="settings-group">
      <h3>المظهر</h3>
      <div class="seg" id="segTheme">
        <button data-v="dark" class="${S.theme === 'dark' ? 'on' : ''}">داكن</button>
        <button data-v="light" class="${S.theme === 'light' ? 'on' : ''}">فاتح</button>
      </div>
    </div>
    <div class="settings-group">
      <h3>حجم خط المصحف</h3>
      <div class="card pad">
        <div class="row between"><span class="muted small">الحجم الحالي: <b id="fsVal">${toAr(S.qsize)}</b></span>
        <div class="fontctl"><button id="fsMinus">−</button><button id="fsPlus">+</button></div></div>
      </div>
    </div>
    <div class="settings-group">
      <h3>القارئ الافتراضي</h3>
      <div class="card pad">
        <select id="selReciter" style="max-width:100%;width:100%">
          ${RECITERS.map(r => `<option value="${r.id}" ${r.id === S.reciter ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
        </select>
        <div class="row between" style="margin-top:10px">
          <span class="small muted">متابعة التلاوة للآية التالية</span>
          <button class="switch ${S.autoNext ? 'on' : ''}" id="swAuto"></button>
        </div>
      </div>
    </div>
    <div class="settings-group">
      <h3>الاستخدام بدون إنترنت</h3>
      <div class="card pad">
        <p class="small muted" style="margin:0 0 10px">نص القرآن والتفسير والأذكار بيتخزنوا على جهازك. تقدر تنزّل كل السور مرة واحدة دلوقتي.</p>
        <button class="btn primary block" id="btnOffline">تحميل كل القرآن والتفسير للاستخدام أوفلاين</button>
        <div class="progress"><i id="offBar"></i></div>
        <p class="small muted" id="offMsg" style="margin:8px 0 0">—</p>
      </div>
    </div>
    <div class="settings-group">
      <h3>التنبيهات اليومية</h3>
      <div class="card pad">
        <div class="row between">
          <span class="small">تنبيه يومي بآية أو ذكر</span>
          <button class="switch ${S.daily.on ? 'on' : ''}" id="swDaily"></button>
        </div>
        <div class="row" style="gap:8px;margin-top:10px">
          <input type="time" id="dailyTime" value="${S.daily.time}" style="flex:1;padding:8px;border-radius:10px;background:var(--surface-2);color:var(--text);border:1px solid var(--border)">
          <select id="dailyKind" style="flex:1;padding:8px;border-radius:10px;background:var(--surface-2);color:var(--text);border:1px solid var(--border)">
            <option value="ayah" ${S.daily.kind === 'ayah' ? 'selected' : ''}>آية</option>
            <option value="dhikr" ${S.daily.kind === 'dhikr' ? 'selected' : ''}>ذكر</option>
          </select>
        </div>
        <div class="row between" style="margin-top:12px">
          <span class="small">تذكير لو فاتك وردك</span>
          <button class="switch ${S.wirdRemind.on ? 'on' : ''}" id="swWirdRemind"></button>
        </div>
        <input type="time" id="wirdTime" value="${S.wirdRemind.time}" style="width:100%;margin-top:8px;padding:8px;border-radius:10px;background:var(--surface-2);color:var(--text);border:1px solid var(--border)">
        <p class="small muted" style="margin:8px 0 0">التنبيه بيوصل وانت فاتح التطبيق أو في الخلفية؛ على نسخة أندرويد بيوصل كإشعار نظام حتى لو التطبيق مقفول.</p>
      </div>
    </div>
    <div class="settings-group">
      <h3>خط المصحف</h3>
      <div class="card pad">
        <div class="row between">
          <span class="small">خط مصحف المدينة (KFGQPC عثماني)</span>
          <button class="switch ${S.kfgqpc ? 'on' : ''}" id="swFont"></button>
        </div>
        <p class="small muted" style="margin:8px 0 0">خط المدينة الرسمي، محفوظ جوه التطبيق وبيشتغل أوفلاين.</p>
      </div>
    </div>
    <div class="settings-group">
      <h3>صوت المؤذن</h3>
      <div class="card pad">
        <select id="selMuezzin" style="max-width:100%;width:100%">
          <option value="adhan" ${S.adhanVoice === 'adhan' ? 'selected' : ''}>أذان ١ — الحرم المكي</option>
          <option value="adhan2" ${S.adhanVoice === 'adhan2' ? 'selected' : ''}>أذان ٢ — مؤذن ثاني</option>
          <option value="adhan3" ${S.adhanVoice === 'adhan3' ? 'selected' : ''}>أذان ٣ — مؤذن ثالث</option>
        </select>
        <button class="btn block" id="btnMuezzinTest" style="margin-top:10px">اسمع الأذان المختار</button>
      </div>
    </div>
    <div class="settings-group">
      <h3>الترجمة</h3>
      <div class="card pad">
        <div class="row between">
          <span class="small">إظهار الترجمة الإنجليزية تحت الآية</span>
          <button class="switch ${S.showEn ? 'on' : ''}" id="swEn"></button>
        </div>
        <p class="small muted" style="margin:8px 0 0">Saheeh International — محفوظة على الجهاز وتشتغل أوفلاين.</p>
      </div>
    </div>
    <div class="settings-group">
      <h3>النسخة الاحتياطية</h3>
      <div class="card pad">
        <p class="small muted" style="margin:0 0 10px">ملف واحد فيه علاماتك وآخر موضع والورد والملاحظات والإعدادات. بيشتغل أوفلاين ومن غير حساب.</p>
        <button class="btn block" id="btnExport">تصدير نسخة احتياطية</button>
        <label class="btn block" for="importFile" style="margin-top:8px;text-align:center">استرجاع من ملف</label>
        <input id="importFile" type="file" accept="application/json,.json" hidden>
        <a class="btn block" href="#/notes" style="margin-top:8px;text-align:center">ملاحظاتي (${toAr(Object.keys(S.notes || {}).length)})</a>
      </div>
    </div>
    <div class="settings-group">
      <h3>الصوت المنزّل</h3>
      <div class="card pad">
        <div class="row between"><span class="small">سور منزّلة</span><b class="small" id="dlCount">—</b></div>
        <div class="row between" style="margin-top:8px"><span class="small">مساحة مستخدمة</span><span class="small muted" id="dlSize">—</span></div>
        <button class="btn block" id="btnClearAudio" style="margin-top:10px">مسح كل الصوت المنزّل</button>
      </div>
    </div>
    <div class="settings-group">
      <h3>عن التطبيق</h3>
      <div class="card pad">
        <p class="small muted" style="margin:0 0 8px">نص القرآن بالرسم العثماني، والتلاوات والتفسير من مصادر معتمدة، والمواقيت بتتحسب على الجهاز.</p>
        <div class="row between" style="padding:9px 0;border-top:1px solid var(--border)">
          <span class="small">الإصدار</span>
          <b class="small" id="verTxt">${VER_TEXT}</b>
        </div>
        <div class="row between" style="padding:9px 0;border-top:1px solid var(--border)">
          <span class="small">التحديث</span>
          <span class="small muted" id="swTxt">جاري الفحص…</span>
        </div>
        <button class="btn block" id="btnCheckUpd" style="margin-top:10px">التحقق من وجود تحديث</button>
      </div>
    </div>`;
  document.querySelectorAll('#segTheme button').forEach(b => {
    b.onclick = () => {
      S.theme = b.dataset.v; store.set('theme', S.theme); applyTheme();
      document.querySelectorAll('#segTheme button').forEach(x => x.classList.toggle('on', x === b));
    };
  });
  const setFs = (v) => {
    S.qsize = Math.max(18, Math.min(48, v)); store.set('qsize', S.qsize); applyFont();
    $('#fsVal').textContent = toAr(S.qsize);
  };
  $('#fsPlus').onclick = () => setFs(S.qsize + 2);
  $('#fsMinus').onclick = () => setFs(S.qsize - 2);
  $('#selReciter').onchange = e => { S.reciter = e.target.value; store.set('reciter', S.reciter); toast('تم اختيار القارئ'); };
  $('#swAuto').onclick = e => { S.autoNext = !S.autoNext; store.set('autoNext', S.autoNext); e.currentTarget.classList.toggle('on', S.autoNext); };
  $('#btnOffline').onclick = downloadAll;
  if ($('#swDaily')) $('#swDaily').onclick = async (e) => {
    S.daily.on = !S.daily.on; store.set('daily', S.daily);
    e.currentTarget.classList.toggle('on', S.daily.on);
    if (S.daily.on) { await askNotifications(); toast('التنبيه اليومي الساعة ' + S.daily.time); }
  };
  if ($('#dailyTime')) $('#dailyTime').onchange = (e) => { S.daily.time = e.target.value || '09:00'; store.set('daily', S.daily); toast('وقت التنبيه: ' + S.daily.time); };
  if ($('#dailyKind')) $('#dailyKind').onchange = (e) => { S.daily.kind = e.target.value; store.set('daily', S.daily); };
  if ($('#swWirdRemind')) $('#swWirdRemind').onclick = async (e) => {
    S.wirdRemind.on = !S.wirdRemind.on; store.set('wirdRemind', S.wirdRemind);
    e.currentTarget.classList.toggle('on', S.wirdRemind.on);
    if (S.wirdRemind.on) { await askNotifications(); toast('تذكير الورد الساعة ' + S.wirdRemind.time); }
  };
  if ($('#wirdTime')) $('#wirdTime').onchange = (e) => { S.wirdRemind.time = e.target.value || '20:00'; store.set('wirdRemind', S.wirdRemind); };
  if ($('#swFont')) $('#swFont').onclick = (e) => {
    S.kfgqpc = !S.kfgqpc; store.set('kfgqpc', S.kfgqpc);
    e.currentTarget.classList.toggle('on', S.kfgqpc);
    toast(S.kfgqpc ? 'خط KFGQPC شغال' : 'خط أميري');
  };
  if ($('#selMuezzin')) $('#selMuezzin').onchange = (e) => {
    S.adhanVoice = e.target.value; store.set('adhanVoice', S.adhanVoice);
    if (ANDROID_APP) { try { ANDROID_APP.setAdhanVoice(S.adhanVoice); } catch (err) {} }
    if (audioHub.adhanEl) { try { audioHub.adhanEl.pause(); } catch (err) {} audioHub.adhanEl = null; }
    toast('تم اختيار صوت المؤذن');
  };
  if ($('#btnMuezzinTest')) $('#btnMuezzinTest').onclick = () => audioHub.playAdhan();
  if ($('#swEn')) $('#swEn').onclick = (e) => {
    S.showEn = !S.showEn; store.set('showEn', S.showEn);
    e.currentTarget.classList.toggle('on', S.showEn);
    toast(S.showEn ? 'الترجمة ظاهرة' : 'الترجمة متخفية');
  };
  // النسخة الاحتياطية
  if ($('#btnExport')) $('#btnExport').onclick = exportBackup;
  if ($('#importFile')) $('#importFile').onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) importBackup(f);
    e.target.value = '';
  };
  // الصوت المنزّل
  (async () => {
    const c = $('#dlCount'), sz = $('#dlSize');
    const count = Object.keys(S.dlAudio || {}).length;
    if (c) c.textContent = toAr(count) + ' سورة';
    try {
      const est = await navigator.storage.estimate();
      if (sz && est && est.usage) sz.textContent = (est.usage / (1024 * 1024)).toFixed(1) + ' ميجا';
    } catch (e) {}
    const clr = $('#btnClearAudio');
    if (clr) clr.onclick = () => {
      if (!navigator.serviceWorker.controller) return toast('جرّب بعد ما التطبيق يحمّل');
      navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_AUDIO' });
      S.dlAudio = {}; store.set('dlAudio', S.dlAudio);
      toast('تم مسح الصوت المنزّل');
      setTimeout(() => { if ($('#dlCount')) $('#dlCount').textContent = '٠ سورة'; }, 800);
    };
  })();
  // حالة التحديث
  const setSwTxt = (t) => { const el = $('#swTxt'); if (el) el.textContent = t; };
  const swState = async () => {
    if (ANDROID_APP) { setSwTxt('تحديث ذاتي — بيتحقق عند كل فتح'); return null; }
    if (!('serviceWorker' in navigator)) { setSwTxt('غير مدعوم في هذا المتصفح'); return null; }
    let reg = null;
    try { reg = await navigator.serviceWorker.getRegistration(); } catch (e) {}
    if (!reg) { setSwTxt('أول تشغيل — جاري التجهيز'); return null; }
    setSwTxt(reg.waiting || reg.installing ? 'في تحديث جديد بيتركّب…' : 'أنت على آخر إصدار');
    return reg;
  };
  swState();
  if ($('#btnCheckUpd')) $('#btnCheckUpd').onclick = async () => {
    if (ANDROID_APP) { setSwTxt('بيفحص عند السيرفر…'); try { ANDROID_APP.checkForUpdate(); } catch (e) {} return; }
    const reg = await swState();
    if (!reg) return toast('التطبيق لسه بيسجّل نفسه، جرّب بعد لحظة');
    setSwTxt('بيفحص…');
    try { await reg.update(); } catch (e) {}
    setTimeout(async () => {
      if (reg.waiting || reg.installing) { setSwTxt('في تحديث جديد — جاري التحديث…'); }
      else { setSwTxt('أنت على آخر إصدار'); toast('أنت على آخر إصدار (' + APP_VERSION + ')'); }
    }, 1500);
  };
}

async function downloadAll() {
  const bar = $('#offBar'), msg = $('#offMsg'), btn = $('#btnOffline');
  if (!('caches' in window)) return toast('الجهاز لا يدعم التخزين المؤقت');
  btn.disabled = true;
  const cache = await caches.open('qp-runtime-v1');
  let done = 0;
  const total = 114 * 2;
  for (let n = 1; n <= 114; n++) {
    for (const path of [surahFile(n), tafsirFile(n)]) {
      try {
        if (!(await cache.match(path))) {
          const r = await fetch(path);
          if (r.ok) await cache.put(path, r.clone());
        }
      } catch (e) {}
      done++;
      if (done % 6 === 0 || done === total) {
        bar.style.width = Math.round(done / total * 100) + '%';
        msg.textContent = `تم تحميل ${toAr(done)} من ${toAr(total)} ملف`;
      }
    }
  }
  msg.textContent = 'تم تحميل القرآن والتفسير بالكامل. التطبيق شغال أوفلاين.';
  btn.disabled = false;
  toast('خلص التحميل، التطبيق شغال أوفلاين');
}

/* ---------------- iOS audio unlock ---------------- */
const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
let audioUnlocked = false;
function unlockAudioOnce() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  try {
    const a = player.init();
    const prev = a.src;
    a.src = SILENT_WAV;
    const p = a.play();
    if (p && p.then) p.then(() => { try { a.pause(); if (prev) a.src = prev; } catch (e) {} }).catch(() => {});
  } catch (e) {}
  document.removeEventListener('touchstart', unlockAudioOnce);
  document.removeEventListener('click', unlockAudioOnce);
}

/* ---------------- lock screen controls ---------------- */
function initMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const ms = navigator.mediaSession;
  const set = (a, fn) => { try { ms.setActionHandler(a, fn); } catch (e) {} };
  set('play', () => { if (player.state.surah) player.play(player.state.surah, player.state.ayah, player.state.reciter); });
  set('pause', () => player.pause());
  set('nexttrack', () => player.playNext());
  set('previoustrack', () => player.playPrev());
  set('stop', () => player.stop());
}

/* ---------------- boot ---------------- */
function boot() {
  applyTheme();
  applyFont();
  $('#themeBtn').onclick = () => {
    S.theme = S.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', S.theme);
    applyTheme();
    toast(S.theme === 'dark' ? 'المظهر الداكن' : 'المظهر الفاتح');
  };
  $('#settingsBtn').onclick = () => { location.hash = '#/settings'; };
  document.addEventListener('touchstart', unlockAudioOnce, { once: true, passive: true });
  document.addEventListener('click', unlockAudioOnce, { once: true });
  getJSON('data/surahs.json').then(list => {
    S.surahs = S.surahs || list;
    list.forEach(s => { _surahNames[s.n] = s.name.replace('سُورَةُ ', '').replace(/^سورة\s*/, '').replace(/ٱ/g, 'ا'); });
  }).catch(() => {});
  route();
  if (ANDROID_APP) setTimeout(() => {
    try { scheduleNativePrayers(); } catch (e) {}
    try { ANDROID_APP.setAdhanVoice(S.adhanVoice || 'adhan'); } catch (e) {}
  }, 1500);
  // تسجيل الـservice worker + تحديث صامت (بدون ما المستخدم يقفل ويفتح التطبيق)
  initMediaSession();
  setTimeout(() => { runDailyReminders(false).catch(() => {}); }, 4000);
  setInterval(() => { runDailyReminders(false).catch(() => {}); }, 60000);
  if (!ANDROID_APP && 'serviceWorker' in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      // أول تشغيل مفيش controller قبل كده، فمفيش داعي نعمل reload
      if (reloading || !hadController) return;
      // حماية من أي لوب: reload واحد بس كل 8 ثواني
      let last = 0;
      try { last = +(sessionStorage.getItem('swReloadAt') || 0); } catch (e) {}
      if (Date.now() - last < 8000) return;
      try { sessionStorage.setItem('swReloadAt', String(Date.now())); } catch (e) {}
      reloading = true;
      location.reload();
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none', scope: './' }).then(reg => {
      const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
      setTimeout(check, 2500);
      setInterval(check, 60 * 1000);            // فحص كل دقيقة طول ما التطبيق مفتوح
      document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
      window.addEventListener('focus', check);
    }).catch(() => {});
  }
  setTimeout(() => checkUpdateBanner(true), 2000);
  setInterval(() => checkUpdateBanner(), 5 * 60 * 1000);
  window.addEventListener('online', () => toast('رجع الاتصال بالإنترنت'));
  window.addEventListener('offline', () => toast('بدون إنترنت — كل حاجة متاحة أوفلاين ما عدا الصوت الجديد'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { audioHub.stopAll(); return; }
    if (location.hash.includes('prayer')) viewPrayer();
    checkUpdateBanner();
  });
}

/* ---------------- بانر تحديث الأندرويد ---------------- */
let _lastUpdCheck = 0;
async function checkUpdateBanner(force) {
  if (!(window.ANDROID_APP && ANDROID_APP.versionCode)) return;
  const now = Date.now();
  if (!force && now - _lastUpdCheck < 5 * 60 * 1000) return;
  _lastUpdCheck = now;
  try {
    const r = await fetch('apk/version.json?t=' + now, { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    const old = document.getElementById('updBanner');
    if (!(j.versionCode > ANDROID_APP.versionCode())) { if (old) old.remove(); return; }
    if (old) return;
    const el = document.createElement('div');
    el.id = 'updBanner';
    el.className = 'upd-banner';
    el.innerHTML = '<span>تحديث جديد متاح (' + esc(j.versionName) + ')</span><button id="updGo">تحديث</button>';
    document.body.appendChild(el);
    document.getElementById('updGo').onclick = () => { try { ANDROID_APP.checkForUpdate(); } catch (e) {} };
  } catch (e) {}
}

document.addEventListener('DOMContentLoaded', boot);
