import { loadJSON, saveJSON } from "./utils/storage.js";

const KEY = "whc_state_v1";

const defaults = {
  reality: { history: [] },
  nzu: { history: [] },
  explorer: { dataset: null }
};

export const State = {
  get(){ return loadJSON(KEY, defaults); },
  set(next){ saveJSON(KEY, next); },
  patch(partial){
    const cur = State.get();
    const merged = deepMerge(cur, partial);
    State.set(merged);
    return merged;
  }
};

function deepMerge(a,b){
  if(typeof a !== "object" || a===null) return b;
  const out = Array.isArray(a) ? [...a] : {...a};
  for(const [k,v] of Object.entries(b || {})){
    if(v && typeof v === "object" && !Array.isArray(v)){
      out[k] = deepMerge(out[k] ?? {}, v);
    }else{
      out[k] = v;
    }
  }
  return out;
}
