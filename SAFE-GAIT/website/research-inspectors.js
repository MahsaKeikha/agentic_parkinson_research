(() => {
  'use strict';

  document.querySelectorAll('[data-research-deck]').forEach(deck => {
    const panels = [...deck.querySelectorAll(':scope > [data-deck-panel]')];
    const tabs = document.createElement('div');
    tabs.className = 'research-deck-tabs';
    tabs.setAttribute('role', 'tablist');
    const heading = deck.closest('section')?.querySelector('h2');
    if (heading) tabs.setAttribute('aria-label', heading.textContent.trim());

    function select(index) {
      panels.forEach((panel, i) => {
        const active = i === index;
        panel.hidden = !active;
        tabs.children[i].setAttribute('aria-selected', String(active));
        tabs.children[i].tabIndex = active ? 0 : -1;
      });
    }
    panels.forEach((panel, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = panel.id + '-tab';
      button.textContent = panel.dataset.label;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', button.id);
      tabs.append(button);
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        const keys = {ArrowRight: (index + 1) % panels.length, ArrowLeft: (index + panels.length - 1) % panels.length, Home: 0, End: panels.length - 1};
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        select(keys[event.key]);
        tabs.children[keys[event.key]].focus();
      });
    });
    deck.prepend(tabs);
    function revealLinkedPanel() {
      const linked = panels.findIndex(panel => '#' + panel.id === location.hash);
      if (linked >= 0) select(linked);
    }
    select(0);
    revealLinkedPanel();
    window.addEventListener('hashchange', revealLinkedPanel);
  });

  const scenario = document.getElementById('replay-scenario');
  if (scenario) {
    document.querySelectorAll('[data-replay-case]').forEach(control => control.addEventListener('click', () => {
      if (scenario.disabled) return;
      scenario.value = control.dataset.replayCase;
      scenario.dispatchEvent(new Event('change'));
      const slider = document.getElementById('replay-sample');
      slider.value = control.dataset.replayCase === 'nominal' ? 0 : 20;
      slider.dispatchEvent(new Event('input'));
      if (control.tagName === 'BUTTON') slider.focus({preventScroll: true});
    }));
  }

  const query = document.getElementById('evidence-query');
  if (!query) return;
  const status = document.getElementById('evidence-status');
  const records = [...document.querySelectorAll('[data-evidence-status]')];

  function filter() {
    const term = query.value.trim().toLowerCase();
    let visible = 0;
    records.forEach(record => {
      const match = record.textContent.toLowerCase().includes(term) &&
        (!status.value || record.dataset.evidenceStatus === status.value);
      record.hidden = !match;
      if (match) visible++;
    });
    document.getElementById('evidence-count').textContent = visible
      ? visible + ' of ' + records.length + ' records shown'
      : 'No matching records. Try a different search or reset the filters.';
  }
  query.addEventListener('input', filter);
  status.addEventListener('change', filter);
  document.getElementById('evidence-clear').addEventListener('click', () => {
    query.value = '';
    status.value = '';
    filter();
    query.focus();
  });
  function revealRecord() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('details.experiment-record')) target.open = true;
  }
  records.forEach(record => record.querySelector('a').addEventListener('click', event => {
    const target = document.getElementById(event.currentTarget.hash.slice(1));
    if (target?.matches('details.experiment-record')) target.open = true;
  }));
  window.addEventListener('hashchange', revealRecord);
  revealRecord();
  filter();
})();
