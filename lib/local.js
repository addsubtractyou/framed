// Demo mode: everything is kept in this browser (IndexedDB), so the app can be
// tried before Supabase is set up. Share links only open in the same browser.
import { get, set } from 'idb-keyval';
import { resizeImage, cropSquare, blobToDataURL } from './images';
import { slugify } from './presets';

const read = async (key, fallback) => (await get(key)) ?? fallback;

export async function getUser() {
  const username = await get('framed:user');
  if (!username) return null;
  const profiles = await read('framed:profiles', {});
  const p = profiles[username];
  return p ? { ...p } : null;
}

export async function signUp({ username, displayName }) {
  const name = (username || '').toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(name)) throw new Error('Usernames use 3 to 24 letters, numbers or _.');
  const profiles = await read('framed:profiles', {});
  if (!profiles[name]) profiles[name] = { id: 'local-' + name, username: name, display_name: displayName || name, bio: '' };
  await set('framed:profiles', profiles);
  await set('framed:user', name);
  return { user: profiles[name] };
}

// In demo mode logging in is the same as picking a username.
export const signIn = signUp;

export async function signOut() { await set('framed:user', null); }

export async function updateProfile(patch) {
  const user = await getUser();
  const profiles = await read('framed:profiles', {});
  profiles[user.username] = { ...profiles[user.username], ...patch, username: user.username };
  await set('framed:profiles', profiles);
  return profiles[user.username];
}

async function allDesigns() { return read('framed:designs', []); }
async function saveAll(list) { await set('framed:designs', list); }

export async function listDesigns() {
  const user = await getUser();
  return (await allDesigns()).filter((d) => d.owner === user.id).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
}

export async function getDesign(id) {
  const user = await getUser();
  return (await allDesigns()).find((d) => d.id === id && d.owner === user.id) || null;
}

async function uniqueSlug(owner, base, id) {
  const taken = new Set((await allDesigns()).filter((d) => d.owner === owner && d.id !== id).map((d) => d.slug));
  let slug = slugify(base), n = 2;
  while (taken.has(slug)) slug = `${slugify(base)}-${n++}`;
  return slug;
}

export async function createDesign(design) {
  const user = await getUser();
  const list = await allDesigns();
  const now = new Date().toISOString();
  const d = { ...design, owner: user.id, owner_username: user.username, slug: await uniqueSlug(user.id, design.title, design.id), created_at: now, updated_at: now };
  list.push(d);
  await saveAll(list);
  return d;
}

export async function saveDesign(design) {
  const list = await allDesigns();
  const i = list.findIndex((d) => d.id === design.id);
  const d = { ...design, updated_at: new Date().toISOString() };
  if (i >= 0) list[i] = d; else list.push(d);
  await saveAll(list);
  return d;
}

export async function deleteDesign(id) {
  await saveAll((await allDesigns()).filter((d) => d.id !== id));
}

export async function getPublicDesign(username, slug) {
  const profiles = await read('framed:profiles', {});
  const profile = profiles[username];
  if (!profile) return null;
  const design = (await allDesigns()).find((d) => d.owner === profile.id && d.slug === slug && d.published);
  return design ? { profile, design } : null;
}

export async function listPublicDesigns(username) {
  const profiles = await read('framed:profiles', {});
  const profile = profiles[username];
  if (!profile) return null;
  const designs = (await allDesigns()).filter((d) => d.owner === profile.id && d.published);
  return { profile, designs };
}

export async function uploadImage(file) {
  const blob = await resizeImage(file, 1400, 0.82);
  return { url: await blobToDataURL(blob), path: null };
}

export async function uploadAvatar(file) {
  const blob = await cropSquare(file, 256);
  return updateProfile({ avatar_url: await blobToDataURL(blob) });
}

export async function removeAvatar() { return updateProfile({ avatar_url: '' }); }
