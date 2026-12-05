(() => {
  const root = document.getElementById('methods');
  const stages = root.querySelector('.method-stages');
  const tabs = [...stages.querySelectorAll('button')];
  stages.setAttribute('role', 'tablist');
  function selectTab(index, focus = false) {
    tabs.forEach((tab, position) => {
      const active = position === index;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.hidden = !active;
    });
    if (focus) tabs[index].focus();
  }
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    document.getElementById(tab.getAttribute('aria-controls')).setAttribute('role', 'tabpanel');
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', (event) => {
      const next = { ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (typeof next !== 'number') return;
      event.preventDefault();
      selectTab(next, true);
    });
  });
  selectTab(0);

  const reference = [[14, 28], [45, 56], [76, 86]];
  const alerts = [[20, 27], [60, 67], [91, 98]];
  const tolerance = document.getElementById('method-tolerance');
  function audit() {
    const extension = Number(tolerance.value) * 10;
    const owner = new Map();
    function assign(refIndex, visited) {
      const [start, end] = reference[refIndex];
      return alerts.some(([alertStart, alertEnd], index) => {
        if (visited.has(index) || alertEnd <= start - extension || alertStart >= end + extension) return false;
        visited.add(index);
        if (owner.has(index) && !assign(owner.get(index), visited)) return false;
        owner.set(index, refIndex);
        return true;
      });
    }
    reference.forEach((_, index) => assign(index, new Set()));
    root.querySelectorAll('[data-alert]').forEach((bar) => {
      const index = Number(bar.dataset.alert);
      const matched = owner.has(index);
      bar.dataset.match = matched ? 'matched' : 'unmatched';
      bar.title = matched ? 'Matches R' + (owner.get(index) + 1) : 'Unmatched alert';
      bar.setAttribute('aria-label', 'A' + (index + 1) + ': ' + bar.title);
    });
    const pairs = [...owner].sort(([a], [b]) => a - b)
      .map(([alert, ref]) => 'A' + (alert + 1) + ' ↔ R' + (ref + 1));
    document.getElementById('method-pairs').textContent = pairs.length ? pairs.join(' · ') : 'No matched pairs';
    document.getElementById('method-matched').textContent = owner.size;
    document.getElementById('method-missed').textContent = reference.length - owner.size;
    document.getElementById('method-unmatched').textContent = alerts.length - owner.size;
  }
  tolerance.addEventListener('change', audit);
  audit();
})();
