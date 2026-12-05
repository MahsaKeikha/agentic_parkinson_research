(() => {
  const get = (id) => document.getElementById(id);
  const scenario = get('replay-scenario');
  const slider = get('replay-sample');
  const play = get('replay-play');
  const canvas = get('replay-chart');
  const chart = canvas.getContext('2d');
  const states = ['STOP', 'ABSTAIN', 'OBSERVE', 'OFFER_CUE'];
  const colors = { STOP: '#ff9e94', ABSTAIN: '#f2c379', OBSERVE: '#9bb5d2', OFFER_CUE: '#87bfff' };
  let scenarios;
  let timer;

  function stopPlayback() {
    window.clearInterval(timer);
    timer = undefined;
    play.textContent = 'Play trace';
  }

  function render() {
    const { trace } = scenarios[scenario.value];
    const sample = trace[Number(slider.value)];
    get('replay-time').value = sample.t.toFixed(1) + ' s';
    get('replay-state').textContent = sample.state;
    get('replay-state').style.color = colors[sample.state];
    get('replay-reason').textContent = sample.reason;

    if (!chart) return;
    const width = Math.max(300, canvas.clientWidth);
    const height = 245;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    chart.scale(ratio, ratio);
    const x = (t) => 78 + t * (width - 98) / trace.at(-1).t;
    const y = (state) => 35 + states.indexOf(state) * 52;

    if (scenario.value !== 'nominal') {
      chart.fillStyle = '#b576272f';
      chart.fillRect(x(2), 12, x(4) - x(2), 198);
    }
    chart.font = '11px ' + getComputedStyle(canvas).fontFamily;
    chart.lineWidth = 1;
    for (const state of states) {
      chart.fillStyle = colors[state];
      chart.fillText(state, 5, y(state) + 4);
      chart.strokeStyle = '#344457';
      chart.beginPath();
      chart.moveTo(x(0), y(state));
      chart.lineTo(x(10), y(state));
      chart.stroke();
    }
    chart.fillStyle = '#a5b6ca';
    for (const t of [0, 2, 4, 6, 8, 10]) chart.fillText(t + 's', x(t) - 8, 230);
    chart.lineWidth = 2;
    trace.forEach((frame, index) => {
      const next = trace[index + 1] || frame;
      chart.strokeStyle = colors[frame.state];
      chart.beginPath();
      chart.moveTo(x(frame.t), y(frame.state));
      chart.lineTo(x(next.t), y(frame.state));
      chart.lineTo(x(next.t), y(next.state));
      chart.stroke();
    });
    chart.strokeStyle = '#f1f7ff';
    chart.lineWidth = 1;
    chart.beginPath();
    chart.moveTo(x(sample.t), 12);
    chart.lineTo(x(sample.t), 205);
    chart.stroke();
    chart.fillStyle = '#f1f7ff';
    chart.beginPath();
    chart.arc(x(sample.t), y(sample.state), 4, 0, Math.PI * 2);
    chart.fill();
  }

  fetch('assets/supervisor-replay.json').then((response) => {
    if (!response.ok) throw new Error('Failed to load replay data');
    return response.json();
  }).then((data) => {
    scenarios = data.scenarios;
    [scenario, slider, play].forEach((control) => { control.disabled = false; });
    scenario.addEventListener('change', () => {
      stopPlayback();
      slider.value = '0';
      render();
    });
    slider.addEventListener('input', () => {
      stopPlayback();
      render();
    });
    play.addEventListener('click', () => {
      if (timer !== undefined) {
        stopPlayback();
        return;
      }
      if (slider.value === slider.max) slider.value = '0';
      play.textContent = 'Pause trace';
      render();
      timer = window.setInterval(() => {
        slider.stepUp();
        render();
        if (slider.value === slider.max) stopPlayback();
      }, data.step_seconds * 1000);
    });
    window.addEventListener('resize', render);
    render();
  }).catch(() => {
    get('replay-state').textContent = 'Unavailable';
    const error = get('replay-error');
    error.textContent = 'The replay could not load. The source and generated data are linked below.';
    error.hidden = false;
  });
})();
