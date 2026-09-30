const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const STORAGE="unalgo-user-demo-v4";
let state=JSON.parse(localStorage.getItem(STORAGE)||"null")||{
  connected:["YouTube Shorts"],
  plan:"Free",
  drift:42,
  precision:59,
  week:0,
  platform:"YouTube Shorts"
};
const apps=["YouTube Shorts","Instagram Reels","Facebook Reels"];

function save(){localStorage.setItem(STORAGE,JSON.stringify(state))}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(window.__toast);window.__toast=setTimeout(()=>t.classList.remove("show"),2200)}
$$("[data-scroll]").forEach(b=>b.addEventListener("click",()=>$(b.dataset.scroll).scrollIntoView({behavior:"smooth"})));

document.addEventListener("mousemove",e=>{const g=$(".cursor-glow"); if(g){g.style.left=e.clientX+"px";g.style.top=e.clientY+"px"}});

function updateConnectionUI(){
  $("#connectedCount").textContent=`${state.connected.length}/${state.plan==="Pro"?3:2}`;
  $("#connectionCards").innerHTML=apps.map(a=>{
    const connected=state.connected.includes(a);
    return `<div class="app-chip ${connected?"connected":""}">
      <span class="app-brand">${a}</span>
      <span class="app-state">${connected?"CONNECTED":"NOT CONNECTED"}</span>
      <span class="app-check">${connected?"✓":"+"}</span>
    </div>`;
  }).join("");
}
updateConnectionUI();

function openModal(){
  $("#appModal").classList.add("open");
  renderAppOptions();
}
function closeModal(){ $("#appModal").classList.remove("open") }
function renderAppOptions(){
  const limit=state.plan==="Pro"?3:2;
  $("#planHint").textContent=state.plan==="Pro"?"Pro plan: all supported apps":"Free plan: connect up to 2 apps";
  $("#appOptions").innerHTML=apps.map(a=>{
    const connected=state.connected.includes(a);
    const blocked=!connected && state.connected.length>=limit;
    return `<button class="app-option ${connected?"selected":""} ${blocked?"disabled":""}" data-app="${a}" ${blocked?"disabled":""}>
      <strong>${a}</strong><small>${connected?"Already connected":blocked?"Upgrade to connect a third app":"Tap to connect"}</small>
      <span class="app-dot">${connected?"✓":"+"}</span>
    </button>`;
  }).join("");
  $$("#appOptions .app-option").forEach(btn=>btn.addEventListener("click",()=>{
    const app=btn.dataset.app;
    if(state.connected.includes(app)){
      state.connected=state.connected.filter(x=>x!==app);
      toast(app+" disconnected");
    }else{
      state.connected.push(app);
      toast(app+" connected — simulated");
    }
    save();updateConnectionUI();renderAppOptions();
    updateFeedPlatformButtons();
  }));
}
$("#connectAppsBtn").addEventListener("click",openModal);
$("#connectAppsBtn2").addEventListener("click",openModal);
$("#closeModal").addEventListener("click",closeModal);
$("#appModal").addEventListener("click",e=>{if(e.target.id==="appModal")closeModal()});
$("#confirmConnections").addEventListener("click",()=>{closeModal();toast(`${state.connected.length} app${state.connected.length===1?"":"s"} connected to UnAlgorithm`);document.querySelector("#feed").scrollIntoView({behavior:"smooth"})});

function updateFeedPlatformButtons(){
  $$(".platform").forEach(btn=>{
    const connected=state.connected.includes(btn.dataset.platform);
    btn.disabled=!connected;
    btn.style.opacity=connected?1:.38;
    if(btn.dataset.platform===state.platform && !connected){
      const fallback=state.connected[0]||"YouTube Shorts";
      state.platform=fallback;
      btnFor(fallback);
    }
  });
}
function btnFor(name){
  $$(".platform").forEach(x=>x.classList.toggle("active",x.dataset.platform===name));
}
updateFeedPlatformButtons();

