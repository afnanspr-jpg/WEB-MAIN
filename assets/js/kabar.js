/* Kabar dari Puton: daftar artikel dari Supabase. */
(() => {
  'use strict';
  const box = document.getElementById('posts');
  if (!box || !window.supabase) return;
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const fmt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' });
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  (async () => {
    const { data, error } = await db
      .from('articles')
      .select('title,slug,excerpt,cover_url,category,published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false });
    if (error || !data || !data.length) {
      box.innerHTML = '<p class="post-empty">Belum ada kabar yang diterbitkan.</p>';
      return;
    }
    box.innerHTML = data.map((a) => `
      <a class="post" href="artikel.html?slug=${encodeURIComponent(a.slug)}">
        ${a.cover_url ? `<div class="post-img"><img src="${esc(a.cover_url)}" alt="" loading="lazy"></div>` : ''}
        <div class="post-body">
          ${a.category ? `<span class="tag">${esc(a.category)}</span>` : ''}
          <h3>${esc(a.title)}</h3>
          ${a.excerpt ? `<p>${esc(a.excerpt)}</p>` : ''}
          ${a.published_at ? `<time datetime="${esc(a.published_at)}">${fmt.format(new Date(a.published_at))}</time>` : ''}
        </div>
      </a>`).join('');
  })();
})();
