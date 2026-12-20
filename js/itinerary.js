import { chapters } from './chapters.js';
import { rank } from './store.js';

export function isUnlocked(st, index) {
  return st.xp >= chapters[index].xp || (index > 0 && !!st.badges?.includes(`${index - 1}-2`));
}

export function openJourney(st, start) {
  const dialog = document.getElementById('journey');
  const xp = Number(st.xp) || 0;
  const level = rank(xp);
  const current = chapters.findLastIndex((_, i) => isUnlocked(st, i));
  dialog.setAttribute('aria-labelledby', 'itinerary-title');
  dialog.replaceChildren();
  const header = document.createElement('header');
  header.innerHTML = `
    <div class="scene" data-stop="${current}" aria-hidden="true"></div>
    <button type="button" aria-label="Fermer">×</button>
    <div class="country"><i></i> <span>COLOMBIA · ÉTAPE ${current + 1}/${chapters.length}</span></div>
    <h2 id="itinerary-title">Histoires de voyage</h2>`;
  header.querySelector('button').onclick = () => dialog.close();
  dialog.append(header);

  const route = document.createElement('ol');
  route.className = 'itinerary';
  chapters.forEach(({ name, xp, lessons }, i) => {
    const stop = document.createElement('li');
    const has = j => st.badges?.includes(`${i}-${j}`);
    const number = String(i + 1).padStart(2, '0');
    const label = `<span class="stop-number">${number}</span><strong>${name}</strong>`;
    route.append(stop);
    if (!isUnlocked(st, i)) {
      stop.className = 'locked';
      stop.innerHTML = `${label}<small>${xp} XP</small>`;
      return;
    }

    const group = document.createElement('details');
    group.name = 'stops';
    group.open = i === current;
    const completed = lessons.filter((_, j) => has(j)).length;
    group.innerHTML = `<summary>${label}<small>${has(2) ? 'Défi réussi' : `${completed}/${lessons.length} leçons`}</small></summary>`;
    if (i === current) group.querySelector('summary').setAttribute('aria-current', 'step');
    group.ontoggle = () => {
      if (!group.open) return;
      header.querySelector('.scene').dataset.stop = i;
      header.querySelector('.country span').textContent = `COLOMBIA · ÉTAPE ${i + 1}/${chapters.length}`;
    };
    stop.append(group);

    function action(j, title, subtitle) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = j === 2 ? 'challenge' : 'lesson';
      button.innerHTML = `<span><small>${subtitle}</small><b>${title}</b></span>`;
      if (has(j)) {
        button.classList.add('earned');
        button.querySelector('small').append(j === 2 ? ' · Réussi' : ' · Réussie');
      }
      button.onclick = () => {
        dialog.close();
        start(i, j);
      };
      group.append(button);
    }
    lessons.forEach(({ title, cards }, j) => action(j, title, `Leçon ${j + 1} · ${cards.length} tours`));
    action(2, i === chapters.length - 1 ? 'Défi final' : `Défi · ${name}`, 'Accès direct · 5 tours');
    const rule = document.createElement('p');
    const goal = i === chapters.length - 1 ? 'terminer le voyage' : `rejoindre ${chapters[i + 1].name}`;
    rule.textContent = `Pour ${goal}, choisis « Bon, mais à revoir » ou « Facile » au moins 4 fois sur 5 pendant le défi.`;
    group.append(rule);
  });
  const footer = document.createElement('footer');
  footer.innerHTML = `
    <div><b>${level.name}</b><span>${xp} XP</span></div>
    <div class="bar"><i></i></div>
    <small>${level.next ? `${level.toNext} XP avant ${level.next}` : 'Rang maximum'}</small>`;
  footer.querySelector('i').style.width = `${100 * level.pct}%`;
  dialog.append(route, footer);
  dialog.showModal();
  dialog.scrollTop = 0;
}
