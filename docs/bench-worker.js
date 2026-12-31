import {compute} from './panel.mjs';
self.onmessage = ({data}) => {
  try { self.postMessage(compute(data)); }
  catch (e) { self.postMessage({tag:'Err',error:String(e)}); }
};
