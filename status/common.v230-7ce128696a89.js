(function(){
  function initTheme(){
    try{
      const stored = localStorage.getItem('dtpTheme');
      const theme = stored || 'dark';
      document.documentElement.setAttribute('data-theme', theme==='light'?'light':'dark');
      const t = document.getElementById('themeToggle');
      if (t){
        t.innerHTML = theme === 'light' ? '<i data-lucide="moon" stroke-width="2.5" style="width:18px;height:18px"></i>' : '<i data-lucide="sun" stroke-width="2.5" style="width:18px;height:18px"></i>';
        if (window.lucide) lucide.createIcons();
      }
    }catch{}
  }
  function toggleTheme(){
    const cur = document.documentElement.getAttribute('data-theme')==='light'?'light':'dark';
    const next = cur==='light'?'dark':'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('dtpTheme', next);
    const t = document.getElementById('themeToggle') || document.getElementById('themeToggleFallback');
    if (t){
      t.innerHTML = next === 'light' ? '<i data-lucide="moon" stroke-width="2.5" style="width:18px;height:18px"></i>' : '<i data-lucide="sun" stroke-width="2.5" style="width:18px;height:18px"></i>';
      if (window.lucide) lucide.createIcons();
    }
  }
  function initView(){
    try{
      const stored = localStorage.getItem('dtpView');
      const view = stored || 'comfortable';
      document.body.setAttribute('data-view', view);
      const v = document.getElementById('viewToggle');
      if (v){
        v.innerHTML = view === 'compact' ? '<i data-lucide="layout-grid" stroke-width="2.5" style="width:18px;height:18px"></i>' : '<i data-lucide="layout-list" stroke-width="2.5" style="width:18px;height:18px"></i>';
        v.title = view==='compact' ? 'Switch to Comfortable View' : 'Switch to Compact View';
        if (window.lucide) lucide.createIcons();
      }
    }catch{}
  }
  function toggleView(){
    const cur = document.body.getAttribute('data-view')==='compact'?'compact':'comfortable';
    const next = cur==='compact'?'comfortable':'compact';
    document.body.setAttribute('data-view', next);
    localStorage.setItem('dtpView', next);
    const v = document.getElementById('viewToggle');
    if (v){
      v.innerHTML = next === 'compact' ? '<i data-lucide="layout-grid" stroke-width="2.5" style="width:18px;height:18px"></i>' : '<i data-lucide="layout-list" stroke-width="2.5" style="width:18px;height:18px"></i>';
      v.title = next==='compact' ? 'Switch to Comfortable View' : 'Switch to Compact View';
      if (window.lucide) lucide.createIcons();
    }
  }
  function buildHeader(active){
    const items = [
      ['status', '/status', 'Applications'],
      ['health', '/health', 'Health'],
      ['reports', '/reports', 'Reports'],
      ['dashboard', '/dashboard/', 'Routes & configuration'],
    ];
    const links = items.map(function(item){
      const current = active === item[0] ? ' aria-current="page"' : '';
      const activeClass = active === item[0] ? ' active' : '';
      return '<a class="tab btn' + activeClass + '" href="' + item[1] + '"' + current + '>' + item[2] + '</a>';
    }).join('');
    const header = document.createElement('header');
    header.innerHTML = (
      '<div class="header-row">'+
      '  <h1>'+
      '    <img class="header-logo" src="/status/assets/logo.svg" alt="Pierloom logo"/>'+
      '    <span class="brand">pierloom</span>'+
      '  </h1>'+
      '  <div class="header-actions">'+
      '    <button type="button" class="action btn workspace-menu" aria-controls="workspace-nav" aria-expanded="false">Menu</button>'+
      '    <nav class="header-nav" id="workspace-nav" aria-label="Workspace">'+links+'</nav>'+
      '    <span class="divider" aria-hidden="true"></span>'+
      '    <div class="header-tools">'+
      '      <button class="action btn" id="reloadConfigs" title="Reload configurations"><i data-lucide="refresh-cw" stroke-width="2.5" style="width:18px;height:18px"></i></button>'+
      '      <button class="action btn" id="viewToggle" title="Toggle view density" aria-label="Toggle view density"><i data-lucide="layout-list" stroke-width="2.5" style="width:18px;height:18px"></i></button>'+
      '      <button class="action btn" id="themeToggle" title="Toggle theme" aria-label="Toggle theme"><i data-lucide="moon" stroke-width="2.5" style="width:18px;height:18px"></i></button>'+
      '      <button class="action btn" id="calliopeOpen" title="Toggle Calliope" aria-label="Toggle Calliope" aria-pressed="false"><img src="/status/assets/calliope_heart_stethoscope.svg" alt="Calliope" style="width:16px;height:16px;vertical-align:middle;"></button>'+
      '      <span id="aiTab" class="tag" style="display:none;cursor:pointer" title="Open Calliope">Calliope</span>'+
      '    </div>'+
      '  </div>'+
      '</div>'+
      '<span id="headerRefreshStatus" class="header-refresh-status" role="status" aria-live="polite"></span>'
    );
    return header;
  }
  function syncWorkspaceNav(header){
    const menu = header.querySelector('.workspace-menu');
    const nav = header.querySelector('#workspace-nav');
    const compact = window.matchMedia('(max-width: 899px)');
    function apply(){
      if (!compact.matches){
        menu.hidden = true;
        nav.hidden = false;
        return;
      }
      menu.hidden = false;
      if (menu.getAttribute('aria-expanded') !== 'true') nav.hidden = true;
    }
    menu.addEventListener('click', function(){
      const open = nav.hidden;
      nav.hidden = !open;
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    if (typeof compact.addEventListener === 'function') compact.addEventListener('change', apply);
    apply();
  }
  let headerRefreshHandler = null;
  let headerRefreshButton = null;
  let headerRefreshBusy = false;
  function registerHeaderRefresh(options){
    headerRefreshHandler = options || null;
    bindHeaderRefresh();
  }
  function bindHeaderRefresh(){
    const btn = document.querySelector('body > header #reloadConfigs');
    if (!btn) return;
    if (!headerRefreshHandler || typeof headerRefreshHandler.run !== 'function'){
      btn.hidden = true;
      btn.disabled = true;
      btn.setAttribute('aria-hidden', 'true');
      return;
    }
    btn.hidden = false;
    btn.removeAttribute('aria-hidden');
    if (!headerRefreshBusy) btn.disabled = false;
    const label = String(headerRefreshHandler.label || 'Refresh');
    btn.title = label;
    btn.setAttribute('aria-label', label);
    if (headerRefreshButton !== btn){
      headerRefreshButton = btn;
      btn.addEventListener('click', onHeaderRefresh);
    }
  }
  function onHeaderRefresh(event){
    const btn = event.currentTarget;
    if (!headerRefreshHandler || headerRefreshBusy || btn.disabled) return;
    headerRefreshBusy = true;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    const status = document.getElementById('headerRefreshStatus');
    if (status){
      status.textContent = '';
      status.classList.remove('is-error');
    }
    let hold = false;
    Promise.resolve()
      .then(() => headerRefreshHandler.run(status))
      .then((result) => { hold = !!(result && result.hold); })
      .catch(() => {
        if (status && !String(status.textContent || '').trim()){
          status.textContent = 'Could not re-read. Nothing was changed.';
          status.classList.add('is-error');
        }
      })
      .finally(() => {
        headerRefreshBusy = false;
        if (hold) return;
        btn.disabled = false;
        btn.removeAttribute('aria-busy');
      });
  }
  function attachHeader(active){
    if (!document.querySelector('link[data-dtp-shared-style]')){
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.setAttribute('data-dtp-shared-style', 'v230');
      l.href = '/status/common.v230-65eada66dcec.css';
      document.head.appendChild(l);
    }
    const h = buildHeader(active);
    const first = document.body.firstElementChild;
    // If page provided a hidden header placeholder, replace it; otherwise prepend
    const pageHeader = document.querySelector('body > header');
    if (pageHeader){ pageHeader.replaceWith(h); } else if (first && first.tagName.toLowerCase()==='header'){ first.replaceWith(h); } else { document.body.prepend(h); }
    // annotate page for CSS tweaks
    try{ document.body.setAttribute('data-page', String(active||'')); }catch{}
    const themeBtn = h.querySelector('#themeToggle') || h.querySelector('#themeToggleFallback');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    const viewBtn = h.querySelector('#viewToggle');
    if (viewBtn) viewBtn.addEventListener('click', toggleView);
    // Always wire Calliope header controls
    const calliopeBtn = h.querySelector('#calliopeOpen');
    if (calliopeBtn){ calliopeBtn.addEventListener('click', ()=> openCalliopeWithContext()); }
    // No Self‑Check button in header to keep headers consistent across pages
    const aiTab = h.querySelector('#aiTab');
    if (aiTab){ aiTab.addEventListener('click', ()=>{ try{ openCalliopeWithContext(); }catch{} }); }
    initTheme();
    initView();
    try{ if (window.lucide) lucide.createIcons(); }catch{}
    syncWorkspaceNav(h);
    bindHeaderRefresh();
  }

  /**
   * Behaviour shared by every Calliope drawer: a composer that grows with the
   * message, tools behind one button, starter questions and a way back to the
   * latest reply. Sending, clearing and checking stay with their own handlers.
   */
  function bindChatShell(drawer){
    if (!drawer || !drawer.dataset || drawer.dataset.chatShell) return;
    const pick = (id) => drawer.querySelector('#' + id);
    const box = pick('aiQuery'), chat = pick('aiChat'), send = pick('aiSendBtn');
    const toggle = pick('aiToolsBtn'), menu = pick('aiToolsMenu');
    if (!box || !chat || !send || !toggle || !menu) return;
    drawer.dataset.chatShell = '1';
    const consent = pick('aiLocalModelConsent'), chip = pick('aiModeChip');
    const empty = pick('aiEmpty'), latest = pick('aiLatest');

    const grow = () => {
      box.style.height = (window.matchMedia('(max-width:899px)').matches ? '44px' : '40px');
      if (box.value) box.style.height = Math.min(132, box.scrollHeight) + 'px';
      send.dataset.empty = String(!box.value.trim());
    };
    const atEnd = () => chat.scrollHeight - chat.clientHeight - chat.scrollTop < 72;
    const sync = () => {
      if (empty) empty.hidden = !!chat.querySelector('.bubble');
      if (chip && consent) chip.hidden = !consent.checked;
      if (latest) latest.hidden = atEnd();
      grow();
    };
    const setMenu = (open, refocus) => {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      // The drawer clips its content, so the menu never grows past the space above the composer.
      if (open) menu.style.maxHeight = Math.max(160, (menu.parentElement.offsetTop || 0) - 4) + 'px';
      if (open) menu.querySelector('#aiHealBtn')?.focus();
      else if (refocus) toggle.focus();
    };

    box.addEventListener('input', grow);
    send.addEventListener('click', () => setTimeout(sync, 0));
    box.addEventListener('keydown', (event) => { if (event.key === 'Enter') setTimeout(sync, 0); });
    toggle.addEventListener('click', () => setMenu(menu.hidden));
    menu.addEventListener('click', (event) => {
      const action = event.target.closest('button');
      if (!action) return;
      // Copy confirms on its own label, so leave it in view for a moment.
      if (action.id === 'aiCopyBtn') setTimeout(() => setMenu(false), 900);
      else { setMenu(false); if (action.id !== 'aiClearBtn') box.focus(); }
    });
    drawer.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || menu.hidden) return;
      event.preventDefault();
      event.stopPropagation();
      setMenu(false, true);
    });
    document.addEventListener('pointerdown', (event) => {
      if (!menu.hidden && !menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
    }, true);
    menu.addEventListener('focusout', (event) => {
      const next = event.relatedTarget;
      if (next && !menu.contains(next) && next !== toggle) setMenu(false);
    });
    consent?.addEventListener('change', sync);
    chip?.addEventListener('click', () => { consent.checked = false; sync(); box.focus(); });
    empty?.addEventListener('click', (event) => {
      const suggestion = event.target.closest('.ai-suggest');
      if (!suggestion) return;
      box.value = suggestion.textContent;
      send.click();
      sync();
    });
    chat.addEventListener('scroll', () => { if (latest) latest.hidden = atEnd(); }, { passive: true });
    latest?.addEventListener('click', () => {
      chat.scrollTo({ top: chat.scrollHeight });
      latest.hidden = true;
      box.focus({ preventScroll: true });
    });
    if (typeof MutationObserver === 'function') new MutationObserver(sync).observe(chat, { childList: true });
    sync();
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('DOMContentLoaded', () => bindChatShell(document.getElementById('aiDrawer')));
  }

  function attachCalliope(){
    if (document.getElementById('aiDrawer')) return; // avoid duplicating drawer
    const drawer = document.createElement('div');
    drawer.id='aiDrawer'; drawer.className='ai-drawer collapsed';
    drawer.innerHTML = (
      '<div class="ai-header">'+
      '  <h2><span class="icon-steth-header" aria-hidden="true"><img src="/status/assets/calliope_heart_stethoscope.svg" alt="Calliope" style="width:20px;height:20px;vertical-align:middle;margin-right:8px;"></span>Calliope</h2>'+
      '  <div class="ai-meta">'+
      '    <span class="ai-healing-history" id="aiHealingHistory"><span class="ai-healing-history-label">Recent activity</span></span>'+
      '    <span class="ai-healing-status" id="aiHealingStatus"><span class="pulse"></span><span class="ai-healing-status-label" id="aiHealingStatusLabel">Local-only</span><span class="ai-healing-count" style="display:none" id="aiHealingCount"></span></span>'+
      '  </div>'+
      '</div>'+
      '<div class="ai-content">'+
      '  <div id="aiChat" class="ai-chat"></div>'+
      '  <div class="ai-input">'+
      '    <button type="button" class="ai-latest" id="aiLatest" hidden>↓ Latest</button>'+
      '    <div class="ai-empty" id="aiEmpty" role="group" aria-label="Suggested questions">'+
      '      <button type="button" class="ai-suggest">Check my routes</button>'+
      '      <button type="button" class="ai-suggest">Any route conflicts?</button>'+
      '      <button type="button" class="ai-suggest">What have you learned?</button>'+
      '    </div>'+
      '    <button type="button" class="ai-mode-chip" id="aiModeChip" aria-label="Local AI is on for this question. Turn it off" hidden>Local AI for this question <span aria-hidden="true">×</span></button>'+
      '    <div class="ai-composer">'+
      '      <button type="button" class="ai-tools-btn" id="aiToolsBtn" title="Calliope tools" aria-label="Calliope tools" aria-expanded="false" aria-controls="aiToolsMenu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" width="20" height="20"><path d="M12 5v14M5 12h14"></path></svg></button>'+
      '      <textarea id="aiQuery" rows="1" aria-label="Message Calliope" placeholder="Message Calliope"></textarea>'+
      '      <button type="button" class="ai-send-btn" id="aiSendBtn" title="Send" aria-label="Send">'+
      '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"></path><path d="M22 2L15 22L11 13L2 9L22 2Z"></path></svg>'+
      '      </button>'+
      '    </div>'+
      '    <div class="ai-menu" id="aiToolsMenu" hidden>'+
      '      <div class="ai-actions">'+
      '        <button class="btn tab" id="aiHealBtn" data-role="selfcheck" title="Self‑Check" aria-label="Self‑Check">Self‑Check</button>'+
      '        <button class="btn tab" id="aiRedirectHealBtn" data-role="reviewed-redirect-heal" title="Apply owner-reviewed Next.js /_next/ redirect fix" aria-label="Apply reviewed redirect heal">Fix /_next/ loop</button>'+
      '        <div class="ai-consent">'+
      '          <label class="ai-consent-choice" for="aiLocalModelConsent">'+
      '            <input type="checkbox" id="aiLocalModelConsent" aria-describedby="aiLocalModelDisclosure">'+
      '            Use local AI for this question (read-only)'+
      '          </label>'+
      '          <details class="ai-consent-note">'+
      '            <summary>What gets sent?</summary>'+
      '            <p id="aiLocalModelDisclosure">This question, limited same-session context, and selected local evidence are sent to the local model configured on this proxy host. That is local processing, not zero transfer, and it cannot heal.</p>'+
      '          </details>'+
      '        </div>'+
      '        <button class="btn tab" id="aiCopyBtn" title="Copy conversation to clipboard">Copy</button>'+
      '        <button class="btn tab" id="aiClearBtn" title="Clear locally saved messages in this browser only; server chat history is unchanged">Clear view</button>'+
      '        <button class="btn tab" id="aiStopBtn" style="display:none" title="Stop current operation">⏹ Stop</button>'+
      '        <button class="btn tab ai-ask-programmatic" id="aiAskBtn" type="button" tabindex="-1" aria-hidden="true">Ask</button>'+
      '      </div>'+
      '    </div>'+
      '  </div>'+
      '</div>'
    );
    drawer.inert = true;
    drawer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(drawer);
    if (!window.__dtpDrawerEscape){
      window.__dtpDrawerEscape = true;
      document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        const current = document.getElementById('aiDrawer');
        if (!current || current.classList.contains('collapsed')) return;
        openCalliopeWithContext();
      });
    }
    // legacy tab is suppressed; rely on header button
    // Chat persistence helpers
    const LS_KEY = 'dtpCalliopeChat';
    // Independent shared-page controller: one pending Ask, one view epoch.
    let sharedViewEpoch = 0;
    const safe = (s)=> String(s||'').replace(/[<>&]/g, m=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[m]));
    const sessionAttribution = new Map();
    function calliopeAskBody(query, requested){
      const body = {query: query};
      if (requested === true) body.readOnlyModelConsent = true;
      return body;
    }
    function calliopeAttribution(result, requested){
      let label = 'Unavailable';
      if (result && result.httpOk !== false && result.ok !== false){
        if (result.mode === 'local_model_readonly' && result.usedAI === true) label = 'Local AI (read-only)';
        else if (result.mode === 'local_route_report') {
          label = 'Scan evidence';
          if (typeof result.scanGeneratedAt === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(result.scanGeneratedAt)) {
            label += ' (last scan ' + result.scanGeneratedAt + (result.scanStale === true ? ', stale' : '') + ')';
          }
        }
        else if (result.mode === 'local_observation_limits' || result.mode === 'local_reviewed_heal_explain') label = 'Explanation';
        else if (result.mode === 'local_documentation') label = 'Documentation';
        else if (result.mode === 'local_route_doctor') label = 'Checked just now';
      }
      if (requested === true && label !== 'Local AI (read-only)') label += ' — local AI was not used';
      return label;
    }
    // Approve and Undo controls live for this page visit only; the node is kept
    // so a re-render cannot reset an applied or declined fix.
    const sessionActions = new Map();
    function rememberAssistant(content, attribution, result){
      const messages = loadChat();
      const ts = Date.now();
      messages.push({role:'assistant', content: content, ts: ts});
      if (attribution) sessionAttribution.set(ts, attribution);
      const actions = result && window.CalliopeActions && window.CalliopeActions.node(result);
      if (actions) sessionActions.set(ts, actions);
      saveChat(messages);
      renderChat();
    }

    function loadChat(){ try{ const j = JSON.parse(localStorage.getItem(LS_KEY)||'[]'); return Array.isArray(j)? j : []; }catch{ return []; } }
    function saveChat(arr){ try{ localStorage.setItem(LS_KEY, JSON.stringify(arr.slice(-200))); }catch{} }
    function renderChat(){
      const c = loadChat();
      const chat = document.getElementById('aiChat');
      chat.innerHTML = c.map(m=>{
        const who = m.role==='user' ? '👤 You' : '🩺 Calliope';
        const stamp = m.role==='assistant' && Number.isFinite(m.ts) ? ` data-ts="${Number(m.ts)}"` : '';
        return `<div class="bubble ${m.role}"${stamp}><div class="bubble-title">${who}</div><div class="bubble-content ai-pre">${safe(m.content)}</div></div>`;
      }).join('');
      chat.querySelectorAll('.bubble.assistant').forEach((bubble) => {
        const note = sessionAttribution.get(Number(bubble.dataset.ts));
        if (!note) return;
        const el = document.createElement('div');
        el.className = 'ai-attribution';
        el.textContent = note;
        bubble.appendChild(el);
      });
      chat.querySelectorAll('.bubble.assistant').forEach((bubble) => {
        const actions = sessionActions.get(Number(bubble.dataset.ts));
        if (actions) bubble.appendChild(actions);
      });
      // A reply opens at its first line; your own message stays at the bottom.
      const latest = chat.lastElementChild;
      chat.scrollTop = latest && latest.classList.contains('assistant') ?
        Math.max(0, latest.offsetTop - 6) : chat.scrollHeight;
    }
    // Render existing local history without generating an unsolicited assistant message.
    renderChat();
    
    // Progress polling for background operations
    let progressPoller = null;
    let lastSeenThoughtId = null;
    
    function startProgressPolling(){
      if (progressPoller) return; // Already polling
      progressPoller = setInterval(async () => {
        try {
          const r = await fetch('/devproxy/api/ai/thoughts', { cache: 'no-cache' });
          if (!r.ok) return;
          const data = await r.json();
          const events = (data && data.events) || [];
          
          // Process new events
          for (const ev of events) {
            const evId = ev.id || ev.ts;
            if (lastSeenThoughtId && evId <= lastSeenThoughtId) continue;
            lastSeenThoughtId = evId;
            
            const msg = (ev && ev.message) ? String(ev.message) : '';
            const details = ev.details || {};
            
            // Update thinking bubble status
            const thinkingBubble = document.querySelector('#aiChat .bubble.assistant.thinking .bubble-content');
            if (thinkingBubble && msg !== 'status') {
              // Map status to user-friendly text
              if (details.chip) {
                const statusMap = {
                  'Auditing': 'Auditing...',
                  'Healing': 'Healing...',
                  'Coding': 'Writing fixes...',
                  'Happy': 'Done!'
                };
                thinkingBubble.textContent = statusMap[details.chip] || details.chip;
              } else if (msg && msg.length < 100) {
                thinkingBubble.textContent = msg;
              }
            }
          }
        } catch (e) {
          console.error('Progress polling error:', e);
        }
      }, 800);
    }
    
    function stopProgressPolling(){
      if (progressPoller) {
        clearInterval(progressPoller);
        progressPoller = null;
      }
    }
    
    const ask = drawer.querySelector('#aiAskBtn');
    let sharedAskInFlight = false;
    let sharedAskController = null;

    async function submitQuery(){
      // Disallow a second network request while the first is unsettled;
      // retain any newly typed input rather than silently duplicating it.
      if (sharedAskInFlight) return;
      const textarea = document.getElementById('aiQuery');
      const q = (textarea && textarea.value || '').trim();
      if (!q) return;

      const consentBox = document.getElementById('aiLocalModelConsent');
      const requested = !!(consentBox && consentBox.checked);
      if (consentBox) consentBox.checked = false;
      sharedAskInFlight = true;
      const controller = new AbortController();
      sharedAskController = controller;
      const requestEpoch = sharedViewEpoch;
      const startTime = Date.now();
      const askBtn = document.getElementById('aiAskBtn');
      const stopBtn = document.getElementById('aiStopBtn');
      const chat = document.getElementById('aiChat');
      const thinkingBubble = document.createElement('div');
      thinkingBubble.className = 'bubble assistant thinking';
      thinkingBubble.innerHTML = '<div class="bubble-title">🩺 Calliope</div><div class="bubble-content thinking-dots">thinking<span class="dot">.</span><span class="dot">.</span><span class="dot">.</span></div>';

      const hist = loadChat();
      hist.push({ role:'user', content:q, ts:startTime });
      saveChat(hist);
      renderChat();
      if (textarea) textarea.value = '';
      if (chat){
        chat.appendChild(thinkingBubble);
        chat.scrollTop = chat.scrollHeight;
      }
      const sendBtn = document.getElementById('aiSendBtn');
      if (askBtn){askBtn.disabled=true;askBtn.textContent='Thinking…';}
      if (sendBtn) sendBtn.disabled=true;
      // A server-verified Stop implementation does not exist in secure mode.
      if (stopBtn) stopBtn.style.display='none';

      try{
        const response = await fetch(window.DTP.config.apiPath('ai/ask'), {
          method:'POST', credentials:'include',
          headers:{'content-type':'application/json'},
          body:JSON.stringify(calliopeAskBody(q, requested)),
          signal:controller.signal
        });
        const result = await response.json().catch(()=>null);
        if (requestEpoch!==sharedViewEpoch || controller.signal.aborted) return;
        if (!response.ok || !result || result.ok===false){
          throw Error('Local Ask unavailable (HTTP '+response.status+'). No action was taken.');
        }
        let answer = result && typeof result.answer==='string' ? result.answer.trim() : '';

        // The secure local-doc backend answers synchronously. Legacy accepted
        // jobs may return later, so poll *only after* explicit acceptance.
        // Never race the immediate reply with a history-poll assistant bubble.
        if (result.accepted===true){
          startProgressPolling();
          let confirmed = false;
          for (let attempt=0; attempt<20; attempt++){
            await new Promise(resolve=>setTimeout(resolve,1000));
            if (requestEpoch!==sharedViewEpoch || controller.signal.aborted) return;
            try{
              const resp = await fetch('/devproxy/api/ai/chat-history',{
                method:'GET',credentials:'include',cache:'no-cache',
                signal:controller.signal
              });
              if (!resp.ok) continue;
              const data = await resp.json().catch(()=>null);
              const messages = data && Array.isArray(data.messages) ? data.messages : [];
              const latest = messages[messages.length-1];
              if (latest && latest.role==='assistant' &&
                  Date.parse(latest.ts)>startTime &&
                  typeof latest.content==='string' && latest.content.trim()){
                answer=latest.content;
                confirmed=true;
                break;
              }
            }catch(e){
              if (controller.signal.aborted) return;
            }
          }
          if (!confirmed){
            answer='No verified background reply arrived in this view. Server work was not confirmed stopped.';
          }
        }
        if (requestEpoch!==sharedViewEpoch || controller.signal.aborted) return;
        rememberAssistant(
          answer||'No verified local answer was available. No action was taken.',
          calliopeAttribution(Object.assign({httpOk: response.ok}, result||{}), requested),
          result
        );
      }catch(e){
        if (requestEpoch!==sharedViewEpoch || controller.signal.aborted) return;
        rememberAssistant(
          'Local Ask could not be completed. '+String(e.message||'No changes were made.'),
          calliopeAttribution({httpOk:false}, requested)
        );
      }finally{
        try{thinkingBubble.remove();}catch{}
        stopProgressPolling();
        if (sharedAskController===controller){
          sharedAskInFlight=false;
          sharedAskController=null;
          if (askBtn){askBtn.disabled=false;askBtn.textContent='Ask';}
          if (sendBtn) sendBtn.disabled=false;
        }
      }
    }
    if (ask) ask.addEventListener('click', submitQuery);
    const sendBtnEl = drawer.querySelector('#aiSendBtn');
    if (sendBtnEl) sendBtnEl.addEventListener('click', submitQuery);
    const textareaEvt = drawer.querySelector('#aiQuery');
    if (textareaEvt){
      textareaEvt.addEventListener('keydown', ev=>{
        if(ev.key==='Enter' && !ev.shiftKey && !ev.isComposing){ev.preventDefault();submitQuery();}
      });
    }

    // Legacy ai/cancel only acknowledges a flag for the older healing loop.
    // In secure read-only mode it cannot stop Ask/HEAD and must never claim success.
    // Do not expose a fake Stop action; the status-page Clear view has its own abort.
    const stopBtn = drawer.querySelector('#aiStopBtn');
    if (stopBtn) stopBtn.style.display = 'none';

    const clearBtn = drawer.querySelector('#aiClearBtn');
    clearBtn.addEventListener('click', async ()=>{ 
      const confirmed = await window.DTP.showDialog({
        type: 'confirm',
        title: 'Clear local messages',
        message: 'Clear Calliope messages saved in this browser only? Server chat history is not deleted.'
      });
      if (confirmed){
        // Clear invalidates both pending Ask and Self-Check terminal responses.
        // Aborting the browser wait is not proof that server work was stopped.
        sharedViewEpoch++;
        if (sharedAskController) sharedAskController.abort();
        try{ localStorage.removeItem(LS_KEY); }catch{}
        sessionAttribution.clear();
        sessionActions.clear();
        renderChat();
      } 
    });
    const copyBtn = drawer.querySelector('#aiCopyBtn');
    if (copyBtn){ copyBtn.addEventListener('click', ()=>{ try{ const c = JSON.parse(localStorage.getItem(LS_KEY)||'[]'); navigator.clipboard.writeText(c.map(m=>`[${m.role}] ${m.content}`).join('\n')); copyBtn.textContent='Copied'; setTimeout(()=> copyBtn.textContent='Copy', 1200); }catch{} }); }
    const healBtn = drawer.querySelector('#aiHealBtn');
    let sharedSelfCheckInFlight = false;
    if (healBtn){
      healBtn.addEventListener('click', async ()=>{
        if (sharedSelfCheckInFlight) return;
        sharedSelfCheckInFlight = true;
        const requestEpoch = sharedViewEpoch;
        healBtn.disabled = true;
        healBtn.textContent = 'Checking…';
        let reply = 'Local HTTP observation unavailable. No repair was attempted.';
        let checked = null;
        try{
          const response = await fetch('/devproxy/api/ai/self-check?http=1',{
            method:'POST',credentials:'include',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({heal:false})
          });
          const data = await response.json().catch(()=>null);
          if (data && (data.healingPerformed===true || data.routeModified===true)){
            reply='Unexpected action flags were returned. Observation unverified; no repair is claimed.';
          } else if (response.ok && data && data.ok===true && typeof data.answer==='string') {
            checked = data;
            reply = data.answer;
          } else if (response.ok && data && data.ok===true &&
                     data.code==='SELF_CHECK_INVENTORY_AND_HTTP_OBSERVATION' &&
                     data.httpScan && data.httpScan.code==='READONLY_HTTP_SCAN_EVIDENCE_ONLY'){
            const observed = Number(data.httpScan.observed)||0;
            const green = Number(data.httpScan.httpGreen)||0;
            const notGreen = Number(data.httpScan.httpNotGreen)||0;
            const skipped = Number(data.httpScan.skipped)||0;
            reply='Local-only HTTP HEAD observation: '+observed+' routes checked; '+
              green+' returned 2xx and '+notGreen+' were not green or unavailable.'+
              (skipped?' '+skipped+' routes were not probed.':'')+
              ' Browser behavior is not verified; no repairs were attempted.';
          } else if (response.status===401 || response.status===403){
            reply='Sign in to Pierloom before running the local observation. No repairs were attempted.';
          } else {
            reply='Local HTTP observation unavailable. Health is unverified; no repairs were attempted.';
          }
        }catch(_error){
          reply='Could not reach the local observation. Health remains unverified; no repairs were attempted.';
        }finally{
          sharedSelfCheckInFlight=false;
          healBtn.disabled=false;
          healBtn.textContent='Self-Check';
          if (requestEpoch===sharedViewEpoch){
            rememberAssistant(reply, checked ? 'Checked just now' : null, checked);
          }
        }
      });
    }
    const redirectHealBtn = drawer.querySelector('#aiRedirectHealBtn');
    if (redirectHealBtn){ redirectHealBtn.addEventListener('click', async ()=>{
      const route=(window.prompt('Route slug for reviewed Next.js /_next/ redirect heal (e.g. lyra)','lyra')||'').trim();
      if(!route)return;
      const appName=route.endsWith('.conf')?route:route+'.conf';
      const h0=loadChat();
      h0.push({role:'assistant',content:`Proposing owner-reviewed redirect repair for ${appName} (one-use review ticket)…`,ts:Date.now()});
      saveChat(h0);renderChat();
      try{
        const p=await fetch('/devproxy/api/apps/propose-nextjs-redirect-heal',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({appName,route})});
        const pj=await p.json().catch(()=>({}));
        if(!p.ok||!pj.ok||!pj.beforeSha256||!pj.afterSha256||!pj.reviewTicket){
          const h1=loadChat();h1.push({role:'assistant',content:`Propose failed: ${pj.error||pj.status||('HTTP '+p.status)}. No ticket issued; no changes applied.`,ts:Date.now()});saveChat(h1);renderChat();return;
        }
        // Keep ticket only in this closure — never localStorage/chat/analytics.
        const reviewTicket=pj.reviewTicket;
        const ok=window.confirm(`Apply reviewed Next.js redirect fix?\n\napp: ${pj.appName}\nroute: ${pj.route}\nbefore: ${pj.beforeSha256.slice(0,12)}…\nafter: ${pj.afterSha256.slice(0,12)}…\nchange: ${pj.changeType||'KNOWN_NEXTJS_UPSTREAM_PREFIX_REPAIR'}\n\nServer issued a one-use review ticket (expires ~${Math.round((pj.expiresInMs||120000)/1000)}s).\nThis proves propose+apply from your signed-in session — not cryptographic proof that a human clicked Confirm.\nCAS editApp + HMAC only. liveAttested stays false until disposable browser proof.`);
        if(!ok){const hC=loadChat();hC.push({role:'assistant',content:'Owner declined apply. Ticket unused; no mutation.',ts:Date.now()});saveChat(hC);renderChat();return;}
        const a=await fetch('/devproxy/api/apps/apply-reviewed-nextjs-redirect',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({appName:pj.appName,route:pj.route,beforeSha256:pj.beforeSha256,afterSha256:pj.afterSha256,reviewTicket})});
        const aj=await a.json().catch(()=>({}));
        const h2=loadChat();
        if(!a.ok||aj.ok!==true){h2.push({role:'assistant',content:`Apply failed: ${aj.code||aj.error||('HTTP '+a.status)}. healingPerformed=${aj.healingPerformed===true}. Replay of the same ticket is rejected.`,ts:Date.now()});}
        else {h2.push({role:'assistant',content:`Owner-reviewed repair APPLIED (${aj.code}). ticket=${aj.reviewTicketStatus||'CONSUMED'}. CAS=${aj.casEnforced===true}. healingPerformed=${aj.healingPerformed===true} (browser/nginx proof still required). liveAttested=${aj.liveAttested===true}.`,ts:Date.now()});}
        saveChat(h2);renderChat();
      }catch(e){const h3=loadChat();h3.push({role:'assistant',content:`Redirect heal error: ${e.message}`,ts:Date.now()});saveChat(h3);renderChat();}
    }); }
    bindChatShell(drawer);

    // Restore Calliope state from localStorage
    try {
      const wasOpen = localStorage.getItem('dtpCalliopeOpen') === 'true';
      if (wasOpen) {
        setTimeout(() => {
          const drawer = document.getElementById('aiDrawer');
          if (drawer && drawer.classList.contains('collapsed')) {
            drawer.classList.remove('collapsed');
            drawer.inert = false;
            drawer.removeAttribute('aria-hidden');
            document.body.classList.add('ai-open');
            // Update button states
            const btns = document.querySelectorAll('#calliopeOpen, #aiSelfCheckGlobal');
            btns.forEach((btn) => {
              btn.classList.add('active');
              btn.setAttribute('aria-pressed', 'true');
              btn.setAttribute('title', 'Close Calliope');
            });
            // Trigger positioning
            setTimeout(() => {
              const recalcEvent = new CustomEvent('calliope-recalc');
              window.dispatchEvent(recalcEvent);
            }, 50);
          }
        }, 100);
      }
    } catch {}
    
    // Compute drawer top/height based on visible header and standard gap
    // Ensure equal gaps above and below, and align with content sections
    try{
      function recalc(){
        // Find the visible header (not the hidden one)
        const headers = document.querySelectorAll('header');
        let header = null;
        for (const h of headers) {
          const style = getComputedStyle(h);
          if (style.display !== 'none' && style.visibility !== 'hidden') {
            header = h;
            break;
          }
        }
        const gap = 16; // standard gap - equal above and below
        const h = (header && header.offsetHeight) ? header.offsetHeight : 72;
        const top = h + gap;
        drawer.style.top = top + 'px';
      }
      // Initial calc and on resize
      recalc();
      window.addEventListener('resize', recalc);
      window.addEventListener('calliope-recalc', recalc);
    }catch{}
  }

  function openCalliopeWithContext(){
    try{
      // Only attach if drawer doesn't exist
      if (!document.getElementById('aiDrawer')) {
        attachCalliope();
      }
      const drawer = document.getElementById('aiDrawer');
      if (!drawer) return;
      const isCollapsed = drawer.classList.contains('collapsed');
      if (isCollapsed){
        // Opening drawer
        drawer.classList.remove('collapsed');
        drawer.inert = false;
        drawer.removeAttribute('aria-hidden');
        document.body.classList.add('ai-open');
        window.dispatchEvent(new CustomEvent('calliope-recalc'));
        const query = document.getElementById('aiQuery');
        if (query) query.focus();
        // Save state
        try { localStorage.setItem('dtpCalliopeOpen', 'true'); } catch {}
      } else {
        // Closing drawer
        drawer.classList.add('collapsed');
        drawer.inert = true;
        drawer.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('ai-open');
        const opener = document.querySelector('body > header #calliopeOpen');
        if (opener) opener.focus();
        // Save state
        try { localStorage.setItem('dtpCalliopeOpen', 'false'); } catch {}
      }
      // Reflect state on any header toggle buttons present (after DOM updates)
      setTimeout(() => {
        const currentDrawer = document.getElementById('aiDrawer');
        if (!currentDrawer) return;
        const btns = document.querySelectorAll('#calliopeOpen, #aiSelfCheckGlobal');
        const nowOpen = !currentDrawer.classList.contains('collapsed');
        btns.forEach((btn)=>{
          btn.classList.toggle('active', nowOpen);
          btn.setAttribute('aria-pressed', String(nowOpen));
          btn.setAttribute('title', nowOpen ? 'Close Calliope' : 'Open Calliope');
        });
      }, 50);
    }catch{}
  }

  function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      container.setAttribute('role', 'region');
      container.setAttribute('aria-label', 'Notifications');
      document.body.appendChild(container);
    }
    const tone = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'info';
    const labels = { success: 'Success', error: 'Error', warning: 'Warning', info: 'Notice' };
    const toast = document.createElement('div');
    toast.className = 'toast ' + tone;
    const copy = document.createElement('div');
    copy.className = 'toast-copy';
    copy.setAttribute('role', tone === 'error' ? 'alert' : 'status');
    copy.setAttribute('aria-atomic', 'true');
    const heading = document.createElement('strong');
    heading.className = 'toast-heading';
    const detail = document.createElement('span');
    detail.className = 'toast-message';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'toast-dismiss';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '\u00d7';
    heading.textContent = labels[tone];
    detail.textContent = message == null ? '' : String(message);
    copy.append(heading, detail);
    toast.append(copy, close);
    container.appendChild(toast);
    let timer;
    let hovered = false;
    let previousFocus;
    const pause = () => clearTimeout(timer);
    const dismiss = () => {
      pause();
      const restore = toast.contains(document.activeElement);
      toast.remove();
      if (restore && previousFocus && previousFocus.isConnected) previousFocus.focus();
    };
    const resume = () => {
      pause();
      if (toast.isConnected && tone !== 'error' && !hovered && !toast.contains(document.activeElement)) {
        timer = setTimeout(dismiss, 6000);
      }
    };
    toast.addEventListener('pointerenter', () => { hovered = true; pause(); });
    toast.addEventListener('pointerleave', () => { hovered = false; resume(); });
    toast.addEventListener('focusin', event => {
      if (!toast.contains(event.relatedTarget)) previousFocus = event.relatedTarget;
      pause();
    });
    toast.addEventListener('focusout', () => setTimeout(resume, 0));
    close.addEventListener('click', dismiss);
    resume();
  }

  let dialogSequence = 0;
  function showDialog(options = {}) {
    return new Promise((resolve) => {
      const previousFocus = document.activeElement;
      const overlay = document.createElement('div');
      overlay.className = 'dialog-overlay';
      const modal = document.createElement('div');
      modal.className = 'dialog-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      const id = 'dtp-dialog-' + (++dialogSequence);
      const title = document.createElement('h2');
      title.id = id + '-title';
      title.textContent = options.title || 'Confirm';
      modal.setAttribute('aria-labelledby', title.id);
      modal.appendChild(title);
      const msg = document.createElement('p');
      msg.id = id + '-message';
      msg.textContent = options.message || '';
      if (msg.textContent) modal.setAttribute('aria-describedby', msg.id);
      modal.appendChild(msg);
      const footer = document.createElement('div');
      footer.className = 'dialog-footer';
      const isConfirm = options.type === 'confirm';
      let cancelBtn;
      const okBtn = document.createElement('button');
      const isTopmost = () => Array.from(document.querySelectorAll('.dialog-overlay')).at(-1) === overlay;
      const initialFocus = () => (cancelBtn || okBtn).focus();
      let closed = false;
      function finish(value) {
        if (closed) return;
        closed = true;
        document.removeEventListener('keydown', onKey, true);
        document.removeEventListener('focusin', onFocus, true);
        const wasTopmost = isTopmost();
        overlay.remove();
        if (wasTopmost && previousFocus && previousFocus.isConnected) previousFocus.focus();
        resolve(value);
      }
      function onKey(event) {
        if (!isTopmost()) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          finish(!isConfirm);
        } else if (event.key === 'Tab') {
          const first = cancelBtn || okBtn;
          const last = okBtn;
          const active = document.activeElement;
          if (!modal.contains(active) || (event.shiftKey ? active === first : active === last)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          }
        }
      }
      function onFocus(event) {
        if (isTopmost() && !modal.contains(event.target)) initialFocus();
      }
      if (isConfirm) {
        cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'dialog-btn-cancel';
        cancelBtn.textContent = options.cancelText || 'Cancel';
        cancelBtn.onclick = () => finish(false);
        footer.appendChild(cancelBtn);
      }
      okBtn.type = 'button';
      okBtn.className = 'dialog-btn-ok';
      okBtn.textContent = options.okText || 'OK';
      okBtn.onclick = () => finish(true);
      footer.appendChild(okBtn);
      modal.appendChild(footer);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);
      document.addEventListener('keydown', onKey, true);
      document.addEventListener('focusin', onFocus, true);
      initialFocus();
    });
  }

  function showPrompt(options = {}) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'dialog-overlay';
      
      const modal = document.createElement('div');
      modal.className = 'dialog-modal';
      
      const title = document.createElement('h2');
      title.textContent = options.title || 'Prompt';
      modal.appendChild(title);
      
      const msg = document.createElement('p');
      msg.textContent = options.message || '';
      modal.appendChild(msg);
      
      const input = document.createElement('input');
      input.type = 'text';
      input.value = options.value || '';
      input.placeholder = options.placeholder || '';
      input.style.width = '100%';
      input.style.padding = '10px';
      input.style.marginBottom = '20px';
      input.style.borderRadius = '8px';
      input.style.border = '1px solid #d1d5db';
      input.style.color = '#111827';
      modal.appendChild(input);
      
      const footer = document.createElement('div');
      footer.className = 'dialog-footer';
      
      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'dialog-btn-cancel';
      cancelBtn.textContent = options.cancelText || 'Cancel';
      cancelBtn.onclick = () => {
        overlay.remove();
        resolve(null);
      };
      footer.appendChild(cancelBtn);
      
      const okBtn = document.createElement('button');
      okBtn.className = 'dialog-btn-ok';
      okBtn.textContent = options.okText || 'OK';
      okBtn.onclick = () => {
        const val = input.value;
        overlay.remove();
        resolve(val);
      };
      footer.appendChild(okBtn);
      
      modal.appendChild(footer);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);
      
      input.focus();
      input.select();
      
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') okBtn.click();
        if (e.key === 'Escape') cancelBtn.click();
      });
    });
  }

  window.DTP = window.DTP || {};
  window.DTP.showToast = showToast;
  window.DTP.showDialog = showDialog;
  window.DTP.showPrompt = showPrompt;
  window.DTP.attachHeader = attachHeader;
  window.DTP.registerHeaderRefresh = registerHeaderRefresh;
  window.DTP.attachCalliope = attachCalliope;
  window.DTP.initTheme = initTheme;
  window.DTP.initView = initView;
  window.DTP.toggleView = toggleView;
  window.DTP.openCalliopeWithContext = openCalliopeWithContext;
})();



