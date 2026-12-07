'use strict';

function pageSrc(index) {
  const edition = editionLanguage();
  return edition + '-' + index + '.webp' + (edition === 'ja' && index === 13 ? '?v=hiragana-1' : '');
}

const stories = {
  "ja": [
    "ニコのちいさなパン",
    "レンガ村の朝。ニコは、今日もパンを焼いています。ふんわり、こんがり。いいにおいが広がります。",
    "あれれ？ ひとつだけ、ちいさなパンが焼けました。",
    "ニコは、ちいさなパンを窓辺に置きました。ほかのパンは、お店に並べました。",
    "お昼になりました。窓の向こうに、ミミが座っています。",
    "ミミ、どうしたの？ きょうは、なんだかさみしいの。そっか。ニコは、ミミのとなりに座りました。",
    "ふたりは、しばらく空を見ていました。白い雲が、ゆっくり流れていきます。",
    "あ、そうだ。ニコは、お店からちいさなパンを持ってきました。ミミ、これ、食べる？",
    "ミミは、パンをふたつに分けました。ニコも、いっしょに食べよう。",
    "もぐもぐ。もぐもぐ。おいしいね。うん、おいしいね。",
    "ニコ、ありがとう。ミミが、にっこり笑いました。ニコも、にっこり笑いました。",
    "次の朝。ニコは、ちいさなパンをふたつ焼きました。",
    "きょうも、いっしょに食べようね。窓辺には、ちいさなパンがふたつ。その向こうには、ふたりの笑顔がありました。",
    ""
  ],
  "en": [
    "Niko’s Little Loaf",
    "Morning in Brick Village. Niko is baking bread again today. Soft and golden. What a lovely smell!",
    "Oh? One little loaf came out much smaller than the others.",
    "Niko put the little loaf on the windowsill. He put the other loaves in the shop.",
    "At noon, Mimi was sitting outside the window.",
    "What’s wrong, Mimi? I feel a little lonely today. Niko sat beside Mimi.",
    "They watched the sky together. White clouds drifted slowly by.",
    "Oh, I know! Niko brought the little loaf. Would you like some, Mimi?",
    "Mimi broke the loaf in two. Let’s eat together, Niko.",
    "Munch, munch. It’s delicious! Yes, it is.",
    "Thank you, Niko. Mimi smiled. Niko smiled too.",
    "The next morning, Niko baked two little loaves.",
    "Let’s eat together again today. Two little loaves sat on the windowsill, and behind them were two smiling faces.",
    ""
  ]
};

const labels = {
  ja: {
    heading: 'リリィとヌールの図書館', tag: 'ここは、やさしさでできたせかい。',
    read: 'えほんをよむ', back: '← ほんだな', cover: '表紙', backCover: '裏表紙',
    welcome: 'きょうは、どんなおはなしをよみましょうか。だいすきなひとと、いっしょに。',
    note: '左右のボタン、またはスワイプでページをめくれます。',
    language: '言語', previous: '前のページ', next: '次のページ'
  },
  en: {
    heading: 'Lily & Noor’s Library', tag: 'A world made of kindness.',
    read: 'Read the book', back: '← Bookshelf', cover: 'Cover', backCover: 'Back cover',
    welcome: 'What story shall we read today? Share a little story with someone you love.',
    note: 'Use the arrows or swipe to turn pages.',
    language: 'Language', previous: 'Previous page', next: 'Next page'
  },
  bn: {
    heading: 'লিলি ও নূরের গ্রন্থাগার', tag: 'এ এক মমতায় গড়া পৃথিবী।',
    read: 'বইটি পড়ুন', back: 'বইয়ের তাক', cover: 'প্রচ্ছদ', backCover: 'পেছনের প্রচ্ছদ',
    welcome: 'আজ কোন গল্পটি পড়ব? প্রিয়জনের সঙ্গে একটি ছোট্ট গল্প পড়ুন।',
    note: 'পৃষ্ঠা উল্টাতে তীরচিহ্নে চাপ দিন অথবা সোয়াইপ করুন।',
    language: 'ভাষা', previous: 'আগের পৃষ্ঠা', next: 'পরের পৃষ্ঠা',
    edition: 'ছবির বইটি ইংরেজি সংস্করণে দেখানো হচ্ছে।'
  },
  ne: {
    heading: 'लिली र नूरको पुस्तकालय', tag: 'यो मायाले बनेको संसार हो।',
    read: 'किताब पढ्नुहोस्', back: 'किताबको दराज', cover: 'आवरण', backCover: 'पछाडिको आवरण',
    welcome: 'आज कुन कथा पढ्ने? आफूलाई मन पर्ने मान्छेसँग एउटा सानो कथा पढ्नुहोस्।',
    note: 'पाना पल्टाउन तीरका बटन प्रयोग गर्नुहोस् वा स्वाइप गर्नुहोस्।',
    language: 'भाषा', previous: 'अघिल्लो पाना', next: 'अर्को पाना',
    edition: 'चित्रकथाको अङ्ग्रेजी संस्करण देखाइएको छ।'
  }
};

