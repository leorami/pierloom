/* Owner-facing monitoring settings component. No route, listener, auto-restart,
 * credential access or implicit write. Integrating host supplies its existing
 * authenticated settings URL and mounts once inside the existing disclosure.
 * GET reports configuration only; the current API has no running-state proof.
 */
(function(global){
  'use strict';
  const defaults=Object.freeze({enabled:true,intervalSeconds:15});
  const mounted=new WeakMap();
  function valid(value){
    return !!value&&typeof value==='object'&&!Array.isArray(value)&&
      typeof value.enabled==='boolean'&&Number.isSafeInteger(value.intervalSeconds)&&
      value.intervalSeconds>=5&&value.intervalSeconds<=300;
  }
  function same(a,b){return !!a&&!!b&&a.enabled===b.enabled&&a.intervalSeconds===b.intervalSeconds;}
  function endpointOf(value){
    if(typeof value!=='string'||!/^\/(?:[a-zA-Z0-9_-]+\/)*settings\/auto-scan$/.test(value))
      throw Error('MONITORING_ENDPOINT_REQUIRED');
    const url=new URL(value,global.location.origin);
    if(url.origin!==global.location.origin||url.pathname!==value)
      throw Error('MONITORING_ENDPOINT_REQUIRED');
    return value;
  }
  function mount(host,{endpoint}={}){
    if(!(host instanceof global.HTMLElement)||mounted.has(host)||host.shadowRoot)
      throw Error('MONITORING_HOST_REQUIRED');
    const url=endpointOf(endpoint);
    const root=host.attachShadow({mode:'open'});
    root.innerHTML=`
<style>
:host{display:block;min-width:0;color:var(--text,#15243d);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;container-type:inline-size}
*,*::before,*::after{box-sizing:border-box}
.panel{--ms-paper:#fff;--ms-ink:#15243d;--ms-muted:#52637b;--ms-line:#6c819c;--ms-surface:#f7f9fc;--ms-accent:#255cc2;--ms-on:#fff;--ms-tint:#edf3ff;--ms-warn:#79521a;--ms-warn-bg:#fff4df;--ms-bad:#9b2834;--ms-bad-bg:#fff0f1;color:var(--ms-ink);background:var(--ms-paper);border:1px solid var(--ms-line);border-radius:12px;padding:22px;min-width:0}
@media(prefers-color-scheme:dark){.panel{--ms-paper:#15233a;--ms-ink:#eef4ff;--ms-muted:#b7c5db;--ms-line:#748baa;--ms-surface:#0d1729;--ms-accent:#6aa6ff;--ms-on:#10203b;--ms-tint:#203b62;--ms-warn:#f9cf87;--ms-warn-bg:#3b3025;--ms-bad:#ffbfc4;--ms-bad-bg:#392330}}
:host-context(html[data-theme="light"]) .panel{--ms-paper:#fff;--ms-ink:#15243d;--ms-muted:#52637b;--ms-line:#6c819c;--ms-surface:#f7f9fc;--ms-accent:#255cc2;--ms-on:#fff;--ms-tint:#edf3ff;--ms-warn:#79521a;--ms-warn-bg:#fff4df;--ms-bad:#9b2834;--ms-bad-bg:#fff0f1}
:host-context(html[data-theme="dark"]) .panel{--ms-paper:#15233a;--ms-ink:#eef4ff;--ms-muted:#b7c5db;--ms-line:#748baa;--ms-surface:#0d1729;--ms-accent:#6aa6ff;--ms-on:#10203b;--ms-tint:#203b62;--ms-warn:#f9cf87;--ms-warn-bg:#3b3025;--ms-bad:#ffbfc4;--ms-bad-bg:#392330}
h2,h3,p{margin:0}h2{font-size:16px;letter-spacing:-.035em;line-height:1.25}h3{font-size:15px;line-height:1.3;letter-spacing:-.015em}
.heading{display:flex;align-items:flex-start;justify-content:flex-start;gap:12px}
.mark{width:32px;height:32px;display:grid;place-items:center;color:var(--ms-accent);background:var(--ms-tint);border-radius:10px;flex:none}
.mark svg{width:18px;height:18px;fill:currentColor}
.lead{font-size:13px;color:var(--ms-muted);margin-top:6px;max-width:65ch}
.evidence{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}
.fact{border:1px solid var(--ms-line);background:var(--ms-surface);border-radius:10px;padding:12px 14px;min-width:0}
.fact small{display:block;color:var(--ms-muted);font-size:12px;line-height:1.35;margin-bottom:6px}
.fact strong{display:block;font-size:14px;overflow-wrap:anywhere}
form{margin-top:22px}
fieldset{margin:0;border:0;padding:0;min-width:0}
legend{padding:0;font-size:12px;font-weight:700;color:var(--ms-muted);letter-spacing:.05em;text-transform:uppercase;margin-bottom:8px}
.row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:16px;border-bottom:1px solid var(--ms-line);padding:12px 0}
.row label:not(.switch){display:block;font-weight:650;font-size:14px;line-height:1.35}
.row small{display:block;color:var(--ms-muted);font-size:12px;margin-top:6px;max-width:48ch}
.switch{display:flex;align-items:center;gap:7px;min-height:32px;cursor:pointer;font-size:13px;font-weight:650}
input[type=checkbox]{appearance:none;display:grid;align-items:center;flex:none;width:42px;height:24px;padding:2px;margin:0;border:1px solid var(--ms-line);border-radius:20px;background:var(--ms-surface);color:var(--ms-line);cursor:inherit}
input[type=checkbox]::before{content:"";width:16px;height:16px;border-radius:50%;background:currentColor}
input[type=checkbox]:checked{justify-items:end;border-color:var(--ms-accent);background:var(--ms-accent);color:var(--ms-on)}
@media(forced-colors:active){input[type=checkbox]{appearance:auto;width:22px;height:22px}input[type=checkbox]::before{display:none}}
input[type=number]{appearance:textfield;width:88px;min-height:36px;max-width:100%;padding:5px 10px;border:1px solid var(--ms-line);background:var(--ms-surface);color:var(--ms-ink);font:inherit;border-radius:9px}
input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{appearance:none;margin:0}
input:disabled{opacity:.65}input[aria-invalid="true"]{border-color:var(--ms-bad)}
button:focus-visible,input:focus-visible{outline:3px solid var(--ms-accent);outline-offset:3px}
.actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:18px}
button{font:650 13px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;min-height:32px;min-width:32px;padding:5px 12px;font-size:14px;border:1px solid var(--ms-line);border-radius:9px;background:var(--ms-paper);color:var(--ms-ink);cursor:pointer;text-align:center}
button:not(:disabled):hover{border-color:var(--ms-accent)}
@media (max-width:899px){button,input[type=number],.switch{min-height:44px}input,select,textarea{font-size:16px}}
button:disabled{cursor:default;opacity:.52}
.primary{background:var(--ms-accent);border-color:var(--ms-accent);color:var(--ms-on)}
.state{margin-top:18px;border-radius:10px;padding:14px 15px;background:var(--ms-tint);color:var(--ms-ink);overflow-wrap:anywhere}
.state[data-tone=warning]{background:var(--ms-warn-bg);color:var(--ms-warn)}
.state[data-tone=error]{background:var(--ms-bad-bg);color:var(--ms-bad)}
.state #autoScanRead{margin-top:10px;border-color:var(--ms-accent);color:var(--ms-accent);background:var(--ms-paper)}
.state strong{display:block;font-size:14px}.state p{font-size:13px;margin-top:3px}
.leave{margin-top:16px;border:1px solid var(--ms-line);border-radius:10px;padding:12px 13px;background:var(--ms-warn-bg);color:var(--ms-warn)}
.leave p{font-size:13px;margin-top:4px}
.leave .actions{margin-top:12px}
.restart{font-size:12px;color:var(--ms-muted);margin-top:16px;line-height:1.55}
code{font-size:12px;overflow-wrap:anywhere;background:var(--ms-surface);padding:2px 4px;border-radius:4px}
.validation{font-size:12px;color:var(--ms-bad);margin-top:7px}
[hidden]{display:none!important}
@container(max-width:460px){.panel{padding:18px;border-radius:12px}.evidence{grid-template-columns:1fr;gap:10px;margin-top:16px}.row{gap:10px;padding:14px 0}.actions{display:grid;grid-template-columns:1fr 1fr}.actions .primary,.actions #autoScanRead{grid-column:1/-1}.actions button{padding-inline:8px}h2{font-size:19px}}
@container(max-width:300px){.row{grid-template-columns:minmax(0,1fr)}.switch{justify-self:start}.actions{grid-template-columns:1fr}}
</style>
<section class="panel" part="surface" aria-labelledby="monitoring-title">
  <div class="heading">
    <span class="mark" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path fill="currentColor" d="M2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C22 4.92893 22 7.28595 22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12Z" opacity=".5"/><path fill="currentColor" d="M15.0994 12.0936C14.9145 11.7917 14.7343 11.4973 14.558 11.2865C14.3708 11.0629 14.0427 10.7552 13.541 10.7754C13.0392 10.7955 12.7369 11.1284 12.5682 11.3664C12.4094 11.5905 12.2533 11.8984 12.0933 12.2141L12.0933 12.2142L10.1054 16.1339C10.0303 16.2819 9.96781 16.4052 9.91157 16.5111C9.84318 16.4126 9.76649 16.2976 9.67443 16.1595L9.49755 15.8942C9.2942 15.5891 9.11407 15.3189 8.9414 15.1058C8.75414 14.8747 8.54321 14.6683 8.2589 14.5162C7.9746 14.364 7.6859 14.303 7.38972 14.2754C7.11663 14.2499 6.79189 14.2499 6.42526 14.25L5 14.25C4.58579 14.25 4.25 14.5857 4.25 15C4.25 15.4142 4.58579 15.75 5 15.75H6.39445C6.80113 15.75 7.0553 15.7507 7.25047 15.7689C7.43017 15.7857 7.50379 15.8134 7.55112 15.8387C7.59845 15.864 7.66234 15.9099 7.77596 16.0501C7.89936 16.2024 8.04097 16.4135 8.26656 16.7519L8.4526 17.031C8.64087 17.3135 8.8261 17.5915 9.00554 17.7898C9.1984 18.003 9.52819 18.2871 10.0153 18.2582C10.5025 18.2293 10.7963 17.9081 10.9626 17.6736C11.1173 17.4554 11.2683 17.1574 11.4218 16.8546L13.4092 12.9357C13.4876 12.7812 13.553 12.6523 13.6119 12.5415C13.6794 12.6472 13.7549 12.7704 13.8454 12.9182L14.4994 13.9859C14.6995 14.3127 14.8766 14.6018 15.0485 14.8299C15.2348 15.0773 15.4477 15.2988 15.7406 15.4629C16.0336 15.6271 16.3337 15.6928 16.642 15.7226C16.9263 15.75 17.2653 15.75 17.6485 15.75L19 15.75C19.4142 15.75 19.75 15.4142 19.75 15C19.75 14.5857 19.4142 14.25 19 14.25H17.6805C17.2557 14.25 16.9897 14.2491 16.786 14.2295C16.5983 14.2114 16.5223 14.1815 16.4737 14.1543C16.4251 14.1271 16.36 14.0779 16.2465 13.9273C16.1233 13.7638 15.9837 13.5374 15.7618 13.1752L15.0994 12.0936Z"/></svg></span>
    <div><h2 id="monitoring-title">Automatic route scans</h2><p class="lead">Choose how often the proxy checks routes. Changes are saved separately from the running service.</p></div>
  </div>
  <div class="evidence" aria-label="Configuration and runtime evidence">
    <div class="fact"><small id="autoScanReportedLabel">Reported configuration</small><strong id="autoScanReported">Reading…</strong></div>
    <div class="fact"><small>Running service</small><strong>Runtime not verified</strong></div>
  </div>
  <div class="state" id="autoScanStatus" role="status" aria-live="polite" aria-atomic="true"><strong id="autoScanState">Reading configuration</strong><p id="autoScanDetail">Waiting for the settings service.</p><button id="autoScanRead" type="button" hidden>Retry read</button></div>
  <form id="autoScanForm" novalidate>
    <fieldset>
      <legend id="autoScanEditLegend">Edit preferences</legend>
      <div class="row"><div><label for="autoScanEnabled">Automatic route scans</label><small>Check configured routes on a recurring schedule.</small></div><label for="autoScanEnabled" class="switch"><input id="autoScanEnabled" type="checkbox" role="switch" disabled><span id="autoScanEnabledLabel" aria-hidden="true">Unknown</span></label></div>
      <div class="row"><div><label for="autoScanInterval">Scan interval (seconds)</label><small>Whole seconds, from 5 to 300. Used when scans are enabled.</small></div><input id="autoScanInterval" type="number" inputmode="numeric" min="5" max="300" step="1" aria-describedby="autoScanValidation" disabled></div>
      <p id="autoScanValidation" class="validation" hidden>Enter a whole number from 5 to 300.</p>
    </fieldset>
    <div class="actions"><button id="autoScanSave" class="primary" type="submit" disabled>Save changes</button><button id="autoScanReset" type="button" disabled>Use defaults</button><button id="autoScanDiscard" type="button" disabled>Discard changes</button></div>
  </form>
  <p class="restart" id="autoScanRestart">The settings service does not verify what the running scanner has applied. No service restart is performed here.</p>
  <div class="leave" id="autoScanLeave" hidden>
    <strong>Unsaved scan settings</strong>
    <p>Leaving this page discards the draft. Nothing has been applied.</p>
    <div class="actions"><button id="autoScanStay" class="primary" type="button">Stay on Settings</button><button id="autoScanLeaveAnyway" type="button">Leave without saving</button></div>
  </div>
</section>`;
    const by=id=>root.getElementById(id);
    const enabled=by('autoScanEnabled'),interval=by('autoScanInterval'),save=by('autoScanSave'),
      reset=by('autoScanReset'),discard=by('autoScanDiscard'),read=by('autoScanRead'),form=by('autoScanForm'),
      leave=by('autoScanLeave'),stay=by('autoScanStay'),leaveAnyway=by('autoScanLeaveAnyway');
    let baseline=null,phase='loading',restartRequired=false,notice='',pendingLeave='';
    function draft(){return {enabled:enabled.checked,intervalSeconds:interval.value===''?NaN:Number(interval.value)};}
    function hasUnsavedDraft(){
      if(!baseline)return false;
      const value=draft();
      if(!Number.isFinite(value.intervalSeconds))return true;
      return !same(value,baseline);
    }
    function showLeave(href){
      pendingLeave=href||'';
      leave.hidden=false;
      stay.focus();
    }
    function hideLeave(){
      pendingLeave='';
      leave.hidden=true;
    }
    function workspaceHref(target){
      const link=target&&target.closest?target.closest('a[href]'):null;
      if(!link)return '';
      const href=link.getAttribute('href')||'';
      if(!href||href.startsWith('#')||link.target==='_blank')return '';
      try{
        const url=new URL(href,global.location.origin);
        if(url.origin!==global.location.origin)return '';
        if(url.pathname===global.location.pathname&&url.search===global.location.search)return '';
        return url.pathname+url.search+url.hash;
      }catch{return '';}
    }
    function fill(value){enabled.checked=value.enabled;interval.value=String(value.intervalSeconds);}
    function render(){
      const value=draft(),editable=!!baseline&&(phase==='ready'||phase==='saved'),isValid=valid(value);
      const dirty=!!baseline&&!same(value,baseline);
      enabled.disabled=interval.disabled=!editable;
      save.disabled=!editable||!dirty||!isValid;
      reset.disabled=!editable;discard.disabled=!editable||!dirty;
      read.hidden=!['unavailable','uncertain','check-unavailable'].includes(phase);
      read.textContent=phase==='unavailable'?'Retry read':'Check configuration';
      form.setAttribute('aria-busy',String(['saving','loading','checking','preflight'].includes(phase)));
      save.textContent=phase==='saving'?'Saving…':phase==='preflight'?'Checking…':'Save changes';
      by('autoScanEnabledLabel').textContent=!baseline?'Unknown':enabled.checked?'On':'Off';
      const prior=!!baseline&&['preflight','saving','checking','uncertain','check-unavailable'].includes(phase);
      by('autoScanReportedLabel').textContent=prior?'Previous reported configuration':'Reported configuration';
      by('autoScanEditLegend').textContent=prior?'Your retained draft':'Edit preferences';
      by('autoScanReported').textContent=baseline?
        (baseline.enabled?'Enabled':'Disabled')+' · '+baseline.intervalSeconds+' s':'Unavailable';
      if(phase==='loading'&&!baseline)by('autoScanReported').textContent='Reading…';
      const invalid=editable&&!isValid;
      interval.setAttribute('aria-invalid',String(invalid));by('autoScanValidation').hidden=!invalid;
      let title,detail,tone='info';
      if(phase==='loading'){title='Reading configuration';detail='Waiting for the settings service.';}
      else if(phase==='unavailable'){title='Configuration unavailable';detail='No editable configuration was confirmed. Retry the read before making changes.';tone='error';}
      else if(phase==='preflight'){title='Checking current configuration';detail='Checking for a known newer reported value before sending your changes.';}
      else if(phase==='check-unavailable'){title='Configuration check unavailable';detail='Nothing was sent. Your draft is retained; check configuration before saving.';tone='error';}
      else if(phase==='saving'){title='Saving configuration';detail='Waiting for the settings service to confirm the requested values.';}
      else if(phase==='checking'){title='Checking configuration';detail='Reading the reported values without resending your changes.';}
      else if(phase==='uncertain'){title='Save outcome uncertain';detail='Your draft is retained. Check the reported configuration before trying to save again.';tone='warning';}
      else if(dirty){title='Unsaved changes';detail=notice||'Review your draft, then explicitly save it. Nothing has been applied.';tone='warning';}
      else if(restartRequired){title='Saved · restart required';detail='The settings service confirmed the requested values. Running-state application is not verified.';tone='warning';}
      else{title='Configuration reported';detail=notice||'These values were returned by the settings service. They may include defaults and do not prove running state.';}
      by('autoScanState').textContent=title;by('autoScanDetail').textContent=detail;by('autoScanStatus').dataset.tone=tone;
      by('autoScanRestart').textContent=restartRequired?
        'The service requires a container restart to apply saved settings. No restart is performed here. Use the established authorized maintenance process.':
        'The settings service does not verify what the running scanner has applied. No service restart is performed here.';
    }
    async function request(method,value){
      // Bound the entire asynchronous exchange, including the body. Abort
      // ends the client wait; it cannot establish whether a POST was applied.
      const controller=new global.AbortController();
      let timer;
      try{
        const deadline=new Promise((_,reject)=>{
          timer=global.setTimeout(()=>{
            reject(Error('SETTINGS_DEADLINE'));
            controller.abort();
          },10000);
        });
        const operation=(async()=>{
          const response=await global.fetch(url,{method,credentials:'same-origin',cache:'no-store',redirect:'error',
            signal:controller.signal,
            headers:method==='POST'?{'Content-Type':'application/json','Accept':'application/json'}:{'Accept':'application/json'},
            ...(method==='POST'?{body:JSON.stringify(value)}:{})});
          const body=await response.json();
          if(!response.ok||!body||body.ok!==true||!valid(body.settings))throw Error('SETTINGS_UNCONFIRMED');
          return {enabled:body.settings.enabled,intervalSeconds:body.settings.intervalSeconds};
        })();
        return await Promise.race([deadline,operation]);
      }finally{global.clearTimeout(timer);}
    }
    async function load(reconcile=false){
      if(reconcile?!['uncertain','check-unavailable'].includes(phase):!['loading','unavailable'].includes(phase))return;
      const priorPhase=phase,priorBaseline=baseline;
      const retained=reconcile?draft():null;
      phase=reconcile?'checking':'loading';notice='';render();
      try{
        baseline=await request('GET');
        if(!same(priorBaseline,baseline))restartRequired=false;
        fill(retained||baseline);
        if(reconcile)notice=same(retained,baseline)?
          (priorPhase==='uncertain'?'Reported values match your draft. The earlier save outcome and running state were not independently verified.':'Reported values already match your draft. No write was made.'):
          'Reported values differ from your retained draft. Review and save explicitly if you still want the change.';
        phase='ready';
      }catch{phase=reconcile?priorPhase:'unavailable';}
      render();
    }
    async function submit(event){
      event.preventDefault();
      if(!baseline||!['ready','saved'].includes(phase))return;
      const value=draft();
      if(!valid(value)||same(value,baseline))return;
      // Avoid overwriting a *known* newer baseline. This is a read-before-write
      // guard, not atomic compare-and-set; the current server offers no CAS.
      phase='preflight';notice='';render();
      let current;
      try{current=await request('GET');}
      catch{phase='check-unavailable';render();return;}
      if(!same(current,baseline)){
        baseline=current;restartRequired=false;fill(value);phase='ready';
        notice='Configuration changed since you began editing. '+(same(value,current)?
          'Reported values already match your draft. No write was made.':
          'Your draft is retained. Review the new reported values before saving again.');
        render();return;
      }
      phase='saving';render();
      try{
        const confirmed=await request('POST',value);
        if(!same(confirmed,value))throw Error('SETTINGS_ECHO_MISMATCH');
        baseline=confirmed;fill(baseline);restartRequired=true;phase='saved';
      }catch{phase='uncertain';}
      render();
    }
    function changed(){if(!['ready','saved'].includes(phase))return;notice='';render();}
    form.addEventListener('submit',submit);
    // The click handler also protects programmatically dispatched click events.
    save.addEventListener('click',event=>{event.preventDefault();void submit(event);});
    enabled.addEventListener('change',changed);interval.addEventListener('input',changed);
    reset.addEventListener('click',()=>{if(!baseline||!['ready','saved'].includes(phase))return;fill(defaults);changed();});
    discard.addEventListener('click',()=>{if(!baseline||!['ready','saved'].includes(phase))return;fill(baseline);changed();});
    read.addEventListener('click',()=>{void load(['uncertain','check-unavailable'].includes(phase));});
    stay.addEventListener('click',()=>{hideLeave();interval.focus();});
    leaveAnyway.addEventListener('click',()=>{
      const href=pendingLeave;
      hideLeave();
      baseline=draft();
      if(href)global.location.assign(href);
    });
    if(global.document){
      global.document.addEventListener('click',event=>{
        if(!hasUnsavedDraft()||event.defaultPrevented||event.button)return;
        const href=workspaceHref(event.target);
        if(!href)return;
        event.preventDefault();
        showLeave(href);
      },true);
      global.addEventListener('beforeunload',event=>{
        if(!hasUnsavedDraft())return;
        event.preventDefault();
        event.returnValue='';
      });
    }
    const instance=Object.freeze({hasUnsavedDraft});mounted.set(host,instance);
    render();void load();return instance;
  }
  global.DevProxyMonitoringSettings=Object.freeze({mount});
})(window);
