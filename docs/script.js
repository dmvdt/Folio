"use strict";

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;

function readPreference(key, fallback) {
  try { return localStorage.getItem("folio.site." + key) ?? fallback; }
  catch { return fallback; }
}
function writePreference(key, value) {
  try { localStorage.setItem("folio.site." + key, value); }
  catch { /* The page also works with storage disabled. */ }
}

const themes = {
  light: { dot: [66, 81, 87], cursor: [52, 112, 193], surface: "#f7f7f5" },
  dim:   { dot: [207, 215, 222], cursor: [120, 172, 255], surface: "#363b40" },
  dark:  { dot: [165, 177, 190], cursor: [114, 168, 255], surface: "#1a1b1e" },
  blue:  { dot: [116, 146, 202], cursor: [110, 168, 255], surface: "#0a0f1b" }
};
let theme = readPreference("theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
if (!Object.hasOwn(themes, theme)) theme = "light";

const canvas = $("#paper-dots");
const ctx = canvas.getContext("2d");
const dotsToggle = $("#dot-toggle");
let enabled = readPreference("dots", "true") !== "false";
let waveColor = readPreference("wave", "#4285ec");
if (!/^#[0-9a-f]{6}$/i.test(waveColor)) waveColor = "#4285ec";
dotsToggle.checked = enabled;
$("#wave-color").value = waveColor;
let width = 0, height = 0, scale = 1;
let pointer = null, drag = null, offsetX = 0, offsetY = 0, zoom = 1;
let frame = 0, waves = [], reveal = null, opacity = enabled ? 1 : 0;

function schedule() {
  if (!frame) frame = requestAnimationFrame(draw);
}
function setTheme(value) {
  if (!Object.hasOwn(themes, value)) return;
  theme = value;
  root.dataset.theme = theme;
  $('meta[name="theme-color"]').content = themes[theme].surface;
  $$(".theme-options button").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.themeOption === theme)));
  writePreference("theme", theme);
  schedule();
}
function resize() {
  width = innerWidth;
  height = innerHeight;
  scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx?.setTransform(scale, 0, 0, scale, 0, 0);
  if (frame) cancelAnimationFrame(frame);
  draw(performance.now());
}
const mod = (value, divisor) => (value % divisor + divisor) % divisor;
const rgba = (rgb, alpha) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
function currentColor() {
  return [1,3,5].map(index => parseInt(waveColor.slice(index, index + 2),16));
}
function addWave(x, y) {
  if (!enabled || motion.matches) return;
  waves.push({ x, y, start: performance.now() });
  if (waves.length > 5) waves.shift();
  schedule();
}
function setDots(value, origin = null) {
  enabled = value;
  dotsToggle.checked = enabled;
  writePreference("dots", enabled);
  waves = [];
  if (motion.matches) {
    opacity = enabled ? 1 : 0;
    reveal = null;
  } else {
    reveal = { start: performance.now(), from: opacity, to: enabled ? 1 : 0,
      x: origin?.x ?? width/2, y: origin?.y ?? height/2 };
  }
  schedule();
}
function draw(now) {
  frame = 0;
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  if (reveal) {
    const p = Math.min(1,(now - reveal.start)/680);
    opacity = reveal.from + (reveal.to - reveal.from) * p;
    if (p === 1) reveal = null;
  }
  if (opacity <= 0 && !reveal) return;
  waves = waves.filter(w => now - w.start < 850);
  const palette = themes[theme];
  const wave = currentColor();
  const gap = 21 * zoom;
  const base = theme === "light" ? .23 : .29;
  const offset = gap/2;
  // The canvas redraws only on pointer movement, gestures, theme changes or an active ripple.
  for (let y = mod(offsetY+offset,gap)-gap; y < height+gap; y += gap) {
    for (let x = mod(offsetX+offset,gap)-gap; x < width+gap; x += gap) {
      let px=x, py=y, radius=.94 * Math.sqrt(zoom), alpha=base, glow=0, pulse=0;
      if (pointer && !motion.matches && enabled) {
        const distance = Math.hypot(x - pointer.x, y - pointer.y);
        const proximity = Math.max(0,1-distance/155);
        glow = proximity * proximity;
        alpha += glow * .5;
        radius += glow * 1.3;
      }
      for (const w of waves) {
        const elapsed = (now-w.start)/850;
        const distance = Math.hypot(x-w.x,y-w.y);
        const ringRadius = elapsed*470;
        const ring = Math.max(0, 1 - Math.abs(distance-ringRadius)/53);
        const energy = ring * ring * (1-elapsed);
        if (energy > 0) {
          const shift = 5.7 * Math.sin((distance-ringRadius)/18) * energy;
          px += distance ? (x-w.x)/distance * shift : 0;
          py += distance ? (y-w.y)/distance * shift : 0;
          pulse = Math.max(pulse,energy);
        }
      }
      radius += pulse*3; alpha += pulse*.74;
      let visibility = opacity;
      if (reveal) {
        const maxDistance = Math.hypot(width,height);
        const progress = Math.min(1,(now-reveal.start)/680);
        const distance = Math.hypot(x-reveal.x,y-reveal.y)/maxDistance;
        const spread = Math.max(0,Math.min(1,(progress*1.35-distance)*4));
        visibility = reveal.from + (reveal.to-reveal.from)*spread;
      }
      if (visibility < .01) continue;
      const color = pulse>.02 ? wave : glow>.01 ? palette.cursor : palette.dot;
      if (pulse>.12 || glow>.25) {
        ctx.fillStyle = rgba(color, (pulse*.14+glow*.09)*visibility);
        ctx.beginPath(); ctx.arc(px,py,radius*2.8,0,Math.PI*2); ctx.fill();
      }
      ctx.fillStyle = rgba(color,Math.min(1,alpha)*visibility);
      ctx.beginPath(); ctx.arc(px,py,radius,0,Math.PI*2); ctx.fill();
    }
  }
  if (waves.length || reveal) schedule();
}
function isInteractive(target) {
  return target instanceof Element && !!target.closest("a,button,input,summary,details,textarea,select,[popover],.home-sheet,.workspace-window,.section");
}