const get = id => document.getElementById(id);
const languagePicker = get('lang');
const shelf = get('shelf');
const reader = get('reader');
const pageImage = get('page');
const spread = get('spread');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const pageCache = new Map();
let activeFlip = null;
let turnPending = false;
let turnVersion = 0;
const fullscreenButton = get('fullscreen');
const fullscreenLabels = {
  ja: ['全画面で読む', '全画面をとじる'],
  en: ['Full screen', 'Exit full screen'],
  bn: ['পূর্ণ পর্দা', 'পূর্ণ পর্দা থেকে বের হন'],
  ne: ['पूरा स्क्रिन', 'पूरा स्क्रिन बन्द गर्नुहोस्']
};
const url = new URL(location.href);
let storedLanguage;
try { storedLanguage = localStorage.getItem('iw-language'); } catch {}
let language = [url.searchParams.get('lang'), storedLanguage, navigator.language?.split('-')[0]]
  .find(value => Object.hasOwn(labels, value)) ?? 'ja';
let page = 0;
let expanded = false;
let nativeEntered = false;

function updateFullscreenLabel() {
  const label = fullscreenLabels[language][expanded ? 1 : 0];
  get('fullscreen-text').textContent = label;
  fullscreenButton.setAttribute('aria-label', label);
  fullscreenButton.setAttribute('aria-pressed', String(expanded));
}
function setExpanded(value) {
  cancelTurn();
  expanded = value;
  document.body.classList.toggle('reader-expanded', value);
  updateFullscreenLabel();
}
function closeFullscreen(restoreFocus = true) {
  setExpanded(false);
  if (document.fullscreenElement === reader && typeof document.exitFullscreen === 'function') {
    try { Promise.resolve(document.exitFullscreen()).catch(() => {}); } catch {}
  }
  if (restoreFocus && !reader.hidden) fullscreenButton.focus({ preventScroll: true });
}

function editionLanguage() {
  return Object.hasOwn(stories, language) ? language : 'en';
}

function renderPage() {
  const edition = editionLanguage();
  const text = labels[language];
  const last = stories[edition].length - 1;
  pageImage.src = pageSrc(page);
  pageImage.lang = edition;
  pageImage.alt = stories[edition][page] || stories[edition][0];
  get('count').textContent = IWReaderUI.count(page,last,text.cover,text.backCover);
  get('prev').disabled = page === 0;
  get('next').disabled = page === last;
  if (page > 0) loadPage(pageSrc(page - 1));
  if (page < last) loadPage(pageSrc(page + 1));
}

function renderLanguage() {
  const text = labels[language];
  const edition = editionLanguage();
  document.documentElement.lang = language;
  document.title = 'innocent world | ' + text.heading;
  languagePicker.value = language;
  languagePicker.setAttribute('aria-label', text.language);
  get('home').href = '../?lang=' + encodeURIComponent(language);
  get('home').textContent = ({ja:'← トップページへ戻る',en:'← Back to homepage',bn:'← মূল পাতায় ফিরুন',ne:'← गृहपृष्ठमा फर्कनुहोस्'})[language] || '← Back to homepage';
  for (const id of ['heading', 'tag', 'read', 'back', 'welcome', 'note']) {
    get(id).textContent = text[id];
  }
  get('prev').textContent = language==='ja'?'← まえ':language==='en'?'← Back':'←';
  get('next').textContent = language==='ja'?'つぎ →':language==='en'?'Next →':'→';
  get('prev').setAttribute('aria-label', text.previous);
  get('next').setAttribute('aria-label', text.next);
  get('edition').hidden = !text.edition;
  get('edition').textContent = text.edition ?? '';
  get('book').textContent = stories[edition][0];
  get('book').lang = edition;
  get('cover').src = pageSrc(0);
  get('red-bookmark').href = 'red-bookmark/?lang=' + language;
  get('red-bookmark-title').textContent = edition === 'ja'
    ? 'リリィと ヌールと あかいしおり' : 'Lily, Noor, and the Red Bookmark';
  get('red-bookmark-title').lang = edition;
  get('red-bookmark-read').textContent = text.read;
  get('luke-rain').href = 'luke-rain/?lang=' + language;
  get('luke-rain-title').textContent = edition === 'ja'
    ? 'ルークと あめあがりの おと' : 'Luke and the Sound After the Rain';
  get('luke-rain-title').lang = edition;
  get('luke-rain-read').textContent = text.read;
  updateFullscreenLabel();
  if (!reader.hidden) renderPage();
}

function loadPage(src) {
  if (pageCache.has(src)) return pageCache.get(src);
  const image = new Image();
  const ready = new Promise(resolve => {
    image.onload = () => resolve(true);
    image.onerror = () => { pageCache.delete(src); resolve(false); };
    image.src = src;
  });
  const asset = { image, ready };
  pageCache.set(src, asset);
  return asset;
}

