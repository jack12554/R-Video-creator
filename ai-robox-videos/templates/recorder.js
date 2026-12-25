/* (c) 2026 Hardest Tech | See LICENSE.md */
/* Record WebM button: replays from 0, records scene + captions + voiceover, fixes duration, auto-downloads.
   HTRecorder.attach({ canvas, renderAt, duration, audioUrl, drawOverlay, fileName, fps })
   Captions MUST be drawn in drawOverlay(ctx, t, w, h): HTML elements are never recorded. */
(function () {
  function vint(n) { const b = [0x01]; for (let i = 6; i >= 0; i--) b.push(Math.floor(n / 2 ** (8 * i)) % 256); return b; }
  function readVint(a, p, keep) {
    let len = 1, m = 0x80; while (len <= 8 && !(a[p] & m)) { m >>= 1; len++; }
    let v = keep ? a[p] : a[p] & (m - 1);
    for (let i = 1; i < len; i++) v = v * 256 + a[p + i];
    return { v, len };
  }
  /* MediaRecorder WebM has no Duration, so galleries show 0:00. Insert it into the Info element. */
  async function fixDuration(blob, seconds) {
    const head = new Uint8Array(await blob.slice(0, 4096).arrayBuffer());
    let p = 0;
    while (p < head.length - 16) {
      if (head[p] === 0x15 && head[p+1] === 0x49 && head[p+2] === 0xA9 && head[p+3] === 0x66) break;
      p++;
    }
    if (p >= head.length - 16) return blob;
    const size = readVint(head, p + 4), start = p + 4 + size.len, end = start + size.v;
    let q = start, scale = 1000000;
    while (q < end) {
      const id = readVint(head, q, true), s = readVint(head, q + id.len), d = q + id.len + s.len;
      if (id.v === 0x4489) return blob;
      if (id.v === 0x2AD7B1) { scale = 0; for (let i = 0; i < s.v; i++) scale = scale * 256 + head[d + i]; }
      q = d + s.v;
    }
    const dur = new Uint8Array(11); dur.set([0x44, 0x89, 0x88]);
    new DataView(dur.buffer).setFloat64(3, seconds * 1e9 / scale);
    return new Blob([blob.slice(0, p + 4), new Uint8Array(vint(size.v + 11)), blob.slice(start, end), dur, blob.slice(end)], { type: blob.type });
  }

  function attach(o) {
    const fps = o.fps || 30, src = o.canvas;
    const out = document.createElement('canvas'); out.width = src.width; out.height = src.height;
    const ctx = out.getContext('2d');
    const draw = (t) => { o.renderAt(t); ctx.drawImage(src, 0, 0); if (o.drawOverlay) o.drawOverlay(ctx, t, out.width, out.height); };
    out.style.cssText = 'position:fixed;inset:0;margin:auto;max-width:100vw;max-height:100vh;z-index:9998;background:#000';
    const btn = document.createElement('button'); btn.textContent = '\u25CF Record WebM';
    btn.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;padding:14px 22px;font:700 18px sans-serif;border:0;border-radius:40px;background:#e11d48;color:#fff';
    document.body.append(out, btn);
    draw(0);
    let busy = false;

    btn.onclick = async () => {
      if (busy) return; busy = true; btn.disabled = true; btn.textContent = 'Loading\u2026';
      let ac, node, rec;
      try {
        const stream = out.captureStream(fps);
        if (o.audioUrl) {
          ac = new (window.AudioContext || window.webkitAudioContext)(); await Promise.race([ac.resume(), new Promise((r) => setTimeout(r, 2000))]);
          if (ac.state !== 'running') throw new Error('Audio could not start. Open this file in Chrome and tap Record again.');
          const buf = await ac.decodeAudioData(await (await fetch(o.audioUrl)).arrayBuffer());
          const dest = ac.createMediaStreamDestination();
          node = ac.createBufferSource(); node.buffer = buf; node.connect(dest); node.connect(ac.destination);
          dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
        }
        const type = ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
        if (!type) throw new Error('This browser cannot record WebM. Use Chrome.');
        rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6, audioBitsPerSecond: 128000 });
        const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        const stopped = new Promise((res) => { rec.onstop = res; });
        let hidden = false; const onHide = () => { if (document.hidden) hidden = true; };
        document.addEventListener('visibilitychange', onHide);
        draw(0);
        rec.start(1000);
        if (node) node.start();
        const t0 = performance.now();
        await new Promise((res) => {
          (function tick() {
            const t = (performance.now() - t0) / 1000;
            draw(Math.min(t, o.duration));
            btn.textContent = 'Recording ' + Math.min(t, o.duration).toFixed(0) + ' / ' + Math.round(o.duration) + ' s';
            if (t >= o.duration || hidden) return res();
            requestAnimationFrame(tick);
          })();
        });
        const length = (performance.now() - t0) / 1000;
        rec.stop(); await stopped;
        document.removeEventListener('visibilitychange', onHide);
        if (hidden) throw new Error('Recording stopped: keep this tab open and the screen on, then record again.');
        const blob = await fixDuration(new Blob(chunks, { type: 'video/webm' }), length);
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = (o.fileName || 'video') + '.webm'; document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        btn.textContent = '\u2713 Saved. Record again';
      } catch (e) { alert(e.message); btn.textContent = '\u25CF Record WebM'; }
      finally { if (node) try { node.stop(); } catch (_) {} if (ac) ac.close(); busy = false; btn.disabled = false; }
    };
  }
  window.HTRecorder = { attach, fixDuration };
})();
