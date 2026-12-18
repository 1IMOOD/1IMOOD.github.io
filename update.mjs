// يحدّث data.json من Kick وDiscord — يشتغل تلقائياً عن طريق GitHub Actions
import fs from 'node:fs';
const H = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept': 'application/json' };
const get = async (u) => { const r = await fetch(u, { headers: H }); if (!r.ok) throw new Error(u + ' -> ' + r.status); return r.json(); };
let old = {}; try { old = JSON.parse(fs.readFileSync('data.json', 'utf8')); } catch {}
const out = { ...old };
try {
  const ch = await get('https://kick.com/api/v2/channels/1imood');
  const ls = ch.livestream;
  out.live = ls ? { is_live: true, title: ls.session_title || '', viewers: ls.viewer_count ?? null, category: ls.categories?.[0]?.name || '' } : { is_live: false };
  // سجل البثوث: يستخدمه الموقع لـ "آخر بث" و"متى أبث"
  const hist = Array.isArray(old.history) ? old.history.map((x) => ({ ...x })) : [];
  if (ls) {
    const s = ls.start_time ? new Date(ls.start_time.replace(' ', 'T') + 'Z').toISOString() : new Date().toISOString();
    const now = new Date().toISOString();
    const cat = ls.categories?.[0]?.name || '';
    const last = hist[hist.length - 1];
    if (last && last.s === s) { last.e = now; last.p = Math.max(last.p || 0, ls.viewer_count || 0); if (cat) last.c = cat; }
    else hist.push({ s, e: now, c: cat, p: ls.viewer_count || 0 });
  }
  out.history = hist.slice(-60);
} catch (e) { console.log('live:', e.message); }
try {
  const c = await get('https://kick.com/api/v2/channels/1imood/clips?sort=date&time=all');
  const arr = c.clips || c.data || (Array.isArray(c) ? c : []);
  if (arr.length) out.clips = arr.slice(0, 12).map((x) => ({ id: x.id, title: x.title, thumb: x.thumbnail_url, video: x.clip_url || x.video_url, duration: x.duration, views: x.views ?? x.view_count ?? null, created: x.created_at }));
} catch (e) { console.log('clips:', e.message); }
try {
  const d = await get('https://discord.com/api/v9/invites/1imood?with_counts=true');
  out.discord = { members: d.approximate_member_count, online: d.approximate_presence_count };
} catch (e) { console.log('discord:', e.message); }
const strip = (o) => JSON.stringify({ ...o, updated: 0 });
if (strip(out) !== strip(old)) { out.updated = new Date().toISOString(); fs.writeFileSync('data.json', JSON.stringify(out, null, 1)); console.log('updated'); }
else console.log('no change');
