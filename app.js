/* LostCall : écran d'accueil, aperçu, carte ICE, profils locaux, guide de pliage 8p, i18n FR/EN & monétisation. */
const $ = id => document.getElementById(id);
const native = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
const monetization = LostCallMonetization.createMonetization({ mode: 'freemium' });

const LANG_KEY = 'lc_lang';
const PROFILES_KEY = 'lc_profiles_v1';
const ICE_KEY = 'lc_ice_v1';

let lang = (() => {
  try { const s = localStorage.getItem(LANG_KEY); if (s === 'fr' || s === 'en') return s; } catch {}
  return String(navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';
})();
let contacts = [], off = new Set(), sheets = [], foldStep = 0;

const T = {
  fr: {
    switchFlag: '🇬🇧 EN', switchAria: 'Switch to English',
    foldTop: '📐 Pliage', pro: 'Pro', proActive: 'PRO ✓',
    heroTitle: 'Tes numéros,<br>même sans téléphone.',
    heroSub: "LostCall les met avec ta carte d'urgence ICE sur une feuille A4 à plier dans ton portefeuille.",
    btnContacts: 'Choisir mes contacts',
    btnSample: '⚡ Essayer avec une liste exemple',
    btnFile: "J'ai un fichier de contacts (.vcf / .csv)",
    privacySmall: '100 % sur ton téléphone · Zéro envoi réseau',
    privacyLink: 'Confidentialité & Conditions',
    btnFold: '📐 Guide de pliage',
    fmtLivret: 'Livret 8p', fmtPoche: 'Poche', fmtPage: 'Page A4',
    profilesSummary: '🗂️ Profils enregistrés (Famille, Voyage, Pro)',
    profilesHint: 'Sauvegardé uniquement sur ton téléphone (localStorage).',
    profileSlots: [['famille', 'Famille'], ['voyage', 'Voyage'], ['pro', 'Pro']],
    profileSave: 'Sauver', profileLoad: 'Charger', profileEmpty: 'Vide',
    iceSummary: "🆘 Carte d'urgence ICE (sur la couverture)",
    iceEnable: 'Imprimer la carte ICE sur le livret',
    iceCountry: "Numéros d'urgence", iceBlood: 'Groupe sanguin', iceAllergies: 'Allergies',
    iceMeds: 'Traitements / Médicaments', iceNote: "Note d'urgence",
    infosLegend: 'Sur la feuille', birthday: 'Anniversaire', org: 'Entreprise',
    noneM: 'aucun', noneF: 'aucune', fix: 'Ajouter leur prénom', edit: 'Modifier',
    owner: 'À appeler si perdu', optional: 'Facultatif', print: 'Imprimer / PDF',
    searchPlaceholder: 'Rechercher', checkAll: 'Tout cocher', uncheckAll: 'Tout décocher', done: 'Terminé',
    noNumbers: 'Aucun numéro trouvé.',
    permDenied: "Accès refusé. Tu peux l'autoriser dans Réglages > LostCall > Contacts.",
    browserNoContacts: "Ce navigateur ne donne pas accès au répertoire. Utilise l'application, la liste exemple, ou un fichier .vcf/.csv.",
    readErr: 'Impossible de lire les contacts. Réessaie.',
    how: { livret: 'Plie en 8, coupe le trait noir', poche: 'Coupe en 4', page: 'À afficher ou à glisser dans un sac' },
    sheetLabel: n => `${n > 1 ? n + ' feuilles' : '1 feuille'}`,
    countLabel: (n, skipped) => `${n} numéro${n > 1 ? 's' : ''}${skipped ? `, ${skipped} illisible${skipped > 1 ? 's' : ''}` : ''}`,
    limitBanner: (trunc, fmtLocked, iceLocked) => {
      const parts = [];
      if (trunc > 0) parts.push(`Version gratuite : 15 contacts max (${trunc} masqués)`);
      if (fmtLocked) parts.push('Livret 8p & Poche réservés à Pro');
      if (iceLocked) parts.push('Carte ICE réservée à Pro');
      return parts.join(' · ');
    },
    unlockBtn: 'Débloquer Pro (2,99 €)',
    foldTitle: 'Plier ton livret 8 pages',
    foldPrev: '← Précédent', foldNext: 'Suivant →', foldClose: 'Compris !',
    foldSteps: [
      ['1. Plie en 8 cases', 'Plie ta feuille A4 en deux dans la longueur, puis en quatre dans la largeur pour marquer les 8 plis.'],
      ['2. Coupe le trait noir central', 'Plie la feuille en deux dans la largeur et coupe aux ciseaux uniquement le trait noir plein au milieu (du pli jusqu’au centre).'],
      ['3. Ouvre en croix (+)', 'Déplie à plat, replie dans la longueur puis rapproche les deux extrémités vers le centre : la fente s’ouvre en losange.'],
      ['4. Rabats — prêt pour ton portefeuille !', 'Aplatis les pages avec la couverture « Répertoire / ICE » devant. Ton mini-livret 8 pages tient dans n’importe quel portefeuille.']
    ],
    privacy: {
      title: 'Confidentialité & Conditions',
      close: 'Fermer',
      p1Title: '100 % sur ton téléphone — Zéro réseau',
      p1: "LostCall ne transmet jamais tes contacts, tes numéros ni ta carte médicale ICE sur Internet. Aucun serveur, aucun compte, aucune publicité, aucun traceur.",
      p2Title: 'Accès aux Contacts',
      p2: "L'accès au répertoire est utilisé uniquement en lecture locale pour mettre en page tes numéros en PDF. Tes contacts ne sont jamais modifiés ni envoyés.",
      p3Title: 'Profils locaux & Carte ICE',
      p3: "Si tu enregistres un profil (Famille, Voyage, Pro) ou ta carte ICE, ces données restent strictement dans la mémoire locale de ton appareil. LostCall n'est pas un dispositif médical.",
      p4Title: 'Achat unique Pro (sans abonnement)',
      p4: "LostCall Pro (2,99 €) est un achat unique à vie géré par Apple App Store ou Google Play — aucun renouvellement automatique."
    },
    paywall: {
      title: 'LostCall Pro — À vie',
      sub: 'Un seul paiement de 2,99 €. Aucun abonnement, 100 % hors-ligne.',
      perks: [
        '∞ Contacts illimités (250+ numéros sur une seule page A4)',
        '📖 Formats Livret 8 pages (portefeuille) & Poche',
        '🆘 Carte d’urgence ICE imprimée sur la couverture (FR/UE, US, UK, CH)',
        '🗂️ Profils sauvegardés localement (Famille, Voyage, Pro)'
      ],
      buyBtn: 'Débloquer Pro à vie · 2,99 €',
      restoreBtn: 'Restaurer mes achats',
      activeMsg: 'LostCall Pro actif ✓ Toutes les fonctionnalités sont débloquées.',
      unlockedMsg: 'LostCall Pro débloqué !',
      restoredMsg: 'Achat Pro restauré !',
      notFoundMsg: 'Aucun achat Pro précédent trouvé.',
      disclosure: 'Achat unique non consommable (2,99 €) facturé via Apple ID ou Google Play. Aucun abonnement ni renouvellement automatique.',
      close: 'Fermer'
    }
  },
  en: {
    switchFlag: '🇫🇷 FR', switchAria: 'Passer en français',
    foldTop: '📐 Fold Guide', pro: 'Pro', proActive: 'PRO ✓',
    heroTitle: 'Your numbers,<br>even without a phone.',
    heroSub: 'LostCall formats your contacts and ICE emergency card onto one A4 sheet folded for your wallet.',
    btnContacts: 'Choose my contacts',
    btnSample: '⚡ Try sample contact list',
    btnFile: 'I have a contacts file (.vcf / .csv)',
    privacySmall: '100% on your device · Zero network transmission',
    privacyLink: 'Privacy Policy & Terms',
    btnFold: '📐 8-Page Folding Guide',
    fmtLivret: '8p Booklet', fmtPoche: 'Pocket', fmtPage: 'A4 Page',
    profilesSummary: '🗂️ Saved Profiles (Family, Travel, Work)',
    profilesHint: 'Stored strictly on your device (localStorage).',
    profileSlots: [['famille', 'Family'], ['voyage', 'Travel'], ['pro', 'Work']],
    profileSave: 'Save', profileLoad: 'Load', profileEmpty: 'Empty',
    iceSummary: '🆘 ICE Emergency Card (printed on cover)',
    iceEnable: 'Print ICE Emergency Card on booklet cover',
    iceCountry: 'Emergency numbers', iceBlood: 'Blood type', iceAllergies: 'Allergies',
    iceMeds: 'Medications', iceNote: 'Emergency note',
    infosLegend: 'On the sheet', birthday: 'Birthday', org: 'Company',
    noneM: 'none', noneF: 'none', fix: 'Add first name', edit: 'Edit',
    owner: 'If found, call', optional: 'Optional', print: 'Print / Share PDF',
    searchPlaceholder: 'Search', checkAll: 'Select all', uncheckAll: 'Unselect all', done: 'Done',
    noNumbers: 'No phone numbers found.',
    permDenied: 'Permission denied. You can enable Contacts access in Settings > LostCall.',
    browserNoContacts: 'This browser does not expose native Contacts. Use the mobile app, try the sample list, or import a .vcf/.csv file.',
    readErr: 'Could not read contacts. Please try again.',
    how: { livret: 'Fold in 8, cut the black center slit', poche: 'Cut in 4', page: 'Pin on a wall or slip in a bag' },
    sheetLabel: n => `${n > 1 ? n + ' sheets' : '1 sheet'}`,
    countLabel: (n, skipped) => `${n} number${n > 1 ? 's' : ''}${skipped ? `, ${skipped} skipped` : ''}`,
    limitBanner: (trunc, fmtLocked, iceLocked) => {
      const parts = [];
      if (trunc > 0) parts.push(`Free tier: 15 contacts max (${trunc} hidden)`);
      if (fmtLocked) parts.push('8p Booklet & Pocket require Pro');
      if (iceLocked) parts.push('ICE Card requires Pro');
      return parts.join(' · ');
    },
    unlockBtn: 'Unlock Pro (€2.99)',
    foldTitle: 'How to Fold Your 8-Page Booklet',
    foldPrev: '← Previous', foldNext: 'Next →', foldClose: 'Got it!',
    foldSteps: [
      ['1. Crease into 8 panels', 'Fold your A4 sheet in half lengthwise, then into quarters widthwise to crease all 8 panels sharply.'],
      ['2. Cut the solid center slit', 'Fold the sheet in half widthwise and snip along the solid black center line only (from the fold to the middle crease).'],
      ['3. Push open into a cross (+)', 'Unfold flat, refold lengthwise, then push both outer ends inward so the center slit opens into a diamond.'],
      ['4. Flatten — wallet ready!', 'Fold flat with the “Directory / ICE” cover facing front. Your 8-page booklet slips right into any wallet or passport.']
    ],
    privacy: {
      title: 'Privacy Policy & Terms',
      close: 'Close',
      p1Title: '100% On-Device — Zero Network Calls',
      p1: 'LostCall never transmits your contacts, phone numbers, or ICE medical card over the internet. Zero servers, zero accounts, zero ads, zero tracking.',
      p2Title: 'Contacts Access',
      p2: 'Read-only Contacts access is used strictly on-device to lay out your printable PDF. Your address book is never modified or uploaded.',
      p3Title: 'Local Profiles & ICE Card',
      p3: 'Saved Profiles (Family, Travel, Work) and ICE emergency fields stay strictly in local device storage. LostCall is a personal convenience aid, not a medical device.',
      p4Title: 'One-Time Pro Purchase (No Subscription)',
      p4: 'LostCall Pro (€2.99) is a single one-time lifetime purchase processed by Apple App Store or Google Play — no recurring charges.'
    },
    paywall: {
      title: 'LostCall Pro — Lifetime',
      sub: 'One-time €2.99 unlock. No subscription, 100% offline forever.',
      perks: [
        '∞ Unlimited contacts (250+ numbers on a single A4 sheet)',
        '📖 8-Page Wallet Booklet & Pocket formats',
        '🆘 Printed ICE Emergency Card on cover (FR/EU, US, UK, CH)',
        '🗂️ Local Saved Contact Profiles (Family, Travel, Work)'
      ],
      buyBtn: 'Unlock Lifetime Pro · €2.99',
      restoreBtn: 'Restore Purchases',
      activeMsg: 'LostCall Pro Active ✓ All features unlocked.',
      unlockedMsg: 'LostCall Pro unlocked!',
      restoredMsg: 'Pro purchase restored!',
      notFoundMsg: 'No previous Pro purchase found.',
      disclosure: 'One-time non-consumable purchase (€2.99) charged to your Apple ID or Google Play account. No subscription or auto-renewal.',
      close: 'Close'
    }
  }
};

const L = () => T[lang];
const chosen = () => contacts.filter(c => !off.has(c.id));
const format = () => document.querySelector('[name=format]:checked').value;
const infos = () => ({ style: document.querySelector('[name=style]:checked').value, birthday: $('birthday').checked, org: $('org').checked, fix: $('fix').checked });
const xml = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function fail(text) { $('error').textContent = text; $('error').hidden = !text; }

/* --- ICE State Persistence (localStorage) ------------------------------------------------------- */
function getIce() {
  return {
    enabled: $('ice-enabled').checked,
    country: $('ice-country').value,
    blood: $('ice-blood').value,
    allergies: $('ice-allergies').value.trim(),
    meds: $('ice-meds').value.trim(),
    note: $('ice-note').value.trim()
  };
}
function saveIce() {
  try { localStorage.setItem(ICE_KEY, JSON.stringify(getIce())); } catch {}
}
function restoreIce() {
  try {
    const raw = localStorage.getItem(ICE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    $('ice-enabled').checked = Boolean(d.enabled);
    if (d.country) $('ice-country').value = d.country;
    if (d.blood) $('ice-blood').value = d.blood;
    if (d.allergies) $('ice-allergies').value = d.allergies;
    if (d.meds) $('ice-meds').value = d.meds;
    if (d.note) $('ice-note').value = d.note;
  } catch {}
}

/* --- Saved Contact Profiles (Famille / Voyage / Pro) ------------------------------------------- */
function readProfiles() {
  try { return JSON.parse(localStorage.getItem(PROFILES_KEY) || '{}') || {}; } catch { return {}; }
}
function writeProfiles(obj) {
  try { localStorage.setItem(PROFILES_KEY, JSON.stringify(obj)); } catch {}
}
function renderProfiles() {
  const saved = readProfiles();
  const slots = L().profileSlots;
  $('profiles-list').innerHTML = slots.map(([key, label]) => {
    const p = saved[key];
    const meta = p ? `${p.contacts.length} #` : L().profileEmpty;
    return `<div class="profile-card"><b>${xml(label)}</b><small>${xml(meta)}</small>
      <div class="profile-actions">
        <button class="mini-btn" data-save-profile="${key}">${xml(L().profileSave)}</button>
        ${p ? `<button class="mini-btn load" data-load-profile="${key}">${xml(L().profileLoad)}</button>` : ''}
      </div></div>`;
  }).join('');

  // Quick load chips on start screen
  const existing = slots.filter(([k]) => saved[k]);
  $('saved-start').hidden = !existing.length;
  $('saved-start').innerHTML = existing.map(([k, label]) =>
    `<button class="pill" data-load-profile="${k}">🗂️ ${xml(label)} (${saved[k].contacts.length})</button>`
  ).join('');
}

function saveProfile(slotKey) {
  if (!monetization.canUseProfiles()) return openPaywall();
  const saved = readProfiles();
  saved[slotKey] = {
    savedAt: Date.now(),
    contacts: chosen(),
    format: format(),
    owner: $('owner').value,
    ice: getIce()
  };
  writeProfiles(saved);
  renderProfiles();
}

function loadProfile(slotKey) {
  const saved = readProfiles()[slotKey];
  if (!saved?.contacts?.length) return;
  if (saved.owner != null) $('owner').value = saved.owner;
  if (saved.ice) {
    $('ice-enabled').checked = Boolean(saved.ice.enabled);
    if (saved.ice.country) $('ice-country').value = saved.ice.country;
    $('ice-blood').value = saved.ice.blood || '';
    $('ice-allergies').value = saved.ice.allergies || '';
    $('ice-meds').value = saved.ice.meds || '';
    $('ice-note').value = saved.ice.note || '';
  }
  const radio = document.querySelector(`[name=format][value="${saved.format || 'livret'}"]`);
  if (radio) radio.checked = true;
  load(saved.contacts);
}

/* --- Sample Contacts (for Reviewers & Quick Demo) ---------------------------------------------- */
function getSampleContacts() {
  return LostCall.fromNative([
    { name: { given: 'Camille', family: 'Martin' }, phones: [{ number: '+33612345678' }, { number: '0142556677', type: 'home' }], birthday: { day: 14, month: 3 } },
    { name: { given: 'Lucas', family: 'Martin' }, phones: [{ number: '0622334455' }], organization: { company: 'Atelier Nord' } },
    { name: { given: 'Maman', family: '' }, phones: [{ number: '0611223344' }], birthday: { day: 2, month: 7 } },
    { name: { given: 'Papa', family: '' }, phones: [{ number: '0699887766' }] },
    { name: { given: 'Dr. Claire', family: 'Moreau' }, phones: [{ number: '0145123456', type: 'work' }], organization: { company: 'Cabinet Médical' } },
    { name: { given: 'Assurance', family: 'Voyage' }, phones: [{ number: '+33140255500' }], organization: { company: 'Assistance 24/7' } },
    { name: { given: 'Banque', family: 'Opposition' }, phones: [{ number: '0892705705' }] },
    { name: { given: 'Sofia', family: 'Benali' }, phones: [{ number: '0781223344' }], birthday: { day: 19, month: 11 } },
    { name: { given: 'Thomas', family: 'Lefèvre' }, phones: [{ number: '0654321098' }], organization: { company: 'Studio Pixel' } },
    { name: { given: 'Emma', family: 'Laurent' }, phones: [{ number: '0677889900' }] },
    { name: { given: 'Marc', family: 'Dubois' }, phones: [{ number: '+41791234567' }], organization: { company: 'Genève SA' } },
    { name: { given: 'Nadia', family: 'Khelifi' }, phones: [{ number: '0765432109' }] },
    { name: { given: 'Hôtel', family: 'Réception' }, phones: [{ number: '+34911234567' }] },
    { name: { given: 'École', family: 'Primaire' }, phones: [{ number: '0143210987' }] },
    { name: { given: 'Voisin', family: 'Paul' }, phones: [{ number: '0601020304' }] },
    { name: { given: 'Pharmacie', family: 'Garde' }, phones: [{ number: '3237' }] },
    { name: { given: 'Ambassade', family: 'Urgence' }, phones: [{ number: '+33153693000' }] },
    { name: { given: 'Julien', family: 'Roux' }, phones: [{ number: '0688776655' }] }
  ]);
}

/* --- Language & Chrome Sync --------------------------------------------------------------------- */
function syncLanguage() {
  const s = L();
  document.documentElement.lang = lang;
  $('btn-lang').textContent = s.switchFlag;
  $('btn-lang').setAttribute('aria-label', s.switchAria);
  $('btn-fold-top').textContent = s.foldTop;
  const pro = monetization.isPro();
  $('btn-pro').textContent = pro ? s.proActive : s.pro;
  $('btn-pro').classList.toggle('active', pro);
  $('btn-pro').hidden = monetization.getMode() === 'paid';

  $('hero-title').innerHTML = s.heroTitle;
  $('hero-sub').textContent = s.heroSub;
  $('contacts').textContent = s.btnContacts;
  $('sample').textContent = s.btnSample;
  $('file').textContent = s.btnFile;
  $('privacy-small').textContent = s.privacySmall;
  $('btn-privacy').textContent = s.privacyLink;
  $('btn-privacy-res').textContent = s.privacyLink;
  $('btn-fold').textContent = s.btnFold;
  $('fmt-livret').textContent = s.fmtLivret;
  $('fmt-poche').textContent = s.fmtPoche;
  $('fmt-page').textContent = s.fmtPage;
  $('profiles-summary').textContent = s.profilesSummary;
  $('profiles-hint').textContent = s.profilesHint;
  $('ice-summary').textContent = s.iceSummary;
  $('ice-enable-label').textContent = s.iceEnable;
  $('ice-country-label').textContent = s.iceCountry;
  $('ice-blood-label').textContent = s.iceBlood;
  $('ice-allergies-label').textContent = s.iceAllergies;
  $('ice-meds-label').textContent = s.iceMeds;
  $('ice-note-label').textContent = s.iceNote;
  $('infos-legend').textContent = s.infosLegend;
  $('lbl-birthday').textContent = s.birthday;
  $('lbl-org').textContent = s.org;
  $('lbl-fix').textContent = s.fix;
  $('btn-edit').textContent = s.edit;
  $('lbl-owner').textContent = s.owner;
  $('owner').placeholder = s.optional;
  $('print').textContent = s.print;
  $('search').placeholder = s.searchPlaceholder;
  $('done').textContent = s.done;
  $('btn-unlock-inline').textContent = s.unlockBtn;

  renderProfiles();
  if (!$('result').hidden) draw();
}

/* --- Load & Render Preview ---------------------------------------------------------------------- */
function load(list) {
  if (!list.length) return fail(L().noNumbers);
  contacts = list; off = new Set(); fail('');
  $('start').hidden = true; $('result').hidden = false; scrollTo(0, 0);
  draw();
}

$('contacts').onclick = async () => {
  fail('');
  try {
    if (native?.Contacts) {
      const { contacts: perm } = await native.Contacts.requestPermissions();
      if (perm !== 'granted' && perm !== 'limited') return fail(L().permDenied);
      const r = await native.Contacts.getContacts({ projection: { name: true, phones: true, organization: true, birthday: true } });
      return load(LostCall.fromNative(r.contacts));
    }
    if (navigator.contacts?.select) {
      const r = await navigator.contacts.select(['name', 'tel'], { multiple: true });
      if (r.length) load(LostCall.fromNative(r.map(c => ({ name: { display: c.name?.[0] }, phones: (c.tel || []).map(number => ({ number })) }))));
      return;
    }
    fail(L().browserNoContacts);
  } catch { fail(L().readErr); }
};

$('sample').onclick = () => {
  $('ice-enabled').checked = true;
  if (!$('ice-blood').value) $('ice-blood').value = 'O+';
  if (!$('ice-allergies').value) $('ice-allergies').value = lang === 'en' ? 'Penicillin' : 'Pénicilline';
  if (!$('owner').value) $('owner').value = '06 12 34 56 78';
  load(getSampleContacts());
};

$('file').onclick = () => $('file-input').click();
$('file-input').onchange = async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (f) load(LostCall.parseFile(await f.text()));
};

function draw() {
  const s = L();
  const picked = chosen(), opts = infos(), ice = getIce(), fmt = format();
  const gate = monetization.enforceLimits(picked, fmt, ice.enabled);
  const { list, clash } = LostCall.present(picked, opts);
  const r = LostCall.layout(list, fmt, { owner: $('owner').value, ice, lang });
  sheets = r.sheets;

  $('sheet').innerHTML = sheets.map(sh => `<svg viewBox="0 0 ${sh.w} ${sh.h}">${sh.cuts.map(c => `<path d="M${c[0]} ${c[1]}L${c[2]} ${c[3]}" stroke="#c9c9c9" stroke-dasharray="6 6"/>`).join('')}${sh.slit ? `<path d="M${sh.slit[0]} ${sh.slit[1]}L${sh.slit[2]} ${sh.slit[3]}" stroke="#111" stroke-width="1.6"/>` : ''}${sh.ops.map(o => o.line
    ? `<path d="M${o.line[0]} ${o.line[1]}L${o.line[2]} ${o.line[3]}" stroke="#111" stroke-width="${o.w}"/>`
    : `<text x="${o.x}" y="${o.y}" font-size="${o.size}"${o.bold ? ' font-weight="700"' : ''}${o.flip ? ` transform="rotate(180 ${o.x} ${o.y})"` : ''}>${xml(o.t)}</text>`).join('')}</svg>`).join('');

  $('fit').textContent = `${s.sheetLabel(sheets.length)}. ${s.how[fmt]}.`;
  $('count').textContent = s.countLabel(list.length, contacts.unreadable);
  const have = k => picked.filter(c => c[k]).length;
  $('birthday-count').textContent = have('birthday') || s.noneM;
  $('org-count').textContent = have('org') || s.noneF;
  $('birthday').disabled = !have('birthday');
  $('org').disabled = !have('org');
  warn(clash, opts.style);
  $('owner-row').hidden = fmt !== 'livret';
  $('ice-box').hidden = fmt !== 'livret';
  $('print').disabled = !list.length;

  $('pro-limit-banner').hidden = !gate.requiresPro;
  if (gate.requiresPro) {
    $('pro-limit-text').textContent = s.limitBanner(gate.truncated, !gate.formatAllowed, !gate.iceAllowed);
  }
}

function warn(clash, style) {
  $('clash').hidden = !clash.length;
  if (!clash.length) return;
  const shown = clash.slice(0, 3).map(g => style === 'full'
    ? `${g.people.length} « ${g.label} »`
    : `${g.people.length} « ${g.label} » (${g.people.slice(0, 4).join(', ')}${g.people.length > 4 ? '…' : ''})`);
  const more = clash.length - shown.length;
  const prefix = lang === 'en' ? 'Same name: ' : 'Même nom : ';
  const moreTxt = more ? (lang === 'en' ? `; +${more} more` : ` ; et ${more} autre${more > 1 ? 's' : ''}`) : '';
  $('clash-text').textContent = `${prefix}${shown.join(' ; ')}${moreTxt}.`;
  $('fix').parentElement.hidden = style === 'full';
}

document.querySelectorAll('#infos input, #fix').forEach(i => i.onchange = draw);
document.querySelectorAll('[name=format]').forEach(r => r.onchange = () => { $('sheet').classList.remove('zoom'); draw(); });
document.querySelectorAll('#ice-box input, #ice-box select').forEach(el => {
  const handler = () => { saveIce(); draw(); };
  el.onchange = handler;
  if (el.tagName === 'INPUT' && el.type === 'text') el.oninput = handler;
});
$('owner').oninput = draw;
$('sheet').onclick = () => $('sheet').classList.toggle('zoom');
$('back').onclick = () => { $('result').hidden = true; $('start').hidden = false; };

/* --- Interactive 8-Page Folding Guide Modal ----------------------------------------------------- */
const FOLD_SVGS = [
  // Step 1: 8-panel A4 grid creases
  `<svg viewBox="0 0 280 180" aria-hidden="true">
    <rect x="20" y="20" width="240" height="140" rx="6" fill="#fff" stroke="#111" stroke-width="3"/>
    <path d="M80 20v140M140 20v140M200 20v140M20 90h240" stroke="#999" stroke-width="2" stroke-dasharray="6 5"/>
    <text x="50" y="60" font-size="12" font-weight="800" text-anchor="middle">1</text>
    <text x="110" y="60" font-size="12" font-weight="700" text-anchor="middle" fill="#666">8</text>
    <text x="170" y="60" font-size="12" font-weight="700" text-anchor="middle" fill="#666">7</text>
    <text x="230" y="60" font-size="12" font-weight="700" text-anchor="middle" fill="#666">6</text>
    <text x="50" y="130" font-size="12" font-weight="700" text-anchor="middle" fill="#666">2</text>
    <text x="110" y="130" font-size="12" font-weight="700" text-anchor="middle" fill="#666">3</text>
    <text x="170" y="130" font-size="12" font-weight="700" text-anchor="middle" fill="#666">4</text>
    <text x="230" y="130" font-size="12" font-weight="700" text-anchor="middle" fill="#666">5</text>
  </svg>`,
  // Step 2: Fold in half and cut center slit
  `<svg viewBox="0 0 280 180" aria-hidden="true">
    <rect x="70" y="20" width="140" height="140" rx="6" fill="#fff" stroke="#111" stroke-width="3"/>
    <path d="M140 20v140" stroke="#999" stroke-width="2" stroke-dasharray="6 5"/>
    <path d="M70 90h70" stroke="#d91e18" stroke-width="5" stroke-linecap="round"/>
    <path d="M140 90h70" stroke="#bbb" stroke-width="2" stroke-dasharray="5 5"/>
    <circle cx="52" cy="84" r="7" fill="none" stroke="#111" stroke-width="2.5"/>
    <circle cx="52" cy="98" r="7" fill="none" stroke="#111" stroke-width="2.5"/>
    <path d="M58 87l16 3M58 95l16-5" stroke="#111" stroke-width="2.5"/>
  </svg>`,
  // Step 3: Push ends inward into cross / diamond
  `<svg viewBox="0 0 280 180" aria-hidden="true">
    <path d="M40 90 L100 90 L140 42 L180 90 L240 90" fill="none" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
    <path d="M100 90 L140 138 L180 90" fill="none" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
    <path d="M18 90h18m-6-6 6 6-6 6M262 90h-18m6-6-6 6 6 6" fill="none" stroke="#d91e18" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  // Step 4: Finished wallet booklet
  `<svg viewBox="0 0 280 180" aria-hidden="true">
    <rect x="88" y="20" width="104" height="140" rx="8" fill="#ffd400" stroke="#111" stroke-width="3.5"/>
    <path d="M98 28h84v124H98z" fill="#fff" stroke="#111" stroke-width="2"/>
    <text x="140" y="64" font-size="14" font-weight="900" text-anchor="middle">LostCall</text>
    <rect x="110" y="78" width="60" height="34" rx="4" fill="#111"/>
    <text x="140" y="99" font-size="12" font-weight="800" text-anchor="middle" fill="#ffd400">ICE · 112</text>
    <path d="M112 128h56M112 138h40" stroke="#111" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`
];

function openFoldGuide(step = 0) {
  foldStep = Math.max(0, Math.min(3, step));
  const s = L(), [title, desc] = s.foldSteps[foldStep];
  const d = $('fold-dialog');
  d.innerHTML = `<div class="modal-head"><h2>${xml(s.foldTitle)}</h2><button class="modal-close" data-close-modal>✕</button></div>
    <div class="fold-stage">${FOLD_SVGS[foldStep]}<h3>${xml(title)}</h3><p>${xml(desc)}</p></div>
    <div class="fold-dots">${[0, 1, 2, 3].map(i => `<i class="${i === foldStep ? 'on' : ''}"></i>`).join('')}</div>
    <div class="fold-nav">
      <button class="secondary" data-fold-step="${foldStep - 1}" ${foldStep === 0 ? 'disabled' : ''}>${xml(s.foldPrev)}</button>
      ${foldStep < 3
        ? `<button class="main" data-fold-step="${foldStep + 1}">${xml(s.foldNext)}</button>`
        : `<button class="main" data-close-modal>${xml(s.foldClose)}</button>`}
    </div>`;
  if (!d.open) d.showModal();
}

/* --- Privacy & Terms Modal ---------------------------------------------------------------------- */
function openPrivacy() {
  const p = L().privacy;
  const d = $('privacy-dialog');
  d.innerHTML = `<div class="modal-head"><h2>${xml(p.title)}</h2><button class="modal-close" data-close-modal>✕</button></div>
    <h3>${xml(p.p1Title)}</h3><p>${xml(p.p1)}</p>
    <h3>${xml(p.p2Title)}</h3><p>${xml(p.p2)}</p>
    <h3>${xml(p.p3Title)}</h3><p>${xml(p.p3)}</p>
    <h3>${xml(p.p4Title)}</h3><p>${xml(p.p4)}</p>
    <button class="main" style="margin-top:16px" data-close-modal>${xml(p.close)}</button>`;
  if (!d.open) d.showModal();
}

/* --- Paywall Modal (Lifetime Pro €2.99 + Restore Purchases) ------------------------------------- */
function openPaywall(statusMsg = '') {
  const p = L().paywall, pro = monetization.isPro();
  const d = $('paywall-dialog');
  d.innerHTML = `<div class="modal-head"><h2>${xml(p.title)}</h2><button class="modal-close" data-close-modal>✕</button></div>
    <p>${xml(p.sub)}</p>
    ${statusMsg ? `<div class="status-msg" style="margin-top:10px">${xml(statusMsg)}</div>` : ''}
    ${pro ? `<div class="status-msg" style="margin-top:10px">${xml(p.activeMsg)}</div>` : ''}
    <ul class="perk-list">${p.perks.map(x => `<li>${xml(x)}</li>`).join('')}</ul>
    ${!pro ? `<button class="main" data-buy-pro>${xml(p.buyBtn)}</button>` : ''}
    <button class="link" style="width:100%;margin-top:6px" data-restore-pro>${xml(p.restoreBtn)}</button>
    <p style="font-size:12px;color:#666;margin-top:10px">${xml(p.disclosure)}</p>`;
  if (!d.open) d.showModal();
}

/* --- Choix des contacts ------------------------------------------------------------------------- */
function fill() {
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = norm($('search').value.trim());
  $('list').innerHTML = contacts.filter(c => norm(c.name).includes(q)).map(c =>
    `<li><label><input type="checkbox" value="${c.id}"${off.has(c.id) ? '' : ' checked'}><span>${xml(c.name)}</span><em>${c.phone}</em></label></li>`).join('');
  $('all').textContent = off.size ? L().checkAll : L().uncheckAll;
}
$('who').onclick = () => { $('search').value = ''; fill(); $('picker').showModal(); };
$('search').oninput = fill;
$('list').onchange = e => { e.target.checked ? off.delete(+e.target.value) : off.add(+e.target.value); $('all').textContent = off.size ? L().checkAll : L().uncheckAll; };
$('all').onclick = () => { off = new Set(off.size ? [] : contacts.map(c => c.id)); fill(); };
$('done').onclick = () => $('picker').close();
$('picker').onclose = draw;

/* --- Print / Share PDF (respects Freemium / Pro gating cleanly) --------------------------------- */
$('print').onclick = async () => {
  const picked = chosen(), fmt = format(), ice = getIce();
  const gate = monetization.enforceLimits(picked, fmt, ice.enabled);
  if (gate.requiresPro) return openPaywall();

  const data = LostCall.pdf(sheets), name = 'LostCall.pdf';
  try {
    if (native?.Filesystem && native?.Share) {
      const { uri } = await native.Filesystem.writeFile({ path: name, data: btoa(data), directory: 'CACHE' });
      await native.Share.share({ files: [uri] });
      return native.Filesystem.deleteFile({ path: name, directory: 'CACHE' });
    }
    const file = new File([data], name, { type: 'application/pdf' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), target: '_blank' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch { /* partage annulé */ }
};

/* --- Global Click Delegation -------------------------------------------------------------------- */
$('btn-lang').onclick = () => {
  lang = lang === 'fr' ? 'en' : 'fr';
  try { localStorage.setItem(LANG_KEY, lang); } catch {}
  syncLanguage();
};
$('btn-fold').onclick = () => openFoldGuide(0);
$('btn-fold-top').onclick = () => openFoldGuide(0);
$('btn-privacy').onclick = openPrivacy;
$('btn-privacy-res').onclick = openPrivacy;
$('btn-pro').onclick = () => openPaywall();
$('btn-unlock-inline').onclick = () => openPaywall();

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if ('closeModal' in d) b.closest('dialog')?.close();
  else if ('foldStep' in d) openFoldGuide(+d.foldStep);
  else if (d.saveProfile) saveProfile(d.saveProfile);
  else if (d.loadProfile) loadProfile(d.loadProfile);
  else if ('buyPro' in d) {
    const res = await monetization.purchasePro();
    syncLanguage();
    openPaywall(res.ok ? L().paywall.unlockedMsg : (res.error || 'Error'));
  } else if ('restorePro' in d) {
    const res = await monetization.restorePurchases();
    syncLanguage();
    openPaywall(res.restored ? L().paywall.restoredMsg : L().paywall.notFoundMsg);
  }
});

restoreIce();
syncLanguage();
