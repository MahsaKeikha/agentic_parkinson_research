(() => {
  const demos = {
    reference: {
      score: [.22, .38, .71, .83, .66, .48, .35, .25],
      quality: [.95, .92, .94, .91, .91, .90, .92, .96]
    },
    shift: {
      score: [.28, .55, .78, .89, .75, .59, .41, .31],
      quality: [.88, .76, .58, .42, .49, .63, .74, .81]
    },
    dropout: {
      score: [.32, .48, null, null, .69, .73, .39, .29],
      quality: [.91, .87, null, null, .51, .76, .85, .87]
    }
  };
  const get = id => document.getElementById(id);
  const slider = get('signal-window');
  const play = get('signal-play');
  const presets = [...get('signal-presets').querySelectorAll('button')];
  const bars = Array.from({length: 8}, (_, index) => {
    const bar = document.createElement('button');
    bar.type = 'button';
    const marker = document.createElement('span');
    marker.textContent = String(index + 1).padStart(2, '0');
    bar.append(marker);
    bar.addEventListener('click', () => {
      pause();
      slider.value = index;
      render();
    });
    get('signal-bars').append(bar);
    return bar;
  });

  let active = 'reference';
  let playback = null;
  function pause() {
    clearInterval(playback);
    playback = null;
    play.textContent = 'Play replay';
  }

  function render() {
    const {score, quality} = demos[active];
    const index = Number(slider.value);
    const sample = quality[index];
    const confidence = score[index];
    const held = sample === null || sample < .70;
    get('signal-window-number').value = (index + 1) + ' / ' + bars.length;
    get('signal-score').textContent = confidence === null ? 'No signal' : confidence.toFixed(2);
    get('signal-quality').textContent = sample === null ? 'Missing' : sample.toFixed(2);
    get('signal-decision').textContent = held ? 'Abstain' : confidence >= .60 ? 'Alert candidate' : 'Below alert threshold';
    get('signal-explanation').textContent = sample === null ? 'This window has no input. The gate withholds a decision.'
      : held ? 'The illustrative quality score is below the gate. Even a high score does not produce an alert candidate.'
      : confidence >= .60 ? 'The input passed quality checks and the score reached the illustrative threshold.'
      : 'The input passed quality checks, but the illustrative score stayed below the threshold.';
    bars.forEach((bar, i) => {
      bar.style.setProperty('--score', (score[i] ?? .035) * 100 + '%');
      bar.dataset.state = quality[i] === null || quality[i] < .70 ? 'held' : score[i] >= .60 ? 'candidate' : 'below';
      bar.setAttribute('aria-pressed', String(i === index));
      bar.setAttribute('aria-label', 'Inspect window ' + (i + 1) + ', ' + (score[i] === null ? 'missing signal' : 'score ' + score[i].toFixed(2)));
    });
  }

  presets.forEach(button => button.addEventListener('click', () => {
    pause();
    active = button.dataset.signal;
    presets.forEach(preset => preset.setAttribute('aria-pressed', String(preset === button)));
    render();
  }));
  slider.addEventListener('input', () => {
    pause();
    render();
  });
  play.addEventListener('click', () => {
    if (playback) {
      pause();
      return;
    }
    if (Number(slider.value) === bars.length - 1) slider.value = 0;
    render();
    play.textContent = 'Pause replay';
    playback = setInterval(() => {
      slider.value = Number(slider.value) + 1;
      render();
      if (Number(slider.value) === bars.length - 1) pause();
    }, 800);
  });
  render();
})();
