import {calibrate} from './panel.mjs';
onmessage=({data})=>{
  try { postMessage(calibrate(data)); }
  catch { postMessage({tag:'Err',error:'CSV または計算条件を確認してください。'}); }
};
