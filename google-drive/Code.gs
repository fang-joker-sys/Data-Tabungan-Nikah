/**
 * Gudang foto bersama "Persiapan Fadhil dan Dian" di Google Drive.
 *
 * Cara pasang (sekali saja, lebih mudah di komputer):
 * 1. Buka https://script.google.com  ->  Proyek baru.
 * 2. Hapus semua isi Code.gs, lalu tempel seluruh isi file ini.  Simpan (ikon disket).
 * 3. Klik "Terapkan" (Deploy) -> "Deployment baru" -> ikon roda gigi -> "Aplikasi web".
 *      Jalankan sebagai : Saya
 *      Yang memiliki akses : Siapa saja
 *    Klik "Terapkan", lalu "Izinkan akses" dan pilih akun Google kamu.
 *    (Jika muncul "Google belum memverifikasi aplikasi ini": klik Lanjutan -> Buka ... (tidak aman).
 *     Ini aman karena skripnya milik kamu sendiri.)
 * 4. Salin "URL aplikasi web" (berakhiran /exec), lalu tempel di website: menu Dokumentasi.
 *
 * Foto disimpan di folder Drive bernama di bawah ini. Simpan URL /exec hanya untuk kalian berdua.
 *
 * MEMPERBARUI skrip (mis. untuk galeri album atau sinkron data):
 * tempel versi baru, Simpan, lalu Terapkan -> Kelola deployment -> ikon pensil ->
 * Versi: "Versi baru" -> Terapkan. Izinkan akses lagi jika diminta. URL /exec tetap sama.
 */
var FOLDER = 'Persiapan Fadhil dan Dian - Foto';
var ALBUM_RE = /^https:\/\/(photos\.app\.goo\.gl|photos\.google\.com|goo\.gl\/photos)\//;

function folder_(name, parent) {
  var it = parent ? parent.getFoldersByName(name) : DriveApp.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return parent ? parent.createFolder(name) : DriveApp.createFolder(name);
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function meta_(f) {
  try { return JSON.parse(f.getDescription() || '{}'); } catch (e) { return {}; }
}

// Pastikan file memang ada di folder foto ini, bukan file Drive lain.
function own_(id, root) {
  var f = DriveApp.getFileById(id), p = f.getParents();
  while (p.hasNext()) if (p.next().getId() === root.getId()) return f;
  throw new Error('Foto tidak ditemukan');
}

function doGet() {
  return out_({ ok: true, app: 'nikah-foto', v: 3 });
}

function doPost(e) {
  try {
    var q = JSON.parse(e.postData.contents);
    var root = folder_(FOLDER), th = folder_('thumbnail', root);

    if (q.a === 'list') {
      var items = [], it = root.getFiles();
      while (it.hasNext()) {
        var f = it.next(), m = meta_(f);
        if (!m.g) continue;
        var tb = '';
        if (m.th) { try { tb = Utilities.base64Encode(DriveApp.getFileById(m.th).getBlob().getBytes()); } catch (x) {} }
        items.push({ id: f.getId(), g: m.g, c: m.c || '', v: m.v || '', by: m.by || '', t: m.t || f.getDateCreated().getTime(), tb: tb });
      }
      return out_({ ok: true, items: items, album: PropertiesService.getScriptProperties().getProperty('album') || '', v: 3 });
    }

    if (q.a === 'add') {
      var t = Date.now(), name = q.g + '-' + t + '.jpg';
      var tf = th.createFile(Utilities.newBlob(Utilities.base64Decode(q.tb), 'image/jpeg', 'kecil-' + name));
      var ff = root.createFile(Utilities.newBlob(Utilities.base64Decode(q.b), 'image/jpeg', name));
      ff.setDescription(JSON.stringify({ g: q.g, c: String(q.c || '').slice(0, 80), v: String(q.v || '').slice(0, 60), by: String(q.by || '').slice(0, 20), t: q.t || t, th: tf.getId() }));
      return out_({ ok: true, id: ff.getId(), t: q.t || t });
    }

    if (q.a === 'get') {
      var g = own_(q.id, root);
      return out_({ ok: true, b: Utilities.base64Encode(g.getBlob().getBytes()) });
    }

    if (q.a === 'del') {
      var d = own_(q.id, root), dm = meta_(d);
      if (dm.th) { try { DriveApp.getFileById(dm.th).setTrashed(true); } catch (x) {} }
      d.setTrashed(true);
      return out_({ ok: true });
    }

    // Data persiapan (checklist, budget, vendor, tabungan) disimpan sebagai data.json di folder foto.
    if (q.a === 'getData') {
      var df = root.getFilesByName('data.json');
      var rev = +(PropertiesService.getScriptProperties().getProperty('rev') || 0);
      return out_({ ok: true, data: df.hasNext() ? df.next().getBlob().getDataAsString() : '', rev: rev });
    }
    if (q.a === 'putData') {
      var lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try {
        var pr = PropertiesService.getScriptProperties(), cur = +(pr.getProperty('rev') || 0);
        var files = root.getFilesByName('data.json');
        if (cur !== +q.rev) {
          return out_({ ok: false, conflict: true, rev: cur, data: files.hasNext() ? files.next().getBlob().getDataAsString() : '' });
        }
        var body = String(q.data || '');
        if (files.hasNext()) files.next().setContent(body); else root.createFile('data.json', body, 'application/json');
        pr.setProperty('rev', String(cur + 1));
        return out_({ ok: true, rev: cur + 1 });
      } finally { lock.releaseLock(); }
    }

    // Simpan link album Google Photos bersama, supaya muncul di HP Fadhil dan Dian.
    if (q.a === 'setAlbum') {
      var nu = String(q.url || '').trim();
      if (nu && !ALBUM_RE.test(nu)) throw new Error('Link album Google Photos tidak valid');
      PropertiesService.getScriptProperties().setProperty('album', nu);
      CacheService.getScriptCache().remove('album');
      return out_({ ok: true, album: nu });
    }

    // Ambil daftar foto dari album bersama Google Photos (link "Siapa saja yang memiliki link").
    if (q.a === 'album') {
      var au = PropertiesService.getScriptProperties().getProperty('album') || '';
      if (!au) return out_({ ok: true, url: '', photos: [] });
      var cache = CacheService.getScriptCache(), hit = q.fresh ? null : cache.get('album');
      if (hit) return out_({ ok: true, url: au, photos: JSON.parse(hit) });
      var res = UrlFetchApp.fetch(au, { followRedirects: true, muteHttpExceptions: true });
      if (res.getResponseCode() !== 200) throw new Error('Album tidak bisa dibuka (kode ' + res.getResponseCode() + '). Pastikan berbagi link album aktif.');
      var html = res.getContentText(), re = /\["(https:\/\/lh3\.googleusercontent\.com\/pw\/[^"]+)",(\d+),(\d+)/g, seen = {}, ph = [], m;
      while ((m = re.exec(html))) {
        if (seen[m[1]]) continue;
        seen[m[1]] = 1;
        ph.push({ u: m[1], w: +m[2], h: +m[3] });
      }
      try { cache.put('album', JSON.stringify(ph), 300); } catch (x) {}
      return out_({ ok: true, url: au, photos: ph });
    }

    return out_({ ok: false, err: 'Aksi tidak dikenal' });
  } catch (err) {
    return out_({ ok: false, err: String(err && err.message || err) });
  }
}
