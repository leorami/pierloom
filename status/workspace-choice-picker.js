(() => {
  function enhanceChoice(select) {
    const label = select.labels[0];
    const picker = document.createElement('div');
    const trigger = document.createElement('button');
    const value = document.createElement('span');
    const fieldset = document.createElement('fieldset');
    const legend = document.createElement('legend');
    const choices = document.createElement('div');
    picker.className = 'workspace-choice';
    trigger.type = 'button';
    trigger.id = select.id + 'Trigger';
    trigger.className = 'workspace-choice-trigger';
    value.id = select.id + 'Value';
    label.id = select.id + 'Label';
    fieldset.id = select.id + 'Choices';
    fieldset.className = 'workspace-choice-panel';
    fieldset.hidden = true;
    legend.className = 'workspace-choice-legend';
    legend.textContent = label.textContent;
    trigger.setAttribute('aria-labelledby', label.id + ' ' + value.id);
    trigger.setAttribute('aria-controls', fieldset.id);
    label.htmlFor = trigger.id;
    trigger.append(value);
    fieldset.append(legend, choices);
    picker.append(trigger, fieldset);
    select.after(picker);
    select.hidden = true;

    function setOpen(open) {
      fieldset.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
    }

    function sync() {
      value.textContent = select.selectedOptions[0]?.textContent ?? '';
      trigger.disabled = select.disabled;
      if (select.disabled) setOpen(false);
      for (const radio of choices.querySelectorAll('input')) {
        radio.checked = Number(radio.value) === select.selectedIndex;
      }
    }

    function renderChoices() {
      const fragment = document.createDocumentFragment();
      let group = fragment;
      let previousGroup;
      for (const [index, option] of Array.from(select.options).entries()) {
        const parent = option.parentElement;
        if (parent !== previousGroup) {
          group = fragment;
          if (parent !== select) {
            group = document.createElement('div');
            const name = document.createElement('p');
            name.className = 'workspace-choice-group';
            name.textContent = parent.label;
            group.append(name);
            fragment.append(group);
          }
          previousGroup = parent;
        }
        const row = document.createElement('label');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = fieldset.id;
        radio.value = String(index);
        radio.disabled = option.disabled || (parent !== select && parent.disabled);
        row.className = 'workspace-choice-option';
        row.append(radio, option.textContent);
        group.append(row);
      }
      choices.replaceChildren(fragment);
      sync();
    }

    setOpen(false);
    renderChoices();
    trigger.addEventListener('click', () => {
      if (!fieldset.hidden) {
        setOpen(false);
        return;
      }
      sync();
      setOpen(true);
      const selected = choices.querySelector('input:checked:not(:disabled)');
      (selected || choices.querySelector('input:not(:disabled)'))?.focus();
    });
    choices.addEventListener('change', event => {
      select.selectedIndex = Number(event.target.value);
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    choices.addEventListener('click', event => {
      if (event.target.type !== 'radio' || event.detail === 0) return;
      setOpen(false);
      trigger.focus();
    });
    picker.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || fieldset.hidden) return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      trigger.focus();
    });
    picker.addEventListener('focusout', event => {
      if (event.relatedTarget && !picker.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener('click', event => {
      if (!picker.contains(event.target)) setOpen(false);
    });
    select.addEventListener('change', sync);
    new MutationObserver(renderChoices).observe(select, { childList: true, subtree: true, attributes: true });
    return sync;
  }

  const route = document.getElementById('auditRoute');
  const preset = document.getElementById('routePreset');
  enhanceChoice(route);
  const syncPreset = enhanceChoice(preset);
  document.getElementById('routeModal').addEventListener('pierloom:restore-draft', syncPreset);
})();
