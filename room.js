// Room publik 2-4 pemain, disimpan di tunggu/publik (rules lama sudah cukup)
const buatSoal=(l,n)=>acak(campur(l)).slice(0,n).map(s=>({x:[s[0],s[1],s[2]??""],asal:s.asal,
  pil:acak([s[1],...acak([...new Set(DEK[s.asal[0]][s.asal[1]][s.asal[2]].map(x=>x[1]))].filter(a=>a!==s[1])).slice(0,3)])}));
function papan(list){
  const urut=[...list].sort((a,b)=>(b.skor??-1)-(a.skor??-1)||(a.waktu??1e9)-(b.waktu??1e9));
  urut.forEach((p,i)=>el("div",`<span class="no">${p.skor===undefined?"-":i+1}</span><span><b>${aman(p.nama)}</b><small>${p.skor===undefined?(p.keluar?"keluar":"masih main..."):`${p.skor} benar, ${p.waktu} detik`}</small><i class="bar" style="width:${(p.skor||0)/Math.max(1,urut[0].skor||1)*100}%"></i></span>`,"peringkat"+(i===0&&p.skor!==undefined?" juara":"")).style.animationDelay=i*.12+"s");
}
async function daftarRoom(){
  el("h2","Room publik");
  btn($("v"),`Buat room ${levelVs}`,false,()=>masukRoom(null),"cta");
  const kotak=el("div","<p class='mut'>Memuat room...</p>","daftar");
  let mati=false,stop;bersih=()=>{mati=true;stop&&stop()};
  try{
    fb=fb||await muatFB();if(mati)return;
    stop=fb.onValue(fb.ref(fb.db,"tunggu/publik"),snap=>{
      kotak.innerHTML="";
      const ada=Object.entries(snap.val()||{}).filter(([,r])=>r.status==="tunggu"&&r.p&&r.p[r.host]&&Object.keys(r.p).length<4);
      if(!ada.length)el("p","Belum ada room. Buat satu.","mut",kotak);
      ada.forEach(([id,r])=>kartu(kotak,r.level,"Room "+aman(r.p[r.host].nama),`${Object.keys(r.p).length}/4 pemain, ${r.n} soal`,()=>masukRoom(id)));
    },e=>{kotak.textContent="Gagal memuat: "+e.message});
  }catch(e){kotak.textContent="Gagal terhubung: "+e.message}
}
async function masukRoom(id){
  if(bersih)bersih();
  let mati=false,stop,putus,mulai=false,selesai=false,r=null;
  layarVs("Menghubungkan...");
  const host=!id;
  bersih=()=>{mati=true;stop&&stop();if(!fb||!id)return;
    const {ref,db,set,uid}=fb,dasar="tunggu/publik/"+id;putus&&putus.cancel();
    if(!mulai)set(ref(db,host?dasar:`${dasar}/p/${uid}`),null);
    else if(!selesai)set(ref(db,`${dasar}/p/${uid}/keluar`),true);
    else if(host&&Object.values(r.p).every(p=>p.skor!==undefined||p.keluar))set(ref(db,dasar),null)};
  try{
    fb=fb||await muatFB();if(mati)return;
    const {db,ref,set,onValue,onDisconnect,runTransaction,uid}=fb;
    if(host){id=uid+"-"+Date.now();await set(ref(db,"tunggu/publik/"+id),{host:uid,level:levelVs,n:10,status:"tunggu",p:{[uid]:{nama}}})}
    const di=ref(db,"tunggu/publik/"+id);
    if(!host){const h=await runTransaction(di,v=>{if(!v)return v;if(v.status!=="tunggu"||Object.keys(v.p||{}).length>=4)return;v.p[uid]={nama};return v});
      if(!h.committed){layarVs("Room penuh atau sudah mulai.");return}}
    if(mati)return;
    putus=onDisconnect(host?di:ref(db,`tunggu/publik/${id}/p/${uid}`));putus.remove();
    stop=onValue(di,snap=>{
      const v=snap.val();if(mati)return;
      if(!v||!v.host||!v.p){if(!mulai)layarVs("Room ditutup.");return}
      r=v;
      if(r.status==="main"){
        if(!mulai){mulai=true;putus.cancel();putus=onDisconnect(ref(db,`tunggu/publik/${id}/p/${uid}/keluar`));putus.set(true);
          const awal=Date.now();
          akhirVs=skor=>{selesai=true;putus.cancel();set(ref(db,`tunggu/publik/${id}/p/${uid}`),{nama,skor,waktu:Math.round((Date.now()-awal)/1000)});hasil()};
          ulang=true;tanya(r.soal.map(s=>Object.assign([...s.x],{asal:s.asal,pil:s.pil})),0,0,[]);
        }else if(selesai)hasil();
      }else lobi();
    });
    function hasil(){const l=Object.values(r.p);const beres=l.every(p=>p.skor!==undefined||p.keluar);layarVs(beres?"Hasil akhir":"Menunggu pemain lain...");papan(l)}
    function lobi(){
      const l=Object.values(r.p);
      layarVs(`Level ${r.level}, ${l.length}/4 pemain`);
      l.forEach((p,i)=>el("div",`<span class="no">${i+1}</span><b>${aman(p.nama)}</b>`,"peringkat"));
      if(!host){el("p",`${r.n} soal. Menunggu pemilik room mulai...`,"mut denyut");return}
      el("p","Jumlah soal","mut");const w=el("div","","row");
      [5,10,20,30].forEach(n=>btn(w,n,n===r.n,()=>set(ref(db,`tunggu/publik/${id}/n`),n),"chip"));
      const b=btn($("v"),l.length<2?"Butuh minimal 2 pemain":"Mulai",false,()=>runTransaction(di,v=>{if(!v)return v;if(Object.keys(v.p).length<2)return;v.soal=buatSoal(v.level,v.n);v.status="main";return v}),"cta");
      b.disabled=l.length<2;
    }
  }catch(e){if(!mati)layarVs("Gagal terhubung: "+aman(e.message))}
}
