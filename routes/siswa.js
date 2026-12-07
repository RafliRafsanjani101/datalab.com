const r=require('express').Router(),db=require('../db');
r.get('/info',(q,s)=>s.json({teks:(db.prepare("SELECT v FROM pengaturan WHERE k='pengumuman'").get()||{}).v||''}));
r.get('/proyek',(q,s)=>s.json(db.prepare('SELECT * FROM proyek WHERE user_id=?').get(q.user.id)||{}));
r.put('/proyek',(q,s)=>{
 const f=['pertanyaan','data','temuan','kesimpulan','anggota'].map(k=>String(q.body[k]??'').slice(0,4000));
 db.prepare(`INSERT INTO proyek(user_id,pertanyaan,data,temuan,kesimpulan,anggota) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET pertanyaan=excluded.pertanyaan,data=excluded.data,temuan=excluded.temuan,kesimpulan=excluded.kesimpulan,anggota=excluded.anggota,updated_at=CURRENT_TIMESTAMP`).run(q.user.id,...f);s.json({ok:true})});
module.exports=r;