function cancelTurn() {
  turnVersion++;
  turnPending = false;
  activeFlip?.remove();
  activeFlip = null;
}

function addFlip(from, to, forwards) {
  const stage = spread.getBoundingClientRect();
  const rect = pageImage.getBoundingClientRect();
  const ratio = pageImage.naturalWidth / pageImage.naturalHeight;
  const width = Math.min(rect.width, rect.height * ratio);
  const height = width / ratio;
  if (!width || !height) return;

  const make = (className, parent, source) => {
    const element = document.createElement('div');
    element.className = className;
    if (source) element.style.backgroundImage = 'url("' + source + '")';
    parent.appendChild(element);
    return element;
  };
  const overlay = document.createElement('div');
  overlay.className = 'flip-overlay ' + (forwards ? 'flip-next' : 'flip-prev');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.left = (rect.left - stage.left + (rect.width - width) / 2) + 'px';
  overlay.style.top = (rect.top - stage.top + (rect.height - height) / 2) + 'px';
  overlay.style.width = width + 'px';
  overlay.style.height = height + 'px';
  const scene = make('flip-scene', overlay);
  make('flip-fixed', scene, from);
  const leaf = make('flip-leaf', scene);
  make('flip-face flip-front', leaf, from);
  make('flip-face flip-reverse', leaf, to);
  const finish = () => {
    overlay.remove();
    if (activeFlip === overlay) activeFlip = null;
  };
  leaf.addEventListener('animationend', finish, { once: true });
  setTimeout(finish, 500);
  activeFlip = overlay;
  spread.appendChild(overlay);
}

async function turn(offset) {
  const edition = editionLanguage();
  const last = stories[edition].length - 1;
  const next = Math.max(0, Math.min(last, page + offset));
  if (next === page || reader.hidden || turnPending) return;
  activeFlip?.remove();
  activeFlip = null;
  const version = ++turnVersion;
  const canAnimate = !reducedMotion.matches && pageImage.complete && pageImage.naturalWidth > 0;
  if (canAnimate) {
    const from = pageImage.currentSrc || pageImage.src;
    const to = pageSrc(next);
    const asset = loadPage(to);
    turnPending = true;
    const ready = asset.image.complete && asset.image.naturalWidth > 0 ||
      await Promise.race([asset.ready, new Promise(resolve => setTimeout(() => resolve(false), 450))]);
    if (version !== turnVersion) return;
    turnPending = false;
    if (ready && !reducedMotion.matches) addFlip(from, to, offset > 0);
  }
  page = next;
  renderPage();
}

window.addEventListener('resize', cancelTurn);
languagePicker.addEventListener('change', () => {
  cancelTurn();
  language = languagePicker.value;
  try { localStorage.setItem('iw-language', language); } catch {}
  url.searchParams.set('lang', language);
  history.replaceState(null, '', url);
  renderLanguage();
});

function openBook(focusNext = true) {
  cancelTurn();
  shelf.hidden = true;
  reader.hidden = false;
  page = 0;
  renderPage();
  if (focusNext) get('next').focus({ preventScroll: true });
}
get('open').addEventListener('click', () => openBook());

get('back').addEventListener('click', () => {
  cancelTurn();
  if (expanded) closeFullscreen(false);
  shelf.hidden = false;
  reader.hidden = true;
  if (url.hash === '#niko') {
    url.hash = '';
    history.replaceState(null, '', url);
  }
  get('open').focus();
});

fullscreenButton.addEventListener('click', () => {
  if (expanded) {
    closeFullscreen();
    return;
  }
  if (reader.hidden) return;
  setExpanded(true);
  fullscreenButton.focus({ preventScroll: true });
  // Keep an immersive layout when this browser does not support element fullscreen.
  if (document.fullscreenEnabled && typeof reader.requestFullscreen === 'function') {
    try {
      Promise.resolve(reader.requestFullscreen()).catch(() => {});
    } catch {}
  }
});
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement === reader) {
    nativeEntered = true;
    if (!expanded) closeFullscreen();
  } else if (nativeEntered) {
    nativeEntered = false;
    if (expanded) closeFullscreen();
  }
});

get('prev').addEventListener('click', () => turn(-1));
get('next').addEventListener('click', () => turn(1));
IWReaderUI.swipe(spread, turn);
document.addEventListener('keydown', event => {
  if (reader.hidden || event.target === languagePicker || event.metaKey || event.altKey || event.ctrlKey) return;
  if (event.key === 'Escape' && expanded) { closeFullscreen(); return; }
  if (event.key === 'ArrowRight') {event.preventDefault();turn(1);}
  if (event.key === 'ArrowLeft') {event.preventDefault();turn(-1);}
});

renderLanguage();
if (url.hash === '#niko') openBook(false);
