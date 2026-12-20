export const names = { fr: 'français', es: 'espagnol', en: 'anglais' };

export function directions(items) {
  const available = Object.keys(names).filter(lang =>
    items.every(item => item[lang]) && new Set(items.map(item => item[lang])).size === items.length);
  return available.flatMap(from => available.filter(to => to !== from).map(to => [from, to]));
}

// Keep the original sense attached to every quiz card for examples and bookmarks.
export function translateQuiz(group, from, to) {
  return {
    title: group.title, from, to,
    items: group.items.map(source => ({
      ...source, source, fr: source[from], es: source[to],
    })),
  };
}
