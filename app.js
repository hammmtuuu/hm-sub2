const $=id=>document.getElementById(id), KEY="hm_sub2_v2_data", SETTINGS="hm_sub2_v2_settings";
const today=()=>new Date().toISOString().slice(0,10);
const defaultData={runs:[],gym:[],foods:[],recovery:[],createdAt:new Date().toISOString()};
let data=loadData();
function loadData(){try{const d=JSON.parse(localStorage.getItem(KEY)||"{}");return {...defaultData,...d}}catch{return {...defaultData}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function setDates(){["runDate","gymDate","recDate"].forEach(id=>$(id).value=today());$("today").textContent=new Date().toLocaleDateString("id-ID",{weekday:"short",day:"numeric",month:"short",year:"numeric"});$("daysLeft").textContent=Math.max(0,Math.ceil((new Date("2027-05-30T00:00:00")-new Date())/86400000))}
function getWeek(){const start=new Date("2027-01-04T00:00:00");return Math.max(1,Math.min(21,Math.floor((new Date()-start)/604800000)+1))}
const plan=["Adaptasi: 3 easy run, long run 5–6 km","Bangun konsistensi, long run 6–7 km","Easy volume stabil, long run 7 km","Cutback & evaluasi, long run 5–6 km","Aerobic base, long run 7–8 km","Tambah durasi easy, long run 8 km","Long run 9 km jika recovery baik","Cutback, long run 7 km","Endurance, long run 9–10 km","Mulai strides/tempo ringan bila siap, 10–11 km","Long run 11–12 km","Cutback 9 km","Half-marathon specific bertahap, 12–14 km","Easy + tempo terkontrol, 14 km","Long run 15–16 km","Cutback 12 km","Peak bertahap 16–18 km bila sehat","Latihan spesifik, long run 14–16 km","Mulai taper, long run 10–12 km","Taper, volume turun, jaga segar","Race week: istirahat relatif, race 21.1 km"];
function render(){const w=getWeek(),weekRuns=data.runs.filter(x=>{const d=new Date(x.date),now=new Date();return (now-d)/86400000<7&&(now-d)>=0});$("weekKm").textContent=weekRuns.reduce((s,x)=>s+x.km,0).toFixed(1)+" km";const f=data.foods.filter(x=>x.date===today());$("calToday").textContent=f.reduce((s,x)=>s+x.kcal,0)+" kcal";$("proteinToday").textContent=f.reduce((s,x)=>s+x.p,0).toFixed(1)+" g";$("foodKcal").textContent=$("calToday").textContent;$("foodProtein").textContent=$("proteinToday").textContent;$("foodCarbs").textContent=f.reduce((s,x)=>s+x.c,0).toFixed(1)+" g";$("planProgress").style.width=(w/21*100)+"%";$("planText").textContent=`Minggu ${w} dari 21 · ${plan[w-1]}`;$("todayFocus").textContent=plan[w-1];$("weeks").innerHTML=plan.map((p,i)=>`<div class="week"><span><b>W${i+1}</b> · ${esc(p)}</span><span>${i+1===w?"●":" "}</span></div>`).join("");list("runList",data.runs,"run");list("gymList",data.gym,"gym");list("foodList",f,"food");list("recoveryList",data.recovery,"rec")}
function list(id,arr,type){const el=$(id);if(!arr.length){el.className="entries empty";el.textContent="Belum ada catatan.";return}el.className="entries";el.innerHTML=[...arr].reverse().map(x=>{let title,sub;if(type==="run"){title=`${x.km} km · ${x.min} menit`;sub=`${x.date} · pace ${(x.min/x.km).toFixed(2)} min/km · RPE ${x.rpe} · ${esc(x.note)}`}else if(type==="gym"){title=`${esc(x.exercise)} · ${x.sets} × ${x.reps}`;sub=`${x.date} · ${x.weight} kg`}else if(type==="food"){title=`${esc(x.name)} · ${x.kcal} kcal`;sub=`${x.date} · ${esc(x.meal)} · P ${x.p}g · K ${x.c}g · L ${x.f}g · ${esc(x.portion)}`}else{title=`Recovery · energi ${x.energy}/5`;sub=`${x.date} · tidur ${x.sleep} jam · fatigue ${x.fatigue}/10 · soreness ${x.soreness}/10 · ${esc(x.note)}`}return `<div class="entry"><div>${title}<small>${sub}</small></div><button class="danger" data-delete="${type}" data-id="${x.id}">×</button></div>`}).join("")}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active")}));
$("runForm").addEventListener("submit",e=>{e.preventDefault();data.runs.push({id:crypto.randomUUID(),date:$("runDate").value,km:+$("runKm").value,min:+$("runMin").value,rpe:+$("runRpe").value,note:$("runNote").value});e.target.reset();$("runDate").value=today();save()});
$("gymForm").addEventListener("submit",e=>{e.preventDefault();data.gym.push({id:crypto.randomUUID(),date:$("gymDate").value,exercise:$("gymExercise").value,sets:+$("gymSets").value,reps:+$("gymReps").value,weight:+$("gymWeight").value});e.target.reset();$("gymDate").value=today();save()});
$("recoveryForm").addEventListener("submit",e=>{e.preventDefault();const r={id:crypto.randomUUID(),date:$("recDate").value,sleep:+$("sleep").value,energy:+$("energy").value,fatigue:+$("fatigue").value,soreness:+$("soreness").value,note:$("recNote").value};data.recovery.push(r);let status=r.soreness>=7||r.fatigue>=9?"RED: hentikan sesi berat dan evaluasi nyeri/kelelahan.":r.sleep<6||r.fatigue>=7||r.soreness>=5?"YELLOW: kurangi intensitas atau pilih recovery.":"GREEN: kondisi terlihat cukup baik untuk mengikuti rencana secara wajar."; $("recoveryResult").className="callout "+(status.startsWith("RED")?"bad":status.startsWith("YELLOW")?"warn":"good");$("recoveryResult").textContent=status;e.target.reset();$("recDate").value=today();save()});
$("foodPhoto").addEventListener("change",()=>{const f=$("foodPhoto").files[0];if(!f)return;const url=URL.createObjectURL(f);$("photoPreview").src=url;$("photoPreview").classList.remove("hidden")});
$("analyzeFood").addEventListener("click",async()=>{const file=$("foodPhoto").files[0];if(!file){$("aiStatus").textContent="Pilih atau ambil foto makanan dulu.";return}let api=(JSON.parse(localStorage.getItem(SETTINGS)||"{}").apiUrl||"").trim();if(!api){$("aiStatus").textContent="Endpoint AI belum diatur. Buka tab Data → Backend AI. Lu masih bisa isi nutrisi manual.";return}try{$("aiStatus").textContent="Mengirim foto untuk analisis…";const compressed = await toBase64(file);const res=await fetch(api,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
  image: compressed.base64,
  mimeType: compressed.mimeType,
  language: "id"
})});if(!res.ok)throw new Error("HTTP "+res.status);const out=await res.json();$("foodName").value=out.name||"";$("portion").value=out.portion||"";$("foodCalories").value=out.calories??"";$("foodP").value=out.protein_g??"";$("foodC").value=out.carbs_g??"";$("foodF").value=out.fat_g??"";$("aiStatus").textContent="Estimasi AI siap. Periksa nama dan porsi, koreksi bila perlu, lalu tekan Konfirmasi & simpan."}catch(err){$("aiStatus").textContent="Analisis gagal: "+err.message+". Coba lagi atau isi nutrisi manual."}});
async function toBase64(file) {
  const bitmap = await createImageBitmap(file);

  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise(resolve =>
    canvas.toBlob(resolve, "image/jpeg", 0.8)
  );

  if (!blob) throw new Error("Gagal mengompres foto");

  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(String(reader.result).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  return {
    base64,
    mimeType: "image/jpeg"
  };
}
$("saveFood").addEventListener("click",()=>{if(!$("foodName").value.trim()){alert("Isi nama makanan dulu.");return}data.foods.push({id:crypto.randomUUID(),date:today(),meal:$("mealType").value,name:$("foodName").value,portion:$("portion").value,kcal:+$("foodCalories").value||0,p:+$("foodP").value||0,c:+$("foodC").value||0,f:+$("foodF").value||0});["foodName","portion","foodCalories","foodP","foodC","foodF"].forEach(id=>$(id).value="");$("foodPhoto").value="";$("photoPreview").classList.add("hidden");$("aiStatus").textContent="Tersimpan di jurnal hari ini.";save()});
$("saveSettings").addEventListener("click",()=>{localStorage.setItem(SETTINGS,JSON.stringify({apiUrl:$("apiUrl").value.trim()}));alert("Pengaturan endpoint disimpan di perangkat ini.")});
$("exportData").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({version:2,exportedAt:new Date().toISOString(),data},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="hm-sub2-backup-"+today()+".json";a.click();URL.revokeObjectURL(a.href)});
$("importData").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());const d=o.data||o;if(!Array.isArray(d.runs)||!Array.isArray(d.foods))throw new Error("Format backup tidak dikenali");if(!confirm("Impor akan mengganti data V2 saat ini. Lanjutkan?"))return;data={...defaultData,...d};save();alert("Backup berhasil diimpor.")}catch(err){alert("Gagal impor: "+err.message)}e.target.value=""});
document.addEventListener("click",e=>{const b=e.target.closest("[data-delete]");if(!b)return;if(!confirm("Hapus catatan ini?"))return;const k={run:"runs",gym:"gym",food:"foods",rec:"recovery"}[b.dataset.delete];data[k]=data[k].filter(x=>x.id!==b.dataset.id);save()});
$("clearData").addEventListener("click",()=>{if(!confirm("Yakin hapus seluruh data V2 di perangkat ini? Export backup dulu."))return;localStorage.removeItem(KEY);data={...defaultData};save()});
function migrateLegacy(){// Keep original keys untouched; no destructive migration. Display a note only.
const legacy=["hm_done","hm_race","hm_week"].some(k=>localStorage.getItem(k)!==null);if(legacy)$("todayStatus").textContent="Data lama tetap dipertahankan"}
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
setDates();migrateLegacy();render();
