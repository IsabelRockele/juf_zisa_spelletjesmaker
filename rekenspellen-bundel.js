// Bewaar de keuzes per werkblad. Het origineel blijft staan tot de wijziging lukt.
const games = {
  doolhof: generateDoolhof, inuit: generateInUit, rekenpad: () => generateRekenpad(false),
  rooster: generateRooster, springpad: generateSpringpad
};
const outputArea = document.getElementById('print-output');
const previewArea = document.getElementById('preview-area');
const gamePanel = name => document.getElementById('panel-' + name);
const gameFields = name => [...gamePanel(name).querySelectorAll('input,select,textarea')];
const addButton = name => gamePanel(name).querySelector('[id^="btn-voeg-"]');
let editingSheet = null;

function readGame(name) {
  const values = gameFields(name).map(field => ({
    id:field.id, value:field.value, checked:field.checked
  }));
  let configs;
  if (name === 'rooster') {
    saveRoosterConfigsFromDOM();
    configs = structuredClone(roosterConfigs);
  } else if (name === 'springpad') {
    saveSpConfigsFromDOM();
    configs = structuredClone(spConfigs);
  }
  return {name, values, configs};
}

function restoreGame({name, values, configs}) {
  function setField(field, saved) {
    if (!field) return;
    if (field.type === 'checkbox' || field.type === 'radio') field.checked = saved.checked;
    else field.value = saved.value;
  }
  // Eerst de velden die bepalen welke keuzelijsten aangemaakt worden.
  for (const saved of values) if (saved.id) setField(document.getElementById(saved.id), saved);
  if (name === 'doolhof') {
    document.getElementById('soort-grid').replaceChildren();
    updateUI();
    document.getElementById('d-opdracht').dispatchEvent(new Event('change'));
  } else if (name === 'inuit') {
    updateIUType();
    buildMachineConfig();
  } else if (name === 'rekenpad') {
    updateRPUI();
    updateRPHint();
  } else if (name === 'rooster') {
    document.getElementById('ro-configs').replaceChildren();
    roosterConfigs = structuredClone(configs);
    renderRoosterConfigs();
  } else if (name === 'springpad') {
    document.getElementById('sp-configs').replaceChildren();
    spConfigs = structuredClone(configs);
    renderSpringpadConfigs();
  }
  const fields = gameFields(name);
  values.forEach((saved,i) => setField(saved.id ? document.getElementById(saved.id) : fields[i], saved));
}

function switchTab(name, btn) {
  if (editingSheet && name !== editingSheet.name) finishEdit();
  document.querySelectorAll('.tabs .tab').forEach(t => t.classList.toggle('active', t === btn));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p === gamePanel(name)));
}

function finishEdit() {
  if (!editingSheet) return;
  const {name, sheet, previous, cancel} = editingSheet;
  editingSheet = null;
  sheet.classList.remove('rs-editing');
  cancel.remove();
  addButton(name).textContent = '＋ Voeg toe aan bundel';
  if (name === 'doolhof') document.getElementById('d-aantal').disabled = false;
  restoreGame(previous);
}

function editGame(sheet, settings) {
  finishEdit();
  const {name} = settings;
  const panel = gamePanel(name);
  document.querySelectorAll('.tabs .tab')[Object.keys(games).indexOf(name)].click();
  const previous = readGame(name);
  restoreGame(settings);
  if (name === 'doolhof') {
    const count = document.getElementById('d-aantal');
    count.value = '1';
    count.disabled = true;
  }
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'rs-cancel';
  cancel.textContent = 'Annuleren';
  cancel.onclick = finishEdit;
  editingSheet = {name, sheet, previous, cancel};
  sheet.classList.add('rs-editing');
  const save = addButton(name);
  save.before(cancel);
  save.textContent = 'Wijzigingen toepassen';
  const fields = panel.querySelector('.zt-play-fields');
  if (fields) fields.scrollTop = 0;
  panel.scrollIntoView({block:'nearest'});
}

function prepareGame(sheet, settings) {
  const tools = document.createElement('div');
  tools.className = 'rs-tools no-print';
  for (const label of ['Aanpassen','Verwijderen']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = label === 'Aanpassen' ? () => editGame(sheet, settings) : () => {
      if (editingSheet?.sheet === sheet) finishEdit();
      sheet.remove();
      updatePageCounter();
    };
    tools.append(button);
  }
  sheet.prepend(tools);
}

function addPreviewToBundel() {
  const name = document.querySelector('.panel.active').id.slice(6);
  const settings = readGame(name);
  previewArea.replaceChildren();
  games[name]();
  const sheets = [...previewArea.querySelectorAll('.worksheet')];
  const error = gamePanel(name).querySelector('.err');
  if (!sheets.length || error?.offsetHeight) {
    previewArea.replaceChildren();
    if (error?.offsetHeight) error.scrollIntoView({block:'nearest'});
    return;
  }
  for (const sheet of sheets) prepareGame(sheet,settings);
  if (editingSheet) {
    const original = editingSheet.sheet;
    const title = '.ws-naam-datum + div > span';
    const oldTitle = original.querySelector(title);
    const newTitle = sheets[0].querySelector(title);
    if (oldTitle && newTitle) newTitle.textContent = oldTitle.textContent;
    original.replaceWith(...sheets);
    finishEdit();
  } else outputArea.append(...sheets);
  updatePageCounter();
  const pane = outputArea.closest('.zt-play-pages');
  if (pane) pane.scrollTop += sheets[0].getBoundingClientRect().top - pane.getBoundingClientRect().top - 14;
}

function updatePageCounter() {
  const sheets = outputArea.querySelectorAll('.worksheet');
  document.getElementById('page-counter').textContent = sheets.length + (sheets.length === 1 ? ' werkblad' : ' werkbladen');
  sheets.forEach((sheet,i) => {
    const row = sheet.querySelector('.ws-naam-datum');
    if (row) row.style.display = i === 0 ? 'flex' : 'none';
  });
}

function clearAll() {
  finishEdit();
  outputArea.replaceChildren();
  previewArea.replaceChildren();
  updatePageCounter();
}
