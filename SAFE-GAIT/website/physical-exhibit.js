(() => {
  const byId = id => document.getElementById(id);
  const scenario = byId('replay-scenario');
  const scenes = {
    nominal: ['motion-lab', 'Follow the recorded baseline to see how the supervisor handles a candidate cue.'],
    emergency: ['actuator', 'Inspect the stop latch at fault onset and after the fault clears.'],
    stale: ['imu', 'Inspect how old observations affect the supervisor state.'],
    occlusion: ['sensing', 'Follow the transition when observations become unavailable.'],
    approach: ['mobile-system', 'Inspect the point where modeled separation falls below the constraint.'],
    uncertain: ['evidence-calibration', 'Inspect whether the estimated state has enough support to consider cueing.'],
    withdraw_consent: ['control-board', 'Inspect what the system records when cue permission is withdrawn.']
  };
  scenario.addEventListener('change', () => {
    const [image, note] = scenes[scenario.value];
    byId('exhibit-scene').src = 'assets/' + image + '.webp';
    byId('exhibit-scene-title').textContent = scenario.selectedOptions[0].textContent;
    byId('exhibit-scene-note').textContent = note;
  });

  const form = document.querySelector('#supervisor-lab .lab');
  const presets = document.querySelector('.exhibit-presets');
  const examples = {
    candidate: [.05, .9, .1, 2, false, true],
    uncertain: [.05, .9, .35, 2, false, true],
    stale: [.4, .9, .1, 2, false, true],
    declined: [.05, .9, .1, 2, false, false]
  };
  const inputs = [...form.querySelectorAll('input')];
  const reasons = {
    STOP: 'A protective limit, fault, or invalid input blocks progression.',
    ABSTAIN: 'Uncertainty exceeds the illustrative limit.',
    OBSERVE: 'Consent or the minimum candidate score is missing.',
    OFFER_CUE: 'The synthetic inputs meet the example cue-request conditions.'
  };
  function decide([age, probability, uncertainty, separation, fault, consent]) {
    if (![age, probability, uncertainty, separation].every(Number.isFinite) ||
        fault || age < 0 || age > .2 || separation < 1 ||
        probability < 0 || probability > 1 || uncertainty < 0 || uncertainty > 1) return 'STOP';
    if (uncertainty > .2) return 'ABSTAIN';
    return consent && probability >= .8 ? 'OFFER_CUE' : 'OBSERVE';
  }

  function updateLab() {
    const state = decide(inputs.map(input => input.type === 'checkbox' ? input.checked : input.valueAsNumber));
    const output = byId('decision');
    output.textContent = state;
    output.dataset.state = state;
    byId('exhibit-control-reason').textContent = reasons[state];
  }

  function loadLab(values) {
    inputs.forEach((input, i) => {
      if (input.type === 'checkbox') input.checked = values[i];
      else input.value = values[i];
    });
    updateLab();
  }

  presets.addEventListener('click', event => {
    const button = event.target.closest('[data-control-example]');
    if (button) loadLab(examples[button.dataset.controlExample]);
  });
  form.addEventListener('input', updateLab);
  updateLab();
  presets.hidden = false;

  // Match the six-factor enumeration in physical-ai/supervisor.py.
  const levels = [[0, .3], [.1, .9], [.1, .5], [.5, 2], [false, true], [false, true]];
  const cases = levels.reduce((rows, pair) => rows.flatMap(row => pair.map(value => [...row, value])), [[]])
    .map((values, i) => ({ id: i + 1, values, outcome: decide(values) }));
  const select = byId('matrix-case');
  const matrix = byId('outcome-matrix');
  const cells = cases.map(test => {
    const cell = document.createElement('span');
    cell.dataset.state = test.outcome;
    byId('matrix-cells').append(cell);
    return cell;
  });
  const filters = [...matrix.querySelectorAll('[data-outcome]')];

  function inspect() {
    const test = cases[Number(select.value) - 1];
    const [age, probability, uncertainty, separation, fault, consent] = test.values;
    byId('matrix-inputs').textContent =
      `Age ${age} s · Probability ${probability} · Uncertainty ${uncertainty} · Separation ${separation} m · Fault ${fault ? 'on' : 'off'} · Consent ${consent ? 'yes' : 'no'}`;
    cells.forEach((cell, i) => cell.classList.toggle('matrix-selected', cases[i] === test));
  }

  function filter(button) {
    const target = button.dataset.outcome;
    const matches = test => target === 'all' || target === test.outcome;
    filters.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
    cells.forEach((cell, i) => cell.classList.toggle('matrix-dim', !matches(cases[i])));
    select.replaceChildren(...cases.filter(matches).map(test =>
      new Option(`Case ${String(test.id).padStart(2, '0')} · ${test.outcome.replace('_', ' ')}`, test.id)));
    inspect();
  }

  filters.forEach(button => button.addEventListener('click', () => filter(button)));
  select.addEventListener('change', inspect);
  byId('matrix-load').addEventListener('click', () => {
    loadLab(cases[Number(select.value) - 1].values);
    byId('decision').focus();
  });
  byId('decision').tabIndex = -1;
  filter(filters[0]);
  matrix.hidden = false;
})();
