import { pack356, parts356 } from './face356.js';
self.onmessage = (e) => {
  let r; try { r = pack356(e.data); } catch (err) { r = { id: e.data && e.data.id, n: 0, error: String(err) }; }
  self.postMessage(r, parts356(r));
};
