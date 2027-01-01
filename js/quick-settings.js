import { feedbackTools } from './feedback.js';
import { pauseVoice } from './voice-input.js';

// A nested exercise only contributes preferences while its own gear is open.
const localPanels = new WeakMap();
export function localSettings(owner, build) {
  localPanels.set(owner, build);
}

// Use the existing mode selector as the topic's single disclosure. Keep the
// original section and controls so applying or cancelling still returns them.
function exerciseSettings(owner) {
  const panel = localPanels.get(owner)?.();
  if (!panel) return;
  const title = panel.querySelector('h3');
  let drawer = panel.querySelector('.mode-drawer');
  if (!drawer) {
    if (!panel.querySelector('.prefs label:not([hidden]), .flow-profile')) return;
    drawer = document.createElement('details');
    drawer.className = 'mode-drawer';
    drawer.append(document.createElement('summary'));
    panel.prepend(drawer);
  }
  drawer.open = false;
  drawer.querySelector('summary').textContent = 'Exercices · ' + title.textContent;
  title.remove();
  for (const child of [...panel.children]) {
    if (child !== drawer) drawer.append(child);
  }
  return panel;
}

// These are the same controls as the full Réglages page. Moving the nodes
// keeps their IDs, accessible descriptions, save handlers and audio hooks.
export function setupQuickSettings(st, _persist, { pauseMic, renderSettings, renderHome }) {
  const page = document.getElementById('v-settings');
  const link = document.querySelector('#tabs [data-v=settings]');
  // Reuse the device test and its current permission state. Stay in
  // the exercise when settings are opened as a temporary sheet.
  const diagnostics = document.getElementById('voice-diagnostics');
  diagnostics.onclick = () => {
    const device = document.getElementById('device-speech');
    document.getElementById('offline-kit').open = device.open = true;
    const summary = device.querySelector('summary');
    summary.focus({preventScroll:true});
    // The download action is shared with the offline kit, just above the tests.
    const download=document.getElementById('offline-action');
    (download.hidden?summary:download).scrollIntoView({block:'start'});
  };
  const groups = [...page.querySelectorAll('.prefs')].map(panel => {
    const heading = panel.previousElementSibling;
    const key = panel.querySelector('[data-k=spins]') ? 'practice'
      : panel.matches('.learning-options') ? 'learning'
      : panel.querySelector('[data-k=musicVolume]') ? 'audio' : 'voice';
    panel.dataset.group = key;
    const toggle=document.createElement('button');
    toggle.className='pref-toggle';
    toggle.type='button';
    toggle.textContent=heading.textContent;
    panel.id='prefs-'+key;
    toggle.setAttribute('aria-controls',panel.id);
    heading.replaceChildren(toggle);
    function expand(show){
      panel.hidden=!show;
      toggle.setAttribute('aria-expanded',String(show));
    }
    expand(false);
    toggle.onclick=()=>expand(panel.hidden);
    return { heading, panel, key, expand };
  });
  const after = groups.at(-1).panel.nextElementSibling;
  const modal = document.createElement('dialog');
  modal.setAttribute('closedby','any');
  modal.id = 'quick-settings';
  modal.setAttribute('aria-labelledby','quick-title');
  modal.innerHTML = `<header><h2 id="quick-title">Réglages</h2>
    <button type="button" aria-label="Fermer les réglages" autofocus>×</button></header>
    <div class="quick-body"></div>`;
  modal.querySelector('button').onclick = () => modal.close();
  const body = modal.querySelector('.quick-body');
  let local;

  // Use Sprint's own pause action. Reprendre stays manual, even after Escape.
  function open(owner) {
    if (modal.open) return;
    const reports=feedbackTools(owner);
    pauseVoice();
    pauseMic();
    window.speechSynthesis?.cancel();
    owner.querySelector('.sprint-bar:not([hidden]) button:last-child:not([hidden])')?.click();
    renderSettings();
    local = exerciseSettings(owner);
    diagnostics.hidden = true;
    for (const group of groups) {
      for(const nested of group.panel.querySelectorAll('details[open]'))nested.open=false;
      group.previous=!group.panel.hidden;
      group.expand(false);
      body.append(group.heading,group.panel);
      if (group.key === 'practice' && local) body.append(local);
    }
    body.append(reports);
    // Voice input checks the last open dialog in document order.
    document.body.append(modal);
    modal.showModal();
    body.scrollTop = 0;
  }
  modal.onclose = () => {
    if (modal.open) return;
    window.speechSynthesis?.cancel();
    local?.remove();
    body.querySelector('.feedback-tools')?.remove();
    local = null;
    diagnostics.hidden = false;
    for (const {heading,panel,previous,expand} of groups){
      expand(previous);
      after.before(heading,panel);
    }
    modal.remove();
    if(modal.dataset.learningChanged){
      delete modal.dataset.learningChanged;
      for(const dialog of document.querySelectorAll('dialog[open]'))
        dialog.dispatchEvent(new Event('learningchange'));
    }
    // Keep Sprint's local rhythm switch in sync if sound was just toggled.
    const rhythm = document.querySelector('.sprint[open] .sprint-bar button[aria-pressed]');
    if (rhythm) {
      const off = !st.settings.sound || !(window.AudioContext || window.webkitAudioContext);
      if (off !== rhythm.hidden) {
        rhythm.hidden = off;
        rhythm.setAttribute('aria-pressed',String(!off));
      }
    }
    if (!document.getElementById('v-home').hidden) renderHome();
  };

  function gear(owner) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quick-gear';
    button.title = 'Réglages';
    button.setAttribute('aria-label','Réglages');
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-controls',modal.id);
    button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/></svg>';
    button.onclick = () => open(owner);
    return button;
  }
  for (const target of ['#v-play .playbar','#v-done']) {
    const host = document.querySelector(target);
    host.append(gear(host));
  }

  function attach(dialog) {
    if (dialog === modal || !dialog.open) return;
    const header = dialog.querySelector('header, form[method=dialog]');
    const close = header?.querySelector('button:last-of-type');
    if (!close || header.querySelector('.quick-gear')) return;
    // Preserve the original close button as the first match in each header.
    close.classList.add('shell-back');
    if(close.textContent.trim()==='×')close.textContent='‹';
    header.classList.add('practice-header');
    close.after(gear(dialog));
  }
  // Some exercises replace the entire header between prompts (e.g. Café).
  new MutationObserver(records => {
    for (const {target} of records) {
      if (target instanceof HTMLDialogElement) attach(target);
    }
  }).observe(document.body, {subtree:true, childList:true, attributeFilter:['open']});
  document.querySelectorAll('dialog[open]').forEach(attach);

  // Preserve the current venue and its draft. Ordinary pages still link to
  // the full settings screen, including backups and version information.
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const view = document.querySelector('.view:not([hidden])');
    if (view.id === 'v-contexts') {
      event.preventDefault();
      open(view);
      return;
    }
    // The page is an index. Opening a topic is an explicit tap.
    if(!page.hidden)window.scrollTo(0,0);
  });
}
