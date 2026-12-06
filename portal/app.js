'use strict';

const japan = 'Asia/Tokyo';
const dateKey = new Intl.DateTimeFormat('sv-SE', { timeZone: japan, dateStyle: 'short' });
const region = document.querySelector('#region');
const today = document.querySelector('#today');
const forecast = document.querySelector('#forecast');
const weatherSource = document.querySelector('#weather-source');
const newsItems = document.querySelector('#news-items');

const languagePicker = document.querySelector('#portal-language');
const staticLabels = [...document.querySelectorAll('[data-text]')].map(node => [node, node.textContent]);
const descriptionMeta = document.querySelector('meta[name="description"]');
const japaneseTitle = document.title;
const japaneseDescription = descriptionMeta.content;
const navigation = document.querySelector('[data-nav-label]');
const japaneseNavigation = navigation.getAttribute('aria-label');
const supportedLanguages = ['ja', ...portalLanguages];
const weatherPattern = new RegExp(Object.keys(weatherTerms).sort((a, b) => b.length - a.length).join('|'), 'g');
let language = 'ja';
let languageIndex = -1;
let quizWinner = null;

function translate(key, japanese, values = {}) {
  const template = portalText[key]?.[languageIndex] ?? japanese;
  return template.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
}

function setLanguage(next) {
  language = next;
  languageIndex = portalLanguages.indexOf(next);
  document.documentElement.lang = next;
  languagePicker.value = next;
  document.querySelector('#library-link').href = 'book-library/index.html?shelf=4&lang=' + next;
  document.querySelectorAll('[data-iw-book]').forEach(link => {
    const name = link.dataset.iwBook;
    link.href = name === 'niko' ? 'book-library/index.html?shelf=4&lang=' + next + '#niko'
      : 'book-library/' + name + '/?lang=' + next;
  });
  document.title = translate('title', japaneseTitle);
  descriptionMeta.content = translate('description', japaneseDescription);
  navigation.setAttribute('aria-label', translate('nav', japaneseNavigation));
  for (const [node, japanese] of staticLabels) node.textContent = translate(node.dataset.text, japanese);
  if (quizWinner !== null) renderQuizResult(quizWinner);
  refresh(true);
}

function setupLanguage() {
  const requested = new URL(location.href).searchParams.get('lang');
  let stored;
  try { stored = localStorage.getItem('iw-language'); } catch {}
  const browser = navigator.language?.split('-')[0];
  const initial = [requested, stored, browser].find(value => supportedLanguages.includes(value));
  setLanguage(initial ?? 'ja');
  languagePicker.addEventListener('change', () => {
    const next = languagePicker.value;
    try { localStorage.setItem('iw-language', next); } catch {}
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    history.replaceState(null, '', url);
    setLanguage(next);
  });
}

function weatherLabel(text, code) {
  if (!text) return translate('noForecast', '予報データなし');
  if (languageIndex < 0) return text.replaceAll('　', ' ');
  const matches = text.match(weatherPattern) ?? [];
  const condition = matches.some(term => ['晴れ', 'くもり', '雨', '雪', '霧', 'みぞれ'].includes(term));
  if (condition) return matches.map(term => weatherTerms[term][languageIndex]).join(' ');
  return weatherGroups[Number(String(code)[0])]?.[languageIndex] ?? translate('noForecast', '予報データなし');
}

