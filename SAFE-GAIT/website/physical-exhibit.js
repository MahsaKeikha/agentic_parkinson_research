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
  function updateReason() {
    const output = byId('decision');
    output.dataset.state = output.textContent;
    byId('exhibit-control-reason').textContent = reasons[output.textContent];
  }
  presets.addEventListener('click', event => {
    const button = event.target.closest('[data-control-example]');
    if (!button) return;
    const values = examples[button.dataset.controlExample];
    inputs.forEach((input, i) => {
      if (input.type === 'checkbox') input.checked = values[i];
      else input.value = values[i];
    });
    inputs[0].dispatchEvent(new Event('input', {bubbles: true}));
  });
  form.addEventListener('input', updateReason);
  updateReason();
  presets.hidden = false;
})();
