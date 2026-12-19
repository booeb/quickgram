/* Quickgram — realtime client (WebSocket to local Quickgram backend)
   - auto-connect, auto-reconnect with backoff
   - graceful degradation: if the backend is offline the app keeps working
     fully offline (all events are emitted locally as simulated events)
   - window.QGNET = { on, off, send, state, isConnected }
*/
(function(){
  const listeners = {};
  let ws = null, reconnectMs = 1500, closedByUser = false, connected = false;

  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  const url = proto + '://' + location.host + '/ws';

  function emit(type, data){
    (listeners[type] || []).forEach(fn => {
      try { fn(data); } catch (e) { console.warn('[QGNET]', e); }
    });
  }
  function on(type, fn){
    (listeners[type] || (listeners[type] = [])).push(fn);
    return () => off(type, fn);
  }
  function off(type, fn){
    listeners[type] = (listeners[type] || []).filter(f => f !== fn);
  }
  function send(obj){
    if (connected && ws && ws.readyState === 1) {
      try { ws.send(JSON.stringify(obj)); return true; } catch {}
    }
    // offline fallback: echo to local listeners so the UI still reacts
    emit('offline-' + (obj.type || 'unknown'), obj);
    return false;
  }
  function connect(){
    closedByUser = false;
    try {
      ws = new WebSocket(url);
    } catch {
      scheduleReconnect();
      return;
    }
    ws.onopen = () => {
      connected = true;
      reconnectMs = 1500;
      emit('connected', {});
    };
    ws.onmessage = (ev) => {
      let m;
      try { m = JSON.parse(ev.data); } catch { return; }
      switch (m.type) {
        case 'welcome': emit('welcome', m); break;
        case 'store': emit('store', m); break;
        case 'msg': emit('msg', m); break;
        case 'msg-update': emit('msg-update', m); break;
        case 'typing': emit('typing', m); break;
        case 'presence': emit('presence', m); break;
        case 'broadcast': emit('broadcast', m); break;
        default: emit('raw', m);
      }
    };
    ws.onclose = () => {
      const wasConnected = connected;
      connected = false;
      if (wasConnected) emit('disconnected', {});
      scheduleReconnect();
    };
    ws.onerror = () => { try { ws.close(); } catch {} };
  }
  function scheduleReconnect(){
    if (closedByUser) return;
    setTimeout(connect, reconnectMs);
    reconnectMs = Math.min(reconnectMs * 2, 30000);
  }

  window.QGNET = {
    on, off, send,
    get isConnected(){ return connected; },
    close(){ closedByUser = true; if (ws) try { ws.close(); } catch {} }
  };

  connect();
})();
