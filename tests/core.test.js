const test = require('node:test'), assert = require('node:assert');
const L = require('../core.js');
const many = n => Array.from({ length: n }, (_, i) => ({ id: i, name: `Élodie Martin ${i}`, phone: '06 12 34 56 78' }));

test('contacts du téléphone : doublons, plusieurs numéros, noms illisibles', () => {
  const r = L.fromNative([
    { name: { display: 'Zoé 🎉' }, phones: [{ number: '+33612345678' }, { number: '0612345678' }, { number: '01 23 45 67 89', type: 'work' }] },
    { name: { given: 'Ana', family: 'López' }, phones: [{ number: '+34 600 111 222' }] },
    { name: { display: '山田' }, phones: [{ number: '0600000000' }] }, { name: { display: 'Sans numéro' } }]);
  assert.deepEqual(r.map(c => [c.name, c.phone]), [['Ana López', '+34600111222'], ['Zoé', '06 12 34 56 78'], ['Zoé (travail)', '01 23 45 67 89']]);
  assert.equal(r.unreadable, 1);
});
test('vCard et CSV', () => {
  assert.deepEqual(L.parseFile('BEGIN:VCARD\r\nN:Dupont;Rémi;;;\r\nitem1.TEL;TYPE=CELL:06.11.22.33.44\r\nEND:VCARD\r\nBEGIN:VCARD\nFN;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:=C3=89mile\nTEL:112\nEND:VCARD').map(c => c.name), ['Émile', 'Rémi Dupont']);
  assert.deepEqual(L.parseFile('First Name,Last Name,Phone 1 - Label,Phone 1 - Value\nLéa,"Roy, B",Mobile,0611223344 ::: 0755667788').map(c => c.phone), ['06 11 22 33 44', '07 55 66 77 88']);
});
test('livret : ordre des volets et tout le monde imprimé une fois', () => {
  for (const f of ['livret', 'poche', 'page']) for (const n of [1, 60, 300, 1500]) {
    const list = many(n), { sheets } = L.layout(list, f), ops = sheets.flatMap(s => s.ops);
    assert.equal(ops.filter(o => o.t === '06 12 34 56 78').length, n, `${f} ${n}`);
    for (const s of sheets) for (const o of s.ops) if (o.t) assert.ok(o.x >= 0 && o.x <= s.w && o.y >= 0 && o.y <= s.h);
  }
  assert.deepEqual(L.FORMATS.livret.order, [1, 8, 7, 6, 2, 3, 4, 5]);
  assert.equal(L.layout(many(250), 'livret').sheets.length, 1);
});
test('PDF valide', () => {
  const p = L.pdf(L.layout(many(40), 'livret', { owner: '06 (0)' }).sheets);
  assert.match(p, /^%PDF-1\.4/); assert.match(p, /\\351|\\311/);
  assert.equal(+p.match(/startxref\n(\d+)/)[1], p.indexOf('xref\n0'));
  assert.ok([...p].every(c => c.charCodeAt(0) < 128));
});

test('nom affiché, anniversaire et homonymes', () => {
  const c = L.parseFile(['Martin;Léa', 'Martin;Paul', 'Dupont;Rémi'].map(([...n], i) => `BEGIN:VCARD\nN:${n.join('')};;;\nFN:${n.join('').split(';').reverse().join(' ')}\nBDAY:${['1990-03-14', '--0702', ''][i]}\nTEL:061122334${i}\n${i ? '' : 'TEL:0144556677\n'}END:VCARD`).join('\n'));
  const names = o => L.present(c, o).list.map(x => x.name);
  assert.deepEqual(names({ style: 'full' }), ['Léa Martin', 'Léa Martin', 'Paul Martin', 'Rémi Dupont']);
  assert.deepEqual(names({ style: 'initial' }), ['R. Dupont', 'L. Martin', 'L. Martin', 'P. Martin']);
  assert.deepEqual(names({ style: 'last' }), ['Dupont', 'Martin', 'Martin', 'Martin']);
  // Léa a deux numéros : ce n'est pas un homonyme d'elle-même
  assert.deepEqual(L.present(c, { style: 'full' }).clash, []);
  assert.deepEqual(L.present(c, { style: 'initial' }).clash, []);
  assert.deepEqual(L.present(c, { style: 'last' }).clash, [{ label: 'Martin', people: ['Léa Martin', 'Paul Martin'] }]);
  assert.deepEqual(names({ style: 'last', fix: true }), ['Dupont', 'Martin Léa', 'Martin Léa', 'Martin Paul']);
  assert.deepEqual(L.present(c, { birthday: true }).list.map(x => x.extra), ['14/03', '14/03', '02/07', '']);
  const ops = L.layout(L.present(c, { style: 'initial', birthday: true }).list, 'poche').sheets[0].ops.map(o => o.t);
  assert.ok(ops.includes('14/03') && ops.includes('D') && ops.includes('M') && !ops.includes('L'));
});
test('répertoire du téléphone : anniversaire et nom non séparé', () => {
  const c = L.fromNative([{ name: { given: 'Ana', family: 'Roy' }, birthday: { day: 5, month: 11, year: 1999 }, phones: [{ number: '112' }] },
    { name: { display: 'Jean de La Tour' }, phones: [{ number: '113' }] }, { name: { display: 'Maman' }, phones: [{ number: '114' }] }]);
  assert.deepEqual(L.present(c, { style: 'last', birthday: true }).list.map(x => [x.name, x.extra]), [['de La Tour', ''], ['Maman', ''], ['Roy', '05/11']]);
  assert.equal(L.parseFile('Name,Birthday,Organization 1 - Name,Phone 1 - Value\nLéa Roy,1990-12-25,Acme,0611223344')[0].birthday, '25/12');
});

