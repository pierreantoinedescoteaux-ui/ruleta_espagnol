import { pauseVoice } from './voice-input.js';

// A nested exercise only contributes preferences while its own gear is open.
const localPanels = new WeakMap();
export function localSettings(owner, build) {
  localPanels.set(owner, build);
}

// These are the same controls as the full Réglages page. Moving the nodes
// keeps their IDs, accessible descriptions, save handlers and audio hooks.
export function setupQuickSettings(st, _persist, { pauseMic, renderSettings, renderHome }) {
  const page = document.getElementById('v-settings');
  const link = document.querySelector('#tabs [data-v=settings]');
  const groups = [...page.querySelectorAll('.prefs')].map(panel => {
    const heading = panel.previousElementSibling;
    const key = panel.querySelector('[data-k=spins]') ? 'practice'
      : panel.querySelector('[data-k=musicVolume]') ? 'audio' : 'voice';
    panel.dataset.group = key;
    return { heading, panel, key };
  });
  const after = groups.at(-1).panel.nextElementSibling;
  const modal = document.createElement('dialog');
  modal.id = 'quick-settings';
  modal.setAttribute('aria-labelledby','quick-title');
  modal.innerHTML = `<header><h2 id="quick-title">Réglages</h2>
    <button type="button" aria-label="Fermer les réglages" autofocus>×</button></header>
    <div class="quick-body"></div>`;
  modal.querySelector('button').onclick = () => modal.close();
  const body = modal.querySelector('.quick-body');
  let highlighted, timer, local;
  function highlight(group) {
    clearTimeout(timer);
    highlighted?.classList.remove('settings-highlight');
    highlighted = group.panel;
    highlighted.classList.add('settings-highlight');
    timer = setTimeout(() => highlighted.classList.remove('settings-highlight'), 2000);
  }

  // Use Sprint's own pause action. Reprendre stays manual, even after Escape.
  function open(owner, key) {
    if (modal.open) return;
    pauseVoice();
    pauseMic();
    window.speechSynthesis?.cancel();
    owner.querySelector('.sprint-bar:not([hidden]) button:last-child:not([hidden])')?.click();
    renderSettings();
    local = localPanels.get(owner)?.();
    if (local) body.append(local);
    const first = groups.find(group => group.key === key);
    for (const group of [first,...groups.filter(g => g !== first)]) {
      body.append(group.heading,group.panel);
    }
    // Voice input checks the last open dialog in document order.
    document.body.append(modal);
    modal.showModal();
    body.scrollTop = 0;
    highlight(first);
  }
  modal.onclose = () => {
    if (modal.open) return;
    window.speechSynthesis?.cancel();
    local?.remove();
    local = null;
    for (const {heading,panel} of groups) after.before(heading,panel);
    modal.remove();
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

  function gear(owner, key) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quick-gear';
    button.title = 'Réglages';
    button.setAttribute('aria-label','Réglages');
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-controls',modal.id);
    button.append(link.querySelector('svg').cloneNode(true));
    button.onclick = () => open(owner,key);
    return button;
  }
  for (const target of ['#v-play .playbar','#v-done']) {
    const host = document.querySelector(target);
    host.append(gear(host,'practice'));
  }

  function attach(dialog) {
    if (dialog === modal || !dialog.open) return;
    const header = dialog.querySelector('header, form[method=dialog]');
    const close = header?.querySelector('button:last-of-type');
    if (!close || header.querySelector('.quick-gear')) return;
    const key = dialog.matches('.sprint') ? 'audio'
      : dialog.matches('#drill, #journey, #course-gate') ? 'practice' : 'voice';
    // Preserve the original close button as the first match in each header.
    close.after(gear(dialog,key));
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
      open(view,'voice');
      return;
    }
    const key = view.id === 'v-town' ? 'audio'
      : view.matches('#v-lexicon,#v-search') ? 'voice' : 'practice';
    function focusGroup() {
      if (page.hidden) return;
      const group = groups.find(g => g.key === key);
      highlight(group);
      if (key === 'practice') window.scrollTo(0,0);
      else group.heading.scrollIntoView({block:'start'});
    }
    if (page.hidden) window.addEventListener('hashchange',focusGroup,{once:true});
    else focusGroup();
  });
}