addEventListener("resize", resize, {passive:true});
addEventListener("pointermove", event => {
  if (!enabled || motion.matches || event.pointerType === "touch") return;
  pointer = {x:event.clientX,y:event.clientY};
  if (drag && drag.id === event.pointerId) {
    offsetX = drag.originalX + event.clientX - drag.x;
    offsetY = drag.originalY + event.clientY - drag.y;
    if (Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>4) drag.moved=true;
  }
  schedule();
}, {passive:true});
document.addEventListener("pointerleave", () => { pointer=null; schedule(); });
addEventListener("blur", () => { pointer=null; drag=null; schedule(); });
document.addEventListener("pointerdown", event => {
  if (event.button!==0 || !enabled || motion.matches) return;
  if (event.pointerType==="mouse" && !isInteractive(event.target)) {
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,originalX:offsetX,originalY:offsetY,moved:false};
  }
  addWave(event.clientX,event.clientY);
});
addEventListener("pointerup", () => { drag=null; }, {passive:true});
addEventListener("pointercancel", () => { drag=null; }, {passive:true});
document.addEventListener("dblclick", event => {
  if (!isInteractive(event.target)) { offsetX=offsetY=0; zoom=1; schedule(); }
});
document.addEventListener("wheel", event => {
  if (!enabled || motion.matches || !event.altKey || isInteractive(event.target)) return;
  event.preventDefault();
  const old=zoom;
  zoom=Math.min(2.4,Math.max(.6,zoom*Math.exp(-event.deltaY*.003)));
  offsetX=event.clientX-(event.clientX-offsetX)*zoom/old;
  offsetY=event.clientY-(event.clientY-offsetY)*zoom/old;
  schedule();
}, {passive:false});
motion.addEventListener("change", () => { pointer=null; waves=[]; reveal=null; opacity=enabled?1:0; schedule(); });
$$(".theme-options button").forEach(button => button.addEventListener("click",()=>setTheme(button.dataset.themeOption)));
dotsToggle.addEventListener("change",()=>setDots(dotsToggle.checked));
$("#paper-rule").addEventListener("click",event=>setDots(!enabled,{x:event.clientX||width/2,y:event.clientY||height/2}));
$("#wave-color").addEventListener("input",event=>{ waveColor=event.target.value; writePreference("wave",waveColor); addWave(width/2,height/2); });
$("#reset-paper").addEventListener("click",()=>{ offsetX=offsetY=0; zoom=1; schedule(); });
document.addEventListener("click",event=>{
  const menu=$(".appearance");
  if (menu.open&&!menu.contains(event.target)) menu.open=false;
});
setTheme(theme);
resize();

