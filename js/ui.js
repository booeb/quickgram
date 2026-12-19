/* Quickgram — icons & render helpers */
(function(){
  const I = {
    search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.4-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
    video:'<path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    menu:'<path d="M4 12h16M4 6h16M4 18h16"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    send:'<path d="M5 12 3 21l18-9L3 3l2 9ZM5 12h13"/>',
    mic:'<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M19 10a7 7 0 0 1-14 0M12 17v4"/>',
    smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
    clip:'<path d="m21 12-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5Z"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/>',
    back:'<path d="m15 18-6-6 6-6"/>',
    arrow:'<path d="m9 18 6-6-6-6"/>',
    check:'<path d="m5 12 5 5L20 7"/>',
    double:'<path d="m2 12 4.5 4.5L14 7m-4.5 9L14 12.5 19.5 7"/>',
    dot:'<circle cx="12" cy="12" r="9"/>',
    close:'<path d="M6 6l12 12M18 6 6 18"/>',
    camera:'<path d="M4 8a2 2 0 0 1 2-2h1l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="3.5"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5L5 20"/>',
    more:'<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
    download:'<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16"/>',
    heart:'<path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 9.5 7c-2.5 4.5-9.5 9-9.5 9Z"/>',
    logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 13a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V20a2 2 0 0 1-4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 0 1 0-4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.4V4a2 2 0 0 1 4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 0 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1Z"/>',
    bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    auto:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l5 3"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 8a4 4 0 0 1 0 8M22 21a7 7 0 0 0-5-6.7"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
    play:'<path d="M6 4v16l14-8L6 4Z"/>',
    pause:'<path d="M8 5v14M16 5v14"/>',
    verified:'<path d="M12 2 14 4h4v4l2 2-2 2v4h-4l-2 2-2-2H6v-4L4 10l2-2V4h4l2-2Z"/>',
    reply:'<path d="m9 17-5-5 5-5M4 12h13a4 4 0 0 1 4 4v3"/>',
    forward:'<path d="m15 18 6-6-6-6"/><path d="M21 12H9a6 6 0 0 0-6 6v2"/>',
    star:'<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
    pencil:'<path d="M12 3v18M15 9l-3-3-6 3 3-3 6 3Z"/>',
copy:'<path d="M16 2l-6 6L8 5m4 5v12M16 2l-6 6L8 5"/>',
trash:'<path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m3 0v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7h12Z"/>',
    clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'bell-off':'<path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h11"/><path d="M12 2v2"/><path d="M17 17 7 7"/>'
    ,'at':'<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
    'qr-code':'<rect x="3" y="3" width="5" height="5"/><rect x="16" y="3" width="5" height="5"/><rect x="3" y="16" width="5" height="5"/><path d="M12 3v5M12 12h9M12 12v9M16 12v4h5M21 20v1"/>',
    'upload':'<path d="M12 16V4m0 0L8 8m4-4 4 4"/><path d="M4 20h16"/>',
    'sync':'<path d="M20 11a8 8 0 0 0-14.5-4L3 10m0-5v5h5M4 13a8 8 0 0 0 14.5 4l2.5-3m0 5v-5h-5"/>',
    'link':'<path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1"/>'
  };

  function icon(name, size=20){
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[name]||''}</svg>`;
  }
  function iconFill(name, size=20){
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" stroke="none">${I[name]||''}</svg>`;
  }
  function avatar(person, cls=''){
    const g = QG.GRADS[person.color]||QG.GRADS.violet;
    const dot = person.online ? `<span class="status-dot"></span>` : '';
    const content=person.avatar?`<img src="${person.avatar}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">`:QG.initials(person.name);
    return `<div class="avatar ${cls}" style="background:linear-gradient(135deg,${g[0]},${g[1]})">${content}${dot}</div>`;
  }
  function mediaBlock(seed){
    const isUrl = /^https?:|^data:image\//i.test(String(seed));
    const src = isUrl ? seed : QG.IMG(seed);
    const label = isUrl ? '' : seed;
    return `<div class="media"><img src="${src}" alt="" loading="lazy">${label?`<span class="media-label">${label}</span>`:''}</div>`;
  }
  function wave(n){
    let out=''; for(let i=0;i<n;i++){ out+=`<span style="height:${8+Math.round(Math.random()*14)}px"></span>`; }
    return out;
  }
  function voiceBlock(dur){
    return `<div class="voice-note" data-dur="${dur}"><button class="vn-play" aria-label="play">${iconFill('play',16)}</button><div class="vn-wave">${wave(22)}</div><span class="vn-dur">0:${String(dur).padStart(2,'0')}</span></div>`;
  }
  function fileRow(f){
    const colors={fig:'#c984ae',pdf:'#ff5d7a',md:'#4cc7ff',zip:'#fbbf24'};
    return `<div class="d-row" style="cursor:pointer"><div class="sr-icon" style="background:${colors[f.icon]||'#a34e80'}22;color:${colors[f.icon]||'#a34e80'};border:1px solid ${colors[f.icon]||'#a34e80'}33">${icon('image',18)}</div><div style="flex:1;min-width:0"><div class="d-value" style="overflow:hidden;text-overflow:ellipsis">${f.name}</div><div class="d-label">${f.size}</div></div><button class="btn-icon" style="width:34px;height:34px">${icon('download',16)}</button></div>`;
  }

  window.QGUI = { icon, iconFill, avatar, mediaBlock, voiceBlock, fileRow };
})();
