const express=require('express'),cookie=require('cookie-parser'),path=require('path'),{need}=require('./middleware/auth');
require('./db');
if(process.env.DEMO_MODE==='1')require('./demo');
const app=express();app.disable('x-powered-by');app.set('trust proxy',1);
app.use(cookie());app.use('/api',(q,s,n)=>express.json({limit:/^\/(post|kelas)\//.test(q.path)?'15mb':'100kb'})(q,s,n));
app.use((q,s,n)=>{s.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:"});n()});
app.use('/api/auth',require('./routes/auth'));
app.use('/api/guru',need('guru'),require('./routes/guru'));
app.use('/api',need(),require('./routes/kelas'),require('./routes/siswa'));
app.use('/api',(q,s)=>s.status(404).json({error:'Endpoint tidak ada'}));
// Hanya index.html, css/ dan js/ yang dilayani ke publik; file lain di folder ini (server.js, .env, *.db) tidak pernah diekspos.
app.get(['/','/index.html'],(q,s)=>s.sendFile(path.join(__dirname,'index.html')));
app.use('/css',express.static(path.join(__dirname,'css')));
app.use('/js',express.static(path.join(__dirname,'js')));
app.use((e,q,s,n)=>{console.error(e);s.status(500).json({error:'Kesalahan server'})});
if(require.main===module)app.listen(process.env.PORT||3000,()=>console.log('DataLab berjalan di http://localhost:'+(process.env.PORT||3000)));
module.exports=app;
