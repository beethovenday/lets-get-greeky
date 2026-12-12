import {modes, preferences} from './practice.mjs';

const key = 'greeky.vocab-vortex.v1';
const record = value => value && typeof value === 'object' && !Array.isArray(value);
const fresh = () => ({version:1, active:null, sets:[], sessions:{}, preferences:{...preferences}});
export function load(storage) {
  try {
    const raw = storage.getItem(key);
    if (!raw) return {data:fresh(),warning:'',writable:true};
    const data = JSON.parse(raw);
    if (data?.version !== 1 || !Array.isArray(data.sets) || !record(data.sessions) || !record(data.preferences) ||
        (data.active !== null && !Array.isArray(data.active))) throw new Error('Unsupported state');
    if (data.sets.some(set => !record(set) || typeof set.name !== 'string' || !Array.isArray(set.ids)) ||
        Object.entries(data.sessions).some(([mode, session]) => !Object.hasOwn(modes,mode) || session?.mode !== mode ||
          !Array.isArray(session.questions) || !session.questions[session.index] || !record(session.responses) ||
          !record(session.evaluated) || !Array.isArray(session.original))) throw new Error('Invalid saved practice');
    data.preferences = {...preferences,...data.preferences};
    return {data,warning:'',writable:true};
  } catch {
    return {data:fresh(),warning:'Saved practice could not be read. This visit will run without overwriting it.',writable:false};
  }
}

export function save(storage,data) {
  try {
    storage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
