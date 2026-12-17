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
 */
var FOLDER = 'Persiapan Fadhil dan Dian - Foto';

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
  return out_({ ok: true, app: 'nikah-foto', v: 1 });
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
      return out_({ ok: true, items: items });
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

    return out_({ ok: false, err: 'Aksi tidak dikenal' });
  } catch (err) {
    return out_({ ok: false, err: String(err && err.message || err) });
  }
}
