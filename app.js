const form = document.querySelector('#filters');
const listing = document.querySelector('#catalog');
const cards = document.querySelector('#cards');
const chips = document.querySelector('#country-chips');
const search = document.querySelector('#search');
const pagination = document.querySelector('#pagination');
const dialog = document.querySelector('#dialog');
const dialogBody = document.querySelector('#dialog-body');
const toast = document.querySelector('#toast');
const title = document.querySelector('#results-title');
const pageSize = 9;
const programById = new Map(programs.map(program => [program.id, program]));
const universityById = new Map(universities.map(university => [university.id, university]));
const storageKey = 'vektor-saved-programs-v1';
const money = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat('ru-RU');
const date = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
let saved = readSaved();
let compared = new Set();
let mode = 'catalog';
let country = '';
let page = 1;
let profile = {};
let toastTimer;
let dialogView = '';
let detailsBack = '';

function readSaved() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return new Set(Array.isArray(stored) ? stored.filter(id => programById.has(id)) : []);
  } catch {
    return new Set();
  }
}

function notify(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2400);
}

function updateSavedCount() {
  document.querySelector('[data-saved-count]').textContent = saved.size;
}

function toggleSaved(id) {
  if (!programById.has(id)) return;
  if (saved.has(id)) {
    saved.delete(id);
    compared.delete(id);
    notify('Программа удалена из избранного');
  } else {
    saved.add(id);
    notify('Программа в избранном');
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    // The shortlist remains available in the open page.
  }
  updateSavedCount();
  document.querySelectorAll('[data-action="save"]').forEach(button => {
    if (button.dataset.id === id) updateSaveButton(button, id);
  });
  if (dialogView === 'saved') {
    showSaved();
    dialog.querySelector('.dialog-close').focus();
  }
}

function updateSaveButton(button, id) {
  const active = saved.has(id);
  button.setAttribute('aria-pressed', active);
  button.setAttribute('aria-label', active ? 'Убрать из избранного' : 'Добавить в избранное');
  button.textContent = active ? '♥' : '♡';
}

function saveButton(id) {
  const active = saved.has(id);
  return `<button class="icon-button" type="button" data-action="save" data-id="${id}" aria-pressed="${active}" aria-label="${active ? 'Убрать из избранного' : 'Добавить в избранное'}">${active ? '♥' : '♡'}</button>`;
}

function regionLabel(university) {
  const region = regions[university.region];
  return `${region.flag} ${region.name} · ${university.city}`;
}

function universityCard(university) {
  const tags = [...university.subjects].map(track => `<span class="tag">${tracks[track].name}</span>`).join('');
  return `<article class="card">
    <div class="card-top"><span class="tile-icon" aria-hidden="true">⌂</span></div>
    <div><h3>${university.name}</h3><p>${regionLabel(university)}</p></div>
    <div class="tags">${tags}</div>
    <button class="card-link" type="button" data-action="university" data-id="${university.id}">Открыть вуз ↗</button>
  </article>`;
}

function programCard(program) {
  const track = tracks[program.track];
  return `<article class="card">
    <div class="card-top"><span class="tile-icon ${track.tone}" aria-hidden="true">${track.icon}</span>${saveButton(program.id)}</div>
    <div><h3>${track.name}</h3><p>${program.university.name}</p><p>${regionLabel(program.university)}</p></div>
    <div class="tags"><span class="tag">${program.language}</span><span class="tag">${money.format(program.cost)} / год</span></div>
    <button class="card-link" type="button" data-action="program" data-id="${program.id}">Открыть программу ↗</button>
  </article>`;
}

function matchesProfile(program) {
  return (!profile.track || profile.track === program.track)
    && (!profile.region || (profile.region === 'abroad' ? program.university.region !== 'ru' : profile.region === program.university.region))
    && (!profile.language || profile.language === program.language)
    && (!profile.budget || program.cost <= Number(profile.budget))
    && (!profile.grade || program.grade <= Number(profile.grade));
}

function plural(count, words) {
  const last = count % 10;
  const lastTwo = count % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return words[2];
  if (last === 1) return words[0];
  if (last >= 2 && last <= 4) return words[1];
  return words[2];
}

