(() => {
  'use strict';
  const box = document.getElementById('artikel');
  if (!box || !window.supabase) return;
  const db = window.SUPABASE_DB;
  const fmt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' });
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = new URLSearchParams(location.search).get('slug');
  (async () => {
    if (!slug) { box.innerHTML = '<h1>Artikel tidak ditemukan</h1><p><a href="index.html#kegiatan">Kembali ke Kabar dari Puton</a></p>'; return; }
    const { data, error } = await db
      .from('articles')
      .select('title,excerpt,content,cover_url,category,published_at')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();
    if (error || !data) {
      box.innerHTML = '<h1>Artikel tidak ditemukan</h1><p>Kabar ini belum diterbitkan atau sudah dihapus.</p><p><a class="btn" href="index.html#kegiatan">Kembali ke Kabar dari Puton</a></p>';
      return;
    }
    document.title = data.title + ' — Padukuhan Puton';
    const canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.href = 'https://padukuhanputon.page/artikel?slug=' + encodeURIComponent(slug);
    const desc = document.querySelector('meta[name="description"]');
    if (desc && data.excerpt) desc.setAttribute('content', data.excerpt);
    const html = window.marked ? marked.parse(data.content || '') : esc(data.content).replace(/\n/g, '<br>');
    const safe = window.DOMPurify ? DOMPurify.sanitize(html) : esc(data.content || '').replace(/\n/g, '<br>');
    box.innerHTML = `
      <p class="artikel-kembali"><a href="index.html#kegiatan">&larr; Kabar dari Puton</a></p>
      ${data.category ? `<span class="tag">${esc(data.category)}</span>` : ''}
      <h1>${esc(data.title)}</h1>
      ${data.published_at ? `<p class="artikel-meta"><time datetime="${esc(data.published_at)}">${fmt.format(new Date(data.published_at))}</time></p>` : ''}
      ${data.cover_url ? `<figure class="artikel-cover"><img src="${esc(data.cover_url)}" alt=""></figure>` : ''}
      <div class="prose">${safe}</div>`;
  })();
})();
