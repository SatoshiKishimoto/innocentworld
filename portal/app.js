'use strict';

const japan = 'Asia/Tokyo';
const dateKey = new Intl.DateTimeFormat('sv-SE', { timeZone: japan, dateStyle: 'short' });
const dateLabel = new Intl.DateTimeFormat('ja-JP', { timeZone: japan, dateStyle: 'full' });
const region = document.querySelector('#region');
const today = document.querySelector('#today');
const forecast = document.querySelector('#forecast');
const weatherSource = document.querySelector('#weather-source');
const newsItems = document.querySelector('#news-items');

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
  const day = Date.parse(today.dateTime) / 86400000;
  const villager = villagers[day % villagers.length];
  const [message, item] = villager.fortunes[Math.floor(day / villagers.length) % villager.fortunes.length];
  const portrait = document.querySelector('#fortune-image');
  portrait.src = 'characters2/' + villager.image + '.png';
  portrait.hidden = false;
  document.querySelector('#fortune-label').textContent = '今日のラッキーキャラクター';
  document.querySelector('#fortune-name').textContent = villager.name;
  document.querySelector('#fortune-text').textContent = message;
  document.querySelector('#fortune-luck').textContent = 'ラッキーアイテム　' + item;
}

const quizQuestions = [
  ['休みの日、いちばん楽しみなのは？', ['好きな料理やお菓子を作る', '初めての場所へ出かける', '机や道具を整える', '本を読むか植物の世話をする', '気の合う人とお茶を飲む']],
  ['友だちが困っていたら、どうする？', ['温かい食べ物を持っていく', '気分転換に誘う', '何から手をつけるか一緒に考える', '静かに話を聞く', '落ち着くまでそばにいる']],
  ['村のお祭りで、やってみたい係は？', ['みんなが食べるものを作る', '新しい遊びを考える', '当日の進行を担当する', '花や飾りで会場を彩る', '来た人を入口で迎える']],
  ['初めてのことを始めるときは？', ['誰かと一緒にやる', 'まずやってみる', '段取りを考えてから始める', '本や資料で調べる', '前に似たことをした人に話を聞く']],
  ['どんなときに「いい一日だった」と思う？', ['自分が作ったものを喜んでもらえた', '思いがけない発見があった', 'やりかけのことをやり遂げた', '好きなことにじっくり向き合えた', '大切な人とゆっくり話せた']]
];

const quizDescriptions = [
  'あなたは、身近な人が喜ぶことを考え、それを手を動かして形にするタイプ。ニコがパンを焼くように、あなたのちょっとした気遣いが、誰かの一日をあたたかくします。',
  'あなたは、気になったことに一歩踏み出せるタイプ。ミミのように、好奇心で動いているうちに、まわりの人まで新しいことを試したくなります。',
  'あなたは、やることを整理して着実に進めるタイプ。時計台のルークのように、段取りが見えにくい場面で、みんなが動きやすくなるよう支えられます。',
  'あなたは、好きなことをじっくり育て、人の話にも耳を傾けるタイプ。図書館や花壇で過ごすリリィのように、小さな変化や魅力に気づけます。',
  'あなたは、人が安心して話せる時間をつくるタイプ。村の長老じいじのように、相手のペースを尊重しながら、自分の経験をそっと役立てられます。'
];

