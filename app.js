(()=>{
"use strict";
const $=id=>document.getElementById(id);
const weeks=[
["Base building","Bangun rutinitas dan daya tahan dasar.",[5,"6 × 1 menit cepat / 2 menit joging",4,8]],
["Base building","Tambah durasi bertahap. Jaga easy run tetap santai.",[6,"8 × 1 menit cepat / 2 menit joging",4,9]],
["Aerobic development","Kenali interval lebih panjang tanpa memaksakan pace.",[6,"5 × 3 menit cepat / 2 menit joging",5,10]],
["Recovery week","Minggu lebih ringan untuk memberi tubuh waktu beradaptasi.",[5,"20 menit steady terkontrol",4,8]],
["Strength & endurance","Tambah volume long run dan bangun kekuatan.",[7,"6 × 3 menit cepat / 2 menit joging",5,12]],
["Threshold development","Latih kemampuan mempertahankan usaha stabil.",[7,"3 × 8 menit tempo / 3 menit joging",5,13]],
["Threshold development","Tambah ketahanan kecepatan dengan interval terkontrol.",[7,"5 × 800 meter cepat / 2 menit joging",5,14]],
["Recovery week","Kurangi beban agar siap latihan spesifik race.",[6,"25 menit tempo ringan",4,11]],
["Race specific","Masukkan goal pace secara terstruktur.",[8,"3 × 2 km goal pace / 3 menit joging",5,16]],
["Peak week","Minggu puncak. Long run terpanjang, jangan dipaksakan cepat.",[8,"2 × 3 km goal pace / 4 menit joging",5,18]],
["Taper","Turunkan volume, pertahankan sedikit sentuhan kecepatan.",[6,"3 × 1 km goal pace / 3 menit joging",4,12]],
["Race week","Segarkan kaki, tidur cukup, dan siap bertanding.",[5,"4 km easy + 4 strides 15 detik",3,"RACE"]]
];
const days=["Selasa","Kamis","Sabtu","Minggu"],names=["Easy run","Quality session","Easy / recovery","Long run"];
const descriptions=["Lari santai. Jaga napas dan masih bisa berbicara.","Pemanasan 10–15 menit, set utama sesuai minggu, lalu pendinginan 10 menit. Bagian cepat bukan sprint maksimal.","Lari sangat santai atau ganti sepeda ringan jika kaki terasa lelah.","Lari pelan dan stabil. Fokus menyelesaikan jarak dengan nyaman, bukan mengejar pace."];
let week=1,done=new Set(),raceDone=new Set();
try{done=new Set(JSON.parse(localStorage.getItem("hm_done")||"[]"));raceDone=new Set(JSON.parse(localStorage.getItem("hm_race")||"[]"));week=Math.min(12,Math.max(1,+(localStorage.getItem("hm_week")||1)))}catch(e){}
const key=(w,i)=>w+"-"+i;
function total(w){return weeks[w-1][2].reduce((a,v)=>a+(typeof v==="number"?v:0),0)}
function workout(w,i){if(i===3&&w===12)return "Race day — Half Marathon 21.1 km";return i===1?weeks[w-1][2][1]:weeks[w-1][2][i]+" km"}
function card(i){let checked=done.has(key(week,i));return `<div class="workout"><input type="checkbox" data-session="${i}" ${checked?"checked":""} aria-label="Tandai selesai"><div class="workout-main"><div class="row"><b class="workout-title">${days[i]} · ${names[i]}</b><span class="tag">${i===3?"LONG RUN":i===1?"QUALITY":"EASY"}</span></div><div style="font-weight:650;margin:4px 0">${workout(week,i)}</div><div class="small muted">${descriptions[i]}</div></div></div>`}
function persist(){localStorage.setItem("hm_done",JSON.stringify([...done]));localStorage.setItem("hm_race",JSON.stringify([...raceDone]));localStorage.setItem("hm_week",week)}
function render(){persist();let count=[0,1,2,3].filter(i=>done.has(key(week,i))).length;let pct=Math.round(done.size/48*100);$("done").textContent=done.size;$("pct").textContent=pct+"%";$("bar").style.width=pct+"%";$("currentWeek").textContent=week;$("weekLabel").textContent="Minggu "+week;$("weekKm").textContent=total(week)+" KM";$("focus").textContent=weeks[week-1][1];$("weekCount").textContent=count+"/4 sesi selesai";$("weekBar").style.width=count/4*100+"%";$("dashboardWorkouts").innerHTML=[0,1,2,3].map(card).join("");$("weeks").innerHTML=weeks.map((v,i)=>`<button data-week="${i+1}" class="${week===i+1?"active":""}">${i+1}</button>`).join("");$("phase").textContent=weeks[week-1][0].toUpperCase();$("phaseTitle").textContent="Minggu "+week;$("phaseDesc").textContent=weeks[week-1][1];$("totalKm").textContent=total(week)+" km (estimasi)";$("schedule").innerHTML=[0,1,2,3].map(card).join("");$("prev").disabled=week===1;$("next").disabled=week===12;bind();}
function bind(){document.querySelectorAll("[data-session]").forEach(el=>el.addEventListener("change",()=>{let k=key(week,+el.dataset.session);el.checked?done.add(k):done.delete(k);render()}));document.querySelectorAll("[data-week]").forEach(el=>el.addEventListener("click",()=>{week=+el.dataset.week;render()}))}
function tab(id){document.querySelectorAll(".section").forEach(x=>x.classList.toggle("active",x.id===id));document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x.dataset.tab===id));}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.tab)));
$("toPlan").onclick=()=>tab("plan");$("prev").onclick=()=>{week=Math.max(1,week-1);render()};$("next").onclick=()=>{week=Math.min(12,week+1);render()};
function fmt(s){s=Math.round(s);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function calculate(){let h=Math.max(0,+$("hours").value||0),m=Math.max(0,Math.min(59,+$("minutes").value||0)),d=Math.max(1,+$("distance").value||21.1),pace=(h*60+m)*60/d;$("paceResult").textContent=fmt(pace);let marks=[1,5,10,15,20,d].filter(x=>x<=d);$("splits").innerHTML=[...new Set(marks)].map(k=>`<div class="split"><span>${k===d?"Finish":"KM "+k}</span><b>${fmt(pace*k)}</b></div>`).join("")}
$("calculate").onclick=calculate;["hours","minutes","distance"].forEach(id=>$(id).addEventListener("change",calculate));calculate();
const race=[["KM 1–3","5:48–5:50/km","Tahan diri. Jangan ikut adrenalin pelari lain."],["KM 4–10","5:41–5:43/km","Masuk ritme target. Napas dan langkah stabil."],["KM 11–15","5:40–5:41/km","Cek kondisi kaki, minum sesuai rencana."],["KM 16–19","5:36–5:40/km","Jika masih kuat, naikkan usaha perlahan."],["KM 20–21.1","Sesuai tenaga","Berikan usaha terbaik yang masih bisa dikontrol."]];
$("racePlan").innerHTML=race.map(r=>`<div class="card"><div class="row"><b>${r[0]}</b><span class="pill">${r[1]}</span></div><p class="small muted">${r[2]}</p></div>`).join("");
const checks=["Sepatu dan kaus kaki sudah pernah dipakai lari jauh","Nomor BIB dan perlengkapan siap","Sarapan dan asupan sudah direncanakan","Pemanasan dan toilet sebelum start","GPS/watch siap dan strategi pace dipahami"];
$("raceChecks").innerHTML=checks.map((v,i)=>`<label><input type="checkbox" data-race="${i}" ${raceDone.has(i)?"checked":""}>${v}</label>`).join("");
document.querySelectorAll("[data-race]").forEach(el=>el.addEventListener("change",()=>{el.checked?raceDone.add(+el.dataset.race):raceDone.delete(+el.dataset.race);persist()}));
render();
})();