const villagers = [
  { image: 'niko', name: 'ニコ', fortunes: [
    ['朝のパンを選ぶように、今日は小さな楽しみをひとつ先に決めておこう。', '焼きたてのパン'],
    ['気の合う人と何かひとつ分け合うと、会話がはずみそう。', '小さなおやつ'],
    ['時間をかけて準備したことが、そろそろ形になりそう。', '木のトレー']
  ] },
  { image: 'mimi', name: 'ミミ', fortunes: [
    ['気になっていた道をちょっとのぞいてみて。思いがけない発見がありそう。', '歩きやすい靴'],
    ['楽しそうと思ったことは、まず小さく試してみよう。', '明るい色のハンカチ'],
    ['思いついたら忘れないうちにメモ。あとで見返すと面白いかも。', '小さなメモ帳']
  ] },
  { image: 'luke', name: 'ルーク', fortunes: [
    ['時計台の鐘が鳴る頃には、先延ばしにしていた用事をひとつ片づけられそう。', '腕時計'],
    ['予定と予定の間に余白をつくろう。次のことに落ち着いて取りかかれそう。', 'カレンダー'],
    ['迷ったら、いちばん簡単に始められるところから。', '鉛筆']
  ] },
  { image: 'lily', name: 'リリィ', fortunes: [
    ['図書館で本を選ぶつもりで、ふだん手に取らない一冊を開いてみて。', 'しおり'],
    ['花壇の手入れをするように、好きなことに少しだけ時間を使ってみよう。', '小さな花'],
    ['気に入った言葉があったら、誰かと分け合うと話が広がりそう。', '便箋']
  ] },
  { image: 'jiiji', name: 'じいじ', fortunes: [
    ['急がず、いつものやり方を丁寧に。見落としていたことに気づけそう。', '温かいお茶'],
    ['久しぶりの人に短い便りを。昔の話が今のヒントになるかも。', '古い写真'],
    ['一日の終わりに、うまくいったことをひとつ思い出してみよう。', 'お気に入りの湯のみ']
  ] },
  { image: 'esper', name: 'エスパー', fortunes: [
    ['しばらく話していない人に声をかけると、次の楽しみが見つかりそう。', '絵本'],
    ['初めて来た人にひと声かけてみて。あなたのひとことで場が和みそう。', 'ポストカード'],
    ['誰かを誘うなら、今日がよさそう。短い散歩でも話が広がるかも。', '小さな地図']
  ] },
  { image: 'hal', name: 'ハル', fortunes: [
    ['気が進まないことがあれば、いったん足を止めて。別の道が見つかりそう。', '上着'],
    ['外の音に耳を澄ますと、急いでいるときには聞こえない音に気づけそう。', 'どんぐり'],
    ['無理のない予定に変えると、かえってのびのび楽しめそう。', '水筒']
  ] },
  { image: 'arika', name: 'アリカ', fortunes: [
    ['聞き慣れた言葉も、今日は別の意味に聞こえるかも。心に残ったら書き留めて。', '小さなベル'],
    ['自分の予想と違うことが起きたら、周りの様子をもう一度見てみよう。', '手帳'],
    ['ふと気づいたことを伝えてみて。誰かが探していた手がかりかもしれません。', '色鉛筆']
  ] },
  { image: 'nuru', name: 'ヌール', fortunes: [
    ['調べものは、いつもと違う棚から。思いがけない一冊に出会えそう。', '古い本'],
    ['よくわからなかったことは、時間をおいて読み返すとすっと入ってきそう。', '読書灯'],
    ['静かな場所で考えを整理すると、小さな疑問がひとつ解けそう。', 'ノート']
  ] },
  { image: 'mock', name: 'モック', fortunes: [
    ['一緒に出かける人に、どんな道を歩きたいか聞いてみよう。', '歩き慣れた靴'],
    ['楽しみにしていたことは、相手と歩調を合わせるともっと楽しめそう。', '肩掛けかばん'],
    ['予定が変わったら、その場所でできる楽しみをひとつ探してみて。', 'お弁当']
  ] }
];
const regionCodes = {
  '270000': '270000', '260000': '260010', '280000': '280010',
  '130000': '130010', '230000': '230010', '400000': '400010'
};

const temperatureStations = {
  '270000': '62078', '260000': '61286', '280000': '63518',
  '130000': '44132', '230000': '51106', '400000': '82182'
};
const rainHours = [0, 6, 12, 18];

function forecastSeries(bulletin, code, field) {
  for (const series of bulletin.timeSeries) {
    const area = series.areas.find(item => item.area.code === code && Array.isArray(item[field]));
    if (area) return { times: series.timeDefines, values: area[field], name: area.area.name };
  }
  return { times: [], values: [] };
}