const topics = {
  what: {title:"Focus on writing.",text:"文章と数式を書くことに集中できるように。LuaLaTeXの美しい出力を、直感的な操作で。"},
  would: {title:"How would you like to write?",text:"Light、Dim、Dark、DarkBlue。好みの外観を選んで、自分の執筆環境をつくれます。",label:"外観を選ぶ",action:()=>{$(".appearance").open=true;$(".appearance summary").focus();}},
  you: {title:"Who are you?",text:"問題集をつくる学生、講義ノートを書く人、研究に取り組む人。自分の文章を自分の手で仕上げたい人へ。"},
  write: {title:"What will you write?",text:"論文、レポート、問題集、講義ノート。書きたいものに合わせてテンプレートから始められます。",label:"組版例を見る",href:"#workspace"},
  about: {title:"About Folio.",text:"LuaLaTeXをベースに開発したデスクトップエディタ。個人開発のプロジェクトです。",label:"GitHub ↗",href:"https://github.com/dmvdt/Folio"},
  question: {title:"Finally, a writing app you can trust.",text:"Folio."}
};
const panel=$("#topic-panel");
const topicLink=$("#topic-link");
let topicTrigger=null;
function closeTopic() {
  if (typeof panel.hidePopover==="function") {
    if (panel.matches(":popover-open")) panel.hidePopover();
  } else panel.hidden=true;
}
function openTopic(name,trigger) {
  const topic=topics[name];
  topicTrigger=trigger;
  $("#topic-title").textContent=topic.title;
  $("#topic-text").textContent=topic.text;
  topicLink.hidden=!topic.label;
  topicLink.textContent=topic.label||"";
  topicLink.href=topic.href||"#home";
  topicLink.onclick=event=>{if(topic.action){event.preventDefault();closeTopic();topic.action();}else closeTopic();};
  if(typeof panel.showPopover==="function"){
    if(!panel.matches(":popover-open")) panel.showPopover();
    const bounds=trigger.getBoundingClientRect();
    const rect=panel.getBoundingClientRect();
    panel.style.left=Math.max(12,Math.min(innerWidth-rect.width-12,bounds.left))+"px";
    panel.style.top=Math.min(innerHeight-rect.height-12,bounds.bottom+18)+"px";
    panel.style.margin="0";
  }else{
    panel.hidden=false;
    panel.style.position="fixed";panel.style.zIndex="20";panel.style.left="50%";panel.style.top="50%";panel.style.transform="translate(-50%,-50%)";
  }
  $(".close-topic").focus();
}
if(typeof panel.showPopover!=="function") panel.hidden=true;
$(".close-topic").addEventListener("click",()=>{closeTopic();topicTrigger?.focus();});
$$(".word").forEach(button=>button.addEventListener("click",()=>{
  if(button.dataset.topic==="question"&&!motion.matches){
    if(button.classList.contains("flying"))return;
    button.classList.add("flying");
    setTimeout(()=>{button.classList.remove("flying");openTopic("question",button);},500);
  }else openTopic(button.dataset.topic,button);
}));

const samples={
  math:{heading:"Mathematics, beautifully.",description:"ビジュアル入力とTeXの数式入力を切り替え、連立方程式・行列・分数などを組版。",file:"高度な数式.folio",image:"assets/math.png",alt:"Folioで組版した高度な数式のPDF"},
  graph:{heading:"Draw what you mean.",description:"関数を重ねてグラフに。表示範囲、色、線幅を調整して、原稿へ挿入できます。",file:"関数のグラフ.folio",image:"assets/graph.png",alt:"正弦関数・余弦関数と反比例のグラフを組版したPDF"},
  layout:{heading:"Design the page.",description:"定義・定理・解答の枠、段組み、傍注、相互参照。数式と文章で教材や論文を組版できます。",file:"等差数列の和.folio",image:"assets/layout.png",alt:"枠、段組み、傍注を含んだ等差数列の教材PDF"}
};
function showSample(name) {
  const data=samples[name];
  $("#sample-heading").textContent=data.heading;
  $("#sample-description").textContent=data.description;
  $("#sample-file").textContent=data.file;
  const img=$("#sample-image");
  img.src=data.image;img.alt=data.alt;
  for(const [key] of Object.entries(samples)) $("#"+key+"-example").hidden=key!==name;
  $$(".sample-tabs button").forEach(button=>{
    const active=button.dataset.sample===name;
    button.setAttribute("aria-selected",String(active));
    button.tabIndex=active?0:-1;
  });
  $("#sample-panel").setAttribute("aria-labelledby","tab-"+name);
  if(name==="graph") drawGraph();
}
const sampleTabs=$$(".sample-tabs button");
sampleTabs.forEach((button,i)=>{
  button.addEventListener("click",()=>showSample(button.dataset.sample));
  button.addEventListener("keydown",event=>{
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(event.key))return;
    event.preventDefault();
    const target=event.key==="Home"?0:event.key==="End"?sampleTabs.length-1:
      (i+(["ArrowRight","ArrowDown"].includes(event.key)?1:-1)+sampleTabs.length)%sampleTabs.length;
    sampleTabs[target].focus();showSample(sampleTabs[target].dataset.sample);
  });
});
function drawGraph(){
  const plot=$("#graph-plot"),c=plot.getContext("2d");
  if(!c)return;
  const w=plot.width,h=plot.height, pad=28, margin=12, phase=Number($("#phase").value);
  $("#phase-value").value=phase.toFixed(2);
  const x=v=>pad+(v+6)/12*(w-pad-margin);
  const y=v=>h/2-v*(h/2-margin)/1.5;
  c.clearRect(0,0,w,h);
  c.font="12px system-ui";c.fillStyle="#6a7078";c.lineWidth=1;
  c.strokeStyle="#e2e5e9";c.beginPath();
  for(let i=-6;i<=6;i+=2){c.moveTo(x(i),margin);c.lineTo(x(i),h-margin);if(i!==0)c.fillText(String(i),x(i)-6,y(0)+15);}
  for(let i=-1;i<=1;i++){c.moveTo(pad,y(i));c.lineTo(w-margin,y(i));if(i!==0)c.fillText(String(i),5,y(i)+4);}
  c.stroke();c.beginPath();c.strokeStyle="#92989e";c.moveTo(pad,y(0));c.lineTo(w-margin,y(0));c.moveTo(x(0),margin);c.lineTo(x(0),h-margin);c.stroke();
  for(const [fn,color] of [[v=>Math.sin(v),"#1971df"],[v=>Math.cos(v+phase),"#d45124"]]){
    c.beginPath();c.strokeStyle=color;c.lineWidth=2.5;
    for(let i=0;i<=360;i++){const v=-6+12*i/360;const a=x(v),b=y(fn(v));if(i===0)c.moveTo(a,b);else c.lineTo(a,b);}c.stroke();
  }
}
$("#phase").addEventListener("input",drawGraph);