const M = require('../monetization.js');

test('carte ICE urgence sur couverture (FR & EN) et PDF valide', () => {
  for (const [country, expectNum] of [['FR', '112'], ['US', '911'], ['UK', '999'], ['CH', '144']]) {
    const { sheets } = L.layout(many(25), 'livret', {
      owner: '06 12 34 56 78',
      lang: country === 'FR' || country === 'CH' ? 'fr' : 'en',
      ice: { enabled: true, country, blood: 'O+', allergies: 'Pénicilline', meds: 'Ventoline', note: 'Asthme léger' }
    });
    assert.equal(sheets.length, 1);
    const texts = sheets[0].ops.filter(o => o.t).map(o => o.t);
    assert.ok(texts.some(t => t.includes(expectNum)), `${country} should print ${expectNum}`);
    assert.ok(texts.some(t => t.includes('O+')), `${country} should print blood type`);
    assert.ok(texts.some(t => t.includes('Pénicilline')), `${country} should print allergies`);
    for (const o of sheets[0].ops) if (o.t) assert.ok(o.x >= 0 && o.x <= sheets[0].w && o.y >= 0 && o.y <= sheets[0].h);
    const pdfStr = L.pdf(sheets);
    assert.match(pdfStr, /^%PDF-1\.4/);
    assert.ok([...pdfStr].every(ch => ch.charCodeAt(0) < 128));
  }
});

test('monétisation : modes Paid (€2.99) et Freemium Pro Lifetime + Restore Purchases', async () => {
  // Paid App mode unlocks everything immediately
  const paid = M.createMonetization({ mode: 'paid', plugins: null });
  assert.equal(paid.isPro(), true);
  assert.equal(paid.canUseFormat('livret'), true);
  assert.equal(paid.canUseIceCard(), true);
  assert.equal(paid.canUseProfiles(), true);
  assert.equal(paid.enforceLimits(many(100), 'livret', true).requiresPro, false);

  // Freemium mode: 15 contacts & Page A4 free, livret/ICE/profiles gated
  const free = M.createMonetization({ mode: 'freemium', plugins: null });
  assert.equal(free.isPro(), false);
  assert.equal(free.maxContacts(), 15);
  assert.equal(free.canUseFormat('page'), true);
  assert.equal(free.canUseFormat('livret'), false);
  assert.equal(free.enforceLimits(many(10), 'page', false).requiresPro, false);
  const gated = free.enforceLimits(many(20), 'livret', true);
  assert.equal(gated.requiresPro, true);
  assert.equal(gated.truncated, 5);
  assert.equal(gated.formatAllowed, false);
  assert.equal(gated.iceAllowed, false);

  // Lifetime Pro IAP & Restore Purchases
  const buy = await free.purchasePro();
  assert.equal(buy.ok, true);
  assert.equal(free.isPro(), true);
  assert.equal(free.enforceLimits(many(100), 'livret', true).requiresPro, false);
  const rest = await free.restorePurchases();
  assert.equal(rest.ok, true);
  assert.equal(rest.restored, true);
});
