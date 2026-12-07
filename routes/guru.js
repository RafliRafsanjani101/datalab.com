const r=require('express').Router(),bcrypt=require('bcryptjs'),db=require('../db');
const REKAP=`SELECT u.id,u.username,u.nama,u.kelas,COUNT(h.post_id) selesai,COALESCE(ROUND(AVG(h.skor)),0) rata,COALESCE((SELECT 1 FROM proyek p WHERE p.user_id=u.id AND p.kesimpulan<>''),0) proyek FROM users u LEFT JOIN kuis_hasil h ON h.user_id=u.id WHERE u.role='siswa' GROUP BY u.id ORDER BY u.kelas,u.nama`;
const totalKuis=()=>db.prepare("SELECT COUNT(*) n FROM post WHERE tipe='kuis'").get().n;
r.get('/siswa',(q,s)=>s.json({siswa:db.prepare(REKAP).all(),totalKuis:totalKuis()}));
r.delete('/siswa/:id',(q,s)=>{db.prepare("DELETE FROM users WHERE id=? AND role='siswa'").run(q.params.id);s.json({ok:true})});
r.post('/siswa/:id/reset',(q,s)=>{const n=String(q.body.password??'');if(n.length<6)return s.status(400).json({error:'Password minimal 6 karakter'});
 db.prepare("UPDATE users SET hash=? WHERE id=? AND role='siswa'").run(bcrypt.hashSync(n,10),q.params.id);s.json({ok:true})});
r.get('/siswa/:id/proyek',(q,s)=>s.json(db.prepare('SELECT p.*,u.nama FROM proyek p JOIN users u ON u.id=p.user_id WHERE p.user_id=?').get(q.params.id)||{}));
r.get('/rekap.csv',(q,s)=>{
 const c=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'};
 const rows=db.prepare(REKAP).all(),tm=totalKuis();
 const csv=['Username,Nama,Kelas,Kuis dikerjakan,Rata-rata kuis,Proyek',...rows.map(x=>[x.username,x.nama,x.kelas,x.selesai+'/'+tm,x.rata,x.proyek?'Terkumpul':'Belum'].map(c).join(','))].join('\r\n');
 s.type('text/csv; charset=utf-8').set('Content-Disposition','attachment; filename="rekap-datalab.csv"').send('\ufeff'+csv)});
r.put('/info',(q,s)=>{db.prepare("INSERT INTO pengaturan(k,v) VALUES('pengumuman',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(String(q.body.teks??'').slice(0,1000));s.json({ok:true})});
module.exports=r;
