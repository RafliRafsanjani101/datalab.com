// Uji alur utama: node test.js  (memakai database sementara)
process.env.DB_PATH=':memory:';process.env.ADMIN_USER='guru';process.env.ADMIN_PASS='rahasia123';
const app=require('./server'),assert=require('assert');
const srv=app.listen(0,async()=>{const base='http://localhost:'+srv.address().port;
 const call=async(m,u,b,c)=>{const r=await fetch(base+u,{method:m,headers:{'Content-Type':'application/json',...(c?{Cookie:c}:{})},body:b?JSON.stringify(b):undefined});
  const t=await r.text();let j;try{j=JSON.parse(t)}catch{j=t}return{s:r.status,j,c:(r.headers.get('set-cookie')||'').split(';')[0]}};
 const reg=(u,n)=>call('POST','/api/auth/register',{username:u,nama:n,kelas:'X-1',password:'abcdef'});
 try{
  assert.equal((await call('GET','/api/info')).s,401);
  const g=await call('POST','/api/auth/login',{username:'guru',password:'rahasia123'});assert.equal(g.s,200);
  assert.equal((await call('POST','/api/auth/login',{username:'guru',password:'salah'})).s,401);
  const sw=await reg('budi1','Budi'),sw2=await reg('ani22','Ani');assert.equal(sw.s,200);
  assert.equal((await call('GET','/api/guru/siswa',null,sw.c)).s,403);
  assert.equal((await call('GET','/api/modul',null,sw.c)).s,404);               // modul global sudah dihapus
  // kelas & kode referral
  const kl=await call('POST','/api/kelas',{nama:'X-1'},g.c),kid=kl.j.id;assert.equal(kl.s,200);
  assert.equal((await call('POST','/api/kelas',{nama:'x'},sw.c)).s,403);
  assert.equal((await call('GET','/api/kelas/'+kid,null,sw.c)).s,404);
  assert.equal((await call('POST','/api/kelas/gabung',{kode:kl.j.kode.toLowerCase()},sw.c)).s,200);
  assert.equal((await call('PUT','/api/kelas/'+kid+'/terbuka',{terbuka:false},g.c)).s,200);
  assert.equal((await call('POST','/api/kelas/gabung',{kode:kl.j.kode},sw2.c)).s,403);
  assert.equal((await call('PUT','/api/kelas/'+kid+'/terbuka',{terbuka:true},g.c)).s,200);
  const kb=await call('POST','/api/kelas/'+kid+'/kode',null,g.c);assert.notEqual(kb.j.kode,kl.j.kode);
  assert.equal((await call('POST','/api/kelas/gabung',{kode:kl.j.kode},sw2.c)).s,404);
  assert.equal((await call('POST','/api/kelas/gabung',{kode:kb.j.kode},sw2.c)).s,200);
  assert.notEqual((await call('POST','/api/kelas',{nama:'X-2'},g.c)).j.kode,kb.j.kode);
  // materi + lampiran
  const mt=await call('POST','/api/kelas/'+kid+'/post',{tipe:'materi',judul:'Modul 1',isi:'baca',tautan:'https://example.com/a'},g.c);assert.equal(mt.s,200);
  assert.equal((await call('POST','/api/post/'+mt.j.id+'/lampiran',{file:{nama:'modul.pdf',data:'aGVsbG8='}},g.c)).s,200);
  assert.equal((await call('POST','/api/post/'+mt.j.id+'/lampiran',{file:{nama:'a.exe',data:'aGVsbG8='}},g.c)).s,400);
  assert.equal((await call('POST','/api/kelas/'+kid+'/post',{judul:'x',tautan:'http://x.com'},g.c)).s,400);
  let feed=(await call('GET','/api/kelas/'+kid,null,sw.c)).j;const lid=feed.posts[0].lampiran[0].id;
  assert.equal((await call('GET','/api/file/lampiran/'+lid,null,sw.c)).s,200);
  // tugas
  const tg=await call('POST','/api/kelas/'+kid+'/post',{tipe:'tugas',judul:'T1',tenggat:'2999-01-01'},g.c);
  assert.equal((await call('POST','/api/post/'+tg.j.id+'/kumpul',{teks:'jawab',file:{nama:'j.txt',data:'aGk='}},sw.c)).s,200);
  const subs=(await call('GET','/api/post/'+tg.j.id+'/kumpul',null,g.c)).j;assert.equal(subs.filter(x=>x.id).length,1);
  assert.equal((await call('PUT','/api/kumpul/'+subs.find(x=>x.id).id+'/nilai',{nilai:90,umpan:'bagus'},g.c)).s,200);
  // kuis (gabungan)
  const kz=await call('POST','/api/kelas/'+kid+'/post',{tipe:'kuis',judul:'Kuis 1',isi:'kerjakan'},g.c);assert.equal(kz.s,200);const pid=kz.j.id;
  assert.equal((await call('GET','/api/post/'+pid+'/soal',null,sw.c)).s,403);
  assert.equal((await call('POST','/api/post/'+pid+'/soal',{pertanyaan:'a',opsi:['x'],kunci:0},g.c)).s,400);
  assert.equal((await call('POST','/api/post/'+pid+'/soal',{pertanyaan:'a',opsi:['x','','z'],kunci:1},g.c)).s,400);   // kunci pada opsi kosong
  assert.equal((await call('POST','/api/post/'+pid+'/soal',{pertanyaan:'S1',opsi:['x','','z','w'],kunci:2},g.c)).s,200);  // opsi kosong dilewati, kunci tetap 'z'
  assert.equal((await call('POST','/api/post/'+pid+'/soal',{pertanyaan:'S2',opsi:['p','q'],kunci:0},g.c)).s,200);
  const soalG=(await call('GET','/api/post/'+pid+'/soal',null,g.c)).j;assert.deepEqual(soalG[0].opsi,['x','z','w']);assert.equal(soalG[0].kunci,1);
  const kuiz=(await call('GET','/api/post/'+pid+'/kuis',null,sw.c)).j;assert.equal(kuiz.soal.length,2);assert.ok(!('kunci' in kuiz.soal[0]));
  assert.equal((await call('POST','/api/post/'+pid+'/kuis/jawab',{jawaban:{[kuiz.soal[0].id]:1}},sw.c)).s,400);
  assert.equal((await call('POST','/api/post/'+pid+'/kuis/jawab',{jawaban:{[kuiz.soal[0].id]:0,[kuiz.soal[1].id]:0}},sw.c)).j.skor,50);
  assert.equal((await call('POST','/api/post/'+pid+'/kuis/jawab',{jawaban:{[kuiz.soal[0].id]:1,[kuiz.soal[1].id]:0}},sw.c)).j.skor,100);
  assert.equal((await call('POST','/api/post/'+pid+'/kuis/jawab',{jawaban:{}},sw2.c)).s,400);
  const hs=(await call('GET','/api/post/'+pid+'/kuis/hasil',null,g.c)).j;assert.equal(hs.find(x=>x.nama==='Budi').percobaan,2);
  feed=(await call('GET','/api/kelas/'+kid,null,sw.c)).j;const fk=feed.posts.find(x=>x.id===pid);assert.equal(fk.hasil.skor,100);assert.equal(fk.jumlahSoal,2);
  // progres, aktivitas, nilai, rekap
  const pr=(await call('GET','/api/kelas/'+kid+'/progres',null,g.c)).j.siswa.find(x=>x.username==='budi1');assert.equal(pr.selesai,1);assert.equal(pr.rata,90);assert.equal(pr.kuisSelesai,1);assert.equal(pr.kuisRata,100);
  const ak=(await call('GET','/api/saya/aktivitas',null,sw.c)).j;assert.equal(ak.harian.length,14);assert.ok(ak.hariAktif>=1);assert.equal(ak.kuis,1);assert.equal(ak.kuisNilai.length,1);
  const nl=(await call('GET','/api/saya/nilai',null,sw.c)).j;assert.equal(nl.tugas[0].nilai,90);assert.equal(nl.kuis[0].skor,100);
  const rek=(await call('GET','/api/guru/siswa',null,g.c)).j;assert.equal(rek.totalKuis,1);assert.equal(rek.siswa.find(x=>x.username==='budi1').rata,100);
  assert.ok((await call('GET','/api/guru/rekap.csv',null,g.c)).j.includes('budi1'));
  assert.equal((await call('DELETE','/api/post/'+pid,null,g.c)).s,200);
  assert.equal((await call('GET','/api/post/'+pid+'/kuis',null,sw.c)).s,404);
  console.log('Semua uji lulus ✅')}catch(e){console.error('GAGAL:',e.message,e.stack.split('\n')[1]);process.exitCode=1}finally{srv.close()}});