function render() {
  const isCatalog = mode === 'catalog';
  document.querySelector('#catalog-controls').hidden = !isCatalog;
  document.querySelector('#demo-note').hidden = isCatalog;
  document.querySelector('#back-catalog').hidden = isCatalog;
  title.textContent = isCatalog ? 'Каталог вузов' : 'Результаты подбора';
  chips.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.country === country));
  });
  const query = search.value.trim().toLocaleLowerCase('ru');
  const results = isCatalog
    ? universities.filter(university => (!country || university.region === country)
      && (`${university.name} ${university.city}`.toLocaleLowerCase('ru').includes(query)))
    : programs.filter(matchesProfile).sort((a, b) => a.cost - b.cost);
  const count = results.length;
  const unit = isCatalog ? ['вуз', 'вуза', 'вузов'] : ['программа', 'программы', 'программ'];
  document.querySelector('#results-summary').textContent = count
    ? `${count} ${plural(count, unit)}${isCatalog ? ' в каталоге' : ' по выбранным условиям'}` : 'Совпадений нет';
  const pages = Math.ceil(count / pageSize);
  const visible = results.slice((page - 1) * pageSize, page * pageSize);
  const empty = isCatalog ? 'Попробуй изменить запрос или выбрать другую страну.' : 'Попробуй увеличить бюджет, выбрать «Любой язык» или ослабить другие фильтры.';
  cards.innerHTML = count ? visible.map(isCatalog ? universityCard : programCard).join('') : `<div class="empty">${empty}</div>`;
  pagination.innerHTML = pages > 1 ? `<button class="button button-outline" data-action="page" data-page="${page - 1}" ${page === 1 ? 'disabled' : ''}>← Назад</button>
    <span>Страница ${page} из ${pages}</span>
    <button class="button button-outline" data-action="page" data-page="${page + 1}" ${page === pages ? 'disabled' : ''}>Далее →</button>` : '';
}

function selectView(nextMode) {
  mode = nextMode;
  page = 1;
  render();
}

function focusResults() {
  title.focus({ preventScroll: true });
  listing.scrollIntoView();
}

function openDialog(view, content) {
  dialogView = view;
  dialogBody.innerHTML = content;
  const heading = dialogBody.querySelector('h2');
  heading.tabIndex = -1;
  if (!dialog.open) dialog.showModal();
  heading.focus();
}

function sourceLink(url, label) {
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
}

function showUniversity(university) {
  const examples = programs.filter(program => program.university === university);
  const links = examples.map(program => `<button class="chip" data-action="program" data-id="${program.id}" type="button">${tracks[program.track].name} →</button>`).join('');
  openDialog('university', `<h2 id="dialog-title">${university.name}</h2><p>${regionLabel(university)}</p>
    <p>${sourceLink(university.url, 'Официальный сайт вуза')}</p>
    <h3>Примеры направлений для демонстрации</h3><div class="chips">${links}</div>
    <p>${sourceLink(regions[university.region].source, 'Каталог вузов страны')}</p>`);
}

function facts(program) {
  return [
    ['Язык', program.language],
    ['Стоимость в год', money.format(program.cost)],
    ['Окончание приёма', date.format(new Date(program.deadline))],
    ['Средний балл из 5', decimal.format(program.grade)],
  ];
}

function showProgram(program) {
  const track = tracks[program.track];
  const university = program.university;
  const criteria = [];
  if (mode === 'results' && matchesProfile(program)) {
    if (profile.track) criteria.push('выбранному направлению');
    if (profile.region) criteria.push('географии поиска');
    if (profile.language) criteria.push('языку обучения');
    if (profile.budget) criteria.push('бюджету');
    if (profile.grade) criteria.push('среднему баллу');
  }
  const factsMarkup = facts(program).map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
  const back = detailsBack === 'saved' ? '<button class="button button-quiet" data-action="show-saved">← Избранное</button>'
    : detailsBack === 'university' ? `<button class="button button-quiet" data-action="university" data-id="${university.id}">← К вузу</button>` : '';
  openDialog('program', `${back}<h2 id="dialog-title">${track.name}</h2>
    <p>${university.name} · ${regionLabel(university)}</p>
    <p class="demo-note">Демонстрационная программа. Стоимость, балл и срок подачи условные.</p>
    <dl class="details">${factsMarkup}</dl>
    ${criteria.length ? `<p>Подходит по ${criteria.join(', ')}.</p>` : ''}
    ${saveButton(program.id)} &nbsp; ${sourceLink(university.url, 'Сайт вуза')}`);
}

function showSaved() {
  const rows = [...saved].map(id => {
    const program = programById.get(id);
    const selected = compared.has(id);
    return `<div class="saved-row"><button type="button" class="button button-quiet" data-action="program" data-id="${id}">${tracks[program.track].name} · ${program.university.name}</button>
      <button type="button" class="chip" data-action="mark-compare" data-id="${id}" aria-pressed="${selected}">Сравнить</button>${saveButton(id)}</div>`;
  }).join('');
  openDialog('saved', `<h2 id="dialog-title">Избранное</h2>
    <p>${saved.size ? 'Выбери от двух до трёх программ для сравнения.' : 'Добавь программу кнопкой с сердцем, чтобы вернуться к ней позже.'}</p>
    <div class="saved-list">${rows}</div>
    ${saved.size ? `<button class="button button-primary" data-action="compare" ${compared.size >= 2 ? '' : 'disabled'}>Сравнить выбранные (${compared.size})</button>` : ''}`);
}