function forecastValue(series, date, hour) {
  const index = series.times.findIndex(time => time.startsWith(date + 'T' + String(hour).padStart(2, '0') + ':'));
  const value = series.values[index];
  return /^-?\d+$/.test(value ?? '') ? value : null;
}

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
  const day = (Date.parse(today.dateTime) - Date.parse("1900-01-01")) / 86400000;
  const index = birthdayVillager(today.dateTime);
  const villager = villagers[index];
  const edition = Math.floor(day / villagers.length) % villager.fortunes.length;
  const [message, item] = villager.fortunes[edition];
  const [names, , messages] = villagerLanguages[index];
  const portrait = document.querySelector('#fortune-image');
  portrait.src = 'characters2/' + villager.image + '.png';
  portrait.hidden = false;
  document.querySelector('#fortune-label').textContent = translate('luckyCharacter', '今日のラッキーキャラクター');
  document.querySelector('#fortune-name').textContent = names[languageIndex] ?? villager.name;
  document.querySelector('#fortune-text').textContent = messages[edition][languageIndex] ?? message;
  document.querySelector('#fortune-luck').textContent = translate('luckyItem', 'ラッキーアイテム　{item}', { item: messages[edition][languageIndex >= 0 ? languageIndex + 3 : -1] ?? item });
}

const quizDescriptions = [
  'あなたは、身近な人が喜ぶことを考え、それを手を動かして形にするタイプ。ニコがパンを焼くように、あなたのちょっとした気遣いが、誰かの一日をあたたかくします。',
  'あなたは、気になったことに一歩踏み出せるタイプ。ミミのように、好奇心で動いているうちに、まわりの人まで新しいことを試したくなります。',
  'あなたは、やることを整理して着実に進めるタイプ。時計台のルークのように、段取りが見えにくい場面で、みんなが動きやすくなるよう支えられます。',
  'あなたは、好きなことをじっくり育て、人の話にも耳を傾けるタイプ。図書館や花壇で過ごすリリィのように、小さな変化や魅力に気づけます。',
  'あなたは、人が安心して話せる時間をつくるタイプ。村の長老じいじのように、相手のペースを尊重しながら、自分の経験をそっと役立てられます。',
  'あなたは、人と人の間に入って輪を広げるタイプ。レンガ村へ案内してくれるエスパーのように、初めての人にも自然に声をかけ、居場所をつくれます。',
  'あなたは、小さな違和感を見逃さず、立ち止まって考えられるタイプ。森で風の強さに気づくハルのように、安心して進める道を見つけるのが得意です。',
  'あなたは、言葉の響きや小さな手がかりから、別の見方を見つけるタイプ。時計台のアリカのように、ふと気づいたことが周りの人の視野を広げます。',
  'あなたは、気になったことを掘り下げ、点と点をつなぐタイプ。図書館のヌールのように、じっくり調べるうちに、意外な答えにたどり着けます。',
  'あなたは、楽しみに向かって一歩踏み出し、仲間と歩くことを大切にするタイプ。森のモックのように、相手の声を聞けば、その場に合う楽しみ方を探せます。'
];

function birthdayVillager(date) {
  const days = Date.parse(date) / 86400000;
  return ((days % villagers.length) + villagers.length) % villagers.length;
}

function renderQuizResult(index) {
  const villager = villagers[index];
  const [names, descriptions] = villagerLanguages[index];
  document.querySelector('#quiz-image').src = 'characters2/' + villager.image + '.png';
  document.querySelector('#quiz-character').textContent =
    translate('type', '{name}タイプ', { name: names[languageIndex] ?? villager.name });
  document.querySelector('#quiz-description').textContent = descriptions[languageIndex] ?? quizDescriptions[index];
}