function setupQuiz() {
  const form = document.querySelector('#quiz-form');
  const choices = document.querySelector('#quiz-choices');
  const progress = document.querySelector('#quiz-progress');
  const back = document.querySelector('#quiz-back');
  const next = document.querySelector('#quiz-next');
  const result = document.querySelector('#quiz-result');
  const answers = [];
  let step = 0;

  function showQuestion(moveFocus = true) {
    const [question, options] = quizQuestions[step];
    progress.textContent = (step + 1) + ' / ' + quizQuestions.length;
    const title = element('legend', question);
    title.tabIndex = -1;
    choices.replaceChildren(title);
    options.forEach((_, position) => {
      const index = (position + step * 2) % options.length;
      const label = element('label', '', 'quiz-option');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'quiz-choice';
      radio.value = index;
      radio.required = true;
      radio.checked = answers[step] === index;
      radio.addEventListener('change', () => { answers[step] = index; });
      label.append(radio, element('span', options[index]));
      choices.append(label);
    });
    next.textContent = step + 1 === quizQuestions.length ? '診断結果を見る' : '次の質問';
    back.hidden = step === 0;
    if (moveFocus) title.focus();
  }

  function showResult() {
    const scores = villagers.map((_, index) => answers.filter(answer => answer === index).length);
    const highest = Math.max(...scores);
    const winner = [...answers].reverse().find(index => scores[index] === highest);
    const villager = villagers[winner];
    document.querySelector('#quiz-image').src = 'characters2/' + villager.image + '.png';
    const heading = document.querySelector('#quiz-character');
    heading.textContent = villager.name;
    document.querySelector('#quiz-description').textContent = quizDescriptions[winner];
    form.hidden = true;
    result.hidden = false;
    heading.focus();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (step + 1 === quizQuestions.length) {
      showResult();
      return;
    }
    step++;
    showQuestion();
  });
  back.addEventListener('click', () => {
    step--;
    showQuestion();
  });
  document.querySelector('#quiz-restart').addEventListener('click', () => {
    answers.length = 0;
    step = 0;
    form.hidden = false;
    result.hidden = true;
    showQuestion();
  });
  showQuestion(false);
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
    const weather = forecastSeries(bulletin, regionCodes[code], 'weathers');
    const rain = forecastSeries(bulletin, regionCodes[code], 'pops');
    const temperature = forecastSeries(bulletin, temperatureStations[code], 'temps');
    if (!weather.times.length) throw new Error('Region unavailable');

    const list = element('div', '', 'forecast-grid');
    const tomorrow = new Date(Date.parse(start) + 86400000).toISOString().slice(0, 10);
    [start, tomorrow].forEach((date, position) => {
      const index = weather.times.findIndex(time => time.startsWith(date));
      const item = element('div', '');
      item.append(element('p', position ? '明日' : '今日', 'meta'));
      item.append(element('strong', weather.values[index]?.replaceAll('　', ' ') || '予報データなし'));
      const maximum = forecastValue(temperature, date, 9);
      const minIndex = temperature.times.findIndex(time => time.startsWith(date + 'T00:'));
      const maxIndex = temperature.times.findIndex(time => time.startsWith(date + 'T09:'));
      // In the morning bulletin, a same-day midnight slot after the high repeats the high.
      const minimum = maxIndex >= 0 && minIndex > maxIndex ? null : forecastValue(temperature, date, 0);
      const degrees = value => value === null ? '—' : value + '℃';
      item.append(element('p', '最高 ' + degrees(maximum) + '　最低 ' + degrees(minimum)));
      item.append(element('p', '降水確率', 'meta'));
      const periods = element('dl', '', 'rain-periods');
      for (const hour of rainHours) {
        const probability = forecastValue(rain, date, hour);
        periods.append(element('dt', hour + '〜' + (hour + 6) + '時'),
          element('dd', probability === null ? '—' : probability + '%'));
      }
      item.append(periods);
      list.append(item);
    });
    const issued = new Intl.DateTimeFormat('ja-JP', { timeZone: japan, month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const notes = [issued.format(new Date(bulletin.reportDatetime)) + '発表'];
    if (temperature.name) notes.push('気温は' + temperature.name + 'の予報');
    forecast.replaceChildren(list, element('p', notes.join(' ／ '), 'meta'));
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

setupQuiz();
remember('region', region);
region.addEventListener('change', showWeather);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refresh();
});
setInterval(() => {
  if (!document.hidden) refresh();
}, 60000);
refresh();
