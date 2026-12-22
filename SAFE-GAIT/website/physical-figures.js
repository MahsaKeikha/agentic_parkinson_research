(() => {
  const dialog = document.querySelector('.literature-viewer');
  const expanded = document.getElementById('literature-expanded');
  const original = document.getElementById('literature-original');
  document.querySelectorAll('.literature-console article > a').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    const image = link.querySelector('img');
    link.setAttribute('aria-label', 'Enlarge figure: ' + image.alt);
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      expanded.src = image.src;
      expanded.alt = image.alt;
      original.href = link.href;
      dialog.showModal();
    });
  });

  const presets = document.querySelector('.assurance-presets');
  const cases = {clear: [.5, 2, false], close: [1.25, 1.8, false], fault: [.5, 2, true]};
  const speed = document.getElementById('closing');
  const distance = document.getElementById('distance');
  const fault = document.getElementById('estop');
  presets.addEventListener('click', event => {
    const button = event.target.closest('[data-envelope]');
    if (!button) return;
    [speed.value, distance.value, fault.checked] = cases[button.dataset.envelope];
    speed.dispatchEvent(new Event('input', {bubbles: true}));
  });
  presets.hidden = false;
})();
