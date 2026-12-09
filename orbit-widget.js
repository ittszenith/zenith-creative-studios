(() => {
  'use strict';
  const script = document.currentScript;
  const scriptURL = new URL(script.src);
  const base = script.dataset.apiUrl ? new URL(script.dataset.apiUrl) : new URL(scriptURL.origin);
  const clientId = script.dataset.clientId || 'orbit_studio';
  const company = script.dataset.companyName || 'Studio assistant';
  const mount = script.dataset.mount ? document.querySelector(script.dataset.mount) : null;
  const host = document.createElement('div');
  (mount || document.body).appendChild(host);
  if (mount) mount.querySelector('.loading-copy')?.remove();
  // Shadow DOM keeps website styles and widget styles independent.
  const root = host.attachShadow({mode: 'open'});
  if (/^#[0-9a-fA-F]{6}$/.test(script.dataset.color || '')) host.style.setProperty('--accent', script.dataset.color);
  root.innerHTML = `
    <style>
      :host{display:block;font-family:Arial,Helvetica,sans-serif;color:#212b20;--accent:#c6f3a3;font-size:13px;line-height:1.5}*{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer;touch-action:manipulation}button:focus-visible,input:focus-visible{outline:3px solid #78618c;outline-offset:2px}button:disabled{cursor:default;opacity:.45}.panel{display:flex;flex-direction:column;background:#fff;min-width:0;height:580px}.header{padding:20px;display:flex;gap:12px;align-items:center;border-bottom:1px solid #eef0e8}.avatar{height:39px;width:39px;border-radius:50%;background:#ddd5ed;display:grid;place-items:center;font-size:23px;color:#655176;flex-shrink:0}.identity{flex:1}.identity strong{display:block;font-size:13px;font-weight:500}.identity small{font-size:10px;color:#728168}.indicator{width:5px;height:5px;border-radius:50%;background:#6e9954;display:inline-block;margin-right:4px}.reset,.close{background:transparent;border:0;color:#6c7766;padding:6px;font-size:10px}.close{font-size:22px;display:none}.progress{height:2px;background:#eef0e8}.progress>div{height:2px;width:0;background:#a2c083;transition:width .3s}.messages{flex:1;min-height:100px;overflow-y:auto;padding:21px;display:flex;flex-direction:column;gap:13px;scroll-behavior:smooth;background:#fdfefa}.bubble{padding:13px 15px;border-radius:12px;max-width:90%;font-size:12px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}.assistant{background:#f0f3e9;border-bottom-left-radius:3px;align-self:flex-start}.user{background:#252f26;color:#f4f5ec;border-bottom-right-radius:3px;align-self:flex-end}.controls{padding:0 20px 15px;display:flex;gap:7px;flex-wrap:wrap;background:#fdfefa;max-height:240px;overflow-y:auto}.chip{border:1px solid #c8d5b9;background:#fff;color:#43523a;border-radius:7px;padding:9px 11px;font-size:10px}.chip:hover{background:#edf5e4}.status{padding:0 20px;color:#738467;font-size:10px;background:#fdfefa;min-height:22px}.status.error{color:#a43d30}.input-area{display:flex;gap:9px;padding:13px 18px;border-top:1px solid #e8ecdf;align-items:center}.input-area input{flex:1;width:0;min-width:0;border:0;background:transparent;padding:7px 3px;font-size:12px;color:#212b20;outline-offset:0}.input-area input::placeholder{color:#94a08c}.send{border:0;border-radius:50%;width:34px;height:34px;background:var(--accent);color:#24301e;font-size:18px;display:grid;place-items:center}.foot{display:flex;justify-content:center;gap:5px;font-size:8px;color:#8c9687;padding:0 10px 12px;background:white}.date-input{border:1px solid #cbd7be;border-radius:7px;padding:8px;min-width:130px;background:white;color:#3c4935;font-size:11px}.primary{background:#252f26;color:white;border:0;border-radius:7px;padding:11px 14px;font-size:11px}.review{width:100%;border:1px solid #dce5d3;padding:13px;border-radius:8px;font-size:10px;color:#627057;background:white}.review strong{display:block;color:#263b21;font-size:11px;margin-bottom:5px}.review p{margin:4px 0;overflow-wrap:anywhere}.floating{position:fixed;bottom:24px;right:24px;z-index:2147483000}.floating .panel{width:370px;max-width:calc(100vw - 32px);height:min(640px,calc(100dvh - 110px));box-shadow:0 15px 70px #151e1940;border:1px solid #d8e0ce;border-radius:14px;overflow:hidden;position:absolute;right:0;bottom:70px}.floating .close{display:block}.toggle{width:56px;height:56px;border:0;border-radius:50%;background:#252f26;color:#c6f3a3;box-shadow:0 5px 20px #15251530;font-size:28px}.hidden{display:none!important}.success{background:#e8f1df;color:#405537;border:1px solid #cadcba;border-radius:7px;padding:12px;width:100%;font-size:11px}.event-link{display:inline-block;margin-top:8px;color:#405537;text-decoration:underline}.busy::after{content:' ···';letter-spacing:2px}@media(max-width:500px){.panel{height:570px}.header{padding:17px}.messages{padding:17px}.controls{padding-left:17px;padding-right:17px}.floating{right:16px;bottom:16px}}@media(prefers-reduced-motion:reduce){.messages{scroll-behavior:auto}.progress>div{transition:none}}
    </style>
    <div class="${mount ? '' : 'floating'}">
      <section class="panel ${mount ? '' : 'hidden'}" aria-label="Studio assistant">
        <header class="header"><div class="avatar" aria-hidden="true">✳</div><div class="identity"><strong></strong><small><span class="indicator"></span><span class="connection">Connecting…</span></small></div><button class="reset" title="Start a new conversation; existing bookings are kept" type="button">Start over</button><button class="close" aria-label="Close chat" type="button">×</button></header>
        <div class="progress" role="progressbar" aria-label="Qualification progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div></div></div>
        <div class="messages" role="log" aria-live="polite" aria-label="Conversation"></div>
        <div class="status" role="status"></div>
        <div class="controls"></div>
        <form class="input-area"><input aria-label="Your message" maxlength="2000" placeholder="Tell us a little about your project…" autocomplete="off" disabled><button class="send" aria-label="Send message" type="submit" disabled>↑</button></form>
        <div class="foot">✳ <span class="foot-label">Studio assistant</span> · Review before you book</div>
      </section>
      ${mount ? '' : '<button class="toggle" aria-label="Open studio assistant" aria-expanded="false" type="button">✳</button>'}
    </div>`;
  const q = s => root.querySelector(s);
  q('.identity strong').textContent = company;
  let socket, session, state, busy = false, generation = 0, reconnectTimer, retryCount = 0, pendingText = null;
  const storageKey = `orbit-chat:${base.origin}:${clientId}`;
  function readStorage() { try { return JSON.parse(localStorage.getItem(storageKey)); } catch { return null; } }
  function storeSession(value) { try { value ? localStorage.setItem(storageKey, JSON.stringify(value)) : localStorage.removeItem(storageKey); } catch { /* Private browsing can disable storage. */ } }
  function status(text, error = false) { q('.status').textContent = text; q('.status').classList.toggle('error', error); }
  function setBusy(value) {
    busy = value;
    q('.status').classList.toggle('busy', value);
    const connected = socket?.readyState === WebSocket.OPEN;
    const inputStage = ['intake', 'date', 'slots'].includes(state?.stage);
    q('.input-area input').disabled = value || !connected || !inputStage;
    q('.send').disabled = value || !connected || !inputStage;
    q('.controls').querySelectorAll('button, input').forEach(b => { b.disabled = value || !connected; });
  }
  function button(label, handler, primary = false) {
    const b = document.createElement('button'); b.type = 'button'; b.className = primary ? 'primary' : 'chip'; b.textContent = label; b.onclick = handler; return b;
  }
  function formatSlot(slot) {
    return new Intl.DateTimeFormat(undefined, {timeZone: state.timezone, hour: 'numeric', minute: '2-digit'}).format(new Date(slot));
  }
  function formatDate(slot) {
    return new Intl.DateTimeFormat(undefined, {timeZone: state.timezone, weekday: 'short', month: 'short', day: 'numeric'}).format(new Date(slot));
  }
  function render(next) {
    state = next;
    q('.messages').replaceChildren();
    for (const m of state.messages) {
      const div = document.createElement('div'); div.className = `bubble ${m.role === 'user' ? 'user' : 'assistant'}`; div.textContent = m.content; q('.messages').appendChild(div);
    }
    const controls = q('.controls'); controls.replaceChildren();
    for (const option of state.options || []) controls.appendChild(button(option, () => send({type: 'message', text: option})));
    if (state.stage === 'date') {
      const date = document.createElement('input'); date.type = 'date'; date.className = 'date-input'; date.min = state.date_min; date.max = state.date_max; date.setAttribute('aria-label', 'Discovery call date');
      controls.appendChild(date);
      controls.appendChild(button('Find a time ↗', () => { if (date.value) send({type: 'message', text: date.value}); else { status('Choose a date first.', true); date.focus(); } }, true));
    }
    if (state.stage === 'slots') {
      for (const slot of state.slots) controls.appendChild(button(formatSlot(slot), () => send({type: 'select_slot', slot})));
      controls.appendChild(button('Different date', () => send({type: 'change_date'})));
    }
    if (state.stage === 'confirmation') {
      const review = document.createElement('div'); review.className = 'review';
      const title = document.createElement('strong'); title.textContent = `${formatDate(state.selected_slot)} · ${formatSlot(state.selected_slot)} · ${state.duration} min`; review.appendChild(title);
      for (const line of [state.timezone, `${state.summary.name} · ${state.summary.email}`, state.summary.phone, ...Object.entries(state.summary).filter(([k]) => !['name','email','phone'].includes(k)).map(([k,v]) => `${k}: ${v}`)]) {
        const p = document.createElement('p'); p.textContent = line; review.appendChild(p);
      }
      controls.appendChild(review);
      controls.appendChild(button(state.demo ? 'Confirm demo booking ↗' : 'Confirm & send invitation ↗', () => send({type: 'confirm_booking'}), true));
      controls.appendChild(button('Change time', () => send({type: 'change_date'})));
    }
    if (state.stage === 'booked') {
      const done = document.createElement('div'); done.className = 'success';
      done.textContent = `✓ ${formatDate(state.booking.slot)} · ${formatSlot(state.booking.slot)} (${state.timezone})`;
      if (state.booking.event_link) {
        try {
          const url = new URL(state.booking.event_link);
          if (url.protocol === 'https:' && ['calendar.google.com','www.google.com'].includes(url.hostname)) {
            const link = document.createElement('a'); link.className = 'event-link'; link.href = url.href; link.textContent = 'Open in Google Calendar ↗'; link.target = '_blank'; link.rel = 'noopener noreferrer'; done.appendChild(document.createElement('br')); done.appendChild(link);
          }
        } catch { /* Ignore invalid provider links. */ }
      }
      controls.appendChild(done);
    }
    const progress = Math.round(state.progress / state.total * 100);
    q('.progress>div').style.width = `${progress}%`; q('.progress').setAttribute('aria-valuenow', progress);
    const input = q('.input-area input');
    input.type = state.field === 'email' ? 'email' : 'text';
    input.inputMode = state.field === 'phone' ? 'tel' : state.field === 'email' ? 'email' : 'text';
    input.placeholder = state.stage === 'booked' ? 'See you on the call!' : ['date','slots'].includes(state.stage) ? 'Choose a date or type YYYY-MM-DD…' : state.stage === 'confirmation' ? 'Review your details above…' : 'Your reply…';
    q('.foot-label').textContent = state.demo ? 'Demo · No real invites sent' : 'AI studio assistant';
    status(''); setBusy(false);
    requestAnimationFrame(() => { q('.messages').scrollTop = q('.messages').scrollHeight; });
  }
  function send(event) {
    if (busy) return;
    if (socket?.readyState !== WebSocket.OPEN) { status('Reconnecting. Your message is still here.', true); connect(); return; }
    status(event.type === 'confirm_booking' ? 'Reserving your call' : 'One moment'); setBusy(true);
    if (event.type === 'message') pendingText = event.text;
    try { socket.send(JSON.stringify(event)); } catch { setBusy(false); status('Connection interrupted. Please try again.', true); }
  }
  async function connect(forceNew = false) {
    clearTimeout(reconnectTimer);
    if (!forceNew && socket && [WebSocket.OPEN, WebSocket.CONNECTING].includes(socket.readyState)) return;
    const current = ++generation;
    if (socket) { socket.onclose = null; socket.close(); }
    q('.connection').textContent = 'Connecting…'; setBusy(false);
    try {
      session = forceNew ? null : readStorage();
      if (!session || session.expires_at * 1000 <= Date.now()) {
        session = window.OrbitPreviewCreateSession();
        if (current !== generation) return;
        storeSession({session_id: session.session_id, token: session.token, expires_at: session.expires_at});
        render(session.state);
      }
      if (current !== generation) return;
      const url = new URL(`/ws/chat/${encodeURIComponent(session.session_id)}`, base);
      url.protocol = base.protocol === 'https:' ? 'wss:' : 'ws:';
      url.searchParams.set('client_id', clientId); url.searchParams.set('token', session.token);
      socket = new window.OrbitPreviewSocket(url);
      socket.onopen = () => { retryCount = 0; q('.connection').textContent = 'Ready when you are'; status(''); setBusy(false); };
      socket.onmessage = e => {
        if (current !== generation) return;
        try {
          const data = JSON.parse(e.data);
          if (data.type === 'state') {
            render(data);
            const lastUser = [...data.messages].reverse().find(m => m.role === 'user');
            if (pendingText && lastUser?.content === pendingText && q('.input-area input').value.trim() === pendingText) q('.input-area input').value = '';
            pendingText = null;
          } else { pendingText = null; status(data.message || 'Please try again.', true); setBusy(false); }
        } catch { status('Unexpected response. Please reconnect.', true); setBusy(false); }
      };
      socket.onclose = e => {
        if (current !== generation) return;
        q('.connection').textContent = 'Disconnected'; setBusy(false);
        if (e.code === 1008) { storeSession(null); status('Session unavailable. Select “Start over” to reconnect.', true); return; }
        status('Reconnecting. Your conversation is saved.');
        reconnectTimer = setTimeout(() => connect(), Math.min(1000 * 2 ** retryCount++, 15000));
      };
      socket.onerror = () => status('Connection interrupted. Reconnecting…', true);
    } catch (e) {
      if (current !== generation) return;
      status(e.message, true); q('.connection').textContent = 'Offline'; setBusy(false);
      if (retryCount < 5) reconnectTimer = setTimeout(() => connect(), Math.min(1000 * 2 ** retryCount++, 15000));
    }
  }
  q('.input-area').onsubmit = e => {
    e.preventDefault(); const text = q('.input-area input').value.trim(); if (text) send({type:'message', text});
  };
  q('.reset').onclick = () => {
    if (busy) return;
    storeSession(null); state = null; q('.messages').replaceChildren(); q('.controls').replaceChildren(); q('.input-area input').value = ''; retryCount = 0; connect(true);
  };
  if (!mount) {
    q('.toggle').onclick = () => {
      const open = q('.panel').classList.toggle('hidden') === false;
      q('.toggle').setAttribute('aria-expanded', String(open));
      if (open) { connect(); q('.input-area input').focus(); }
    };
    q('.close').onclick = () => { q('.panel').classList.add('hidden'); q('.toggle').setAttribute('aria-expanded','false'); q('.toggle').focus(); };
    root.addEventListener('keydown', e => { if (e.key === 'Escape') q('.close').click(); });
  } else connect();
  window.addEventListener('online', () => connect());
})();
