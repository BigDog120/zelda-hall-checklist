import { SECTIONS } from './data.js';
import { ENEMIES, TRIAL_IDS, STORAGE_KEY, blankProgress, readProgress, writeProgress, mergeBackup, getStats } from './core.js';
const $ = selector => document.querySelector(selector);
let storage;
try { storage = window.localStorage; } catch { storage = { getItem() { throw Error(); }, setItem() { throw Error(); } }; }
let loaded = readProgress(storage);
let progress = loaded.progress;
let blockedSave = Boolean(loaded.error);
let query = '', filter = 'all', section = 'all', toastTimer;
const byId = new Map(ENEMIES.map(e => [e.id, e]));
const escape = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const checkmark = '<span class="check-box" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="m4 10 4 4 8-9"/></svg></span>';
function toast(message) { $('#toast').textContent = message; $('#toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2700); }
function warning(message) { $('#storage-warning').hidden = !message; $('#storage-warning').textContent = message || ''; $('#save-status').innerHTML = message ? 'Progress needs a backup' : '<i></i>Saved in this browser'; }
function save() {
  progress.updatedAt = new Date().toISOString();
  if (blockedSave || !writeProgress(storage, progress)) { warning('This browser could not save your progress. Keep this page open and download a backup from Journal tools.'); return; }
  warning(null);
}
function updateCounts() {
  const stats = getStats(progress);
  $('#total-found').textContent = stats.found;
  $('#total-percent').textContent = `${stats.percent}%`;
  $('#total-progress').value = stats.found;
  $('#total-progress').textContent = `${stats.found} of 84`;
  $('#remaining-count').textContent = stats.remaining ? `${stats.remaining} left to find` : 'The hall is complete!';
  $('#trial-count').textContent = `${progress.trials.length} / 3`;
  for (const s of stats.sections) {
    const tally = $(`[data-tally="${s.id}"]`); if (tally) tally.textContent = `${s.found} / ${s.total}`;
    const chip = $(`[data-chip-count="${s.id}"]`); if (chip) chip.textContent = `${s.found}/${s.total}`;
  }
}
function renderNavigation() {
  $('#section-nav').innerHTML = '<button data-section="all" class="active" aria-pressed="true">All sections</button>' + SECTIONS.map((s, i) => `<button data-section="${s.id}" aria-pressed="false">${i + 1}. ${escape(s.name)}<small data-chip-count="${s.id}">0/${s.enemies.length}</small></button>`).join('');
}
function displayName(name) { const match = name.match(/^(.*?) \((.*)\)$/); return { name: match ? match[1] : name, variant: match ? match[2] : '' }; }
function enemyCard(e) {
  const found = progress.found.includes(e.id), label = displayName(e.name);
  return `<article class="enemy-card${found ? ' is-found' : ''}" data-enemy="${e.id}"><button class="portrait" data-detail="${e.id}" aria-label="View image and details for ${escape(e.name)}"><img src="${escape(e.image)}" alt="${escape(e.name)}" width="80" height="80" decoding="async"></button><label class="enemy-info" for="check-${e.id}"><span class="meta${e.type === 'Boss' ? ' boss-tag' : ''}">${String(e.number).padStart(2, '0')} · ${e.type}</span><span class="name">${escape(label.name)}</span>${label.variant ? `<span class="variant">${escape(label.variant)}</span>` : ''}</label><label class="check-target"><input type="checkbox" id="check-${e.id}" data-check="${e.id}" aria-label="Collected ${escape(e.name)}"${found ? ' checked' : ''}>${checkmark}</label></article>`;
}
function renderEnemies() {
  const found = new Set(progress.found);
  const matches = e => (!query || `${e.name} ${e.note}`.toLowerCase().includes(query)) && (filter === 'all' || found.has(e.id) === (filter === 'found'));
  let visible = 0;
  $('#sections').innerHTML = SECTIONS.map((s, i) => {
    if (section !== 'all' && s.id !== section) return '';
    const enemies = s.enemies.filter(matches); if (!enemies.length) return '';
    visible += enemies.length;
    return `<section class="hall-section" id="section-${s.id}" style="--section-color:${s.color}" aria-labelledby="heading-${s.id}"><div class="section-heading"><span class="section-index" aria-hidden="true"><span>${i + 1}</span></span><h2 id="heading-${s.id}">${escape(s.name)}</h2><span class="section-tally" data-tally="${s.id}"></span></div><div class="enemy-grid">${enemies.map(enemyCard).join('')}</div></section>`;
  }).join('');
  $('#visible-count').textContent = `${visible} ${visible === 1 ? 'enemy' : 'enemies'}`;
  $('#list-label').textContent = section === 'all' ? 'THE SIX SECTIONS' : 'YOUR SELECTED SECTION';
  $('#empty-state').hidden = visible !== 0;
  $('#empty-title').textContent = filter === 'missing' && !query ? 'All caught up.' : filter === 'found' && !query ? 'Your adventure starts here.' : 'No enemies found';
  $('#empty-message').textContent = filter === 'found' && !query ? 'Check off a statue when you find it in the Hall.' : 'Try another section, search, or filter.';
  updateCounts();
}
function renderTrials() {
  const titles = ['Trial of the Spiritual Stones', 'Trial of the Five Sages', 'Trial of the Hero of Time'];
  const hints = ['Stone owl · 3 bosses', 'Silver owl · 5 bosses', 'Gold owl · 10 bosses'];
  $('#trials').innerHTML = TRIAL_IDS.map((id, i) => `<div class="trial"><span class="owl" aria-hidden="true">${['◇', '◈', '✧'][i]}</span><label for="trial-${id}">${titles[i]}<small>${hints[i]}</small></label><label class="check-target"><input type="checkbox" id="trial-${id}" data-trial="${id}" aria-label="Completed ${titles[i]}"${progress.trials.includes(id) ? ' checked' : ''}>${checkmark}</label></div>`).join('');
}
function setFilters() {
  for (const b of document.querySelectorAll('[data-filter]')) { const active = b.dataset.filter === filter; b.classList.toggle('active', active); b.setAttribute('aria-pressed', active); }
  for (const b of document.querySelectorAll('[data-section]')) { const active = b.dataset.section === section; b.classList.toggle('active', active); b.setAttribute('aria-pressed', active); }
  renderEnemies();
}
$('#search').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); renderEnemies(); });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.filter) { filter = b.dataset.filter; setFilters(); }
  if (b.dataset.section) { section = b.dataset.section; setFilters(); }
  if (b.dataset.close) $(`#${b.dataset.close}`).close();
  if (b.dataset.detail) {
    const enemy = byId.get(b.dataset.detail);
    $('#detail-image').src = enemy.image; $('#detail-image').alt = enemy.name;
    $('#detail-name').textContent = enemy.name;
    $('#detail-number').textContent = `STATUE ${String(enemy.number).padStart(2, '0')} · ${enemy.type.toUpperCase()}`;
    $('#detail-note').textContent = enemy.note || 'Check this entry once its statue appears in your Hall of Fallen Foes.';
    $('#detail-edition').textContent = `Image: ${enemy.imageEdition}. Nintendo, via Zelda Wiki.`;
    const filename = enemy.imageSource.split('/').pop().replace(/^\d+px-/, '');
    $('#detail-source').href = `https://zeldawiki.wiki/wiki/File:${filename}`;
    $('#image-dialog').showModal();
  }
});
document.addEventListener('change', e => {
  if (e.target.dataset.check) {
    const id = e.target.dataset.check, checked = e.target.checked;
    const set = new Set(progress.found); if (checked) set.add(id); else set.delete(id); progress.found = [...set];
    const next = e.target.closest('.enemy-card').nextElementSibling?.querySelector('input')?.id;
    const oldId = e.target.id;
    save();
    if (filter === 'all') { e.target.closest('.enemy-card').classList.toggle('is-found', checked); updateCounts(); }
    else { renderEnemies(); const focus = document.getElementById(next || oldId) || document.querySelector('[data-check]') || $('[data-filter="all"]'); focus.focus({ preventScroll: true }); }
    $('#announcer').textContent = `${byId.get(id).name} ${checked ? 'collected' : 'unmarked'}. ${progress.found.length} of 84 found.`;
    if (progress.found.length === 84 && checked) toast('All 84 statues. A legendary collection.');
  }
  if (e.target.dataset.trial) { const set = new Set(progress.trials); if (e.target.checked) set.add(e.target.dataset.trial); else set.delete(e.target.dataset.trial); progress.trials = [...set]; save(); updateCounts(); }
});
$('#clear-filters').addEventListener('click', () => { query = ''; filter = section = 'all'; $('#search').value = ''; setFilters(); });
for (const id of ['open-tools', 'open-help']) $(`#${id}`).addEventListener('click', () => $('#tools-dialog').showModal());
$('#export-progress').addEventListener('click', () => {
  const backup = { ...progress, app: 'Ocarina of Time Foe Journal', exportedAt: new Date().toISOString() };
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = `foe-journal-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000); toast('Your progress backup is ready.');
});
$('#import-progress').addEventListener('click', () => $('#backup-file').click());
$('#backup-file').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return;
  try { if (file.size > 100000) throw new Error('Please select a Foe Journal JSON backup under 100 KB.'); const merged = mergeBackup(progress, JSON.parse(await file.text())); progress = merged; blockedSave = false; save(); renderEnemies(); renderTrials(); updateCounts(); $('#tools-dialog').close(); toast('Backup added to your journal.'); }
  catch (error) { toast(error instanceof SyntaxError ? 'That file is not a valid JSON backup.' : error.message); }
  e.target.value = '';
});
$('#start-reset').addEventListener('click', () => { $('#tools-dialog').close(); $('#reset-dialog').showModal(); });
$('#confirm-reset').addEventListener('click', () => { progress = blankProgress(); blockedSave = false; save(); renderEnemies(); renderTrials(); updateCounts(); $('#reset-dialog').close(); toast('Ready for a new adventure.'); });
window.addEventListener('storage', e => { if (e.key !== STORAGE_KEY) return; const updated = readProgress(storage); if (updated.error) { blockedSave = true; warning(updated.error); return; } progress = updated.progress; blockedSave = false; warning(null); renderEnemies(); renderTrials(); updateCounts(); });
renderNavigation(); renderEnemies(); renderTrials(); updateCounts();
if (loaded.error) warning(loaded.error);
else if (!writeProgress(storage, progress)) warning('This browser cannot save your checks. Download a backup before closing this page.');
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', async () => {
    try { await navigator.serviceWorker.register('./sw.js'); await navigator.serviceWorker.ready; $('#offline-status').textContent = 'Your checklist is ready offline. Reference images are saved as they load; images not yet saved may still need a connection.'; }
    catch { $('#offline-status').textContent = 'Offline access is unavailable here. Your saved checks still work while this page is open.'; }
  });
} else $('#offline-status').textContent = 'Open the published HTTPS site to enable offline access.';
