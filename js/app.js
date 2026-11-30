const RuangKolabApp = (function () {
  'use strict';

  // 1. Filter & Pencarian Mitra (mitra.html)
  function initMitra() {
    const search = document.getElementById('searchMitra');
    const btns = document.querySelectorAll('.filter-btn');
    const grid = document.getElementById('mitraGrid');
    const form = document.getElementById('formTambahMitra');
    if (!grid) return;

    let kat = 'semua';
    const filter = () => {
      const q = (search?.value || '').toLowerCase();
      let tampil = 0;
      document.querySelectorAll('.mitra-item').forEach(el => {
        const ok = (kat === 'semua' || el.dataset.kategori === kat) && el.dataset.nama.toLowerCase().includes(q);
        el.classList.toggle('d-none', !ok);
        if (ok) tampil++;
      });
      document.getElementById('emptyMitra')?.classList.toggle('d-none', tampil > 0);
    };

    search?.addEventListener('input', filter);
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      kat = b.dataset.filter;
      filter();
    }));

    // Render Sponsor Baru dari LocalStorage
    const renderSaved = () => {
      document.querySelectorAll('.mitra-baru').forEach(e => e.remove());
      const data = JSON.parse(localStorage.getItem('rk_mitra') || '[]');

      data.forEach((m, i) => {
        const div = document.createElement('div');
        div.className = 'col-md-6 col-lg-4 mitra-item mitra-baru';
        div.dataset.kategori = m.kat;
        div.dataset.nama = `${m.nama} ${m.kat} ${m.desc}`;

        const igHtml = m.ig
          ? `<a href="https://instagram.com/${m.ig.replace('@', '')}" target="_blank" class="text-rk text-decoration-none me-3">${m.ig}</a>`
          : '';
        const waHtml = m.wa
          ? `<a href="https://wa.me/${m.wa}" target="_blank" class="text-rk text-decoration-none">WhatsApp</a>`
          : '';
        const kontakHtml = (igHtml || waHtml) ? `<div class="mt-2">${igHtml}${waHtml}</div>` : '';

        const dukHtml = m.duk.includes(':')
          ? `<strong>${m.duk.split(':')[0]}:</strong>${m.duk.split(':').slice(1).join(':')}`
          : `<strong>Dukungan:</strong> ${m.duk}`;

        div.innerHTML = `
          <article class="card h-100 rounded-4 border shadow-sm p-3">
            <div class="card-body d-flex flex-column">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="badge rounded-pill bg-rk-light text-rk px-3 py-2 text-capitalize">${m.kat}</span>
                <button class="btn btn-sm btn-outline-danger rounded-pill py-0 px-2" data-del-mitra="${i}">Hapus</button>
              </div>
              <h3 class="h5 fw-bold mb-3">${m.nama}</h3>
              <p class="text-secondary small mb-4">${m.desc}</p>
              <div class="border-top pt-3 small mt-auto">
                <p class="mb-1">${dukHtml}</p>
                <p class="mb-0"><strong>Timbal Balik:</strong> ${m.tb}</p>
                ${kontakHtml}
              </div>
            </div>
            <div class="card-footer bg-transparent border-0 pt-0">
              <a href="pengajuan.html" class="btn btn-outline-rk rounded-pill fw-semibold border-2 w-100">Ajukan Kemitraan</a>
            </div>
          </article>`;

        grid.prepend(div);
      });

      filter();
    };

    // Hapus Sponsor Baru
    grid.addEventListener('click', e => {
      if (e.target.dataset.delMitra !== undefined && confirm('Hapus sponsor ini?')) {
        const data = JSON.parse(localStorage.getItem('rk_mitra') || '[]');
        data.splice(e.target.dataset.delMitra, 1);
        localStorage.setItem('rk_mitra', JSON.stringify(data));
        renderSaved();
      }
    });

    // Simpan Sponsor Baru
    form?.addEventListener('submit', e => {
      e.preventDefault();
      const data = JSON.parse(localStorage.getItem('rk_mitra') || '[]');

      let igVal = document.getElementById('inputIgMitra')?.value.trim() || '';
      if (igVal && !igVal.startsWith('@')) igVal = '@' + igVal;

      let waVal = (document.getElementById('inputWaMitra')?.value.trim() || '').replace(/[^0-9]/g, '');
      if (waVal.startsWith('0')) waVal = '62' + waVal.slice(1);

      data.push({
        nama: document.getElementById('inputNamaMitra').value.trim(),
        kat: document.getElementById('inputKategoriMitra').value,
        desc: document.getElementById('inputDeskripsiMitra').value.trim(),
        duk: document.getElementById('inputDukunganMitra').value.trim(),
        tb: document.getElementById('inputTimbalBalikMitra').value.trim(),
        ig: igVal,
        wa: waVal
      });

      localStorage.setItem('rk_mitra', JSON.stringify(data));
      form.reset();
      bootstrap.Modal.getOrCreateInstance(document.getElementById('modalTambahMitra')).hide();
      renderSaved();
    });

    renderSaved();
  }

  // 2. Tab Panduan (panduan.html)
  function initPanduan() {
    const btns = document.querySelectorAll('.tab-btn');
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('d-none'));
      b.classList.add('active');
      document.getElementById(b.dataset.tab)?.classList.remove('d-none');
    }));
  }

  // 3. Agenda Acara & Daftar Pantauan (acara.html)
  function initAcara() {
    const box = document.getElementById('acaraListContainer');
    const list = document.getElementById('pantauanList');
    const form = document.getElementById('formTambahAcara');
    if (!box) return;

    let pantauan = [];
    const renderPantauan = () => {
      list.innerHTML = pantauan.map((t, i) => `
        <li class="list-group-item d-flex justify-content-between align-items-center bg-light rounded-3 mb-2 border-0 small">
          <span>${t}</span>
          <button type="button" class="btn btn-sm btn-danger py-0 px-2" data-p="${i}">Hapus</button>
        </li>`).join('');
      document.getElementById('pantauanCount').textContent = pantauan.length;
      document.getElementById('pantauanEmpty').classList.toggle('d-none', pantauan.length > 0);
    };

    const renderAcara = () => {
      document.querySelectorAll('.acara-baru').forEach(e => e.remove());
      const data = JSON.parse(localStorage.getItem('rk_acara') || '[]');

      data.forEach((a, i) => {
        const div = document.createElement('div');
        div.className = 'col-12 acara-baru';

        const igHtml = a.ig
          ? `<a href="https://instagram.com/${a.ig.replace('@', '')}" target="_blank" class="text-rk text-decoration-none me-3">${a.ig}</a>`
          : '';
        const waHtml = a.wa
          ? `<a href="https://wa.me/${a.wa}" target="_blank" class="text-rk text-decoration-none">WhatsApp: ${a.waDisplay || a.wa}</a>`
          : '';
        const kontakHtml = (igHtml || waHtml) ? `<div class="small">${igHtml}${waHtml}</div>` : '';

        div.innerHTML = `
          <article class="card rounded-4 border shadow-sm card-hover p-3">
            <div class="card-body">
              <div class="row align-items-center g-3">
                <div class="col-md-8">
                  <span class="badge rounded-pill bg-rk-light text-rk px-3 py-2 mb-2">${a.waktu}</span>
                  <button type="button" class="btn btn-sm btn-outline-danger rounded-pill py-0 px-2 ms-1" data-del-acara="${i}">Hapus</button>
                  <h3 class="h5 fw-bold mb-2">${a.nama}</h3>
                  <p class="text-secondary small mb-2">${a.desc}</p>
                  <div class="small mb-2">
                    <span class="me-3"><strong>Target:</strong> ${a.target}</span>
                    <span><strong>Butuh:</strong> ${a.butuh}</span>
                  </div>
                  ${kontakHtml}
                </div>
                <div class="col-md-4 text-md-end">
                  <button type="button" class="btn btn-outline-rk rounded-pill fw-semibold border-2 btn-pantau" data-acara="${a.nama} (${a.waktu})">+ Simpan ke Pantauan</button>
                </div>
              </div>
            </div>
          </article>`;
        box.prepend(div);
      });
    };

    box.addEventListener('click', e => {
      if (e.target.classList.contains('btn-pantau') && !pantauan.includes(e.target.dataset.acara)) {
        pantauan.push(e.target.dataset.acara);
        renderPantauan();
      }
      if (e.target.dataset.delAcara !== undefined && confirm('Hapus acara ini?')) {
        const data = JSON.parse(localStorage.getItem('rk_acara') || '[]');
        data.splice(e.target.dataset.delAcara, 1);
        localStorage.setItem('rk_acara', JSON.stringify(data));
        renderAcara();
      }
    });

    list?.addEventListener('click', e => {
      if (e.target.dataset.p !== undefined) {
        pantauan.splice(e.target.dataset.p, 1);
        renderPantauan();
      }
    }); 

    form?.addEventListener('submit', e => {
      e.preventDefault();
      const data = JSON.parse(localStorage.getItem('rk_acara') || '[]');

      let igVal = document.getElementById('inputIgAcara')?.value.trim() || '';
      if (igVal && !igVal.startsWith('@')) igVal = '@' + igVal;

      const rawWa = document.getElementById('inputWaAcara')?.value.trim() || '';
      let waLink = rawWa.replace(/[^0-9]/g, '');
      if (waLink.startsWith('0')) waLink = '62' + waLink.slice(1);

      data.push({
        nama: document.getElementById('inputNamaAcara').value.trim(),
        waktu: document.getElementById('inputWaktuLokasi').value.trim(),
        target: document.getElementById('inputTargetAcara').value.trim(),
        butuh: document.getElementById('inputButuhAcara').value.trim(),
        desc: document.getElementById('inputDeskripsiAcara').value.trim(),
        ig: igVal,
        wa: waLink,
        waDisplay: rawWa
      });

      localStorage.setItem('rk_acara', JSON.stringify(data));
      form.reset();
      bootstrap.Modal.getOrCreateInstance(document.getElementById('modalTambahAcara')).hide();
      renderAcara();
    });

    renderAcara();
  }

  // 4. Generator Pesan & Kontak (pengajuan.html & tentang.html)
  function initForms() {
    const form = document.getElementById('kolaborasiForm');
    const draft = document.getElementById('draftPreview');

    form?.addEventListener('submit', e => {
      e.preventDefault();
      const mode = document.getElementById('modePeran').value;
      const gaya = document.getElementById('gayaBahasa').value;
      const pengirim = document.getElementById('namaPengirim').value;
      const tujuan = document.getElementById('namaTujuan').value;
      const acara = document.getElementById('namaAcara').value;
      const duk = document.getElementById('jenisDukungan').value;
      const tb = document.getElementById('timbalBalik').value;
      const kontak = document.getElementById('kontakPengirim').value;

      const salam = gaya === 'formal' ? `Yth. ${tujuan},` : `Halo ${tujuan},`;
      draft.value = mode === 'eo-ke-sponsor'
        ? `${salam}\n\nKami dari ${pengirim} mengajukan kerja sama sponsorship untuk acara "${acara}". Kami membutuhkan dukungan berupa ${duk} dengan timbal balik ${tb}.\n\nTerima kasih.\n${pengirim} (${kontak})`
        : `${salam}\n\nKami dari ${pengirim} tertarik mendukung acara "${acara}" milik ${tujuan} melalui ${duk}, dengan harapan timbal balik berupa ${tb}.\n\nTerima kasih.\n${pengirim} (${kontak})`;
    });

    document.getElementById('btnSalinDraf')?.addEventListener('click', () => navigator.clipboard.writeText(draft.value));
    document.getElementById('btnResetForm')?.addEventListener('click', () => {
      form.reset();
      draft.value = '';
    });
    document.getElementById('btnKirimWa')?.addEventListener('click', () => {
      const no = document.getElementById('waTujuan').value.replace(/\D/g, '').replace(/^0/, '62');
      window.open(`https://wa.me/${no}?text=${encodeURIComponent(draft.value)}`, '_blank');
    });
    document.getElementById('btnBukaIg')?.addEventListener('click', () => {
      const ig = document.getElementById('igTujuan').value.replace('@', '').trim();
      if (ig) window.open(`https://instagram.com/${ig}`, '_blank');
    });

    document.getElementById('kontakForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const alertBox = document.getElementById('kontakAlert');
      alertBox.textContent = 'Terima kasih! Pesan Anda telah diterima.';
      alertBox.className = 'alert alert-success py-2 small';
      e.target.reset();
    });
  }

  return {
    init: function () {
      initMitra();
      initPanduan();
      initAcara();
      initForms();
    }
  };
})();

document.addEventListener('DOMContentLoaded', RuangKolabApp.init);