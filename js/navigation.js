(async () => {
  const home = new URL('../', document.currentScript.src);
  const header = document.querySelector('#site-header');
  let source = document;
  if (!header) {
    const fallback = document.createElement('a');
    fallback.href = home;
    fallback.textContent = 'Wade K. Copeland, M.S.';
    const host = document.createElement('header');
    host.id = 'site-header';
    host.append(fallback);
    document.body.prepend(host);
    try {
      const response = await fetch(home);
      if (!response.ok) return;
      source = new DOMParser().parseFromString(await response.text(), 'text/html');
    } catch {
      return;
    }
  }

  const links = [...source.querySelectorAll('#site-header nav a')];
  if (!links.length) return;
  const host = document.querySelector('#site-header');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <link rel="stylesheet" href="${new URL('css/navigation.css', home)}">
    <nav aria-label="Main">
      <button type="button" aria-expanded="false" aria-controls="links">Menu</button>
      <div id="links"></div>
    </nav>`;
  const nav = root.querySelector('nav');
  const button = root.querySelector('button');
  const list = root.querySelector('#links');
  const path = url => url.pathname.replace(/\/(index\.html)?$/, '');
  function markExternal(link) {
    const url = new URL(link.href);
    if (!['http:', 'https:'].includes(url.protocol) ||
        url.origin === home.origin || url.origin === 'https://kingcopeland.com') return;

    link.target = '_blank';
    link.relList.add('noopener');
    link.title = 'Opens in a new tab';
    link.setAttribute('aria-label', link.textContent.trim() + ' (opens in a new tab)');
    link.insertAdjacentHTML('beforeend', `
      <svg aria-hidden="true" width=".8em" height=".8em" viewBox="0 0 16 16"
           fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
        <path d="M3 13L13 3M4 3H13V12"/>
      </svg>`);
  }

  function copyLink(item) {
    const a = document.createElement('a');
    const url = new URL(item.getAttribute('href'), home);
    if (url.origin === 'https://kingcopeland.com') {
      url.protocol = home.protocol;
      url.host = home.host;
    }
    a.href = url;
    a.textContent = item.textContent;
    markExternal(a);
    if (url.origin === home.origin && path(url) === path(location)) {
      a.setAttribute('aria-current', 'page');
    }
    return a;
  }
  nav.prepend(copyLink(links.shift()));
  list.append(...links.map(copyLink));
  document.querySelectorAll('main[data-external-links] a[href]').forEach(markExternal);

  function collapse() {
    button.setAttribute('aria-expanded', 'false');
  }
  button.onclick = () => {
    if (button.getAttribute('aria-expanded') === 'true') collapse();
    else button.setAttribute('aria-expanded', 'true');
  };
  document.addEventListener('click', event => {
    if (!event.composedPath().includes(host)) collapse();
  });
  document.addEventListener('focusin', event => {
    if (event.target !== host) collapse();
  });
  nav.onkeydown = event => {
    if (event.key !== 'Escape') return;
    if (button.offsetWidth) {
      collapse();
      button.focus();
    }
  };
})();
