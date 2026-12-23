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
