// Supabase mode: logins, the database and image storage.
// Tables and security rules are in supabase/schema.sql.
import { createClient } from '@supabase/supabase-js';
import { resizeImage, cropSquare } from './images';
import { slugify, uid, MAX_SLOTS } from './presets';

let client;
const sb = () => (client ||= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
const BUCKET = 'artworks';

function check({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

export async function getUser() {
  const { data: { user } } = await sb().auth.getUser();
  if (!user) return null;
  const profile = check(await sb().from('profiles').select('*').eq('id', user.id).maybeSingle());
  return profile ? { ...profile, email: user.email } : { id: user.id, email: user.email, username: user.user_metadata?.username || '', display_name: '' };
}

export async function signUp({ email, password, username, displayName }) {
  const name = (username || '').toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(name)) throw new Error('Usernames use 3 to 24 letters, numbers or _.');
  const taken = check(await sb().from('profiles').select('id').eq('username', name).maybeSingle());
  if (taken) throw new Error('That username is taken. Try another one.');
  const data = check(await sb().auth.signUp({ email, password, options: { data: { username: name, display_name: displayName || name } } }));
  return { user: data.user, needsConfirm: !data.session };
}

export async function signIn({ email, password }) {
  const data = check(await sb().auth.signInWithPassword({ email, password }));
  return { user: data.user };
}

export async function signOut() { await sb().auth.signOut(); }

export async function updateProfile(patch) {
  const user = await getUser();
  const { username, ...rest } = patch;
  return check(await sb().from('profiles').update(rest).eq('id', user.id).select().single());
}

const fromRow = (row, images = []) => ({
  id: row.id, slug: row.slug, title: row.title, template: row.template, published: row.published,
  theme: row.theme || {}, content: row.content || {},
  slots: Array.from({ length: MAX_SLOTS }, (_, i) => (row.slots || [])[i] ?? null),
  images: images.map((im) => ({ id: im.id, url: im.url, path: im.path, title: im.title || '', caption: im.caption || '', price: im.price || '' })),
  owner: row.owner, updated_at: row.updated_at, created_at: row.created_at
});

async function imagesFor(ids) {
  if (!ids.length) return [];
  return check(await sb().from('design_images').select('*').in('design_id', ids).order('position'));
}

export async function listDesigns() {
  const user = await getUser();
  const rows = check(await sb().from('designs').select('*').eq('owner', user.id).order('updated_at', { ascending: false }));
  const imgs = await imagesFor(rows.map((r) => r.id));
  return rows.map((r) => fromRow(r, imgs.filter((i) => i.design_id === r.id)));
}

export async function getDesign(id) {
  const { data: { user } } = await sb().auth.getUser();
  if (!user) return null;
  const row = check(await sb().from('designs').select('*').eq('id', id).eq('owner', user.id).maybeSingle());
  if (!row) return null;
  return fromRow(row, await imagesFor([id]));
}

async function uniqueSlug(owner, base) {
  const rows = check(await sb().from('designs').select('slug').eq('owner', owner));
  const taken = new Set(rows.map((r) => r.slug));
  let slug = slugify(base), n = 2;
  while (taken.has(slug)) slug = `${slugify(base)}-${n++}`;
  return slug;
}

async function syncImages(design, owner) {
  const rows = design.images.map((im, position) => ({
    id: im.id, design_id: design.id, owner, url: im.url, path: im.path || null,
    title: im.title || '', caption: im.caption || '', price: im.price || '', position
  }));
  if (rows.length) check(await sb().from('design_images').upsert(rows));
  const keep = rows.map((r) => r.id);
  let del = sb().from('design_images').delete().eq('design_id', design.id);
  if (keep.length) del = del.not('id', 'in', `(${keep.join(',')})`);
  check(await del);
}

export async function createDesign(design) {
  const user = await getUser();
  const row = check(await sb().from('designs').insert({
    id: design.id, owner: user.id, slug: await uniqueSlug(user.id, design.title), title: design.title,
    template: design.template, theme: design.theme, content: design.content, slots: design.slots, published: design.published
  }).select().single());
  await syncImages(design, user.id);
  return fromRow(row, design.images);
}

export async function saveDesign(design) {
  const user = await getUser();
  const row = check(await sb().from('designs').update({
    title: design.title, template: design.template, theme: design.theme, content: design.content,
    slots: design.slots, published: design.published, updated_at: new Date().toISOString()
  }).eq('id', design.id).select().single());
  await syncImages(design, user.id);
  return { ...design, updated_at: row.updated_at };
}

export async function deleteDesign(id) {
  check(await sb().from('designs').delete().eq('id', id));
}

export async function getPublicDesign(username, slug) {
  const profile = check(await sb().from('profiles').select('*').eq('username', username).maybeSingle());
  if (!profile) return null;
  const row = check(await sb().from('designs').select('*').eq('owner', profile.id).eq('slug', slug).eq('published', true).maybeSingle());
  if (!row) return null;
  return { profile, design: fromRow(row, await imagesFor([row.id])) };
}

export async function listPublicDesigns(username) {
  const profile = check(await sb().from('profiles').select('*').eq('username', username).maybeSingle());
  if (!profile) return null;
  const rows = check(await sb().from('designs').select('*').eq('owner', profile.id).eq('published', true).order('updated_at', { ascending: false }));
  const imgs = await imagesFor(rows.map((r) => r.id));
  return { profile, designs: rows.map((r) => fromRow(r, imgs.filter((i) => i.design_id === r.id))) };
}

export async function uploadImage(file) {
  const { data: { user } } = await sb().auth.getUser();
  const blob = await resizeImage(file);
  const path = `${user.id}/${uid()}.jpg`;
  check(await sb().storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
  const { data } = sb().storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

// Profile picture: a square JPG in the user's own storage folder.
export async function uploadAvatar(file) {
  const user = await getUser();
  const blob = await cropSquare(file);
  const path = `${user.id}/avatar-${uid()}.jpg`;
  check(await sb().storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
  const { data } = sb().storage.from(BUCKET).getPublicUrl(path);
  const profile = await updateProfile({ avatar_url: data.publicUrl });
  await removeOldAvatar(user.avatar_url, user.id);
  return profile;
}

export async function removeAvatar() {
  const user = await getUser();
  const profile = await updateProfile({ avatar_url: '' });
  await removeOldAvatar(user.avatar_url, user.id);
  return profile;
}

async function removeOldAvatar(url, userId) {
  const marker = `/${BUCKET}/`;
  const at = (url || '').indexOf(marker);
  if (at < 0) return;
  const path = decodeURIComponent(url.slice(at + marker.length).split('?')[0]);
  if (!path.startsWith(`${userId}/avatar-`)) return;
  await sb().storage.from(BUCKET).remove([path]).catch(() => {});
}