function toggleCompare(button) {
  const id = button.dataset.id;
  if (compared.has(id)) compared.delete(id);
  else if (compared.size < 3) compared.add(id);
  else {
    notify('Для сравнения можно выбрать до трёх программ');
    return;
  }
  button.setAttribute('aria-pressed', compared.has(id));
  const submit = dialog.querySelector('[data-action="compare"]');
  submit.disabled = compared.size < 2;
  submit.textContent = `Сравнить выбранные (${compared.size})`;
}

function showComparison() {
  const selected = [...compared].map(id => programById.get(id));
  if (selected.length < 2) return;
  const headings = selected.map(program => `<th scope="col">${tracks[program.track].name}<br>${program.university.name}</th>`).join('');
  const columns = selected.map(program => [['Город', regionLabel(program.university)], ...facts(program)]);
  const rows = columns[0].map(([label], index) => `<tr><th scope="row">${label}</th>${columns.map(column => `<td>${column[index][1]}</td>`).join('')}</tr>`).join('');
  openDialog('compare', `<button class="button button-quiet" data-action="show-saved">← Избранное</button>
    <h2 id="dialog-title">Сравнение программ</h2><p class="demo-note">Для сравнения используются условные данные.</p>
    <div class="table-wrap" tabindex="0" aria-label="Таблица сравнения"><table><thead><tr><th scope="col">Параметр</th>${headings}</tr></thead><tbody>${rows}</tbody></table></div>`);
}

function showSources() {
  const links = Object.values(regions).map(region => `<li>${sourceLink(region.source, region.name)}</li>`).join('');
  openDialog('sources', `<h2 id="dialog-title">Источники каталога</h2>
    <p>Каталоги университетов по странам. Условия приёма и программы проверяй на сайте конкретного вуза.</p><ul>${links}</ul>`);
}

function init() {
  document.querySelector('[data-universities-count]').textContent = universities.length;
  document.querySelector('[data-regions-count]').textContent = Object.keys(regions).length;
  document.querySelector('[data-tracks-count]').textContent = Object.keys(tracks).length;
  Object.entries(tracks).forEach(([id, track]) => form.elements.track.add(new Option(track.name, id)));
  Object.entries(regions).forEach(([id, region]) => form.elements.region.add(new Option(region.name, id)));
  [...new Set(Object.values(regions).flatMap(region => region.langs))].sort((a, b) => a.localeCompare(b, 'ru'))
    .forEach(language => form.elements.language.add(new Option(language, language)));
  const countries = [['', 'Все страны'], ...Object.entries(regions).map(([id, region]) => [id, region.flag + ' ' + region.name])];
  chips.innerHTML = countries.map(([id, name]) => `<button class="chip" type="button" data-action="country" data-country="${id}">${name}</button>`).join('');
  updateSavedCount();
  render();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  profile = Object.fromEntries(new FormData(form));
  selectView('results');
  focusResults();
});
form.addEventListener('reset', () => {
  profile = {};
  selectView('catalog');
});
document.querySelector('#example').addEventListener('click', () => {
  const example = { track: 'I', region: '', language: 'Английский', budget: '1000000', grade: '4.3' };
  Object.entries(example).forEach(([field, value]) => { form.elements[field].value = value; });
  form.requestSubmit();
});
document.querySelector('#back-catalog').addEventListener('click', () => { selectView('catalog'); focusResults(); });
document.querySelector('nav a[href="#catalog"]').addEventListener('click', () => selectView('catalog'));
document.querySelector('.hero a[href="#catalog"]').addEventListener('click', () => selectView('catalog'));
search.addEventListener('input', () => { page = 1; render(); });
dialog.addEventListener('close', () => { dialogView = ''; });
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  switch (action) {
    case 'show-saved': showSaved(); break;
    case 'show-sources': showSources(); break;
    case 'university': showUniversity(universityById.get(id)); break;
    case 'program':
      detailsBack = dialog.open ? dialogView : '';
      showProgram(programById.get(id));
      break;
    case 'save': toggleSaved(id); break;
    case 'mark-compare': toggleCompare(button); break;
    case 'compare': showComparison(); break;
    case 'close': dialog.close(); break;
    case 'country': country = button.dataset.country; selectView('catalog'); break;
    case 'page': page = Number(button.dataset.page); render(); focusResults(); break;
  }
});

init();
