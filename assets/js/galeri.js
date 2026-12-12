/* Galeri Puton dari Supabase. Beranda (data-preview): 3 foto pertama tampil.
   Halaman galeri.html: semua foto tampil. Kosong/gagal: foto bawaan HTML tetap dipakai. */
(() => {
  'use strict';
  const grid = document.getElementById('galGrid');
  if (!grid || !window.supabase) return;
  const preview = grid.hasAttribute('data-preview');
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  (async () => {
    const { data, error } = await db
      .from('gallery')
      .select('image_url,caption')
      .order('created_at', { ascending: false })
      .limit(60);
    if (error || !data || !data.length) return;
    grid.innerHTML = data.map((g, i) => {
      const cap = g.caption || 'Galeri Puton';
      return `<button class="g${preview && i >= 3 ? ' extra' : ''}" type="button"><img src="${esc(g.image_url)}" sizes="(max-width:760px) 50vw, 400px" data-c="${esc(cap)}" alt="${esc(cap)}" loading="lazy"></button>`;
    }).join('');
  })();

  /* Lightbox hanya di halaman galeri penuh (di beranda ditangani main.js) */
  const lb = document.getElementById('lb');
  if (!preview && lb) {
    const big = lb.querySelector('img'), cap = lb.querySelector('p');
    let gi = 0, sx = 0;
    const view = (n) => {
      const gs = [...grid.querySelectorAll('.g img')];
      gi = (n + gs.length) % gs.length;
      big.src = gs[gi].src; big.alt = gs[gi].alt;
      cap.textContent = (gi + 1) + ' / ' + gs.length + '. ' + gs[gi].dataset.c;
    };
    grid.addEventListener('click', (e) => {
      const b = e.target.closest('.g');
      if (!b || !lb.showModal) return;
      lb.showModal();
      view([...grid.querySelectorAll('.g img')].indexOf(b.querySelector('img')));
    });
    lb.querySelector('.prev').onclick = () => view(gi - 1);
    lb.querySelector('.next').onclick = () => view(gi + 1);
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') view(gi - 1); if (e.key === 'ArrowRight') view(gi + 1); });
    lb.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    lb.addEventListener('pointerup', (e) => { const d = e.clientX - sx; if (Math.abs(d) > 50) view(gi + (d < 0 ? 1 : -1)); });
  }
})();
