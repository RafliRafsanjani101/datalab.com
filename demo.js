// Mode demo (DEMO_MODE=1): mengisi data contoh agar dosen/penilai langsung melihat fitur terisi.
// Berjalan hanya jika belum ada kelas, jadi aman dipanggil di setiap start (mis. di hosting gratis yang resetnya sering).
const db=require('./db'),bcrypt=require('bcryptjs');
if(!db.prepare('SELECT 1 FROM kelas').get()){
 const guru=db.prepare("SELECT id FROM users WHERE role='guru' ORDER BY id").get().id,hash=bcrypt.hashSync(process.env.DEMO_PASS||'demo1234',10);
 const kid=db.prepare('INSERT INTO kelas(nama,kode,guru_id) VALUES(?,?,?)').run('Informatika X-1 (Demo)','DEMO01',guru).lastInsertRowid;
 const uid=[['siswa1','Ani Lestari'],['siswa2','Budi Santoso'],['siswa3','Citra Dewi'],['siswa4','Dimas Pratama'],['siswa5','Eka Putri']].map(([u,n])=>{
  const id=db.prepare("INSERT INTO users(username,nama,kelas,role,hash) VALUES(?,?,?,'siswa',?)").run(u,n,'X-1',hash).lastInsertRowid;
  db.prepare('INSERT INTO anggota(kelas_id,user_id) VALUES(?,?)').run(kid,id);return id});
 const P=db.prepare('INSERT INTO post(kelas_id,tipe,judul,isi,tenggat,tautan) VALUES(?,?,?,?,?,?)'),tenggat=new Date(Date.now()+30*864e5).toISOString().slice(0,10);
 const m=P.run(kid,'materi','Pengantar Pengolahan dan Pemrosesan Data','Pelajari tahapan: pengumpulan, pembersihan, pengolahan, dan penyajian data. Latihan visual memakai CODAP.',null,'https://codap.concord.org').lastInsertRowid;
 const t=P.run(kid,'tugas','Tugas 1: Bersihkan dan olah data nilai','Gunakan spreadsheet: hapus data duplikat, hitung rata-rata, lalu buat grafik batang. Kumpulkan ringkasan temuanmu.',tenggat,null).lastInsertRowid;
 const z=P.run(kid,'kuis','Kuis 1: Tahapan Pengolahan Data','Pilih jawaban yang paling tepat.',null,null).lastInsertRowid;
 const S=db.prepare('INSERT INTO kuis_soal(post_id,pertanyaan,opsi,kunci) VALUES(?,?,?,?)');
 [['Fungsi untuk menghitung rata-rata adalah…',['SUM','COUNT','AVERAGE','SORT'],2],['Menghapus baris yang sama persis termasuk tahap…',['Pengumpulan','Pembersihan','Penyajian','Distribusi'],1],['Grafik paling tepat untuk tren suhu tiap bulan adalah…',['Garis','Lingkaran','Tabel','Peta'],0]].forEach(s=>S.run(z,s[0],JSON.stringify(s[1]),s[2]));
 const KH=db.prepare('INSERT INTO kuis_hasil(post_id,user_id,skor,percobaan) VALUES(?,?,?,?)'),PG=db.prepare('INSERT INTO pengumpulan(post_id,user_id,teks,terlambat,nilai,umpan) VALUES(?,?,?,?,?,?)'),A=db.prepare("INSERT INTO aktivitas(user_id,tipe,ref,created_at) VALUES(?,?,?,datetime('now',?))");
 [[100,1],[67,2],[100,1],[33,3]].forEach((h,i)=>KH.run(z,uid[i],h[0],h[1]));
 [[0,90],[0,80],[null,null],[1,70]].forEach((g,i)=>{if(g[1]!==null||i===2)PG.run(t,uid[i],'Ringkasan temuan: data sudah dibersihkan dan rata-rata dihitung.',g[0]||0,g[1],g[1]>=80?'Bagus, lanjutkan!':g[1]?'Perhatikan langkah pembersihan data.':null)});
 uid.forEach((u,i)=>{for(let d=0;d<14;d++)if((d*(i+1)+i)%3!==0||(d===0&&i<3))A.run(u,d%2?'baca':'kuis',d%2?m:z,`-${d} days`)});
 console.log('Mode demo: kelas contoh DEMO01 dan 5 siswa (siswa1–siswa5) dibuat.');
}