let toastTimer=0;
async function copyText(id){
  const value=document.getElementById(id)?.textContent.trim();
  if(!value)return;
  try{
    if(!navigator.clipboard)throw new Error();
    await navigator.clipboard.writeText(value);
  }catch{
    const text=document.createElement("textarea");text.value=value;text.style.position="fixed";text.style.opacity="0";document.body.append(text);text.select();
    const success=document.execCommand("copy");text.remove();
    if(!success){showToast("コピーできませんでした。テキストを選択してください。");return;}
  }
  showToast("コピーしました");
}
function showToast(value){const toast=$("#toast");toast.textContent=value;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,2200);}
$$("[data-copy]").forEach(button=>button.addEventListener("click",()=>copyText(button.dataset.copy)));

function checkedAsset(release, name) {
  if (!release || !Array.isArray(release.assets)) return null;
  const found=release.assets.find(asset=>asset.name===name);
  if (!found||typeof found.browser_download_url!=="string")return null;
  const expected="https://github.com/dmvdt/Folio/releases/download/"+release.tag_name+"/"+name;
  if(found.browser_download_url!==expected||!Number.isFinite(found.size)||found.size<=0)return null;
  return found;
}
function applyAsset(key, asset) {
  $("#dl-"+key).href=asset.browser_download_url;
  $("#size-"+key).textContent=(asset.size/1e6).toFixed(1)+" MB";
  $("#sha-"+key).textContent=/^sha256:[0-9a-f]{64}$/i.test(asset.digest||"")?asset.digest.slice(7):"リリースページを確認してください";
}
async function refreshReleases(){
  // The static links and checksums are available even when the GitHub API is offline.
  try{
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),4500);
    let response;
    try{response=await fetch("https://api.github.com/repos/dmvdt/Folio/releases?per_page=30",{headers:{Accept:"application/vnd.github+json"},signal:controller.signal});}
    finally{clearTimeout(timer);}
    if(!response.ok)return;
    const releases=await response.json();
    if(!Array.isArray(releases))return;
    for(const release of releases){
      if(release.draft||!/^v\d+\.\d+\.\d+-beta\.\d+$/.test(release.tag_name))continue;
      const version=release.tag_name.slice(1);
      const arm=checkedAsset(release,"Folio-"+version+"-macOS-arm64.zip");
      const intel=checkedAsset(release,"Folio-"+version+"-macOS-x86_64.zip");
      if(!arm||!intel)continue;
      const beta="Beta "+version.split(".").at(-1);
      applyAsset("arm64",arm);applyAsset("x86_64",intel);
      $("#mac-version").textContent=beta;$("#home-release").textContent="macOS · "+beta;
      break;
    }
    for(const release of releases){
      if(release.draft||!/^windows-preview-\d+$/.test(release.tag_name))continue;
      const number=release.tag_name.split("-").at(-1);
      const asset=checkedAsset(release,"Folio-Windows-x64-Preview"+(number==="1"?"":number)+".zip")||
        checkedAsset(release,"Folio-Windows-x64-Preview.zip");
      if(!asset)continue;
      applyAsset("windows",asset);
      $("#win-version").textContent="Preview "+number+" · Windows 11 x64";
      $("#win-notes").href="https://github.com/dmvdt/Folio/releases/tag/"+release.tag_name;
      break;
    }
    $("#release-status").textContent="GitHubから配布情報を取得済み";
  }catch{/* Keep the bundled links available. */}
}
refreshReleases();
