/* Dashboard admin: kelola artikel di Supabase. Akses tulis dibatasi RLS. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const fmt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const login = $('#login'), dash = $('#dash'), listBox = $('#daftar'), editor = $('#editor'), form = $('#form');
  let rows = [], editing = null;

  const msg = (sel, text, ok) => { const p = $(sel); p.textContent = text; p.dataset.ok = ok ? '1' : '0'; };
  const slugify = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  const show = (session) => {
    const on = !!session;
    login.hidden = on;
    dash.hidden = !on;
    if (on) { $('#who').textContent = session.user.email; load(); loadGaleri(); }
  };
  db.auth.onAuthStateChange((_e, session) => show(session));
  db.auth.getSession().then(({ data }) => show(data.session));

  $('#masuk').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    msg('#pesan', 'Masuk…', true);
    const { error } = await db.auth.signInWithPassword({ email: f.get('email').trim(), password: f.get('password') });
    if (error) msg('#pesan', error.message, false);
  });

  $('#daftarForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const { error } = await db.auth.signUp({
      email: f.get('email').trim(),
      password: f.get('password'),
      options: { emailRedirectTo: location.origin + '/admin.html' }
    });
    msg('#pesan', error ? error.message : 'Akun dibuat. Cek email untuk konfirmasi, lalu masuk.', !error);
  });

  $('#keluar').addEventListener('click', () => db.auth.signOut());

  $('#gantiSandi').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const { error } = await db.auth.updateUser({ password: f.get('password') });
    msg('#sandiPesan', error ? error.message : 'Kata sandi diperbarui.', !error);
    if (!error) e.target.reset();
  });

  async function load() {
    listBox.innerHTML = '<p class="mut">Memuat…</p>';
    const { data, error } = await db.from('articles').select('*').order('created_at', { ascending: false });
    if (error) { listBox.innerHTML = '<p class="pesan" data-ok="0">' + esc(error.message) + '</p>'; return; }
    rows = data || [];
    if (!rows.length) { listBox.innerHTML = '<p class="mut">Belum ada kabar. Klik "Tulis kabar".</p>'; return; }
    listBox.innerHTML = rows.map((a) => `
      <article class="row">
        <div>
          <span class="tag ${a.status === 'draft' ? 'draft' : ''}">${a.status === 'published' ? 'Terbit' : 'Draft'}${a.category ? ' · ' + esc(a.category) : ''}</span>
          <h3>${esc(a.title)}</h3>
          <p class="mut">${esc(a.excerpt || '')}</p>
          <small class="mut">${a.published_at ? fmt.format(new Date(a.published_at)) : 'Belum terbit'} · /${esc(a.slug)}</small>
        </div>
        <div class="row-actions">
          <button class="btn line" type="button" data-edit="${a.id}">Ubah</button>
          <button class="btn line danger" type="button" data-del="${a.id}">Hapus</button>
        </div>
      </article>`).join('');
  }

  listBox.addEventListener('click', async (e) => {
    const ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
    if (ed) openEditor(rows.find((r) => r.id === ed.dataset.edit));
    if (del) {
      const row = rows.find((r) => r.id === del.dataset.del);
      if (!confirm('Hapus "' + row.title + '"?')) return;
      const { error } = await db.from('articles').delete().eq('id', row.id);
      if (error) alert(error.message); else load();
    }
  });

  $('#baru').addEventListener('click', () => openEditor(null));
  $('#tutup-editor').addEventListener('click', () => editor.close());

  function openEditor(a) {
    editing = a;
    $('#judul-editor').textContent = a ? 'Ubah kabar' : 'Tulis kabar';
    form.reset();
    if (a) {
      form.elements.title.value = a.title;
      form.elements.slug.value = a.slug;
      form.elements.excerpt.value = a.excerpt || '';
      form.elements.content.value = a.content || '';
      form.elements.cover_url.value = a.cover_url || '';
      form.elements.category.value = a.category || '';
      form.elements.status.value = a.status;
      form.elements.published_at.value = a.published_at ? new Date(a.published_at).toISOString().slice(0, 16) : '';
    }
    preview(a ? a.cover_url : '');
    msg('#form-pesan', '', true);
    editor.showModal();
  }

  const previewBox = $('#coverPreview'), previewImg = $('img', previewBox);
  const preview = (src) => {
    if (!src) { previewBox.hidden = true; previewImg.removeAttribute('src'); return; }
    previewImg.src = src;
    previewBox.hidden = false;
  };
  form.elements.cover_file.addEventListener('change', () => {
    const f = form.elements.cover_file.files[0];
    if (f) { preview(URL.createObjectURL(f)); form.elements.cover_url.value = ''; }
  });
  $('#hapusGambar').addEventListener('click', () => {
    form.elements.cover_file.value = '';
    form.elements.cover_url.value = '';
    preview('');
  });

  form.elements.title.addEventListener('input', () => {
    if (!editing && !form.elements.slug.value) form.elements.slug.value = slugify(form.elements.title.value);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const file = form.elements.cover_file.files[0];
    let cover = f.get('cover_url').trim();
    if (file) {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = 'artikel/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      msg('#form-pesan', 'Mengunggah gambar…', true);
      const { error: upErr } = await db.storage.from('covers').upload(path, file, { cacheControl: '31536000', contentType: file.type });
      if (upErr) { msg('#form-pesan', upErr.message, false); return; }
      cover = db.storage.from('covers').getPublicUrl(path).data.publicUrl;
    }
    const status = f.get('status');
    const pub = f.get('published_at');
    const row = {
      title: f.get('title').trim(),
      slug: f.get('slug').trim() || slugify(f.get('title')),
      excerpt: f.get('excerpt').trim(),
      content: f.get('content'),
      cover_url: cover,
      category: f.get('category').trim(),
      status,
      published_at: pub ? new Date(pub).toISOString() : (status === 'published' ? new Date().toISOString() : null)
    };
    const q = editing ? db.from('articles').update(row).eq('id', editing.id) : db.from('articles').insert(row);
    const { error } = await q;
    if (error) { msg('#form-pesan', error.message, false); return; }
    editor.close();
    load();
  });

  /* Galeri Puton: tambah foto (otomatis dikompres) dan hapus foto */
  const galList = $('#galeriList'), galForm = $('#galeriForm');
  async function loadGaleri() {
    galList.innerHTML = '<p class="mut">Memuat galeri…</p>';
    const { data, error } = await db.from('gallery').select('*').order('created_at', { ascending: false });
    if (error) { galList.innerHTML = '<p class="pesan" data-ok="0">' + esc(error.message) + '</p>'; return; }
    if (!data.length) { galList.innerHTML = '<p class="mut">Belum ada foto galeri.</p>'; return; }
    galList.innerHTML = data.map((g) => `
      <div class="galeri-item">
        <img src="${esc(g.image_url)}" alt="" loading="lazy">
        <span>${esc(g.caption || 'Tanpa keterangan')}</span>
        <button class="btn line danger" type="button" data-galdel="${g.id}">Hapus</button>
      </div>`).join('');
  }
  galList.addEventListener('click', async (e) => {
    const del = e.target.closest('[data-galdel]');
    if (!del) return;
    if (!confirm('Hapus foto ini dari galeri?')) return;
    const { data, error } = await db.from('gallery').delete().eq('id', del.dataset.galdel).select('image_url');
    if (error) { alert(error.message); return; }
    const url = data && data[0] ? data[0].image_url : '';
    const path = (url.split('/object/public/covers/')[1] || '').split('?')[0];
    if (path) await db.storage.from('covers').remove([decodeURIComponent(path)]);
    loadGaleri();
  });
  galForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(galForm);
    const file = galForm.elements.gal_file.files[0];
    let url = f.get('gal_url').trim();
    if (file) {
      msg('#galeriPesan', 'Menyiapkan foto…', true);
      let blob = null, ext = 'webp';
      try {
        const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
        const scale = Math.min(1, 1200 / bmp.width, 1600 / bmp.height);
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(bmp.width * scale));
        c.height = Math.max(1, Math.round(bmp.height * scale));
        c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
        blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.8));
        if (!blob || blob.type !== 'image/webp') { blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85)); ext = 'jpg'; }
      } catch { blob = null; }
      if (!blob) { blob = file; ext = (file.name.split('.').pop() || 'jpg').toLowerCase(); }
      const path = 'galeri/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      msg('#galeriPesan', 'Mengunggah foto…', true);
      const { error: upErr } = await db.storage.from('covers').upload(path, blob, { cacheControl: '31536000', contentType: blob.type || file.type });
      if (upErr) { msg('#galeriPesan', upErr.message, false); return; }
      url = db.storage.from('covers').getPublicUrl(path).data.publicUrl;
    }
    if (!url) { msg('#galeriPesan', 'Unggah foto atau isi URL gambar dulu.', false); return; }
    const { error } = await db.from('gallery').insert({ image_url: url, caption: f.get('gal_caption').trim() });
    if (error) { msg('#galeriPesan', error.message, false); return; }
    galForm.reset();
    msg('#galeriPesan', 'Foto ditambahkan ke galeri.', true);
    loadGaleri();
  });
})();
