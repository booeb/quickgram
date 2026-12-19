/* Quickgram — main application */
(function(){
  const S = QG.state;
  const U = QGUI;
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
  const app = $('#app');
  const T = (k) => S.t[S.lang][k] || S.t.en[k] || k;

  // ---------------- AUTH SCREEN ----------------
  function authScreen(){
    app.className='app-root';
    app.innerHTML = `
    <div class="screen active auth-wrap">
      <div class="auth-card glass-strong" id="auth-card">
        <div class="auth-hero">
          <img class="q-logo" src="img/logo.png" alt="Quickgram">
          <h1>Quickgram</h1>
          <p>Fast, private and beautifully crafted messaging. Connect with everyone, instantly.</p>
        </div>
        <div class="field">
          <label>Your phone number</label>
          <div class="phone-field">
            <div class="phone-cc">BD +880</div>
            <input class="input" id="auth-phone" type="tel" inputmode="numeric" placeholder="1XXXXXXXXX" autocomplete="off">
          </div>
        </div>
        <div class="field">
          <label>Password</label>
          <input class="input" id="auth-pass" type="password" placeholder="Create a password" autocomplete="off">
        </div>
        <div class="auth-row" style="margin-top:2px">
          <button class="btn btn-ghost" id="auth-call" style="flex:1">${U.icon('phone',18)} Call me</button>
          <button class="btn btn-primary" id="auth-next" style="flex:1">${U.icon('arrow')||''}Continue</button>
        </div>
        <p class="auth-note">By continuing you agree to Quickgram's <a>Terms</a> and <a>Privacy Policy</a>.<br>Your number is used only to secure your account.</p>
      </div>
    </div>`;
    $('#auth-call').onclick=()=>{
      const phone=$('#auth-phone').value.trim();
      if(phone.length<4){ toast('Enter a valid phone number first'); return; }
      toast('Calling +880 '+phone+'…');
    };
    $('#auth-next').onclick=()=>{
      const p=$('#auth-phone').value.trim();
      if(p.length<4){ toast('Enter a valid phone number'); return; }
      enterApp();
    };
  }

  // ---------------- MAIN LAYOUT ----------------
  function enterApp(){
    app.className='app-root';
    app.innerHTML = `
    <div class="screen active main-layout" id="main">
      <div class="layout-shell glass ${S.activeId?'':'no-detail'}" id="shell">
        <aside class="sidebar glass" id="sidebar"></aside>
        <section class="chat-window glass" id="chatwin"></section>
        <aside class="detail-panel glass" id="detail"></aside>
      </div>
      <nav class="bottom-nav glass-strong" id="bnav"></nav>
    </div>
    <div class="overlay" id="overlay"><div class="modal glass-strong" id="modal"></div></div>
    <div class="viewer" id="viewer"></div>`;
    const ov=$('#overlay'); if(ov) ov.onclick=(e)=>{ if(e.target.id==='overlay') closeModal(); };
    renderSidebar(); renderChatWindow(); renderDetail();
    renderBnav();
    // rebind composer inputs
    bindComposer();
  }

  // ---------------- SIDEBAR ----------------
  function currentContacts(){
    let list=S.contacts;
    if(S.activeTab==='unseen') list=list.filter(c=>(S.unread[c.id]||0)>0);
    if(S.activeTab==='groups') list=list.filter(c=>c.group);
    if(S.activeTab==='favorites') list=list.filter(c=>!c.group);
    const q=S.search.toLowerCase();
    if(q) list=list.filter(c=>c.name.toLowerCase().includes(q));
    // sort: unread first then last message time
    return list;
  }
  function lastMsg(id){
    const arr=S.conversations[id]; if(!arr||!arr.length) return {text:'No messages yet', t:'', date:''};
    const m=arr[arr.length-1];
    const parts=[];
    if(m.media) parts.push('Photo');
    if(m.voice) parts.push('Voice');
    if(m.text) parts.push(m.text);
    return {text:parts.join(' · '), t:m.t, date:m.date};
  }
  function renderSidebar(){
    const el=$('#sidebar'); if(!el) return;
    const list=currentContacts().map(c=>{
      const lm=lastMsg(c.id);
      const un=S.unread[c.id]||0;
      const verified=c.verified?`<span style="color:var(--info)">${U.icon('verified',13)}</span>`:'';
      const gr=c.group?`<div class="group-badge">${U.icon('users',12)} ${c.members} members</div>`:'';
      const active=S.activeId===c.id?' active':'';
      const ticks=c.id!=='c8'?`<span class="row-ticks">${U.icon('double',13)}</span>`:'';
      return `<div class="chat-row${active}" data-id="${c.id}">
        ${U.avatar(c)}
        <div class="chat-row-main">
          <div class="chat-row-top"><div class="chat-row-name">${c.name} ${verified}</div><div class="chat-row-time">${lm.t||lm.date||''}</div></div>
          <div class="chat-row-last">${escapeHtml(lm.text||'Say hi')}</div>
          ${gr}
        </div>
        <div class="chat-row-meta">${un?`<span class="badge">${un}</span>`:ticks}</div>
      </div>`;
    }).join('');
    el.innerHTML=`
      <div class="sidebar-head">
        <div class="brand">
          <img class="q-logo" src="img/logo.png" alt="Quickgram">
          <div class="brand-text"><span class="brand-name">Quickgram</span></div>
        </div>
        <div class="head-actions">
          <button class="btn-icon" data-act="settings" title="Settings">${U.icon('settings')}</button>
          <button class="btn-icon" data-act="newchat" title="New chat">${U.icon('plus')}</button>
        </div>
      </div>
      <div class="search-box">${U.icon('search',18)}<input id="q-search" placeholder="Search or start a new chat" value="${S.search}"></div>
      <div class="tab-strip">
        <div class="tab-chip ${S.activeTab==='all'?'active':''}" data-tab="all">All</div>
        <div class="tab-chip ${S.activeTab==='unseen'?'active':''}" data-tab="unseen">Unread</div>
        <div class="tab-chip ${S.activeTab==='groups'?'active':''}" data-tab="groups">Groups</div>
        <div class="tab-chip ${S.activeTab==='favorites'?'active':''}" data-tab="favorites">Favorites</div>
      </div>
      <div class="chat-list scroll">${list||`<div style="text-align:center;padding:40px 0;color:var(--text-4)">${U.icon('search',28)}<p style="margin-top:10px;font-size:14px">No chats found</p></div>`}</div>
      <div class="sidebar-foot"><button class="fab" data-act="newchat" title="New chat">${U.icon('plus',26)}</button></div>`;

    $$('.tab-chip',el).forEach(t=>t.onclick=()=>{S.activeTab=t.dataset.tab;renderSidebar();});
    $$('.chat-row',el).forEach(r=>r.onclick=()=>openChat(r.dataset.id));
    const sp=$('#q-search'); sp.oninput=()=>{S.search=sp.value; renderListOnly();};
    $$('[data-act]',el).forEach(b=>b.onclick=()=>{
      const a=b.dataset.act;
      if(a==='settings') openSettings();
      if(a==='newchat') openNewChat();
    });
  }
  function renderListOnly(){
    const el=$('#sidebar'); if(!el) return;
    const holder=$('.chat-list',el);
    if(holder) holder.innerHTML = currentContacts().map(c=>{
      const lm=lastMsg(c.id), un=S.unread[c.id]||0;
      const verified=c.verified?`<span style="color:var(--info)">${U.icon('verified',13)}</span>`:'';
      const active=S.activeId===c.id?' active':'';
      const gr=c.group?`<div class="group-badge">${U.icon('users',12)} ${c.members} members</div>`:'';
      return `<div class="chat-row${active}" data-id="${c.id}">${U.avatar(c)}
        <div class="chat-row-main">
          <div class="chat-row-top"><div class="chat-row-name">${c.name} ${verified}</div><div class="chat-row-time">${lm.t||''}</div></div>
          <div class="chat-row-last">${escapeHtml(lm.text||'Say hi')}</div>${gr}
        </div><div class="chat-row-meta">${un?`<span class="badge">${un}</span>`:''}</div>
      </div>`;
    }).join('') || `<div style="text-align:center;padding:40px 0;color:var(--text-4)">${U.icon('search',28)}</div>`;
    $$('.chat-row',holder).forEach(r=>r.onclick=()=>openChat(r.dataset.id));
  }

  // ---------------- CHAT WINDOW ----------------
  function openChat(id){
    S.activeId=id; S.unread[id]=0;
    const shell=$('#shell'); if(shell){ shell.classList.remove('no-detail','mobile-chat'); }
    QG.persist();
    renderSidebar(); renderChatWindow(); renderDetail();
    bindComposer();
    // mobile
    if(window.matchMedia('(max-width:640px)').matches){ shell.classList.add('mobile-chat'); }
  }

  function renderChatWindow(){
    const cw=$('#chatwin'); if(!cw) return;
    const c=S.contacts.find(x=>x.id===S.activeId);
    if(!c){
      cw.innerHTML=`<div class="chat-empty">
        <div class="empty-icon"><img class="q-logo lg" src="img/logo.png" alt="Quickgram"></div>
        <h3>Select a chat</h3>
        <p>Pick a conversation from the list, or start a new one to begin messaging on Quickgram.</p>
      </div>`; return;
    }
    const typing=$('.typing',cw)?.dataset.show==='1';
    cw.innerHTML=`
      <div class="chat-window-bg"></div>
      <div class="chat-header">
        <button class="btn-icon mobile-back" data-act="back">${U.icon('back')}</button>
        ${U.avatar(c,'sm')}
        <div class="chat-header-info">
          <div class="name">${c.name} ${c.verified?U.icon('verified',14):''}</div>
          <div class="sub ${c.online?'online':''}" id="hdr-sub">${c.online?'Active now':c.lastSeen}</div>
        </div>
        <div class="chat-header-actions">
          <button class="btn-icon" data-act="call" title="Call">${U.icon('phone',18)}</button>
          <button class="btn-icon" data-act="video" title="Video">${U.icon('video',18)}</button>
          <button class="btn-icon" data-act="detail" title="Info">${U.icon('info',18)}</button>
        </div>
      </div>
      <div class="messages scroll" id="msgs"></div>
      <div id="composer-wrap"></div>`;
    renderMessages();
    bindComposer();
    // mobile back button (CSS-controlled visibility)
    $('.mobile-back',cw)?.addEventListener('click',()=>{ const sh=$('#shell'); if(sh) sh.classList.remove('mobile-chat'); });
    $$('[data-act]',cw).forEach(b=>{
      const a=b.dataset.act;
      b.onclick=()=>{
        if(a==='call') startCall(c);
        if(a==='video') startVideoCall(c);
        if(a==='detail') toggleDetailPanel();
      };
    });
  }

  function startCall(c){
    const callEl = document.createElement('div');
    callEl.className = 'call-screen';
    callEl.innerHTML = `
      <div class="call-avatar-wrap">
        <div class="call-pulse"></div>
        <div class="call-pulse"></div>
        ${U.avatar(c, 'lg')}
      </div>
      <div class="call-info">
        <h2>${c.name}</h2>
        <p id="call-status">Calling…</p>
      </div>
      <div class="call-actions">
        <button class="call-btn" id="call-mute">${U.icon('mic', 24)}</button>
        <button class="call-btn hangup" id="call-end">${U.icon('phone', 24)}</button>
        <button class="call-btn" id="call-speaker">${U.icon('bell', 24)}</button>
      </div>
    `;
    document.body.appendChild(callEl);

    let sec = 0;
    let timer = null;
    const statusEl = callEl.querySelector('#call-status');

    setTimeout(() => {
      if (!callEl.parentNode) return;
      statusEl.textContent = '00:00';
      timer = setInterval(() => {
        sec++;
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        statusEl.textContent = `${m}:${s}`;
      }, 1000);
    }, 2000);

    callEl.querySelector('#call-end').onclick = () => {
      if (timer) clearInterval(timer);
      callEl.style.opacity = '0';
      callEl.style.transform = 'scale(0.9)';
      callEl.style.transition = 'all 0.3s';
      setTimeout(() => callEl.remove(), 300);
    };

    callEl.querySelector('#call-mute').onclick = (e) => {
      const btn = e.currentTarget;
      btn.classList.toggle('active');
      btn.style.background = btn.classList.contains('active') ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)';
      toast(btn.classList.contains('active') ? 'Muted' : 'Unmuted');
    };
  }

  function startVideoCall(c){
    const vidEl = document.createElement('div');
    vidEl.className = 'video-screen';
    const bgImg = QG.IMG(c.id + 'video', 800, 1000);
    vidEl.innerHTML = `
      <div class="video-main" style="background-image: url('${bgImg}')"></div>
      <div class="video-self">
        <img src="${QG.IMG('me_self', 200, 300)}" style="width:100%;height:100%;object-fit:cover">
      </div>
      <div class="call-info" style="position:absolute;top:40px;left:0;right:0;z-index:2">
        <h2 style="font-size:22px">${c.name}</h2>
        <p id="vid-status" style="font-size:12px">Connecting video…</p>
      </div>
      <div class="video-controls">
        <button class="call-btn" id="vid-cam">${U.icon('video', 22)}</button>
        <button class="call-btn hangup" id="vid-end">${U.icon('phone', 22)}</button>
        <button class="call-btn" id="vid-mic">${U.icon('mic', 22)}</button>
      </div>
    `;
    document.body.appendChild(vidEl);

    setTimeout(() => {
      if (!vidEl.parentNode) return;
      vidEl.querySelector('#vid-status').textContent = 'Live HD';
    }, 1500);

    vidEl.querySelector('#vid-end').onclick = () => {
      vidEl.style.opacity = '0';
      vidEl.style.transition = 'all 0.3s';
      setTimeout(() => vidEl.remove(), 300);
    };
  }

  function toggleDetailPanel(){
    const shell = $('#shell');
    if (!shell) return;

    // Check mobile or desktop
    if (window.matchMedia('(max-width:900px)').matches) {
      // On small screen, show info in a nice bottom modal/sheet
      const c = S.contacts.find(x => x.id === S.activeId);
      if (!c) return;
      openModal(`
        <button class="modal-close">${U.icon('close', 16)}</button>
        <div class="detail-head">
          ${U.avatar(c, 'lg')}
          <div class="d-name">${c.name}</div>
          <div class="d-status">${c.online ? 'Active now' : c.lastSeen}</div>
        </div>
        <div class="detail-sec">
          <div class="d-row">
            <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('phone', 18)}</div>
            <div style="flex:1"><div class="d-label">Phone</div><div class="d-value">${c.phone || '—'}</div></div>
          </div>
          <div class="d-row">
            <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('info', 18)}</div>
            <div style="flex:1"><div class="d-label">About</div><div class="d-value">${c.about || 'No info'}</div></div>
          </div>
        </div>
      `);
    } else {
      shell.classList.toggle('no-detail');
      renderDetail();
    }
  }

  function renderMessages(){
    const mw=$('#msgs'); if(!mw) return;
    const c=S.contacts.find(x=>x.id===S.activeId);
    const arr=S.conversations[c.id]||[];
    let html=''; let lastDate='';
    const n=(S._sel||new Set()).size;
    for(const m of arr){
      if(m.date&&m.date!==lastDate){ html+=`<div class="date-sep">${m.date}</div>`; lastDate=m.date; }
      const who=m.from;
      const mine=who==='me';
      const ticks=mine?`<span class="sent">${U.icon('double',12)}</span>`:'';
      let body='';
      if(m.media) body+=U.mediaBlock(m.media);
      if(m.voice) body+=U.voiceBlock(m.voice.dur);
      if(m.reply) body+=`<div class="reply-preview"><span class="rp-from">${escapeHtml(m.reply)}</span><span class="rp-text">${escapeHtml(m.replyText)}</span></div>`;
      if(m.text) body+=`<div>${escapeHtml(m.text)}</div>`;
      html+=`<div class="msg ${mine?'out':'in'} ${S._sel.has(m.id)?'sel':''}" data-id="${m.id}">
        <label class="msg-check">${U.icon('check',14)}</label>
        ${body}
        <div class="time">${m.edited?T('edited')+' · ':''}${m.t}${ticks}</div>
        ${reactionChips(m)}
      </div>`;
      // allow clicking incoming to reply
    }
    mw.innerHTML=html;
    // voice note interactions
    $$('.voice-note',mw).forEach(vn=>{
      const play=$('.vn-play',vn); let t=null;
      play.onclick=()=>{
        const on=vn.classList.toggle('playing');
        play.innerHTML=on?U.icon('pause',16):U.iconFill('play',16);
        if(on){ const d=+vn.dataset.dur||6; let s=0; t=setInterval(()=>{ s++; if(s>=d*1.5){ clearInterval(t); vn.classList.remove('playing'); play.innerHTML=U.iconFill('play',16);} },1000); }
        else clearInterval(t);
      };
    });
    // context menu / long-press any message
    $$('.msg',mw).forEach(msg=>{
      msg.oncontextmenu=(e)=>{ e.preventDefault(); openMsgMenu(msg.dataset.id, e.clientX, e.clientY); };
      msg.addEventListener('touchstart',()=>{ _qgMsgPressT=setTimeout(()=>openMsgMenu(msg.dataset.id,null,null),450); },{passive:true});
      msg.addEventListener('touchend',()=>{ clearTimeout(_qgMsgPressT); });
    });
    // reactions: double-click / double-tap any message
    $$('.msg',mw).forEach(msg=>{
      let taps=0, tt=null;
      msg.ondblclick=()=>openReactionBar(msg.dataset.id);
      msg.addEventListener('touchend',()=>{
        taps++; if(tt) clearTimeout(tt);
        tt=setTimeout(()=>{ if(taps===2) openReactionBar(msg.dataset.id); taps=0; },280);
      },{passive:true});
      if(n>0) msg.onclick=()=>toggleSel(msg.dataset.id);
    });
    mw.scrollTop=mw.scrollHeight;
  }

  function startReply(msgId){
    const c=S.contacts.find(x=>x.id===S.activeId);
    const m=(S.conversations[c.id]||[]).find(x=>x.id===msgId);
    if(!m) return;
    const text=m.text|| (m.media?'Photo':m.voice?'Voice message':'');
    const who=m.from==='me'?'You':(S.contacts.find(x=>x.id==='me')||{}).name;
    S._replyTo={id:msgId, from: who, text};
    bindComposer(true);
    toast('Replying — press send');
  }

  // ---------------- REACTIONS ----------------
  let _qgMsgPressT=null;
  const RX=['👍','❤️','😂','😮','😢','👏'];
  function reactionChips(m){
    if(!m.reactions||!m.reactions.length) return '';
    const counts={};
    m.reactions.forEach(e=>{counts[e]=(counts[e]||0)+1;});
    return `<div class="rx-chips">${Object.entries(counts).map(([e,n])=>`<span class="rx-chip">${e}${n>1?`<b>${n}</b>`:''}</span>`).join('')}</div>`;
  }
  function closeReactionBar(){ $$('.rx-bar').forEach(b=>b.remove()); }
  function openReactionBar(mId){
    const m=(S.conversations[S.activeId]||[]).find(x=>x.id===mId);
    if(!m) return;
    if(!m.reactions) m.reactions=[];
    closeReactionBar();
    const bar=document.createElement('div');
    bar.className='rx-bar';
    bar.innerHTML=RX.map(e=>`<button class="rx-btn ${m.reactions.indexOf(e)>-1?'on':''}">${e}</button>`).join('');
    document.body.appendChild(bar);
    const el=$(`.msg[data-id="${mId}"]`);
    if(el){
      const r=el.getBoundingClientRect();
      bar.style.left=Math.max(8,Math.min(window.innerWidth-bar.offsetWidth-8, r.left+r.width/2-bar.offsetWidth/2))+'px';
      const top=r.top-bar.offsetHeight-10;
      bar.style.top=(top<8? r.bottom+10 : top)+'px';
    } else { bar.style.left='50%'; bar.style.top='40%'; }
    $$('.rx-btn',bar).forEach(b=>b.onclick=(ev)=>{
      ev.stopPropagation();
      const e=b.textContent, i=m.reactions.indexOf(e);
      if(i>-1) m.reactions.splice(i,1); else m.reactions.push(e);
      netMsgUpdate(m,'reactions');
      renderMessages();
      closeReactionBar();
    });
    setTimeout(()=>{
      document.addEventListener('click',_qgRxClose);
    },0);
  }
  function _qgRxClose(e){
    if(!e.target.closest('.rx-bar')){
      closeReactionBar();
      document.removeEventListener('click',_qgRxClose);
    }
  }

  // ---------------- EDIT / MULTI-SELECT ----------------
  if(!S._sel) S._sel=new Set();
  if(!S._selAll) S._selAll=false;

  function closeMsgMenu(){ $$('.msg-menu').forEach(b=>b.remove()); }
  function openMsgMenu(mId, x, y){
    const c=S.contacts.find(z=>z.id===S.activeId);
    const arr=S.conversations[c.id]||[];
    const m=arr.find(z=>z.id===mId);
    if(!m) return;
    closeMsgMenu();
    const rows=[];
    rows.push({i:'reply', l:T('replyTo'), f:()=>{ startReply(mId); }});
    rows.push({i:'forward', l:T('forward'), f:()=>{ forwardMsg(mId); }});
    if(m.from==='me') rows.push({i:'pencil', l:T('editMsg'), f:()=>{ editMsg(mId); }});
    if(m.from==='me') rows.push({i:'copy', l:T('copy'), f:()=>{ copyMsg(m); }});
    rows.push({i:'check', l:T('multiSelect'), f:()=>{ toggleSel(mId); }});
    if(m.from==='me') rows.push({i:'trash', l:T('delete'), f:()=>{ delMsg(mId); }});
    if(m.from==='me') rows.push({i:'pin', l:T('pin'), f:()=>{ togglePin(mId); }});
    rows.push({i:'clock', l:T('remindMe'), f:()=>{
      const text=msgTextOf(m);
      setTimeout(()=>toast(T('reminderSet')+': '+text.slice(0,60)),60000);
      toast(T('reminderSet'));
    }});
    const menu=document.createElement('div');
    menu.className='msg-menu glass';
    menu.innerHTML=rows.map((r,i)=>`<button class="mm-row" data-i="${i}">${U.icon(r.i,16)}<span>${r.l}</span></button>`).join('');
    document.body.appendChild(menu);
    if(x==null){
      const el=$(`.msg[data-id="${mId}"]`);
      const r=el?el.getBoundingClientRect():{right:200,bottom:200};
      menu.style.left=Math.max(8,Math.min(window.innerWidth-menu.offsetWidth-8, r.right-menu.offsetWidth-6))+'px';
      menu.style.top=Math.max(8,Math.min(window.innerHeight-menu.offsetHeight-8, r.bottom+6))+'px';
    } else {
      menu.style.left=Math.max(8,Math.min(window.innerWidth-menu.offsetWidth-8,x))+'px';
      menu.style.top=Math.max(8,Math.min(window.innerHeight-menu.offsetHeight-8,y))+'px';
    }
    $$('.mm-row',menu).forEach(b=>b.onclick=(ev)=>{ ev.stopPropagation(); closeMsgMenu(); rows[+b.dataset.i].f(); });
    setTimeout(()=>{ document.addEventListener('click',_qgMenuClose,{capture:true}); },0);
  }
  function _qgMenuClose(e){
    if(e.target.closest('.msg-menu')) return;
    closeMsgMenu();
    document.removeEventListener('click',_qgMenuClose,{capture:true});
  }
  function msgTextOf(m){ return m.text||(m.media?'Photo':m.voice?'Voice message':''); }
  function copyMsg(m){
    const t=msgTextOf(m);
    if(navigator.clipboard) navigator.clipboard.writeText(t).catch(()=>{});
    toast(T('copied'));
  }
  function delMsg(mId){
    const c=S.contacts.find(z=>z.id===S.activeId);
    S.conversations[c.id]=(S.conversations[c.id]||[]).filter(m=>m.id!==mId);
    S._sel.delete(mId); if(S._editing===mId){ S._editing=null; }
    QG.persist();
    renderMessages(); renderListOnly();
    exitMultiSel();
    toast(T('deleted'));
  }
  function editMsg(mId){
    const c=S.contacts.find(z=>z.id===S.activeId);
    const m=(S.conversations[c.id]||[]).find(z=>z.id===mId);
    if(!m||!m.text) return;
    S._sel.clear(); S._selAll=false; S._editing=mId;
    renderMessages();
    bindComposer(true);
    const input=$('#composer-input');
    if(input){ input.value=m.text; input.focus(); }
  }
  function editingText(){
    const m=(S.conversations[S.activeId]||[]).find(z=>z.id===S._editing);
    return m?msgTextOf(m):'';
  }

  function toggleSel(mId){
    if(S._sel.has(mId)) S._sel.delete(mId); else S._sel.add(mId);
    if(S._sel.size===0) exitMultiSel();
    renderMessages(); renderSelBar();
  }
  function selectAll(){
    const arr=S.conversations[S.activeId]||[];
    if(S._selAll){ S._sel.clear(); S._selAll=false; }
    else { S._selAll=true; arr.forEach(m=>S._sel.add(m.id)); }
    if(S._sel.size===0) exitMultiSel();
    renderMessages(); renderSelBar();
  }
  function exitMultiSel(){
    S._sel.clear(); S._selAll=false;
    $('#msgs')?.classList.remove('multisel');
    $$('.sel-bar').forEach(b=>b.remove());
  }
  function forwardMsg(msgId){
    const c=S.contacts.find(z=>z.id===S.activeId);
    const arr=S.conversations[c.id]||[];
    const m=arr.find(z=>z.id===msgId);
    if(!m) return;
    openModal(`
      <button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('forward',18)} ${T('forward')}</h3>
      <div class="search-box" style="margin:12px 0"><input id="forward-q" placeholder="${T('searchContacts')}"></div>
      <div class="scroll" style="max-height:42vh">
        ${S.contacts.filter(z=>z.id!==S.activeId).map(z=>`
          <div class="set-row forward-contact" data-id="${escapeHtml(z.id)}">
            ${U.avatar(z,'sm')}<div style="flex:1"><div style="font-weight:600">${escapeHtml(z.name)}</div><div style="font-size:12px;color:var(--text-3)">${z.online?'Active now':escapeHtml(z.lastSeen)}</div></div>
          </div>`).join('')}
      </div>`);
    const fq=$('#forward-q');
    if(fq) fq.oninput=()=>$$('.forward-contact',$('#modal')).forEach(r=>{
      const z=S.contacts.find(x=>x.id===r.dataset.id);
      r.style.display=z&&z.name.toLowerCase().includes(fq.value.toLowerCase())?'flex':'none';
    });
    $$('.forward-contact',$('#modal')).forEach(r=>r.onclick=()=>{
      const target=S.contacts.find(z=>z.id===r.dataset.id);
      if(!target) return;
      const forwardMsgContent = JSON.parse(JSON.stringify(m));
      delete forwardMsgContent.reactions;
      forwardMsgContent.id='f'+Date.now();
      forwardMsgContent.from='me';
      forwardMsgContent.t=QG.now();
      forwardMsgContent.date='Today';
      forwardMsgContent.sent=true;
      if(!S.conversations[target.id]) S.conversations[target.id]=[];
      S.conversations[target.id].push(forwardMsgContent);
      QG.persist();
      closeModal();
      renderMessages();
      toast(T('forwarded'));
    });
  }
  function togglePin(mId){
    const c=S.contacts.find(z=>z.id===S.activeId);
    const arr=S.conversations[c.id]||[];
    const m=arr.find(z=>z.id===mId);
    if(!m) return;
    m.pinned=!m.pinned;
    netMsgUpdate(m,'pinned');
    renderMessages();
    toast(m.pinned?T('pinned'):T('unpinned'));
  }
  function renderSelBar(){
    $$('.sel-bar').forEach(b=>b.remove());
    const n=S._sel.size;
    $('#msgs')?.classList.toggle('multisel', n>0);
    if(n===0) return;
    const bar=document.createElement('div');
    bar.className='sel-bar glass';
    bar.innerHTML=`
      <button class="sel-x" data-a="close">${U.icon('close',18)}</button>
      <span class="sel-count">${n} ${T('selected')}</span>
      <button class="sel-a" data-a="all">${U.icon('check',16)}<span>${T('selectAll')}</span></button>
      <button class="sel-a" data-a="copy" title="Copy">${U.icon('copy',18)}</button>
      <button class="sel-a danger" data-a="del" title="Delete">${U.icon('trash',18)}</button>`;
    document.body.appendChild(bar);
    $('[data-a="close"]',bar).onclick=exitMultiSel;
    $('[data-a="all"]',bar).onclick=selectAll;
    $('[data-a="copy"]',bar).onclick=()=>{
      const arr=(S.conversations[S.activeId]||[]).filter(m=>S._sel.has(m.id));
      const txt=arr.map(msgTextOf).join('\n');
      if(navigator.clipboard) navigator.clipboard.writeText(txt).catch(()=>{});
      toast(`${arr.length} ${T('copied')}`);
      exitMultiSel();
    };
    $('[data-a="del"]',bar).onclick=()=>{
      const c=S.contacts.find(z=>z.id===S.activeId);
      S.conversations[c.id]=(S.conversations[c.id]||[]).filter(m=>!S._sel.has(m.id));
      if(S._editing&&S._sel.has(S._editing)){ S._editing=null; bindComposer(); }
      exitMultiSel();
      renderMessages(); renderListOnly();
      toast(`${n} ${T('deleted')}`);
    };
  }

  // ---------------- COMPOSER ----------------
  let recT=null;
  function bindComposer(withReply){
    const wrap=$('#composer-wrap'); if(!wrap) return;
    const c=S.contacts.find(x=>x.id===S.activeId);
    if(!c){ wrap.innerHTML=''; return; }
    wrap.innerHTML=`
      <div class="composer">
        ${S._editing?`<div class="reply-bar edit-bar">
          ${U.icon('pencil',18)}
          <div class="rb-info"><div class="rb-from">${T('editing')}</div><div class="rb-text">${escapeHtml(editingText())}</div></div>
          <button data-clear="${withReply?'1':''}">${U.icon('close',16)}</button>
        </div>`:(S._replyTo?`<div class="reply-bar">
          ${U.icon('reply',18)}
          <div class="rb-info"><div class="rb-from">${S._replyTo.from}</div><div class="rb-text">${escapeHtml(S._replyTo.text)}</div></div>
          <button data-clear="${withReply?'1':''}">${U.icon('close',16)}</button>
        </div>`:'')}
        <div id="recbar" style="display:none" class="rec-bar">
          <span class="rec-dot"></span><span class="rec-time" id="rectime">0:00</span>
          <span class="rec-label">Recording voice note</span>
        </div>
        <div class="composer-inner">
          <button class="cbtn" data-act="emoji" title="Emoji">${U.icon('smile')}</button>
          <button class="cbtn" data-act="attach" title="Attach">${U.icon('clip')}</button>
          <textarea id="composer-input" class="composer-input" rows="1" placeholder="Type a message"></textarea>
          <button class="cbtn" id="micbtn" data-act="mic" title="Voice note">${U.icon('mic',20)}</button>
          <button class="cbtn" id="sendOptsBtn" data-act="sendOpts" title="${T('scheduleMessage')}" style="font-size:16px;color:var(--subtle)">⚙</button>
          <button class="send-btn" id="sendbtn" data-act="send" title="Send">${U.icon('send',20)}</button>
        </div>
      </div>`;
    const input=$('#composer-input');
    const mic=$('#micbtn'); const send=$('#sendbtn');
    if(!S._editing && !S._replyTo){ const d = S._drafts[S.activeId]; if(d){ input.value=d; } }
    input.oninput=()=>{
      input.style.height='auto'; input.style.height=Math.min(input.scrollHeight,120)+'px';
      S._drafts[S.activeId] = input.value;
    };
    input.onkeydown=(e)=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendMsg(); } };
    send.onclick=sendMsg;
    mic.onclick=toggleRec;
    const clr=$('[data-clear]'); if(clr) clr.onclick=()=>{ delete S._replyTo; if(S._editing){ S._editing=null; renderMessages(); } bindComposer(); };
    $$('[data-act="emoji"]',wrap).forEach(b=>b.onclick=()=>openEmoji());
    $$('[data-act="attach"]',wrap).forEach(b=>b.onclick=()=>openAttach(c));
    const sob=$('#sendOptsBtn'); if(sob) sob.onclick=(e)=>{
      e.stopPropagation(); closeSendOpts();
      const opts=document.createElement('div');
      opts.className='send-opts glass';
      opts.style.cssText='position:fixed;z-index:9999;min-width:180px;border-radius:12px;overflow:hidden;background:var(--glass);backdrop-filter:blur(20px);border:1px solid var(--glass-border);box-shadow:0 8px 32px rgba(0,0,0,0.2);';
      opts.innerHTML=`
        <button class="mm-row" data-act="silent">${U.icon('bell-off',16)||''} <span>${T('sendSilently')}</span></button>
        <button class="mm-row" data-act="schedule">${U.icon('clock',16)||''} <span>${T('scheduleMessage')}</span></button>`;
      const r=sob.getBoundingClientRect();
      document.body.appendChild(opts);
      opts.style.left=Math.max(8, r.left-120)+'px';
      opts.style.top=Math.max(8, r.top-opts.offsetHeight-10)+'px';
      opts.querySelector('[data-act="silent"]').onclick=()=>{ S._silentNext=true; closeSendOpts(); sendMsg(); S._silentNext=false; };
      opts.querySelector('[data-act="schedule"]').onclick=()=>{ closeSendOpts(); showScheduleModal(); };
      setTimeout(()=>{ document.addEventListener('click',_qgSendOptsClose,{capture:true}); },0);
    };
  }
  function closeSendOpts(){ $$('.send-opts').forEach(o=>o.remove()); }
  function _qgSendOptsClose(e){ if(!e.target.closest('.send-opts')){ closeSendOpts(); document.removeEventListener('click',_qgSendOptsClose,{capture:true}); } }
  function showScheduleModal(){
    const modal=$('#modal'); if(!modal) return;
    const min=new Date(Date.now()+60000);
    const local=new Date(min.getTime()-min.getTimezoneOffset()*60000).toISOString().slice(0,16);
    openModal(`
      <div style="padding:20px;text-align:center">
        <h3>${T('scheduleMessage')}</h3>
        <input class="input" id="schedule-time" type="datetime-local" min="${local}" value="${local}" style="width:100%;margin:14px 0">
        <button class="btn btn-primary" id="confirmSchedule" style="width:100%">${T('scheduleMessage')}</button>
      </div>`);
    $('#confirmSchedule').onclick=()=>{
      const input=$('#composer-input'); const text=input.value.trim(); if(!text) return;
      const time=$('#schedule-time').value;
      const when=time?new Date(time).getTime():0;
      if(!when||when<=Date.now()){ toast('Choose a future time'); return; }
      const delay=when-Date.now();
      if(delay>2147483647){ toast('Schedule is too far in the future'); return; }
      setTimeout(()=>sendScheduledText(text),delay);
      closeModal();
      toast(T('reminderSet')+': '+new Date(when).toLocaleString());
      input.value='';
      delete S._drafts[S.activeId];
    };
  }
  function sendScheduledText(text){
    const c=S.contacts.find(x=>x.id===S.activeId); if(!c||!text.trim()) return;
    const m={id:'u'+Date.now(),from:'me',text:text.trim(),t:QG.now(),date:'Today',sent:true,scheduled:false};
    S.conversations[c.id].push(m);
    QG.persist(); renderMessages(); renderListOnly();
    netSendMsg({id:m.id,cid:c.id,from:'me',text:m.text,t:m.t});
  }

  function sendMsg(){
    const input=$('#composer-input'); const c=S.contacts.find(x=>x.id===S.activeId);
    const text=input.value.trim();
    if(!text) return;
    if(S._editing){
      const m=(S.conversations[c.id]||[]).find(z=>z.id===S._editing);
      if(m){ m.text=text; m.edited=true; m.t=QG.now(); }
      S._editing=null;
      netMsgUpdate(m,'text');
      QG.persist();
      renderMessages(); renderListOnly();
      bindComposer();
      toast(T('edited'));
      return;
    }
    const m={id:'u'+Date.now(), from:'me', text, t:QG.now(), date:'Today', sent:true};
    if(S._replyTo){ m.reply=S._replyTo.from; m.replyText=S._replyTo.text; delete S._replyTo; }
    if(S._silentNext){ m.silent=true; }
    if(S._scheduledNext){ m.scheduled=true; m.t='Scheduled'; }
    S.conversations[c.id].push(m);
    delete S._drafts[c.id];
    QG.persist();
    renderMessages(); renderListOnly();
    input.value=''; input.style.height='auto';
    netSendMsg({id:m.id, cid:c.id, from:'me', text, t:m.t});
    simulateReply(c.id);
  }

  function toggleRec(){
    const bar=$('#recbar'); if(!bar) return;
    const mic=$('#micbtn');
    if(mic.classList.contains('mic-recording')){
      clearInterval(recT); mic.classList.remove('mic-recording'); bar.style.display='none';
      // send a voice note
      const c=S.contacts.find(x=>x.id===S.activeId);
      const secs=parseInt($('#rectime').textContent.split(':')[1])||0;
      S.conversations[c.id].push({id:'v'+Date.now(),from:'me',t:QG.now(),date:'Today',voice:{dur:secs||5},sent:true});
      renderMessages(); renderListOnly();
    } else {
      mic.classList.add('mic-recording'); bar.style.display='flex';
      let s=0; $('#rectime').textContent='0:00';
      recT=setInterval(()=>{ s++; $('#rectime').textContent='0:'+String(s).padStart(2,'0'); },1000);
    }
  }

  // Simulate the other party typing + replying
  function simulateReply(cid){
    const c=S.contacts.find(x=>x.id===cid);
    setTimeout(()=>{
      const hdr=$('#hdr-sub');
      if(hdr&&S.activeId===cid){ hdr.textContent='typing…'; hdr.className='sub typing'; }
      // show typing bubble
      const mw=$('#msgs');
      if(mw&&S.activeId===cid){
        const tb=document.createElement('div'); tb.className='typing-bubble'; tb.dataset.show='1';
        tb.innerHTML='<i></i><i></i><i></i>';
        mw.appendChild(tb); mw.scrollTop=mw.scrollHeight;
      }
      setTimeout(()=>{
        const rep=U2.nextReply();
        const m={id:'r'+Date.now(), from:cid, text:rep, t:QG.now(), date:'Today'};
        S.conversations[cid].push(m);
        $$('.typing-bubble').forEach(t=>t.remove());
        if(S.activeId===cid){ renderMessages(); if($('#hdr-sub')){$('#hdr-sub').textContent=c.online?'Active now':c.lastSeen; $('#hdr-sub').classList.remove('typing');} }
        renderListOnly();
      },1500);
    },600);
  }

  // ---------------- DETAIL PANEL ----------------
  function renderDetail(){
    const d=$('#detail'); if(!d) return;
    const c=S.contacts.find(x=>x.id===S.activeId);
    if(!c){ d.innerHTML='<div class="chat-empty" style="padding:60px"><img class="q-logo lg" src="img/logo.png" alt="Quickgram"><h3 style="margin-top:16px">Details</h3><p>Select a chat to see info.</p></div>'; return; }

    // Custom nickname (local only, not saved to contact)
    const customNick = S.customNicknames && S.customNicknames[c.id] ? S.customNicknames[c.id] : '';

    d.innerHTML=`
      <div class="detail-head">
        ${U.avatar(c,'lg')}
        <div class="d-name">${customNick || c.name} ${c.verified?`<span style="color:var(--info);vertical-align:middle">${U.icon('verified',16)}</span>`:''}</div>
        <div class="d-status">${c.online?'Active now':c.lastSeen}</div>
      </div>
      <div class="detail-sec">
        <div class="d-row"><div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('phone',18)}</div>
          <div style="flex:1"><div class="d-label">${T('phone')}</div><div class="d-value">${c.phone||'—'}</div></div>
          <button class="btn-icon btn-call" style="width:36px;height:36px">${U.icon('call',16)}</button>
          <button class="btn-icon btn-call" style="width:36px;height:36px">${U.icon('video',16)}</button>
        </div>
        <div class="d-row"><div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('at',18)}</div>
          <div style="flex:1"><div class="d-label">${T('username')}</div><div class="d-value">${c.username||'—'}</div></div>
        </div>
        <div class="d-row"><div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('info',18)}</div>
          <div style="flex:1"><div class="d-label">${T('about')}</div><div class="d-value bio-field" contenteditable="false">${c.about||'No info'}</div></div>
        </div>
        <!-- Custom nickname toggle visible only to user -->
        ${S.username===c.username||!c.username ?
          `<div class="d-row" style="margin-top:8px">
            <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('edit',18)}</div>
            <div style="flex:1">
              <div class="d-label">${T('customNickname')}</div>
              <input type="text" class="custom-nick-input" value="${customNick||''}" style="width:100%;padding:6px 8px;border:1px solid var(--line-2);border-radius:var(--r-sm);background:var(--surface);color:var(--text-1);font-size:12px;outline:none">
              <div style="font-size:10px;color:var(--text-3);margin-top:4px">${T('customNickVisibleOnlyToYou')}</div>
            </div>
          </div>` : ''
        }
        <!-- Personal notes -->
        ${S.notes && S.notes[c.id] ?
          `<div class="d-row" style="margin-top:8px">
            <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('note',18)}</div>
            <div style="flex:1">
              <div class="d-label">${T('personalNote')}</div>
              <textarea class="note-textarea" rows="2" style="width:100%;padding:6px 8px;border:1px solid var(--line-2);border-radius:var(--r-sm);background:var(--surface);color:var(--text-1);font-size:12px;outline:none;resize:vertical">${S.notes[c.id]||''}</textarea>
            </div>
          </div>` : ''
        }
        <div class="d-row"><div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('star',18)}</div>
          <div style="flex:1"><div class="d-label">${T('favorites')}</div><div class="d-value">${c.fav?'Favourite':'Mark as favourite'}</div></div>
        </div>
        <div class="d-row"><div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('list',18)}</div>
          <div style="flex:1"><div class="d-label">${T('addToList')}</div><div class="d-value">${c.list?'Removed from list':'Add to list'}</div></div>
        </div>
        <div class="d-row"><div class="sr-icon" style="background:rgba(255,93,122,.15);color:var(--danger)">${U.icon('shield',18)}</div>
          <div style="flex:1"><div class="d-label">${T('block')}</div><div class="d-value">${c.blocked?'Unblock':'Block this contact'}</div></div>
        </div>
        <div class="d-row"><div class="sr-icon" style="background:rgba(255,93,122,.15);color:var(--info)">${U.icon('lock',18)}</div>
          <div style="flex:1"><div class="d-label">${T('chatLock')}</div><div class="d-value">${c.locked?'Locked':'Lock chat'}</div></div>
        </div>
        <div class="d-row"><div class="sr-icon" style="background:rgba(255,93,122,.15);color:var(--info)">${U.icon('shield',18)}</div>
          <div style="flex:1"><div class="d-label">${T('encryption')}</div><div class="d-value">${T('endToEndEncrypted')}</div></div>
        </div>
        <div class="d-row"><div class="sr-icon" style="background:rgba(255,93,122,.15);color:var(--warning)">${U.icon('clock',18)}</div>
          <div style="flex:1"><div class="d-label">${T('disappearingMessages')}</div><div class="d-value">${c.disappearing?'24h':'Off'}</div></div>
        </div>
      </div>
      <div class="detail-sec">
        <h4>${T('commonGroups')}</h4>
        ${c.group?`<div>${c.members||0} members ${c.name?'Group: '+c.name:''}</div>` : '<p>Not a group chat</p>'}
      </div>
      <div class="detail-sec">
        <h4>${T('sharedMediaFilesLinks')}</h4>
        <div class="media-grid">
          ${S.sharedMedia && S.sharedMedia[c.id] ? S.sharedMedia[c.id].map(m=>`<div class="mg-item"><div class="mg-type ${m.type}">${m.type==='image'?U.icon('image',20):U.icon('file',20)}</div><img src="${m.url}" loading="lazy"></div>`).join('') : '<p>No shared media yet</p>'}
        </div>
      </div>
      <div class="detail-sec">
        <div class="d-row"><div class="sr-icon" style="background:rgba(255,93,122,.15);color:var(--danger)">${U.icon('trash',18)}</div>
          <div style="flex:1">
            <div class="d-label">${T('deleteContact')}</div>
            <div class="d-value" style="color:var(--danger);font-weight:600">Delete ${c.name}</div>
            <div style="font-size:10px;color:var(--text-3);margin-top:4px">${T('deleteContactConfirm')}</div>
            <button class="btn btn-danger btn-small" style="margin-top:8px;width:100%;padding:6px;">${T('delete')}</button>
          </div>
        </div>
      </div>
    </div>`;

    // Event handlers
    $$('.bio-field',d).forEach(f=>f.onblur=()=>{ const v=f.textContent.trim(); S.contacts.find(c=>c.id===S.activeId)&&(S.contacts.find(c=>c.id===S.activeId).about=v); QG.persist(); });
    $$('.custom-nick-input',d).forEach(i=>i.onchange=()=>{ if(S.customNicknames) S.customNicknames[S.activeId]=i.value; QG.persist(); });
    $$('.note-textarea',d).forEach(t=>t.onblur=()=>{ if(S.notes) S.notes[S.activeId]=t.value; QG.persist(); });
    $$('.btn-icon.btn-call',d).forEach(b=>b.onclick=()=>{
      if(b.innerHTML.includes('video')) startVideoCall(c.id);
      else startCall(c.id);
    });
    $$('.d-row:last-child button',d).forEach(b=>b.onclick=()=>{
      if(confirm(T('deleteContactConfirm'))){
        const idx = S.contacts.findIndex(x=>x.id===S.activeId);
        if(idx>-1){
          S.contacts.splice(idx,1);
          QG.persist();
          renderSidebar();
          closeModal();
          toast(T('contactDeleted') + ': ' + c.name);
        }
      }
    });
    $$('.toggle',d).forEach(t=>t.onclick=()=>t.classList.toggle('on'));
    $$('.mg-item',d).forEach(g=>g.onclick=()=>openViewer(g.dataset.img,'Shared photo',c.name));
  }

  // ---------------- BOTTOM NAV (mobile) ----------------
  function renderBnav(active){
    active = active || 'chats';
    const b=$('#bnav'); if(!b) return;
    const items=[
      ['chats','dot',T('chats')],['stories','image',T('stories')],['calls','phone',T('calls')],['profile','user',T('profile')]
    ];
    b.innerHTML=items.map(([t,ic,label])=>`
      <div class="bn-item ${t===active?'active':''}" data-bn="${t}">${U.icon(ic,20)}<span>${label}</span></div>`).join('');
    $$('.bn-item',b).forEach(i=>i.onclick=()=>{
      const t=i.dataset.bn;
      if(t==='chats'){ enterApp(); return; }
      if(t==='stories'){ openStories(); return; }
      if(t==='calls'){ openCallsList(); return; }
      if(t==='profile') openProfile();
    });
  }

  // ---------------- MODALS ----------------
  function openModal(html){ const m=$('#modal'); if(!m) return; m.innerHTML=html; $('#overlay')?.classList.add('open'); $$('.modal-close').forEach(b=>b.onclick=closeModal); }
  function closeModal(){ $('#overlay')?.classList.remove('open'); }

  function openNewChat(){
    const rows=S.contacts.filter(c=>c.id!==S.activeId&&!c.group).map(c=>`
      <div class="contact-row" data-id="${c.id}">
        ${U.avatar(c,'sm')}
        <div style="flex:1;min-width:0"><div class="cr-name">${c.name}</div><div class="cr-sub">${c.online?'Active now':c.lastSeen}</div></div>
        <span style="color:var(--text-4)">${U.icon('arrow',16)}</span>
      </div>`).join('');
    openModal(`<button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('plus',18)} New conversation</h3>
      <div class="search-box" style="margin-bottom:12px">${U.icon('search',18)}<input id="modal-q" placeholder="Search contacts"></div>
      <button class="btn btn-primary" id="open-add-contact" style="width:100%;margin-bottom:10px">${U.icon('plus',16)} ${T('addContact')}</button>
      <div class="scroll" style="max-height:40vh">${rows}</div>`);
    $('#open-add-contact').onclick=()=>{ closeModal(); openAddContact(); };
    $$('.contact-row').forEach(r=>r.onclick=()=>{ closeModal(); openChat(r.dataset.id); });
    $('#modal-q').oninput=(e)=>{
      const q=e.target.value.toLowerCase();
      $$('.contact-row').forEach(r=>{ const c=S.contacts.find(x=>x.id===r.dataset.id); r.style.display=c.name.toLowerCase().includes(q)?'flex':'none'; });
    };
  }

  // ---------------- ADD CONTACT MODAL ----------------
  function openAddContact(){
    const countries = ['+880 (Bangladesh)','+1 (USA/Canada)','+44 (UK)','+86 (China)','+91 (India)','+886 (Taiwan)','+62 (Indonesia)','+84 (Vietnam)'];
    openModal(`<button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('plus',18)} ${T('addContact')}</h3>
      <div class="detail-sec" style="display:flex;flex-direction:column;gap:12px">
        <div class="set-row" id="vcf-import-row" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:var(--r-md);cursor:pointer">
          <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('phone',18)}</div>
          <div style="flex:1">
            <div style="font-weight:600">${T('firstName')}</div>
            <input class="input-flat" id="add-firstname" type="text" placeholder="${T('firstName')}" style="width:100%;background:transparent;border:none;color:var(--text-1);font-weight:600;padding:6px 0;outline:none">
          </div>
        </div>
        <div class="set-row" id="sync-contacts-row" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:var(--r-md);cursor:pointer">
          <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('phone',18)}</div>
          <div style="flex:1">
            <div style="font-weight:600">${T('lastName')}</div>
            <input class="input-flat" id="add-lastname" type="text" placeholder="${T('lastName')}" style="width:100%;background:transparent;border:none;color:var(--text-1);font-weight:600;padding:6px 0;outline:none">
          </div>
        </div>
        <div class="set-row" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:var(--r-md);cursor:pointer">
          <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('phone',18)}</div>
          <div style="flex:1">
            <div style="font-weight:600">${T('countryCode')}</div>
            <select class="input" id="add-countrycode" style="width:100%;margin-top:6px;padding:8px 10px">
              ${countries.map(c=>`<option value="${c.split(' ')[0]}">${c}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="set-row" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:var(--r-md);cursor:pointer">
          <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('at',18)}</div>
          <div style="flex:1">
            <div style="font-weight:600">${T('username')}</div>
            <input class="input-flat" id="add-username" type="text" placeholder="${T('username')}" style="width:100%;background:transparent;border:none;color:var(--text-1);font-weight:600;padding:6px 0;outline:none">
          </div>
        </div>
        <div class="set-row" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:var(--r-md);cursor:pointer">
          <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('qr-code',18)}</div>
          <div style="flex:1">
            <div style="font-weight:600">${T('scanQr')}</div>
            <p style="font-size:12px;color:var(--text-3)">${T('myQr')}: ${T('quickgramUser')} noorhasan</p>
          </div>
        </div>
        <div class="set-row" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:var(--r-md);cursor:pointer">
          <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('link',18)}</div>
          <div style="flex:1">
            <div style="font-weight:600">${T('inviteToQuickgram')}</div>
            <p style="font-size:12px;color:var(--text-3)">${T('nonUser')} — ${T('inviteFriendsShort')}</p>
          </div>
        </div>
        <div class="set-row" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:var(--r-md);cursor:pointer">
          <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('download',18)}</div>
          <div style="flex:1">
            <div style="font-weight:600">${T('importVcf')}</div>
            <p style="font-size:12px;color:var(--text-3)">$.vcf file আপলোড করুন</p>
            <input type="file" id="vcf-import-file" accept=".vcf" style="display:none;width:1px;height:1px">
          </div>
        </div>
        <div class="set-row" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:var(--r-md);cursor:pointer">
          <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('upload',18)}</div>
          <div style="flex:1">
            <div style="font-weight:600">${T('exportVcf')}</div>
            <p style="font-size:12px;color:var(--text-3)">${T('exportVcfDesc')} — ${T('contact')} ${T('phone')} ${T('username')}</p>
            <button class="btn btn-link text-primary" id="vcf-export-btn">${T('exportVcf')}</button>
          </div>
        </div>
        <div class="set-row" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:var(--r-md);cursor:pointer">
          <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon('sync',18)}</div>
          <div style="flex:1">
            <div style="font-weight:600">${T('syncContacts')}</div>
            <p style="font-size:12px;color:var(--text-3)">${T('syncContactsDesc')} — ${T('peopleYouMayKnow')}</p>
          </div>
        </div>
      </div>
      <div style="margin-top:20px;display:flex;gap:10px;align-items:center">
        <button class="btn btn-primary" id="add-contact-save" style="flex:1">${T('save')}</button>
        <button class="btn btn-secondary" id="add-contact-cancel">Cancel</button>
      </div>`);

    // vCard import handler
    $('#vcf-import-row').onclick=()=>$('#vcf-import-file').click();
    $('#sync-contacts-row').onclick=()=>{
      S.contactSyncEnabled=!S.contactSyncEnabled;
      QG.persist();
      toast(S.contactSyncEnabled?T('contactAdded'):T('clearSyncedContacts'));
    };
    $('#vcf-import-file').onchange = function(e){
      const files = e.target.files;
      if(!files.length) return;
      const reader = new FileReader();
      reader.onload = function(e){
        const vcfText = e.target.result;
          const imported=parseVcf(vcfText);
          let added=0;
          imported.forEach(vcontact => {
          const exists = S.contacts.find(c=>c.phone===vcontact.phone || c.username===vcontact.username);
          if(exists){ return toast(T('contactAlreadyExists')); }
          const contact = {
            id: 'c' + Date.now() + Math.random(),
            name: vcontact.name || vcontact.username,
            username: vcontact.username || 'user' + Date.now(),
            color: ['violet','pink','blue','teal','amber','orange','cyan','rose','sky','lime'][Math.floor(Math.random()*10)],
            online: Math.random() > 0.3,
            lastSeen: 'Active now',
            about: vcontact.about || '',
            phone: vcontact.phone,
            fav: false,
            label: 'Friends',
            isUser: vcontact.isUser !== undefined ? vcontact.isUser : true,
            group: false
          };
          S.contacts.push(contact);
          added++;
        });
        QG.persist();
        renderSidebar();
        renderDetail();
        toast(added ? (T('contactAdded') + ': ' + added) : 'No new vCard contacts');
      };
      reader.readAsText(files[0]);
    };

    $('#add-contact-save').onclick = () => {
      const firstName = $('#add-firstname').value.trim();
      const lastName = $('#add-lastname').value.trim();
      const username = $('#add-username').value.trim();
      if(!firstName) return toast(T('firstName') + ' ' + T('required'));

      const countryCode = $('#add-countrycode').value || '+880';
      const phone = countryCode + ' ' + Math.floor(Math.random() * 9000000) + 1000000; // simulated

      // Check for duplicate
      const exists = S.contacts.find(c=>c.phone===phone || c.username===username);
      if(exists){ return toast(T('contactAlreadyExists')); }

      const online=Math.random()>0.3;
      const newContact = {
        id: 'c' + Date.now(),
        name: firstName + ' ' + (lastName||''),
        username: username || 'user' + Date.now(),
        color: ['violet','pink','blue','teal','amber','orange','cyan','rose','sky','lime'][Math.floor(Math.random()*10)],
        online,
        lastSeen: online?'Active now':'Last seen '+Math.floor(Math.random()*24)+'h ago',
        about: '',
        phone: phone,
        fav: false,
        label: 'Friends',
        isUser: true,
        group: false
      };

      // Check for duplicate by phone/username
      const dup = S.contacts.find(c=>c.phone===newContact.phone || c.username===newContact.username);
      if(dup){ return toast(T('mergedSuccess') + ' - ' + dup.name + ' ' + T('alreadyExists')); }

      S.contacts.push(newContact);
      QG.persist();
      renderSidebar();
      renderDetail();
      closeModal();
      toast(T('contactAdded') + ': ' + newContact.name);
    };

    $('#add-contact-cancel').onclick = closeModal;
    // vCard export handler
    $('#vcf-export-btn').onclick = () => {
      const contact = S.contacts.find(c=>c.id===S.activeId) || S.contacts[0];
      if(!contact) return toast(T('noContactSelected'));
      const vcf = `BEGIN:VCARD\nVERSION:3.0\nN:${contact.lastName||''};${contact.name||''};;;;\nFN:${contact.name||contact.username}\nTEL:${contact.phone}\nUID:${contact.username}\nEND:VCARD`;
      const blob = new Blob([vcf], {type: 'text/vcard'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = (contact.name || 'contact') + '.vcf'; a.click();
      URL.revokeObjectURL(url);
      toast(T('exportVcf') + ' completed');
    };
  }

  // ---------------- vCard PARSE ----------------
  function parseVcf(vcfText){
    const contacts = [];
    // Simple vCard parser - handle common format
    const vcardRegex = /BEGIN:VCARD([\s\S]*?)END:VCARD/g;
    let match;
    while((match = vcardRegex.exec(vcfText)) !== null){
      const vcard = match[1];
      const extract = (field)=> (new RegExp('^'+field+':(.+)$', 'm')).exec(vcard)?.[1]||'';
      const name = extract('N') || extract('FN') || '';
      const parts = name.split(' ');
      const firstName = parts[0] || '';
      const lastName = parts.slice(1).join(' ') || '';
      const username = extract('UID') || '';
      const phone = extract('TEL') || '';
      const about = extract('NOTE') || '';
      const isUser = !phone.includes('Support') && !phone.includes('Quickgram'); // heuristic
      contacts.push({ name: name.trim(), firstName: firstName, lastName: lastName, username, phone, about, isUser });
    }
    return contacts;
  }

  function openEmoji(){
    const set=['😀','😂','😍','🤩','😎','🥳','🤔','😢','👍','👏','💯','🔥','❤️','✨','🎉','👀','🙌','💬','🚀','🌙','☕','🏀','🎧','📌','✅','⭐','🍀','🌈','💪','🫶'];
    openModal(`<button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('smile',18)} Quick reactions</h3>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">
        ${set.map(e=>`<button style="font-size:26px;padding:10px;border-radius:var(--r-md);background:var(--surface)" class="e-btn">${e}</button>`).join('')}`);
    $$('.e-btn').forEach(b=>b.onclick=()=>{ appendEmoji(b.textContent); });
  }
  function appendEmoji(e){
    const c=S.contacts.find(x=>x.id===S.activeId); if(!c) return;
    S.conversations[c.id].push({id:'e'+Date.now(),from:'me',text:e,t:QG.now(),date:'Today',sent:true});
    renderMessages(); renderListOnly();
    closeModal();
  }

  function openAttach(c){
    const items=[
      {i:'image', l:T('photosAndVideos'), s:T('fromGalleryOrCamera'), kind:'photo'},
      {i:'camera', l:T('takePhotoVideo'), s:T('useYourCamera'), kind:'camera'},
      {i:'clip', l:T('document'), s:T('pdfDocsAndFiles'), kind:'document'},
      {i:'users', l:T('contact'), s:T('shareAContactCard'), kind:'contact'},
      {i:'image', l:T('location'), s:T('sendYourLiveLocation'), kind:'location'},
      {i:'mic', l:T('voiceNote'), s:T('recordAndSendANote'), kind:'voice'},
    ];
    openModal(`<button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('clip',18)} Attach</h3>
      ${items.map(it=>`<div class="set-row" data-kind="${it.kind}"><div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon(it.i,18)}</div>
        <div style="flex:1"><div>${it.l}</div><div style="font-size:12px;color:var(--text-3)">${it.s}</div></div></div>`).join('')}`);
    $$('[data-kind]').forEach(r=>r.onclick=()=>{
      closeModal();
      const kind=r.dataset.kind;
      const c2=S.contacts.find(x=>x.id===S.activeId);
      if(kind==='photo'||kind==='camera'){
        const input=document.createElement('input');
        input.type='file';
        input.accept=kind==='camera'?'image/*':'image/*,video/*';
        if(kind==='camera') input.capture='environment';
        input.onchange=()=>{
          const file=input.files&&input.files[0]; if(!file) return;
          const reader=new FileReader();
          reader.onload=()=>{
            S.conversations[c2.id].push({id:'i'+Date.now(),from:'me',media:reader.result,t:QG.now(),date:'Today',sent:true});
            QG.persist(); renderMessages(); renderListOnly(); toast(file.type.startsWith('video/')?'Video sent':'Photo sent');
          };
          reader.readAsDataURL(file);
        };
        input.click();
      } else if(kind==='document'){
        const input=document.createElement('input');
        input.type='file';
        input.accept='.pdf,.doc,.docx,.txt,.zip';
        input.onchange=()=>{
          const file=input.files&&input.files[0]; if(!file) return;
          S.conversations[c2.id].push({id:'d'+Date.now(),from:'me',text:'Document: '+file.name,t:QG.now(),date:'Today',sent:true,file:{name:file.name,size:file.size,type:file.type}});
          QG.persist(); renderMessages(); renderListOnly(); toast('Document attached');
        };
        input.click();
      } else if(kind==='location'){
        if(!navigator.geolocation){ toast('Location is unavailable in this browser'); return; }
        navigator.geolocation.getCurrentPosition(pos=>{
          const {latitude,longitude}=pos.coords;
          S.conversations[c2.id].push({id:'l'+Date.now(),from:'me',text:'Live location: '+latitude.toFixed(5)+', '+longitude.toFixed(5),t:QG.now(),date:'Today',sent:true});
          QG.persist(); renderMessages(); renderListOnly(); toast('Live location sent');
        },()=>toast('Location permission was denied'),{enableHighAccuracy:true,timeout:10000});
      } else if(kind==='contact'){
        const owner=S.me;
        S.conversations[c2.id].push({id:'k'+Date.now(),from:'me',text:'Contact: '+owner.name+' · '+owner.phone,t:QG.now(),date:'Today',sent:true});
        QG.persist(); renderMessages(); renderListOnly(); toast('Contact card sent');
      } else if(kind==='voice'){
        bindComposer(); toggleRec(); return;
      }
    });
  }

  // ---------------- THEME (dark / light / auto) ----------------
  const themeOpts=[
    {id:'dark',  i:'moon',    n:'Dark'},
    {id:'light', i:'sun',     n:'Light'},
    {id:'auto',  i:'auto',    n:'Auto (match system)'}
  ];
  function applyTheme(){
    const root=document.documentElement;
    if(S.theme==='light'){ root.setAttribute('data-theme','light'); }
    else if(S.theme==='dark'){ root.removeAttribute('data-theme'); }
    else { // auto
      const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      if(dark) root.removeAttribute('data-theme'); else root.setAttribute('data-theme','light');
    }
    // keep media query listener alive for auto mode
    if(S.theme==='auto' && window.matchMedia && !window.__qgThemeMq){
      window.__qgThemeMq = window.matchMedia('(prefers-color-scheme: dark)');
      window.__qgThemeMq.addEventListener('change', ()=>{ if(S.theme==='auto') applyTheme(); });
    }
  }
  function themeLabel(){
    return S.theme==='light'?'Light':(S.theme==='auto'?'Auto':'Dark');
  }
  function openThemeSettings(){
    openModal(`<button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('moon',18)} ${T('darkTheme')}</h3>
      <div class="detail-sec" style="display:flex;flex-direction:column;gap:8px">
        ${themeOpts.map(o=>`
          <div class="set-row theme-opt ${S.theme===o.id?'active':''}" data-th="${o.id}" style="display:flex;align-items:center;gap:12px;padding:12px;background:${S.theme===o.id?'var(--surface-2)':'var(--surface)'};border:1px solid ${S.theme===o.id?'var(--line-2)':'var(--line)'};border-radius:var(--r-md);cursor:pointer">
            <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon(o.i,18)}</div>
            <div style="flex:1;font-weight:600">${o.n}</div>
            ${S.theme===o.id?`<span style="color:var(--online)">${U.icon('check',18)}</span>`:''}
          </div>
        `).join('')}
      </div>`);
    $$('.theme-opt').forEach(o=>o.onclick=()=>{
      S.theme=o.dataset.th;
      applyTheme();
      QG.persist();
      closeModal();
      toast(T('darkTheme')+': '+themeLabel());
    });
  }

  function openSettings(){
    const rows=[
      {i:'user', l:T('editProfile'), s:'Name, photo & about', key:'edit'},
      {i:'bell', l:T('notifications'), s:'Tones & preview', key:'notif'},
      {i:'globe', l:T('language'), s:(S.langs||[]).find(x=>x.id===S.lang)?.n||S.lang, key:'lang'},
      {i:'moon', l:T('darkTheme'), s:themeLabel(), key:'dark'},
      {i:'lock', l:T('privacy'), s:'Encryption, PIN, 2FA', key:'priv'},
      {i:'users', l:T('linkedDevices'), s:'2 devices', key:'link'},
    ];
    openModal(`<button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('settings',18)} ${T('settings')}</h3>
      ${rows.map(r=>`<div class="set-row" data-key="${r.key}"><div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon(r.i,18)}</div>
        <div style="flex:1"><div style="font-weight:600">${r.l}</div><div style="font-size:12px;color:var(--text-3)">${r.s}</div></div>
        <span style="color:var(--text-4)">${U.icon('arrow',16)}</span></div>`).join('')}
      <button class="btn btn-danger" style="width:100%;margin-top:14px" data-set="Sign out">${U.icon('logout',16)} ${T('signOut')}</button>`);
    $$('[data-key]').forEach(r=>r.onclick=()=>{
      const k=r.dataset.key;
      if(k==='edit') openProfile(true);
      else if(k==='notif') openNotifSettings();
      else if(k==='lang') openLanguageSettings();
      else if(k==='priv') openPrivacySettings();
      else if(k==='dark') openThemeSettings();
      else if(k==='link') openLinkedDevices();
      else toast(r.querySelector('div[style="font-weight:600"]').textContent);
    });
    $('[data-set="Sign out"]').onclick=()=>{
      closeModal();
      QG.persist();
      toast('Signed out');
      setTimeout(()=>location.reload(),400);
    };
  }

  function openLanguageSettings(){
    const langs=S.langs||[];
    openModal(`<button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('globe',18)} ${T('language')}</h3>
      <div class="lang-search"><input id="lang-search-in" placeholder="${T('search')}"></div>
      <div style="margin-top:10px;max-height:46vh;overflow:auto" id="lang-list">
        ${langs.map(l=>`
          <div class="set-row lang-row ${S.lang===l.id?'active':''}" data-lang="${l.id}">
            <div style="flex:1;font-weight:600">${l.n}</div>
            ${S.lang===l.id?`<span style="color:var(--online)">${U.icon('check',18)}</span>`:''}
          </div>
        `).join('')}
      </div>`);
    const ls=$('#lang-search-in');
    if(ls) ls.oninput=()=>{
      const q=(ls.value||'').toLowerCase();
      $$('.lang-row').forEach(r=>{
        r.style.display = r.textContent.toLowerCase().includes(q)?'':'none';
      });
    };
    $$('.lang-row').forEach(r=>r.onclick=()=>{
      S.lang=r.dataset.lang;
      QG.persist();
      closeModal();
      enterApp();
      const ln=(S.langs||[]).find(x=>x.id===S.lang);
      toast(T('language')+': '+(ln?ln.n:S.lang));
    });
  }
  function openPrivacySettings(){
    openModal(`<button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('lock',18)} ${T('privacy')}</h3>
      <div class="detail-sec">
        <div class="toggle-row"><div><div class="tr-label">${T('endToEndEncryption')}</div><div class="tr-sub">All messages are secure</div></div><button class="toggle ${S.privacy.encryption?'on':''}" data-key="encryption"></button></div>
        <div class="toggle-row"><div><div class="tr-label">Two-step verification</div><div class="tr-sub">PIN required on login</div></div><button class="toggle ${S.privacy.verification?'on':''}" data-key="verification"></button></div>
        <div class="toggle-row"><div><div class="tr-label">${T('appLock')}</div><div class="tr-sub">Require biometric/PIN</div></div><button class="toggle ${S.privacy.appLock?'on':''}" data-key="appLock"></button></div>
        <div class="toggle-row"><div><div class="tr-label">${T('readReceipts')}</div><div class="tr-sub">Show double blue ticks</div></div><button class="toggle ${S.privacy.readReceipts?'on':''}" data-key="readReceipts"></button></div>
      </div>`);
    $$('.toggle',$('#modal')).forEach(t=>t.onclick=()=>{
      t.classList.toggle('on');
      S.privacy[t.dataset.key]=t.classList.contains('on');
      QG.persist();
      toast(T('save'));
    });
  }

  function openLinkedDevices(){
    openModal(`<button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('users',18)} ${T('linkedDevices')}</h3>
      <div class="detail-sec" style="display:flex;flex-direction:column;gap:12px">
        <div style="display:flex;align-items:center;gap:12px;padding:8px;background:var(--surface);border-radius:var(--r-md)">
          <div style="font-size:24px">💻</div>
          <div style="flex:1"><div style="font-weight:600">Windows PC - Chrome</div><div style="font-size:12px;color:var(--text-3)">Active now · This device</div></div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;padding:8px;background:var(--surface);border-radius:var(--r-md)">
          <div style="font-size:24px">📱</div>
          <div style="flex:1"><div style="font-weight:600">iPhone 15 Pro</div><div style="font-size:12px;color:var(--text-3)">Last seen 2 hours ago</div></div>
        </div>
        <button class="btn btn-primary" style="margin-top:10px" id="link-new-dev">${U.icon('plus',16)} ${S.lang==='bn'?'নতুন ডিভাইস লিংক করুন':'Link New Device'}</button>
      </div>`);
    $('#link-new-dev').onclick=()=>{
      const code='QG-'+Math.random().toString(36).slice(2,10).toUpperCase();
      if(navigator.clipboard) navigator.clipboard.writeText(code).catch(()=>{});
      S.linkedDevices.push({id:code,name:'Pending device',detail:'Link code copied'});
      QG.persist();
      toast((S.lang==='bn'?'ডিভাইস লিংক কোড':'Device link code')+': '+code);
    };
  }

  function openNotifSettings(){
    openModal(`<button class="modal-close">${U.icon('close',16)}</button>
      <h3>${U.icon('bell',18)} ${T('notifications')}</h3>
      <div class="detail-sec">
        <div class="toggle-row"><div><div class="tr-label">${T('pushNotifications')}</div><div class="tr-sub">Messages & calls</div></div><button class="toggle ${S.notifications.push?'on':''}" data-key="push"></button></div>
        <div class="toggle-row"><div><div class="tr-label">${T('sound')}</div><div class="tr-sub">Message tones</div></div><button class="toggle ${S.notifications.sound?'on':''}" data-key="sound"></button></div>
        <div class="toggle-row"><div><div class="tr-label">${T('vibration')}</div><div class="tr-sub">Haptic feedback</div></div><button class="toggle ${S.notifications.vibration?'on':''}" data-key="vibration"></button></div>
        <div class="toggle-row"><div><div class="tr-label">Do not disturb</div><div class="tr-sub">Quiet hours 22:00–07:00</div></div><button class="toggle ${S.notifications.quiet?'on':''}" data-key="quiet"></button></div>
      </div>`);
    $$('.toggle',$('#modal')).forEach(t=>t.onclick=()=>{
      t.classList.toggle('on');
      S.notifications[t.dataset.key]=t.classList.contains('on');
      QG.persist();
      toast(T('save'));
    });
  }

  function openProfile(editMode){
    const rows = [
      {i:'user', l:T('displayName'), v:S.me.name, id:'p-name-in'},
      {i:'info', l:T('about'), v:S.me.about, id:'p-about-in'},
      {i:'phone', l:T('phone'), v:S.me.phone, readonly:true},
    ];

    const html = `
      <button class="modal-close">${U.icon('close', 16)}</button>
      <div class="profile-hero" style="border:none;padding:0 0 20px">
        <div style="position:relative">
          ${U.avatar(S.me, 'lg')}
          <button class="btn-icon" id="p-avatar-btn" style="position:absolute;bottom:0;right:0;background:var(--q-500);width:32px;height:32px;border:none">${U.icon('camera', 16)}</button>
        </div>
        <div class="p-name">${S.me.name}</div>
        <div class="p-phone">${S.me.phone}</div>
      </div>
      <div style="margin-top:8px">
        ${rows.map(r => `
          <div class="set-row" style="background:transparent;cursor:default">
            <div class="sr-icon" style="background:var(--accent-soft);color:var(--q-300)">${U.icon(r.i, 18)}</div>
            <div style="flex:1;min-width:0">
              <div style="font-size:12px;color:var(--text-4)">${r.l}</div>
              ${r.readonly ? `<div class="d-value" style="padding:4px 0">${r.v}</div>` : `<input class="input-flat" id="${r.id}" value="${r.v}" style="width:100%;background:transparent;border:none;color:var(--text-1);font-weight:600;padding:4px 0;outline:none">`}
            </div>
          </div>
        `).join('')}
      </div>
      <div style="margin-top:20px;display:flex;gap:10px;align-items:center">
        <button class="btn btn-primary" id="p-save" style="flex:1">${T('save')}</button>
        <button class="btn btn-danger" id="p-signout" style="display:flex;align-items:center;justify-content:center;padding:0 16px">${U.icon('logout', 16)}</button>
      </div>
    `;

    openModal(html);

    $('#p-avatar-btn').onclick=()=>{
      const input=document.createElement('input');
      input.type='file'; input.accept='image/*';
      input.onchange=()=>{
        const file=input.files&&input.files[0]; if(!file) return;
        const reader=new FileReader();
        reader.onload=()=>{ S.me.avatar=reader.result; QG.persist(); openProfile(true); toast(T('profileUpdated')); };
        reader.readAsDataURL(file);
      };
      input.click();
    };

    $('#p-save').onclick = () => {
      const newName = $('#p-name-in').value.trim();
      const newAbout = $('#p-about-in').value.trim();
      if (newName) {
        S.me.name = newName;
        S.me.about = newAbout;
        QG.persist();
        toast(T('profileUpdated'));
        closeModal();
        renderSidebar(); // refresh sidebar if needed
      }
    };

    $('#p-signout').onclick = () => {
      toast(T('signedOut'));
      setTimeout(() => location.reload(), 400);
    };
  }

  // ---------------- CALLS LIST ----------------
  function openCallsList(){
    app.className = 'app-root';
    app.innerHTML = `
    <div class="screen active main-layout">
      <div class="layout-shell glass" style="grid-template-columns:1fr">
        <div class="sidebar glass" style="border-radius:var(--r-xl)">
          <div class="sidebar-head">
            <div class="brand"><h3>Calls</h3></div>
            <button class="btn-icon">${U.icon('phone', 18)}</button>
          </div>
          <div class="chat-list scroll">
            ${S.contacts.slice(0, 5).map((c, i) => `
              <div class="chat-row">
                ${U.avatar(c)}
                <div class="chat-row-main">
                  <div class="chat-row-top">
                    <div class="chat-row-name">${c.name}</div>
                    <div class="chat-row-time">${i % 2 === 0 ? 'Yesterday' : 'Tuesday'}</div>
                  </div>
                  <div class="chat-row-last" style="color:${i % 3 === 0 ? 'var(--danger)' : 'var(--online)'}">
                    ${U.icon(i % 3 === 0 ? 'phone' : 'video', 12)} ${i % 3 === 0 ? 'Missed' : 'Outgoing'}
                  </div>
                </div>
                <button class="btn-icon" onclick="QG_START_CALL('${c.id}')">${U.icon('phone', 18)}</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
      <nav class="bottom-nav glass-strong" id="bnav"></nav>
    </div>`;
    renderBnav('calls');
    // Global helper for the dynamic HTML
    window.QG_START_CALL = (id) => {
      const c = S.contacts.find(x => x.id === id);
      if (c) startCall(c);
    };
  }

  // ---------------- STORIES ----------------
  function openStories(){
    app.className='app-root';
    app.innerHTML=`
    <div class="screen active main-layout">
      <div class="layout-shell glass stories-wrap" style="grid-template-columns:1fr">
        <div class="stories-head glass-strong" style="margin:0 -14px">
          <button class="btn-icon" id="stories-back">${U.icon('back',18)}</button>
          <h3>${T('stories')}</h3>
          <button class="btn btn-primary btn-sm" data-add>${U.icon('plus',16)} Add</button>
        </div>
        <div class="stories-grid">
          <div class="story-card" data-your style="background:linear-gradient(160deg,#a34e80,#53305c)">
            <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2;color:#fff;font-size:40px">${U.icon('plus',30)}</div>
            <div class="story-name">${T('yourStory')}</div>
          </div>
          ${S.stories.map(s=>`<div class="story-card" data-id="${s.id}" style="background:url(${s.img}) center/cover">
            <div class="story-name">${s.name}</div><div class="story-time">${s.time}</div>
          </div>`).join('')}
        </div>
      </div>
      <nav class="bottom-nav glass-strong" id="bnav"></nav>
    </div>
    <div class="overlay" id="overlay"><div class="modal glass-strong" id="modal"></div></div>
    <div class="viewer" id="viewer"></div>`;
    const ov=$('#overlay'); if(ov) ov.onclick=(e)=>{ if(e.target.id==='overlay') closeModal(); };
    renderBnav('stories');
    $('#stories-back').onclick=enterApp;
    $$('.story-card').forEach(sc=>sc.onclick=()=>{
      if(sc.hasAttribute('data-your')){ openStoryUploader(); return; }
      const s=S.stories.find(x=>x.id===sc.dataset.id);
      if(!s) return;
      openViewer(s.img, s.name, s.time);
    });
    $('[data-add]').onclick=openStoryUploader;
  }

  function openStoryUploader(){
    const input=document.createElement('input');
    input.type='file';
    input.accept='image/*,video/*';
    input.onchange=()=>{
      const file=input.files&&input.files[0]; if(!file) return;
      const reader=new FileReader();
      reader.onload=()=>{
        S.stories.unshift({id:'story'+Date.now(),name:S.me.name,color:'violet',img:reader.result,time:'Now'});
        QG.persist();
        openStories();
        toast(file.type.startsWith('video/')?'Video story added':'Story added');
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  // ---------------- VIEWER ----------------
  function openViewer(img,name,sub){
    const v=$('#viewer'); if(!v) return;
    v.innerHTML=`<div class="viewer-img" style="background:url(${img}) center/cover">
      <div class="v-progress" id="vprog"></div>
      <div class="viewer-meta">${U.avatar({name, color:'violet'},'sm')}
        <div><div class="v-name">${name}</div><div style="font-size:12px;color:var(--text-3)">${sub||''}</div></div>
      </div>
    </div>`;
    v.classList.add('open');
    setTimeout(()=>{ const p=$('#vprog'); if(p) p.style.width='100%'; },80);
    v.onclick=()=>{ v.classList.remove('open'); $('#vprog')&&($('#vprog').style.transition='none'); };
  }

  // ---------------- helpers ----------------
  let toastT;
  function toast(msg){
    let t=$('.toast'); if(!t){ t=document.createElement('div'); t.className='toast'; document.body.appendChild(t); }
    t.textContent=msg; t.classList.add('show'); clearTimeout(toastT);
    toastT=setTimeout(()=>t.classList.remove('show'),2200);
  }
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  const U2={ i:0, nextReply(){ const r=S.autoReplies[this.i%S.autoReplies.length]; this.i++; return r; } };

  // keyboard: escape closes modal
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeModal(); });

  // ---------------- REALTIME (QGNET) ----------------
  let netReady=false;
  const netTypingTimers={};
  function netSendMsg(payload){
    if(window.QGNET && QGNET.isConnected){
      QGNET.send(Object.assign({type:'msg'}, payload));
    } else if(window.QGNET){
      // offline: queue nothing — the local push above already updated the UI.
      QGNET.send(Object.assign({type:'msg'}, payload));
    }
  }
  function netMsgUpdate(m, field){
    if(!m || !S.activeId) return;
    QG.persist();
    if(!window.QGNET) return;
    const payload={type:'msg-update',id:m.id,cid:S.activeId};
    if(field==='text') payload.text=m.text;
    if(field==='pinned') payload.pinned=!!m.pinned;
    if(field==='reactions') payload.reactions=m.reactions||[];
    QGNET.send(payload);
  }
  function netTyping(cid, name){
    if(window.QGNET) QGNET.send({type:'typing', cid, name});
    clearTimeout(netTypingTimers[cid]);
    netTypingTimers[cid]=setTimeout(()=>{ if(window.QGNET) QGNET.send({type:'typing', cid, done:true}); },1500);
  }
  function applyInbound(rec){
    const cid=rec.cid; if(!cid) return;
    if(!S.contacts.some(c=>c.id===cid)) return; // unknown peer
    const arr=S.conversations[cid] || (S.conversations[cid]=[]);
    if(arr.some(m=>m.id===rec.id)) return; // dedupe (our own echo)
    arr.push({id:rec.id, from:rec.from, text:rec.text, t:rec.t || QG.now(), date:'Today', kind:rec.kind});
    if(S.activeId!==cid) S.unread[cid]=(S.unread[cid]||0)+1;
    if(S.activeId===cid){ renderMessages(); }
    renderListOnly();
  }
  function applyUpdate(upd){
    const arr=S.conversations[upd.cid]; if(!arr) return;
    const m=arr.find(x=>x.id===upd.id); if(!m) return;
    if(upd.text!==undefined){ m.text=upd.text; m.edited=true; }
    if(upd.pinned!==undefined) m.pinned=!!upd.pinned;
    if(upd.reactions) m.reactions=upd.reactions;
    if(S.activeId===upd.cid) renderMessages();
    renderListOnly();
  }
  function netTypingIndicator(d){
    const cid=d.cid; if(!cid || d.done) { const h=$('#hdr-sub'); if(h&&S.activeId===cid) h.classList.remove('typing'); return; }
    if(S.activeId===cid){ const h=$('#hdr-sub'); if(h){ h.textContent=d.name+' is typing…'; h.className='sub typing'; } }
  }
  function netPresence(d){
    if(d && d.presence){
      S._presence=d.presence;
      // reflect online/last-seen onto contacts where available
      S.contacts.forEach(c=>{ const p=(d.presence||{})[c.id]; if(p){ if(p.online) c.online=true; c.lastSeen = p.lastSeen ? ('last seen '+QG.now()) : c.lastSeen; } });
      if(S.activeId) renderChatWindow();
    }
  }
  if(window.QGNET){
    QGNET.on('connected',()=>{ netReady=true; toast('Connected to Quickgram sync'); });
    QGNET.on('disconnected',()=>{ netReady=false; });
    QGNET.on('msg', d=>{ applyInbound(d.msg); });
    QGNET.on('msg-update', d=>{ applyUpdate(d); });
    QGNET.on('typing', d=>{ netTypingIndicator(d); });
    QGNET.on('presence', d=>{ netPresence(d); });
  }
  // wire composer typing relay (patch oninput when composer rebinds)
  const _origBind=bindComposer;
  bindComposer=function(withReply){
    _origBind(withReply);
    const input=$('#composer-input');
    if(input && !input._qgTyping){
      input._qgTyping=true;
      input.addEventListener('input',()=>{ const c=S.contacts.find(x=>x.id===S.activeId); if(c&&input.value.trim()) netTyping(c.id, S.me.name); });
    }
  };

  // ---------------- boot ----------------
  applyTheme();
  authScreen();
})();