function setupQuiz() {
  const form = document.querySelector('#quiz-form');
  const birthday = document.querySelector('#quiz-birthday');
  const result = document.querySelector('#quiz-result');
  birthday.max = dateKey.format(new Date());

  form.addEventListener('submit', event => {
    event.preventDefault();
    birthday.max = dateKey.format(new Date());
    if (!form.reportValidity()) return;
    quizWinner = birthdayVillager(birthday.value);
    renderQuizResult(quizWinner);
    form.reset();
    form.hidden = true;
    result.hidden = false;
    document.querySelector('#quiz-character').focus();
  });

  document.querySelector('#quiz-restart').addEventListener('click', () => {
    quizWinner = null;
    form.hidden = false;
    result.hidden = true;
    birthday.max = dateKey.format(new Date());
    birthday.focus();
  });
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
  forecast.replaceChildren(element('p', translate('weatherLoading', '予報を読み込んでいます。')));

  try {
    const response = await fetch('https://www.jma.go.jp/bosai/forecast/data/forecast/' + code + '.json', {
      signal: request.signal
    });
    if (!response.ok) throw new Error('Forecast unavailable');
    const [bulletin] = await response.json();
    if (request.signal.aborted) return;
    const weather = forecastSeries(bulletin, regionCodes[code], 'weathers');
    const codes = forecastSeries(bulletin, regionCodes[code], 'weatherCodes');
    const rain = forecastSeries(bulletin, regionCodes[code], 'pops');
    const temperature = forecastSeries(bulletin, temperatureStations[code], 'temps');
    if (!weather.times.length) throw new Error('Region unavailable');

    const list = element('div', '', 'forecast-grid');
    const tomorrow = new Date(Date.parse(start) + 86400000).toISOString().slice(0, 10);
    [start, tomorrow].forEach((date, position) => {
      const index = weather.times.findIndex(time => time.startsWith(date));
      const item = element('div', '');
      item.append(element('p', position ? translate('tomorrow', '明日') : translate('today', '今日'), 'meta'));
      item.append(element('strong', weatherLabel(weather.values[index], codes.values[index])));
      const maximum = forecastValue(temperature, date, 9);
      const minIndex = temperature.times.findIndex(time => time.startsWith(date + 'T00:'));
      const maxIndex = temperature.times.findIndex(time => time.startsWith(date + 'T09:'));
      // In the morning bulletin, a same-day midnight slot after the high repeats the high.
      const minimum = maxIndex >= 0 && minIndex > maxIndex ? null : forecastValue(temperature, date, 0);
      const degrees = value => value === null ? '—' : value + '℃';
      item.append(element('p', translate('high', '最高') + ' ' + degrees(maximum) + '　' + translate('low', '最低') + ' ' + degrees(minimum)));
      item.append(element('p', translate('rain', '降水確率'), 'meta'));
      const periods = element('dl', '', 'rain-periods');
      for (const hour of rainHours) {
        const probability = forecastValue(rain, date, hour);
        periods.append(element('dt', String(hour).padStart(2, '0') + ':00–' + String(hour + 6).padStart(2, '0') + ':00'),
          element('dd', probability === null ? '—' : probability + '%'));
      }
      item.append(periods);
      list.append(item);
    });
    const issued = new Intl.DateTimeFormat(language, { timeZone: japan, month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const notes = [translate('issued', '{time}発表', { time: issued.format(new Date(bulletin.reportDatetime)) })];
    if (temperature.name) notes.push(translate('station', '気温は{place}の予報', { place: translate(temperatureStations[code], temperature.name) }));
    forecast.replaceChildren(list, element('p', notes.join(' ／ '), 'meta'));
  } catch {
    if (pendingWeather === request) forecast.replaceChildren(element('p', translate('weatherError', '予報を取得できませんでした。下の気象庁リンクからご確認ください。')));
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
      const copy = article.translations?.[language] ?? article;
      const card = element('article', '', 'card');
      if (language !== 'ja' && copy === article) card.lang = 'ja';
      const time = element('time', new Intl.DateTimeFormat(language, { timeZone: japan, dateStyle: 'medium' }).format(new Date(article.date)));
      time.dateTime = article.date;
      const source = element('a', copy.source);
      const url = new URL(article.url);
      if (url.protocol !== 'https:') throw new Error('Invalid news source');
      source.href = url.href;
      const published = element('p', translate('published', '掲載日　'), 'meta');
      published.append(time);
      card.append(element('p', copy.category, 'category'), element('h3', copy.title),
        element('p', copy.summary), source, published);
      return card;
    });
    newsItems.replaceChildren(...(cards.length ? cards : [element('p', translate('newsEmpty', '掲載中のニュースはありません。'))]));
  } catch {
    if (!request.signal.aborted) newsItems.replaceChildren(element('p', translate('newsError', 'ニュースを読み込めませんでした。')));
  }
}

function refresh(force = false) {
  const now = new Date();
  const date = dateKey.format(now);
  if (!force && today.dateTime === date) return;
  today.dateTime = date;
  today.textContent = new Intl.DateTimeFormat(language, { timeZone: japan, dateStyle: 'full' }).format(now);
  showFortune();
  showWeather();
  showNews();
}

setupQuiz();
remember('region', region);
region.addEventListener('change', showWeather);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refresh();
});
setInterval(() => {
  if (!document.hidden) refresh();
}, 60000);
setupLanguage();
