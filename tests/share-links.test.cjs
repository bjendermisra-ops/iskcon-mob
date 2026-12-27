const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const site = 'https://www.srisriradhakrishnachandra.online';
const urlIn = text => text.match(/https:\/\/www\.srisriradhakrishnachandra\.online\/[^\s]+/g);

test('live share and copy use the same verified video URL in all languages', () => {
  const window = {};
  vm.runInNewContext(read('temple-live-language.js'), {window, URLSearchParams});
  const LL = window.TempleLiveLanguage;
  const event = {id:'katha-1', category:'katha', ytVideoId:'hWvf_MFjypo'};
  for (const lang of ['en', 'hi', 'mr']) {
    const S = {currentEvent:event};
    const ctx = {S, LL:{...LL, get:() => lang}};
    const functions = read('darshan.html').match(/^function (?:getShareLink|shareMessage)\(.*$/gm);
    vm.runInNewContext(functions.join('\n'), ctx);
    assert.equal(ctx.getShareLink(), site + '/bhakti/watch?v=hWvf_MFjypo');
    assert.deepEqual(urlIn(ctx.shareMessage()), [ctx.getShareLink()]);
    assert.doesNotMatch(ctx.shareMessage(), /play\.google\.com|[?&]lang=/);
    S.currentEvent = null;
    assert.equal(ctx.getShareLink(), site + '/live/watch');
    assert.deepEqual(urlIn(ctx.shareMessage()), [ctx.getShareLink()]);
  }
});

test('general app invitations and stickers share the official app URL', () => {
  let shared;
  const navigator = {share: async data => { shared = data.text; }};
  const ctx = {navigator, localStorage:{getItem:() => 'en'}};
  const home = read('index.html').match(/function shareAppNative\(\)[\s\S]*?(?=<\/script>)/)[0];
  vm.runInNewContext(home + '\nshareAppNative()', ctx);
  assert.deepEqual(urlIn(shared), [site + '/app']);
  const button = {};
  const share = read('stickers.html').split('\n').find(line => line.startsWith("$('share').onclick="));
  vm.runInNewContext(share, {navigator, $:() => button, t:() => 'Share'});
  button.onclick();
  assert.deepEqual(urlIn(shared), [site + '/app']);
  const window = {};
  vm.runInNewContext(read('rk-media-share.js'), {window, location:new URL(site), document:{addEventListener(){}}});
  assert.equal(window.TempleShare.config.url, site + '/app');
});

test('the quiz WhatsApp message carries a registered quiz link', () => {
  const window = {location:{}};
  const score = read('quizhome.html').match(/function shareScore\(\)[\s\S]*?(?=<\/script>)/)[0];
  vm.runInNewContext(score + '\nshareScore()', {window, score:50, highScore:80});
  const text = new URL(window.location.href).searchParams.get('text');
  assert.deepEqual(urlIn(text), [site + '/open/content?type=page&id=quizhome']);
});

test('Ekadashi shares use the configured day and a matching calendar entry', () => {
  const calendar = read('calendar.html');
  for (const name of ['mokshada', 'papanku', 'rama', 'utpanna', 'utthana']) {
    const config = read('e_' + name + '.html').match(/const CONFIG = \{[\s\S]*?\n\};/)[0];
    const {appUrl, fastDate} = vm.runInNewContext(config + '\nCONFIG');
    assert.ok(calendar.includes(fastDate.slice(5).replace('-', '') + ' ' + name));
    assert.equal(appUrl, site + '/open/content?type=page&id=calendar&date=' + fastDate);
  }
});
