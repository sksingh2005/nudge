import { createHmac } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';

const key = process.env.SARVAM_API_KEY;
if (!key) throw new Error('Missing SARVAM_API_KEY');
const port = Number(process.env.VOICE_PORT || 8787);
// Android derives Origin from the socket URL. Browsers send the page origin.
const origins = new Set((process.env.VOICE_ORIGIN || '').split(',').map(value => value.trim()).filter(Boolean));
for (const host of ['localhost', '127.0.0.1']) {
  origins.add('http://' + host + ':8081');
  origins.add('http://' + host + ':' + port);
}
if (process.env.EXPO_PUBLIC_VOICE_RELAY?.startsWith('wss://')) {
  origins.add(new URL(process.env.EXPO_PUBLIC_VOICE_RELAY.replace(/^wss:/, 'https:')).origin);
}
const server = new WebSocketServer({
  host: '127.0.0.1', port, maxPayload: 32000,
  perMessageDeflate: false,
});
const recent = [];
server.on('listening', () => console.log('Voice relay listening on loopback'));
server.on('connection', (client, req) => {
  const language = req.url.slice(1);
  const now = Date.now();
  while (recent.length && recent[0] < now - 60000) recent.shift();
  if (!['hi','mr','en','ta','te','bn','kn','ml','gu','pa','or'].includes(language) || recent.length >= 24 || server.clients.size > 6 ||
      (req.headers.origin && !origins.has(req.headers.origin))) return client.close(1008);
  recent.push(now);
  const params = new URLSearchParams({ model:'saaras:v4', language_code:language==='or'?'od-IN':language+'-IN',
    stream_type:'fast', endpointing:'manual', encoding:'linear16', sample_rate:'16000' });
  const upstream = new WebSocket('wss://api.sarvam.ai/speech-to-text-realtime/ws?' + params, {
    headers: {'api-subscription-key':key}, handshakeTimeout:4000, maxPayload:65536,
  });
  let ready = false, ended = false, bytes = 0;
  const timeout = setTimeout(close, 34000);
  function close() {
    clearTimeout(timeout);
    client.close();
    if (upstream.readyState === WebSocket.CONNECTING) upstream.terminate();
    else upstream.close();
  }
  for (const socket of [client, upstream]) {
    socket.on('error', close);
    socket.on('close', close);
  }
  client.on('message', (data, binary) => {
    if (!ready || ended) return close();
    if (!binary && data.toString() === 'end' && bytes) {
      ended = true;
      upstream.send('{"event":"speech_end"}');
      return;
    }
    bytes += data.length;
    if (!binary || data.length % 2 || bytes > 928000 || upstream.bufferedAmount > 256000) return close();
    upstream.send(data);
  });
  upstream.on('message', data => {
    if (client.readyState !== WebSocket.OPEN) return;
    let message;
    try { message = JSON.parse(data.toString()); } catch { return close(); }
    if (message.event === 'session.begin') {
      upstream.send('{"event":"speech_start"}');
      ready = true;
      client.send('{"ready":true}');
    } else if (message.event === 'error') close();
    else if (typeof message.text === 'string') {
      const text = message.text.trim().slice(0,500);
      if (message.event === 'transcript.partial') client.send(JSON.stringify({partial:text}));
      if (ended && message.event === 'transcript.final') {
        const expires = Date.now() + 15000;
        const signature = createHmac('sha256', 'nudge-live:'+key)
          .update(JSON.stringify([language,expires,text])).digest('base64url');
        client.send(JSON.stringify({text,expires,signature}));
        close();
      }
    }
  });
});
