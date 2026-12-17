// Urutan belajar. Tiap langkah: [level, bab, bagian yang harus lulus]
function tahapAlur(){
  const kana=b=>["Hiragana","Katakana"].map(k=>({k,l:"Kana",b}));
  const bab=(l,dari=0,sampai=99)=>Object.keys(DEK[l]).slice(dari,sampai).map(b=>({l,b}));
  const [a,b,c]=["Dasar","Tenten dan maru","Gabungan"].map(kana);
  return [
    ["Baca huruf","Hafalin dulu kana. Jangan bergantung sama romaji.",[a[0],b[0],c[0],a[1],b[1],c[1]]],
    ["Kalimat pertama","Kenalan, benda, tempat, waktu.",bab("N5",0,5)],
    ["N5 lanjutan","Kegiatan sehari-hari dan bentuk kata kerja.",bab("N5",5)],
    ["Praktik harian","Konbini, restoran, jalan, klinik.",bab("Harian")],
    ["Kosakata","Perbanyak kata per tema.",bab("Kosakata")],
    ["N4","Kalimat yang lebih lengkap dan bahasa sopan.",bab("N4")],
    ["Bahasa gaul","Ngobrol santai sama teman.",bab("Gaul")],
    ["N3","Menyampaikan pendapat dan dugaan.",bab("N3")]];
}
const bagianWajib=s=>s.k?[s.k]:Object.keys(DEK[s.l][s.b]).filter(k=>k!=="Kaiwa");
const sisaBagian=s=>bagianWajib(s).filter(k=>!lulus[[s.l,s.b,k].join()]);
function halamanAlur(){
  const tahap=tahapAlur(),semua=tahap.flatMap(t=>t[2]),beres=semua.filter(s=>!sisaBagian(s).length).length,kini=semua.find(s=>sisaBagian(s).length);
  const sama=(x,y)=>y&&x.l===y.l&&x.b===y.b&&x.k===y.k;
  const nm=s=>s.k?`${s.k}: ${s.b}`:s.b;
  const pergi=s=>{const k=sisaBagian(s)[0]||bagianWajib(s)[0];jumlah=10;sel=[s.l,s.b,k];layar="detail";render();scrollTo(0,0)};
  el("h1","Alur belajar");el("p",`${beres} dari ${semua.length} langkah selesai`,"mut");
  el("div",`<i class="bar" style="width:${beres/semua.length*100}%"></i>`);
  if(kini){el("p","Caranya: baca materinya, ketuk buat dengar, lalu kerjakan quiz sampai benar 80%.","mut");
    btn($("v"),`${beres?"Lanjutkan":"Mulai dari sini"}: ${nm(kini)}`,false,()=>pergi(kini),"cta")}
  else el("p","Semua langkah selesai. Mantap!");
  tahap.forEach(([judul,ket,list],i)=>{
    const d=el("details",`<summary><b>${i+1}. ${judul}</b><small>${ket} (${list.filter(s=>!sisaBagian(s).length).length}/${list.length})</small></summary>`,"tahap");
    d.open=list.some(s=>sama(s,kini));
    list.forEach(s=>{const sisa=sisaBagian(s);btn(d,`<span class="no">${sisa.length?"":"✓"}</span><span><b>${nm(s)}</b><small>${sisa.length?"Belum: "+sisa.join(", "):"Selesai"}</small></span>`,false,()=>pergi(s),"peringkat langkah"+(sama(s,kini)?" kini":""))});
  });
}
