/* Galeri Puton dari Supabase: 3 foto pertama tampil, sisanya lewat tombol.
   Kosong atau gagal dimuat: foto bawaan di HTML tetap dipakai. */
(() => {
  'use strict';
  const grid = document.getElementById('galGrid');
  if (!grid || !window.supabase) return;
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  (async () => {
    const { data, error } = await db
      .from('gallery')
      .select('image_url,caption')
      .order('created_at', { ascending: false })
      .limit(60);
    if (error || !data || !data.length) return;
    grid.classList.remove('open');
    grid.innerHTML = data.map((g, i) => {
      const cap = g.caption || 'Galeri Puton';
      return `<button class="g${i >= 3 ? ' extra' : ''}" type="button"><img src="${esc(g.image_url)}" sizes="(max-width:760px) 50vw, 400px" data-c="${esc(cap)}" alt="${esc(cap)}" loading="lazy"></button>`;
    }).join('');
    const actions = document.getElementById('galeri-actions');
    const toggle = document.getElementById('galeri-toggle');
    if (actions) actions.hidden = data.length <= 3;
    if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = 'Lihat Gallery Lengkap'; }
  })();
})();
