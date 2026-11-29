'use strict';

const japan = 'Asia/Tokyo';
const dateKey = new Intl.DateTimeFormat('sv-SE', { timeZone: japan, dateStyle: 'short' });
const dateLabel = new Intl.DateTimeFormat('ja-JP', { timeZone: japan, dateStyle: 'full' });
const region = document.querySelector('#region');
const sign = document.querySelector('#sign');
const today = document.querySelector('#today');
const forecast = document.querySelector('#forecast');
const weatherSource = document.querySelector('#weather-source');
const newsItems = document.querySelector('#news-items');

const fortunes = [
  '慣れた道を少し外れて歩くと、新しいお気に入りが見つかりそう。',
  '返事を急がず、一呼吸おいてから言葉を選んでみて。',
  '気になっていた小さな用事を一つ済ませると、気分が軽くなりそう。',
  'お礼を伝えたい人に、短いメッセージを送ってみて。',
  '予定の間に少し余白を。温かい飲み物でひと息つくとよさそう。',
  '久しぶりの曲を一曲。耳に残るフレーズが今日の気分に合いそう。',
  '身の回りで好きな色を探すと、見慣れた風景が少し変わりそう。',
  '思いついたことを紙に書き出すと、最初の一歩が見えてきそう。',
  '一人で考えていたことを、信頼できる人に話してみて。',
  '気になった本を数ページ。ふと目に留まる言葉がありそう。',
  'いつもより丁寧にあいさつすると、会話が自然に広がりそう。',
  '空を見上げる時間をつくってみて。季節の変化に気づけそう。'
];
const colors = ['若草色', '水色', '薄紫', '山吹色', '茜色', '生成り', '深緑', '紺色', '桜色', '琥珀色', '銀色', '青緑'];
const regionCodes = {
  '270000': '270000', '260000': '260010', '280000': '280010',
  '130000': '130010', '230000': '230010', '400000': '400010'
};

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function remember(key, select) {
  try {
    const value = localStorage.getItem('iw-' + key);
    if ([...select.options].some(option => option.value === value)) select.value = value;
  } catch {}
  select.addEventListener('change', () => {
    try { localStorage.setItem('iw-' + key, select.value); } catch {}
  });
}

function showFortune() {
  const day = Date.parse(today.dateTime) / 86400000;
  const offset = day + Math.floor(day / 12) + sign.selectedIndex;
  document.querySelector('#fortune-text').textContent = fortunes[offset % fortunes.length];
  document.querySelector('#fortune-color').textContent = 'ラッキーカラー　' + colors[(offset + Math.floor(day / 3)) % colors.length];
}

let pendingWeather;
async function showWeather() {
  pendingWeather?.abort();
  const request = new AbortController();
  const timeout = setTimeout(() => request.abort('timeout'), 10000);
  pendingWeather = request;
  const code = region.value;
  const start = today.dateTime;
  weatherSource.href = 'https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=' + code;
  forecast.replaceChildren(element('p', '予報を読み込んでいます。'));

  try {
    const response = await fetch('https://www.jma.go.jp/bosai/forecast/data/forecast/' + code + '.json', {
      signal: request.signal
    });
    if (!response.ok) throw new Error('Forecast unavailable');
    const [bulletin] = await response.json();
    if (request.signal.aborted) return;
    const series = bulletin.timeSeries.find(item => item.areas.some(area => area.weathers));
    const weather = series?.areas.find(area => area.area.code === regionCodes[code])?.weathers;
    if (!weather) throw new Error('Region unavailable');

    const list = element('div', '', 'forecast-grid');
    const tomorrow = new Date(Date.parse(start) + 86400000).toISOString().slice(0, 10);
    [start, tomorrow].forEach((date, position) => {
      const index = series.timeDefines.findIndex(time => time.startsWith(date));
      const item = element('div', '');
      item.append(element('p', position ? '明日' : '今日', 'meta'));
      item.append(element('strong', weather[index]?.replaceAll('　', ' ') || '予報データなし'));
      list.append(item);
    });
    const issued = new Intl.DateTimeFormat('ja-JP', { timeZone: japan, month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    forecast.replaceChildren(list, element('p', issued.format(new Date(bulletin.reportDatetime)) + '発表', 'meta'));
  } catch {
    if (pendingWeather === request) forecast.replaceChildren(element('p', '予報を取得できませんでした。下の気象庁リンクからご確認ください。'));
  } finally {
    clearTimeout(timeout);
  }
}

let pendingNews;
async function showNews() {
  pendingNews?.abort();
  const request = new AbortController();
  pendingNews = request;
  const date = today.dateTime;
  try {
    const response = await fetch('portal/news.json', { cache: 'no-cache', signal: request.signal });
    if (!response.ok) throw new Error('News unavailable');
    const articles = await response.json();
    if (request.signal.aborted) return;
    const visible = articles.filter(article => article.date <= date)
      .sort((first, second) => second.date.localeCompare(first.date)).slice(0, 3);
    const cards = visible.map(article => {
      const card = element('article', '', 'card');
      const time = element('time', article.date);
      time.dateTime = article.date;
      const source = element('a', article.source);
      const url = new URL(article.url);
      if (url.protocol !== 'https:') throw new Error('Invalid news source');
      source.href = url.href;
      const published = element('p', '掲載日　', 'meta');
      published.append(time);
      card.append(element('p', article.category, 'category'), element('h3', article.title),
        element('p', article.summary), source, published);
      return card;
    });
    newsItems.replaceChildren(...(cards.length ? cards : [element('p', '掲載中のニュースはありません。')]));
  } catch {
    if (!request.signal.aborted) newsItems.replaceChildren(element('p', 'ニュースを読み込めませんでした。'));
  }
}

function refresh() {
  const now = new Date();
  const date = dateKey.format(now);
  if (today.dateTime === date) return;
  today.dateTime = date;
  today.textContent = dateLabel.format(now);
  showFortune();
  showWeather();
  showNews();
}

remember('region', region);
remember('sign', sign);
region.addEventListener('change', showWeather);
sign.addEventListener('change', showFortune);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refresh();
});
setInterval(() => {
  if (!document.hidden) refresh();
}, 60000);
refresh();
