export function createQuest232(d) {
  const st = { opened: 0, redrawn: 0, last: '' };
  const api = {
    board(open, rep) {
      if (open) {
        if (d.marker) d.marker.style.display = 'none';
        if (d.HUD) d.HUD.markOp = 0;
        st.opened++;
      }
      if (!rep || typeof d.objective !== 'function') return;
      if (d.fix181) { d.fix181.shown = null; d.fix181.pend = ''; d.fix181.pendT = 0; }
      let ob = null;
      try { ob = d.objective(); } catch (e) { ob = null; }
      if (!ob || typeof ob.text !== 'string') return;
      st.redrawn++; st.last = ob.text;
      if (d.HUD && ob.text !== d.HUD.obText) { d.HUD.obText = ob.text; if (d.objText) d.objText.innerHTML = ob.text; d.HUD.obT = 5; }
    },
    info: () => ({ opened: st.opened, redrawn: st.redrawn, last: st.last, mark: d.marker ? d.marker.style.display : null }),
  };
  if (typeof window !== 'undefined') window.__quest232 = api;
  return api;
}
