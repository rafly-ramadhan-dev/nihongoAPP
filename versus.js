// Versus: antrean per level, dipasangkan acak. Benar terbanyak menang, seri = yang lebih cepat.
let fb=null, levelVs="N5", bersih=null;
const muatFB=window.muatFB||(async()=>{
  const u="https://www.gstatic.com/firebasejs/10.12.2/firebase-";
  const [A,U,D]=await Promise.all(["app","auth","database"].map(n=>import(u+n+".js")));
  const app=A.initializeApp(FIREBASE);
  const uid=(await U.signInAnonymously(U.getAuth(app))).user.uid;
  return {...D,db:D.getDatabase(app),uid};
});
function halamanVersus(){
  el("h1","Versus");el("p","10 soal, lawan acak. Benar terbanyak menang, kalau seri yang lebih cepat.","mut");
  if(typeof FIREBASE==="undefined"||!FIREBASE){el("p","Belum aktif: config.js belum diisi.","mut");return}
  const w=el("div","","row");["Kana","Gaul","N5","N4","N3"].forEach(l=>btn(w,l,l===levelVs,()=>{levelVs=l;render()},"chip"));
  btn($("v"),"Cari lawan",false,cari,"cta");
}
function layarVs(teks){$("v").innerHTML="";$("nav").innerHTML="";el("h1","Versus");el("p",teks,"mut");btn($("v"),"Keluar",false,render,"cta")}
async function cari(){
  let batal=false,stop=[];
  bersih=()=>{batal=true;stop.forEach(f=>f())};
  layarVs("Mencari lawan...");
  try{
    fb=fb||await muatFB();if(batal)return;
    const {db,ref,set,onValue,onDisconnect,runTransaction,uid}=fb;
    const antre=ref(db,"tunggu/"+levelVs), idku=uid+"-"+Date.now();
    let lawan=null;
    await runTransaction(antre,v=>{if(v&&v.uid!==uid){lawan=v;return null}lawan=null;return {uid,nama,room:idku}});
    const room=lawan?lawan.room:idku, aku=ref(db,`rooms/${room}/p/${uid}`);
    const putus=onDisconnect(antre);
    const lepas=()=>runTransaction(antre,v=>v&&v.room===idku?null:v);
    if(batal){if(!lawan)lepas();return}
    if(lawan){
      const soal=acak(campur(levelVs)).slice(0,10).map(s=>({x:[s[0],s[1],s[2]??""],asal:s.asal,
        pil:acak([s[1],...acak([...new Set(DEK[s.asal[0]][s.asal[1]][s.asal[2]].map(x=>x[1]))].filter(a=>a!==s[1])).slice(0,3)])}));
      await set(ref(db,"rooms/"+room),{soal,p:{[lawan.uid]:{nama:lawan.nama},[uid]:{nama}}});
    }else{putus.remove();stop.push(()=>{putus.cancel();lepas()})}
    let mulaiMain=false,skorku=null,data=null;
    const tampil=()=>{
      if(skorku===null||!data)return;
      const me=data.p[uid],op=Object.entries(data.p).find(([k])=>k!==uid)?.[1];
      if(!op||me.skor===undefined)return;
      if(op.skor===undefined){if(op.keluar)layarVs(`${aman(op.nama)} keluar. Skor kamu ${me.skor}.`);return}
      const d=me.skor-op.skor||op.waktu-me.waktu;
      layarVs(`<b>${d>0?"Kamu menang!":d<0?"Kamu kalah.":"Seri."}</b><br>${aman(nama)}: ${me.skor} benar, ${me.waktu} detik<br>${aman(op.nama)}: ${op.skor} benar, ${op.waktu} detik`);
    };
    stop.push(onValue(ref(db,"rooms/"+room),snap=>{
      data=snap.val();if(!data||!data.soal||batal)return;
      if(mulaiMain)return tampil();
      mulaiMain=true;putus.cancel();
      const d=onDisconnect(ref(db,`rooms/${room}/p/${uid}/keluar`));d.set(true);
      stop.push(()=>{if(skorku===null)set(ref(db,`rooms/${room}/p/${uid}/keluar`),true);d.cancel()});
      const awal=Date.now();
      akhirVs=skor=>{skorku=skor;layarVs("Menunggu lawan selesai...");
        set(aku,{nama,skor,waktu:Math.round((Date.now()-awal)/1000)}).then(tampil)};
      ulang=true;tanya(data.soal.map(s=>Object.assign([...s.x],{asal:s.asal,pil:s.pil})),0,0,[]);
    }));
  }catch(e){if(!batal)layarVs("Gagal terhubung: "+aman(e.message))}
}
