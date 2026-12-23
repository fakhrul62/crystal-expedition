// Optional Supabase backend: cloud saves and leaderboards.
// Without VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY the game runs fully offline.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { save, adopt, progress, onSave, type Save } from './save';

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
let sb: SupabaseClient | null = null;
let uid: string | null = null;
export const cloud = { enabled: !!(URL_ && KEY), online: false, email: null as string | null, status: 'offline' };
export interface Score { name: string; ticks: number; gems: number; perfect: boolean; mine: boolean }

export async function initCloud(onChange: () => void): Promise<void> {
  if (!cloud.enabled) return;
  try {
    sb = createClient(URL_!, KEY!);
    let { data: { session } } = await sb.auth.getSession();
    if (!session) {
      const r = await sb.auth.signInAnonymously();
      if (r.error) throw r.error;
      session = r.data.session;
    }
    uid = session?.user.id ?? null;
    cloud.email = session?.user.email ?? null;
    cloud.online = !!uid; cloud.status = uid ? 'connected' : 'offline';
    if (uid) {
      const { data } = await sb.from('saves').select('data').eq('user_id', uid).maybeSingle();
      if (data?.data && progress(data.data as Save) > progress(save)) adopt(data.data as Save);
      else await pushSave();
    }
    let t = 0;
    onSave(() => { clearTimeout(t); t = window.setTimeout(pushSave, 1500); });
    onChange();
  } catch (e) {
    console.warn('cloud unavailable', e);
    cloud.online = false; cloud.status = 'offline';
  }
}

export async function pushSave(): Promise<void> {
  if (!sb || !uid) return;
  await sb.from('saves').upsert({ user_id: uid, data: save, name: save.name || 'Explorer', updated_at: new Date().toISOString() });
}

export async function submitScore(stage: string, ticks: number, gems: number, perfect: boolean): Promise<void> {
  if (!sb || !uid) return;
  await sb.rpc('submit_score', { p_stage: stage, p_ticks: ticks, p_gems: gems, p_perfect: perfect, p_name: save.name || 'Explorer' });
}

export async function topScores(stage: string): Promise<Score[]> {
  if (!sb) return [];
  const { data } = await sb.from('scores').select('user_id,name,ticks,gems,perfect').eq('stage', stage).order('ticks', { ascending: true }).limit(10);
  return (data ?? []).map((r: any) => ({ name: r.name, ticks: r.ticks, gems: r.gems, perfect: r.perfect, mine: r.user_id === uid }));
}

/** Attach an email + password to the guest account so progress follows the player to other devices. */
export async function linkEmail(email: string, password: string): Promise<string> {
  if (!sb) return 'Cloud is not configured.';
  const { error } = await sb.auth.updateUser({ email, password });
  if (error) return error.message;
  cloud.email = email;
  return '';
}
export async function signIn(email: string, password: string): Promise<string> {
  if (!sb) return 'Cloud is not configured.';
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return error.message;
  uid = data.user?.id ?? null; cloud.email = data.user?.email ?? null;
  const r = await sb.from('saves').select('data').eq('user_id', uid).maybeSingle();
  if (r.data?.data) adopt(r.data.data as Save);
  return '';
}