;(function(module,exports){
'use strict';
/**
 * Pure presentation projection of the same route report consumed by Status.
 * No file access, network, owner state, route removal, or health inference.
 * Raw route evidence remains in the original report. No configuration text,
 * source paths, upstream URLs or arbitrary target payloads in this projection.
 *
 * The live read-only inventory measured for this assignment was 28 routes.
 * PROCESS_ROUTE_LIMIT is headroom over that size. Above it, the result is an
 * explicit partial projection, not a discarded inventory.
 */
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const get=(x,k)=>plain(x)&&Object.hasOwn(x,k)?x[k]:undefined;
const key=r=>r==='/'?r:r.replace(/\/$/,'');
const parts=r=>key(r).split('/').filter(Boolean);
const childOf=(r,p)=>p!=='/'&&key(r).startsWith(key(p)+'/');
const PROCESS_ROUTE_LIMIT=512;
const STALE_AFTER_MS=15*60*1000;
const KNOWN_TARGETS=['localhost','local-proxy','ngrok'];
const source=(meta,r)=>{
 const s=get(get(meta,r),'sourceFile');
 return typeof s==='string'&&s.length<=1024&&s.trim()&&s!=='unknown.conf'?s:null;
};
const TECH_ROOT=new Set(['.well-known','_next','static','sockjs-node','node_modules','@vite','@fs','.storybook']);
const TECH_EXACT=new Set(['/favicon.ico','/asset-manifest.json','/health.json','/routes.json','/status.json']);
const isTechnical=r=>{
 const p=parts(r);
 return TECH_ROOT.has(p[0])||TECH_EXACT.has(key(r))||
  (p.length>=2&&(p.at(-1)==='mcp'||p.includes('_next')||p.includes('.well-known')));
};
function displayName(route){
 if(route==='/')return 'Root application';
 return parts(route).map(seg=>seg.replace(/-/g,' ')).join(' / ');
}
function readings(report,r){
 const out={};
 for(const target of KNOWN_TARGETS){
  const code=get(get(get(report.summary,target),r),'status');
  if(Number.isSafeInteger(code)&&code>=100&&code<=599)out[target]=code;
 }
 return Object.freeze(out);
}
function signalsFor(report,route){
 const out={};
 if(!plain(report.summary))return Object.freeze(out);
 for(const target of KNOWN_TARGETS){
  const table=get(report.summary,target);
  if(!plain(table))continue;
  const row=get(table,route);
  if(!plain(row)){out[target]=Object.freeze({kind:'unmeasured'});continue;}
  const code=get(row,'status');
  if(Number.isSafeInteger(code)&&code>=100&&code<=599)out[target]=Object.freeze({kind:'http',status:code});
  else if(typeof get(row,'error')==='string'&&get(row,'error'))out[target]=Object.freeze({kind:'transport_error'});
  else out[target]=Object.freeze({kind:'unmeasured'});
 }
 return Object.freeze(out);
}
function dispositionOf(signals){
 const own=Object.values(signals||{});
 const http=own.some(s=>s.kind==='http');
 const transport=own.some(s=>s.kind==='transport_error');
 if(http&&transport)return 'mixed';
 if(transport)return 'transport';
 if(!http)return 'unmeasured';
 return 'http';
}
function attentionOf(signals,details){
 const own=Object.values(signals);
 if(own.some(s=>s.kind==='http'&&s.status>=500))return 'failing';
 const auxiliary=details.flatMap(d=>Object.values(d.signals||{}).map(s=>({route:d.route,...s})));
 if(auxiliary.some(s=>s.kind==='http'&&s.status>=500))return 'warning';
 if(auxiliary.some(s=>s.kind==='http'&&s.status>=400&&/(^|\/)mcp$/.test(key(s.route))))return 'warning';
 const http=own.some(s=>s.kind==='http');
 const transport=own.some(s=>s.kind==='transport_error');
 // A successful reading on one target does not erase a transport failure on another.
 if(http&&transport)return 'mixed';
 if(!http)return 'unknown';
 // A required MCP child that cannot be reached is an integration warning.
 // It is not an application outage, and a 2xx on the primary does not hide it.
 if(auxiliary.some(s=>s.kind==='transport_error'&&/(^|\/)mcp$/.test(key(s.route))))return 'warning';
 if(own.some(s=>s.kind==='http'&&s.status>=400))return 'reported';
 return 'ok-reported';
}
function openPathFor(route){
 if(typeof route!=='string'||route.length<1||route.length>512)return null;
 if(route[0]!=='/'||route[1]==='/')return null;
 if(/[\\\x00-\x1f\x7f\s%?#:]/.test(route))return null;
 if(route.includes('//'))return null;
 if(route.split('/').some(part=>part==='.'||part==='..'))return null;
 return route;
}
function findRoute(report,route){
 if(!plain(report)||!plain(report.metadata)||typeof route!=='string'||!Object.hasOwn(report.metadata,route))return null;
 const ordered=Object.keys(report.metadata).sort();
 return Object.freeze({route,readings:readings(report,route),signals:signalsFor(report,route),placement:ordered.indexOf(route)<PROCESS_ROUTE_LIMIT?'grouped':'not-grouped'});
}
function freshnessOf(report,now){
 const raw=get(report,'generatedAt');
 if(typeof raw!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(raw))return {generatedAt:null,freshness:'unknown'};
 const ms=Date.parse(raw);
 if(!Number.isFinite(ms)||!Number.isSafeInteger(now)||ms>now)return {generatedAt:null,freshness:'unknown'};
 const iso=new Date(ms).toISOString();
 if(iso.slice(0,19)!==raw.slice(0,19))return {generatedAt:null,freshness:'unknown'};
 return {generatedAt:iso,freshness:now-ms>STALE_AFTER_MS?'stale':'fresh'};
}
function projectApplicationCards(report,now=Date.now()){
 if(!plain(report)||!plain(report.metadata)||!plain(report.summary))return {ok:false,code:'ROUTE_REPORT_UNAVAILABLE'};
 const meta=report.metadata;
 const all=Object.keys(meta).sort();
 if(all.some(r=>typeof r!=='string'||!r.length||r.length>512||/[\x00-\x1f\x7f]/.test(r)))
  return {ok:false,code:'ROUTE_REPORT_UNSUPPORTED'};
 const omitted=all.length>PROCESS_ROUTE_LIMIT?all.length-PROCESS_ROUTE_LIMIT:0;
 const routes=omitted?all.slice(0,PROCESS_ROUTE_LIMIT):all;
 const rest=omitted?all.slice(PROCESS_ROUTE_LIMIT):[];
 const ordinary=routes.filter(r=>r.startsWith('/')&&!isTechnical(r));
 const sameOwner=(r,p)=>source(meta,r)!==null&&source(meta,r)===source(meta,p);
 const roots=ordinary.filter(r=>!ordinary.some(p=>p!==r&&childOf(r,p)&&sameOwner(r,p)));
 const cards=roots.map(route=>({route,name:displayName(route),primaryReadings:readings(report,route),signals:signalsFor(report,route),details:[]}));
 const infrastructure=[];
 for(const route of routes){
  if(roots.includes(route))continue;
  const signals=signalsFor(report,route);
  const item={route,readings:readings(report,route),signals,disposition:dispositionOf(signals)};
  // Prefer an explicit route hierarchy with the exact same source.
  let owners=cards.filter(c=>childOf(route,c.route)&&sameOwner(route,c.route));
  if(owners.length>1){
   const max=Math.max(...owners.map(c=>key(c.route).length));owners=owners.filter(c=>key(c.route).length===max);
  }
  const p=parts(route);
  if(!owners.length&&p[0]==='.well-known'){
   // Discovery aliases may name a service after their protocol marker.
   // Do not attach a named alias to an unrelated sole source.
   const aliases=p.slice(2);
   if(aliases.length)owners=cards.filter(c=>sameOwner(route,c.route)&&parts(c.route).length>0&&parts(c.route).every((v,i)=>aliases[i]===v));
   else owners=cards.filter(c=>sameOwner(route,c.route));
  }
  if(!owners.length&&isTechnical(route)&&p[0]!=='.well-known'&&!cards.some(c=>childOf(route,c.route)))
   owners=cards.filter(c=>sameOwner(route,c.route));
  if(owners.length===1)owners[0].details.push(Object.freeze(item));
  else infrastructure.push(Object.freeze(item));
 }
 const time=freshnessOf(report,now);
 const ungrouped=rest.map(route=>{
  const signals=signalsFor(report,route);
  return Object.freeze({route,readings:readings(report,route),signals,disposition:dispositionOf(signals),placement:'not-grouped'});
 });
 return Object.freeze({ok:true,partial:omitted>0,omitted,generatedAt:time.generatedAt,freshness:time.freshness,cards:Object.freeze(cards.map(c=>Object.freeze({...c,attention:attentionOf(c.signals,c.details),disposition:dispositionOf(c.signals),details:Object.freeze(c.details)}))),infrastructure:Object.freeze(infrastructure),ungrouped:Object.freeze(ungrouped)});
}
module.exports=Object.freeze({projectApplicationCards,PROCESS_ROUTE_LIMIT,openPathFor,findRoute});

globalThis.DTPApplicationProjection=module.exports;
})({exports:{}},{});
