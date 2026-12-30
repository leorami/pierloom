// Install after each page has attached its own refresh and assistant handlers.
window.addEventListener('DOMContentLoaded', () => {
  const row = document.querySelector('body > .workspace-header > .header-row');
  if (!row) return;
  const page = document.body.dataset.page;
  const name = {status:'Apps', health:'Health', reports:'Reports', settings:'Settings'}[page];
  if (!name) return;
  const actions = row.querySelector('.header-actions');
  let title = row.querySelector('#appsToolbarTitle');
  if (!title) {
    title = document.createElement('span');
    title.setAttribute('role', 'heading');
    title.setAttribute('aria-level', '1');
    const icon = document.querySelector('#workspace-nav [aria-current="page"] svg');
    if (icon) title.append(icon.cloneNode(true));
    title.append(name);
    actions.before(title);
  }
  title.classList.add('workspace-title');
  row.querySelector('#themeToggle').insertAdjacentHTML('beforebegin', `
<div class="canvas-picker" id="canvasPicker">
  <button type="button" class="btn" id="canvasTrigger" aria-label="Canvas appearance, Studio" title="Canvas appearance" aria-expanded="false" aria-controls="canvasOptions">
    <svg class="workspace-icon canvas-palette" aria-hidden="true" focusable="false"><use href="/status/assets/workspace-solar.svg#canvas"></use></svg>
    <strong id="canvasCurrent">Studio</strong><svg class="workspace-icon canvas-chevron" aria-hidden="true" focusable="false"><use href="/status/assets/workspace-solar.svg#expand"></use></svg>
  </button>
  <fieldset id="canvasOptions" hidden>
    <legend class="canvas-legend">Canvas appearance</legend>
    <div class="canvas-choices">
      <label class="canvas-choice"><input type="radio" name="appCanvas" value="studio" checked><span class="canvas-swatch studio" aria-hidden="true"></span>Studio</label>
      <label class="canvas-choice"><input type="radio" name="appCanvas" value="mist"><span class="canvas-swatch mist" aria-hidden="true"></span>Mist</label>
      <label class="canvas-choice"><input type="radio" name="appCanvas" value="linen"><span class="canvas-swatch linen" aria-hidden="true"></span>Linen</label>
      <label class="canvas-choice"><input type="radio" name="appCanvas" value="slate"><span class="canvas-swatch slate" aria-hidden="true"></span>Slate</label>
    </div>
  </fieldset>
</div>
`);
  const profile = document.getElementById('appProfile');
  const sidebar = document.getElementById('appLibrary');
  function alignTitle() {
    const expanded = sidebar?.getBoundingClientRect().width && profile?.getBoundingClientRect().width
      && matchMedia('(min-width:820px)').matches;
    title.style.left = expanded ? (profile.getBoundingClientRect().left - row.getBoundingClientRect().left) + 'px' : '50%';
    title.style.transform = expanded ? 'none' : 'translateX(-50%)';
  }
  const observer = new ResizeObserver(alignTitle);
  for (const element of [row, profile, sidebar]) if (element) observer.observe(element);
  alignTitle();

  const canvasPicker = document.getElementById('canvasPicker');
  const canvasTrigger = document.getElementById('canvasTrigger');
  const canvasOptions = document.getElementById('canvasOptions');
  const canvasChoices = [...canvasOptions.querySelectorAll('input[name="appCanvas"]')];
  function preference(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key,value);
    } catch { /* Controls remain available without persisted preferences. */ }
    return null;
  }
  function setCanvas(value) {
    const choice = canvasChoices.find(option => option.value === value) || canvasChoices[0];
    choice.checked = true;
    const label = choice.labels[0].textContent.trim();
    document.getElementById('canvasCurrent').textContent = label;
    canvasTrigger.setAttribute('aria-label', 'Canvas appearance, ' + label);
    document.body.dataset.appCanvas = choice.value;
  }
  function setCanvasOpen(open, restoreFocus = false) {
    canvasOptions.hidden = !open;
    canvasTrigger.setAttribute('aria-expanded',String(open));
    if (open) canvasOptions.querySelector(':checked').focus({preventScroll:true});
    else if (restoreFocus) canvasTrigger.focus({preventScroll:true});
  }
  setCanvas(preference('pierloom-app-canvas'));
  canvasTrigger.addEventListener('click', () => setCanvasOpen(canvasOptions.hidden));
  canvasOptions.addEventListener('change', event => {
    setCanvas(event.target.value);
    preference('pierloom-app-canvas',event.target.value);
  });
  canvasPicker.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || canvasOptions.hidden) return;
    event.preventDefault();
    setCanvasOpen(false,true);
  });
  canvasPicker.addEventListener('focusout', event => {
    if (!canvasOptions.hidden && event.relatedTarget && !canvasPicker.contains(event.relatedTarget)) setCanvasOpen(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!canvasOptions.hidden && !canvasPicker.contains(event.target)) setCanvasOpen(false);
  });
});
