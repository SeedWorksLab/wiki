document.documentElement.classList.add('js');
const toggle = document.querySelector('#menu-toggle');
const sidebar = document.querySelector('#sidebar');
toggle?.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(expanded));
  sidebar.classList.toggle('is-open', expanded);
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.closest('input, textarea, [contenteditable]')) {
    event.preventDefault();
    if (document.querySelector('#search-input')) document.querySelector('#search-input').focus();
    else window.location.assign('/search/');
  }
  if (event.key === 'Escape') {
    toggle?.setAttribute('aria-expanded', 'false');
    sidebar?.classList.remove('is-open');
  }
});
const input = document.querySelector('#search-input');
if (input) {
  const status = document.querySelector('#search-status');
  const results = document.querySelector('#search-results');
  let entries;
  const load = fetch('/search-index.json').then(response => {
    if (!response.ok) throw new Error('Search index unavailable');
    return response.json();
  });
  function update() {
    results.replaceChildren();
    const query = input.value.trim().toLowerCase();
    const tokens = query.split(/\s+/).filter(Boolean);
    if (!tokens.length) { status.textContent = 'Enter a term to search.'; return; }
    if (!entries) { status.textContent = 'Loading search…'; return; }
    const matches = entries.map(entry => {
      const text = `${entry.title} ${entry.description} ${entry.text}`.toLowerCase();
      return { entry, score: tokens.every(token => text.includes(token))
        ? tokens.reduce((sum, token) => sum + (entry.title.toLowerCase().includes(token) ? 10 : 1), 0) : 0 };
    }).filter(match => match.score).sort((a, b) => b.score - a.score);
    status.textContent = `${matches.length} matching ${matches.length === 1 ? 'page' : 'pages'}.`;
    for (const { entry } of matches) {
      const card = document.createElement('section');
      card.className = 'search-result';
      const link = document.createElement('a');
      link.href = entry.url;
      link.textContent = `${entry.group} / ${entry.title}`;
      const paragraph = document.createElement('p');
      const position = entry.text.toLowerCase().indexOf(tokens[0]);
      const start = Math.max(0, position - 70);
      paragraph.textContent = `${start ? '…' : ''}${entry.text.slice(start, start + 240)}…`;
      card.append(link, paragraph);
      results.append(card);
    }
  }
  input.addEventListener('input', update);
  load.then(data => { entries = data; update(); }).catch(() => {
    status.textContent = 'Search could not load. Use the page navigation or reload to retry.';
  });
}