const feedData=[
 ["short-tech","AI tools I wish I knew earlier","Technology · 12.4K views",94],
 ["short-design","A better way to build your portfolio","Design · 84K views",82],
 ["short-code","Build a website in 10 minutes","Coding · 1.2M views",77],
 ["short-food","The street food worth the train ride","Food · 432K views",39],
 ["short-music","Songs that sound better at 2AM","Music · 238K views",31],
 ["short-celeb","What celebrities wore this week","Entertainment · 981K views",17]
];
function renderFeed(){
  $("#simPlatform").textContent=state.platform.toUpperCase();
  $("#precision").value=state.precision;
  $("#precisionValue").textContent=state.precision+"%";
  $("#heroMatch").textContent=state.precision+"%";
  $("#heroMatchBar").style.width=state.precision+"%";
  $("#intervention").textContent=(100-state.precision)+"%";
  $("#interventionBar").style.width=(100-state.precision)+"%";
  const precision=state.precision;
  const shuffled=[...feedData].sort((a,b)=>((precision/100)*b[3]+(1-precision/100)*(50-b[3]))-((precision/100)*a[3]+(1-precision/100)*(50-a[3])));
  $("#feedStack").innerHTML=shuffled.map((c,i)=>{
    let match=Math.max(7,Math.round(c[3]*(precision/100)));
    if(precision<55 && i>=3)match=Math.max(7,match-14);
    return `<article class="short-card ${c[0]}" style="opacity:${match<30?.54:1};transform:translateY(${i%2?3:0}px)">
      <div class="short-content"><span class="match">${match}% MATCH</span><strong>${c[1]}</strong><small>${c[2]}</small></div>
    </article>`
  }).join("");
  $("#eventLog").textContent=precision>=80
    ?"Your feed is currently highly predictable. Intervention is almost off."
    :precision>=55
    ?"Drift is active. Some familiar topics remain, but the passive mix is widening."
    :"Strong drift. High-match recommendations are being skipped much more aggressively.";
}
$("#precision").addEventListener("input",e=>{state.precision=+e.target.value;state.drift=100-state.precision;renderFeed();renderLab();save()});
$$(".platform").forEach(btn=>btn.addEventListener("click",()=>{
  if(!state.connected.includes(btn.dataset.platform)){toast("Connect "+btn.dataset.platform+" first");openModal();return}
  $$(".platform").forEach(x=>x.classList.remove("active"));btn.classList.add("active");
  state.platform=btn.dataset.platform;renderFeed();save();
}));
renderFeed();

const taste=[["Technology",92],["Design",76],["Productivity",61],["Coding",56],["Gaming",44],["Celebrity",22]];
$("#tasteList").innerHTML=taste.map(x=>`<div class="taste-item"><span>${x[0]}</span><div class="taste-track"><i style="width:${x[1]}%"></i></div><b>${x[1]}</b></div>`).join("");

function renderLab(){
  const mins=134+state.week*26;
  $("#driftScore").textContent=state.drift+"%";
  $("#circleScore").textContent=state.drift;
  $("#timeSaved").textContent=`${Math.floor(mins/60)}h ${mins%60}m`;
  $("#chartValue").textContent=state.precision+"%";
  const n=14,W=900,H=300,start=100,end=state.precision;
  const vals=Array.from({length:n},(_,i)=>Math.round(start-(start-end)*(i/(n-1))+Math.sin(i*1.8)*2));
  const pts=vals.map((v,i)=>[i*(W/(n-1)),H-(v/100*H)]);
  const d=pts.map((p,i)=>`${i?"L":"M"}${p[0]},${p[1]}`).join(" ");
  $("#linePath").setAttribute("d",d);$("#areaPath").setAttribute("d",d+` L${W},${H} L0,${H} Z`);
  const last=pts.at(-1);$("#chartDot").setAttribute("cx",last[0]);$("#chartDot").setAttribute("cy",last[1]);
}
renderLab();

$("#simulateWeek").addEventListener("click",()=>{
  if(state.connected.length===0){openModal();toast("Connect at least one app first");return}
  state.week++;state.drift=Math.min(78,state.drift+7);state.precision=100-state.drift;
  renderFeed();renderLab();save();toast("7 days simulated — your feed drift increased");
});

$("#upgradeBtn").addEventListener("click",()=>{
  state.plan="Pro";save();updateConnectionUI();renderAppOptions();toast("Demo upgraded to Pro — ₹100/month");
  $("#pricing").scrollIntoView({behavior:"smooth"});
});
$("#freePlanBtn").addEventListener("click",()=>toast("Free plan active — up to 2 connected apps"));

const originalReset=document.createElement("button");
originalReset.className="reset-float";
originalReset.textContent="RESET DEMO";
Object.assign(originalReset.style,{position:"fixed",left:"18px",bottom:"18px",zIndex:80,font:'8px "DM Mono"',padding:"9px 10px",background:"#131811",border:"1px solid #343d30",color:"#8b9680",cursor:"pointer"});
document.body.appendChild(originalReset);
originalReset.addEventListener("click",()=>{localStorage.removeItem(STORAGE);location.reload()});
