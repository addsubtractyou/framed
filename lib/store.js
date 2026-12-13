// One API for the whole app. With Supabase keys in .env.local it uses
// Supabase, otherwise it runs in demo mode and saves to this browser.
import * as local from './local';
import * as supa from './supa';

export const isDemo = !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const store = isDemo ? local : supa;
export default store;
