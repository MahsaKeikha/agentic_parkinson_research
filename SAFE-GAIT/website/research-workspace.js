(() => {
  const map = document.querySelector('.workspace-map');
  const routes = [...map.querySelectorAll('.workspace-routes a')];
  const preview = map.querySelector('.workspace-preview');
  const image = preview.querySelector('img');
  const title = preview.querySelector('strong');
  const description = preview.querySelector('p');
  const open = preview.querySelector('.workspace-open');
  const buttons = routes.map(link => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = link.textContent;
    link.replaceWith(button);
    return button;
  });

  function select(index) {
    const route = routes[index];
    image.src = route.dataset.image;
    title.textContent = route.textContent;
    description.textContent = route.dataset.description;
    open.href = route.getAttribute('href');
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function selectHash() {
    const index = routes.findIndex(route => route.hash === location.hash);
    if (index >= 0) select(index);
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  window.addEventListener('hashchange', selectHash);
  select(0);
  selectHash();
  preview.hidden = false;
})();
