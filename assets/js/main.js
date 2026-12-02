document.documentElement.classList.add('js-ok');
/* ===== Replace these with real waitlist pages when they exist (leave "" to collect by email) ===== */
const WAITLIST={"C-Ride":"","Seatio":""};
const CONTACT="info@albacorre.com";

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- boot ---------- */
(function(){
  const b=$("#boot");if(!b){document.body.classList.add("ready");return}
  const go=()=>{b.classList.add("done");document.body.classList.add("ready");setTimeout(()=>b.remove(),1000)};
  if(RM||sessionStorageGet()){go();return}
  const ls=$$("#boot .ln");ls.forEach((l,i)=>setTimeout(()=>l.classList.add("on"),120+i*230));
  requestAnimationFrame(()=>$("#boot .bar i").style.width="100%");
  setTimeout(go,1650);sessionStorageSet();
  function sessionStorageGet(){try{return sessionStorage.getItem("ab-boot")}catch(e){return null}}
  function sessionStorageSet(){try{sessionStorage.setItem("ab-boot","1")}catch(e){}}
})();

/* ---------- nav, clock, cursor, magnetic ---------- */
addEventListener("scroll",()=>$("#nav").classList.toggle("solid",scrollY>40),{passive:true});
$("#menu").onclick=()=>{const o=$("#nav").classList.toggle("open");$("#menu").setAttribute("aria-expanded",o);$("#menu").textContent=o?"Close":"Menu"};
$$("#links a").forEach(a=>a.onclick=()=>{$("#nav").classList.remove("open");$("#menu").textContent="Menu";$("#menu").setAttribute("aria-expanded",false)});
function tick(){try{$("#clock").textContent="DAL "+new Date().toLocaleTimeString("en-US",{timeZone:"America/Chicago",hour:"2-digit",minute:"2-digit",hour12:false})+" CT"}catch(e){}}
tick();setInterval(tick,20000);
const glow=$("#glow");
addEventListener("pointermove",e=>{glow.style.left=e.clientX+"px";glow.style.top=e.clientY+"px"},{passive:true});
if(!RM&&matchMedia("(hover:hover)").matches){
  document.addEventListener("pointermove",e=>{
    $$(".mag").forEach(m=>{const r=m.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy);
      m.style.transform=d<110?`translate(${dx*.22}px,${dy*.3}px)`:""});
  },{passive:true});
}

/* ---------- rotating word ---------- */
if($("#rot")){
(function(){const bs=$$("#rot b");let i=0;if(RM)return;
  setInterval(()=>{const c=bs[i];c.classList.remove("on");c.classList.add("out");i=(i+1)%bs.length;const n=bs[i];n.classList.remove("out");void n.offsetWidth;n.classList.add("on");setTimeout(()=>c.classList.remove("out"),800)},2600)})();}
/* ---------- globe ---------- */
if($("#globe")){
(function(){
  const cv=$("#globe"),ctx=cv.getContext("2d");let W,H,R,dpr;
  function size(){dpr=Math.min(devicePixelRatio||1,2);const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);R=Math.min(W,H)*.38}
  size();addEventListener("resize",size);
  const N=1500,pts=[];for(let i=0;i<N;i++){const y=1-(i/(N-1))*2,r=Math.sqrt(1-y*y),t=Math.PI*(3-Math.sqrt(5))*i;pts.push([Math.cos(t)*r,y,Math.sin(t)*r])}
  const rad=d=>d*Math.PI/180;
  const ll=(la,lo)=>[Math.cos(rad(la))*Math.cos(rad(lo)),Math.sin(rad(la)),Math.cos(rad(la))*Math.sin(rad(lo))];
  const C={Dallas:[32.8,-96.8],Lagos:[6.5,3.4],London:[51.5,-.1],"New York":[40.7,-74],"San Francisco":[37.8,-122.4],Frankfurt:[50.1,8.7],Johannesburg:[-26.2,28],"São Paulo":[-23.5,-46.6],Singapore:[1.35,103.8],Dubai:[25.2,55.3],Toronto:[43.7,-79.4]};
  const P={};for(const k in C)P[k]=ll(...C[k]);
  const pairs=[["Dallas","Lagos"],["Dallas","London"],["Dallas","New York"],["Dallas","San Francisco"],["Dallas","São Paulo"],["Lagos","London"],["Lagos","Johannesburg"],["London","Frankfurt"],["Frankfurt","Dubai"],["Dubai","Singapore"],["Lagos","Dubai"],["New York","Toronto"],["London","New York"]];
  function slerp(a,b,t){const d=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])));if(d<1e-6)return a;const s=Math.sin(d),k1=Math.sin((1-t)*d)/s,k2=Math.sin(t*d)/s;return[a[0]*k1+b[0]*k2,a[1]*k1+b[1]*k2,a[2]*k1+b[2]*k2]}
  const arcs=pairs.map(([a,b],i)=>{const A=P[a],B=P[b],seg=[];const d=Math.acos(A[0]*B[0]+A[1]*B[1]+A[2]*B[2]);for(let j=0;j<=48;j++){const t=j/48,p=slerp(A,B,t),h=1+Math.sin(Math.PI*t)*d*.22;seg.push([p[0]*h,p[1]*h,p[2]*h])}return{seg,off:i*.37,sp:.18+((i*7)%5)*.03}});
  let rot=1.85,tilt=.38,mx=0,my=0;
  addEventListener("pointermove",e=>{mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5)},{passive:true});
  function proj(p,a,t){let x=p[0]*Math.cos(a)-p[2]*Math.sin(a),z=p[0]*Math.sin(a)+p[2]*Math.cos(a),y=p[1];const y2=y*Math.cos(t)-z*Math.sin(t),z2=y*Math.sin(t)+z*Math.cos(t);return[W/2+x*R,H/2-y2*R,z2]}
  let last=performance.now(),T=0,vis=true;
  new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
  function frame(now){
    const dt=Math.min(50,now-last)/1000;last=now;
    if(vis){T+=dt;rot+=dt*(RM?0:.06);const a=rot+mx*.5,t=tilt+my*.25;
      ctx.clearRect(0,0,W,H);
      const g=ctx.createRadialGradient(W/2,H/2,R*.2,W/2,H/2,R*1.25);g.addColorStop(0,"rgba(0,173,216,.10)");g.addColorStop(.75,"rgba(0,173,216,.05)");g.addColorStop(1,"rgba(0,173,216,0)");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(W/2,H/2,R*1.25,0,7);ctx.fill();
      ctx.strokeStyle="rgba(14,27,47,.12)";ctx.lineWidth=1;ctx.beginPath();ctx.arc(W/2,H/2,R,0,7);ctx.stroke();
      for(const p of pts){const q=proj(p,a,t);if(q[2]<-.15)continue;const al=q[2]>0?.12+q[2]*.42:.04;ctx.fillStyle=`rgba(14,27,47,${al})`;const s=q[2]>0?1+q[2]*.9:.8;ctx.fillRect(q[0]-s/2,q[1]-s/2,s,s)}
      arcs.forEach((ar,i)=>{
        const s=ar.seg.map(p=>proj(p,a,t));
        ctx.lineWidth=1.1;
        for(let j=1;j<s.length;j++){if(s[j][2]<0||s[j-1][2]<0)continue;ctx.strokeStyle=`rgba(0,150,190,${.2+s[j][2]*.45})`;ctx.beginPath();ctx.moveTo(s[j-1][0],s[j-1][1]);ctx.lineTo(s[j][0],s[j][1]);ctx.stroke()}
        const ph=((T*ar.sp+ar.off)%1),k=Math.floor(ph*(s.length-1)),q=s[k];
        if(q&&q[2]>0){const col=i%2===0?"23,166,115":"0,160,205";for(let tr=0;tr<8;tr++){const qq=s[Math.max(0,k-tr)];ctx.fillStyle=`rgba(${col},${(1-tr/8)*.8})`;ctx.beginPath();ctx.arc(qq[0],qq[1],2.4-tr*.22,0,7);ctx.fill()}}
      });
      for(const k in P){const q=proj(P[k],a,t);if(q[2]<.05)continue;const hq=k==="Dallas"||k==="Lagos";
        const pulse=(T*.8+(hq?0:.5))%1;
        ctx.strokeStyle=`rgba(${hq?"23,166,115":"0,160,205"},${(1-pulse)*.7})`;ctx.beginPath();ctx.arc(q[0],q[1],3+pulse*14,0,7);ctx.stroke();
        ctx.fillStyle=hq?"#17a673":"#0e1b2f";ctx.beginPath();ctx.arc(q[0],q[1],hq?3.6:2.4,0,7);ctx.fill();
        if((hq||q[2]>.55)&&!["Frankfurt","Toronto"].includes(k)){ctx.font="500 10px JetBrains Mono, monospace";ctx.fillStyle=`rgba(14,27,47,${Math.min(1,q[2]*1.3)})`;ctx.fillText(k.toUpperCase(),q[0]+9,q[1]+3)}
      }
    }
    if(!RM)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();}
/* ---------- manifesto word reveal ---------- */
if($("#mani")){
(function(){
  const p=$("#mani"),hl=["your","own","team","without"];
  p.innerHTML=p.textContent.split(" ").map(w=>`<span class="w${hl.some(h=>w.startsWith(h))?" hl":""}">${esc(w)}</span>`).join(" ");
  const ws=$$("#mani .w");
  function up(){const r=p.getBoundingClientRect(),vh=innerHeight;const pr=Math.max(0,Math.min(1,(vh*.85-r.top)/(r.height+vh*.35)));const n=Math.round(pr*ws.length);ws.forEach((w,i)=>w.style.opacity=RM||i<n?1:.14)}
  addEventListener("scroll",up,{passive:true});up();
})();}
/* ---------- services + isometric stack ---------- */
if($("#svcs")){
const svcs=[
 ["Cybersecurity","Security built into your platforms from day one, keeping data confidential, available and protected.",["Cloud security","DevSecOps across the delivery lifecycle","Vulnerability assessments and penetration testing","Security policy design and rollout"],["Zero trust","DevSecOps","Pen testing"],"SECURITY"],
 ["Identity and Access Management","One secure identity for every user and system, with single sign-on, MFA and governance that scales.",["Okta as your central identity provider","Identity governance with Saviynt, SailPoint and ForgeRock","Automated user lifecycle management","Custom connectors and API integrations"],["SSO","MFA","IGA"],"IDENTITY"],
 ["Active Directory to Entra ID","Move identities from on-premises Active Directory to Microsoft Entra ID with no disruption to your users.",["Seamless on-premises to cloud migration","Entra ID implementation and optimisation","Hybrid identity for complex environments","Staged cut-over with rollback"],["Entra ID","Hybrid identity"],"DIRECTORY"],
 ["Microsoft 365","The full Microsoft 365 stack, configured for how your teams actually work, and adopted properly.",["Exchange Online, Teams, SharePoint, OneDrive","Migration from legacy systems","Configuration and customisation","Training, adoption and support"],["Exchange","Teams","SharePoint"],"WORKPLACE"],
 ["Cloud Computing","Strategy, architecture and migration across the major clouds, then ongoing optimisation so you only pay for what you use.",["Cloud strategy and architecture design","Migration planning and execution","Optimisation and cost management","Managed cloud services"],["AWS","Azure","Google Cloud","Oracle"],"CLOUD"],
 ["Hybrid Migration","For organisations that need on-premises and cloud working as one: designed, integrated and monitored end to end.",["Assessment of your current infrastructure","Hybrid architecture design","Data migration and synchronisation","Performance optimisation and monitoring"],["On-premises","Cloud","Sync"],"FOUNDATION"]
];
$("#svcs").innerHTML=svcs.map((s,i)=>`<article class="svc rv" data-i="${i}"><div class="top"><span class="num">0${i+1} / ${s[4]}</span><div class="tags">${s[3].map(t=>`<span>${esc(t)}</span>`).join("")}</div></div><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p><ul>${s[2].map(x=>`<li>${esc(x)}</li>`).join("")}</ul></article>`).join("");
(function(){
  const svg=$("#iso"),cx=250,w=340,h=170,th=16,gap=78,y0=95;
  let o=`<defs><linearGradient id="plOn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00add8" stop-opacity=".8"/><stop offset="1" stop-color="#17a673" stop-opacity=".6"/></linearGradient>
  <linearGradient id="plOff" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4eff5"/></linearGradient>
  <pattern id="gr" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="matrix(1 .5 -1 .5 0 0)"><path d="M14 0H0V14" fill="none" stroke="rgba(0,143,181,.12)"/></pattern>
  <filter id="bl"><feGaussianBlur stdDeviation="14"/></filter></defs>`;
  o+=`<path d="M${cx} ${y0-30}V${y0+gap*5+h/2+40}" stroke="rgba(14,27,47,.2)" stroke-dasharray="3 6"/>`;
  for(let i=svcs.length-1;i>=0;i--){
    const y=y0+i*gap,T=`${cx},${y-h/2} ${cx+w/2},${y} ${cx},${y+h/2} ${cx-w/2},${y}`;
    const L=`${cx-w/2},${y} ${cx},${y+h/2} ${cx},${y+h/2+th} ${cx-w/2},${y+th}`,Rr=`${cx},${y+h/2} ${cx+w/2},${y} ${cx+w/2},${y+th} ${cx},${y+h/2+th}`;
    o+=`<g class="pl" data-i="${i}" style="transform-box:fill-box">
      <ellipse class="gl" cx="${cx}" cy="${y+10}" rx="${w/2.2}" ry="${h/2.6}" fill="#0fae9e" opacity=".35" filter="url(#bl)"/>
      <polygon points="${L}" fill="#c9dbe6" stroke="rgba(14,27,47,.14)"/><polygon points="${Rr}" fill="#dbe8f0" stroke="rgba(14,27,47,.14)"/>
      <polygon class="top" points="${T}" fill="url(#plOff)" stroke="rgba(14,27,47,.18)"/><polygon points="${T}" fill="url(#gr)" pointer-events="none"/>
      ${chip(i,cx,y)}
      <path class="ld" d="M${cx+w/2} ${y}h22" /><text class="tx" x="${cx+w/2+30}" y="${y+4}">${svcs[i][4]}</text>
    </g>`;
  }
  svg.innerHTML=o;
  function chip(i,x,y){ // little isometric objects on each plate
    const iso=(dx,dy)=>[x+(dx-dy),y+(dx+dy)/2];
    const box=(dx,dy,s,hh,c)=>{const a=iso(dx,dy),b=iso(dx+s,dy),c2=iso(dx+s,dy+s),d=iso(dx,dy+s);
      return `<polygon points="${a[0]},${a[1]-hh} ${b[0]},${b[1]-hh} ${c2[0]},${c2[1]-hh} ${d[0]},${d[1]-hh}" fill="${c}" opacity=".9"/><polygon points="${d[0]},${d[1]-hh} ${c2[0]},${c2[1]-hh} ${c2[0]},${c2[1]} ${d[0]},${d[1]}" fill="#112239"/><polygon points="${c2[0]},${c2[1]-hh} ${b[0]},${b[1]-hh} ${b[0]},${b[1]} ${c2[0]},${c2[1]}" fill="#193457"/>`};
    const k=[["#17a673",[[-10,-10,20,26]]],["#62d2f0",[[-36,-8,16,12],[-8,-8,16,20],[20,-8,16,12]]],["#33c1e6",[[-30,-30,18,10],[12,12,18,10],[-9,-9,18,18]]],["#62d2f0",[[-34,-20,14,14],[-10,-20,14,14],[14,-20,14,14],[-22,6,14,14],[2,6,14,14]]],["#00add8",[[-40,-14,18,30],[-12,-14,18,22],[16,-14,18,36]]],["#5a8492",[[-30,-12,24,14],[8,-12,24,14]]]][i];
    return k[1].map(b=>box(b[0],b[1],b[2],b[3],k[0])).join("");
  }
  const pls=$$("#iso .pl"),cards=$$(".svc");
  function act(i){pls.forEach(p=>{const j=+p.dataset.i;p.classList.toggle("on",j===i);p.style.transform=j===i?"translate(-14px,-22px)":j<i?"translate(0,-34px)":"translate(0,0)";p.style.opacity=j===i?1:.62});
    cards.forEach(c=>c.classList.toggle("on",+c.dataset.i===i))}
  act(0);
  cards.forEach(c=>{c.addEventListener("mouseenter",()=>act(+c.dataset.i));c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px")})});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)act(+e.target.dataset.i)}),{rootMargin:"-45% 0px -45% 0px"});
  cards.forEach(c=>io.observe(c));
})();}
/* ---------- marquee ---------- */
if($("#mq1")){
const plats=["AWS","Azure","Google Cloud","Oracle","Entra ID","Okta","SailPoint","Microsoft 365","ForgeRock","Saviynt"];
const mqh=p=>[...p,...p].map(x=>`<span>${esc(x)}<i>/</i></span>`).join("");
$("#mq1").innerHTML=mqh(plats);$("#mq2").innerHTML=mqh(["Zero trust","Infrastructure as code","DevSecOps","Single sign-on","Observability","Hybrid identity"]);}
/* ---------- method + specs ---------- */
if($("#method")){
const steps=[["Assess","We map your current systems, risks and goals before recommending anything."],["Architect","We design the target platform and record every key decision and trade-off."],["Build and migrate","We automate the build and move workloads in planned, reversible stages."],["Secure","We apply zero-trust access, MFA and continuous security testing."],["Operate and hand over","We monitor, optimise and train your team, with full documentation."]];
$("#method").insertAdjacentHTML("beforeend",steps.map((s,i)=>`<div class="ms"><h4>${esc(s[0])}<span>0${i+1}</span></h4><p>${esc(s[1])}</p></div>`).join(""));
const stds=[["Secure by design","Least-privilege access, MFA everywhere and security reviews at every stage.","zero-trust · mfa"],["Infrastructure as code","Environments defined in code, so they are repeatable, reviewable and recoverable.","terraform · bicep"],["Automated delivery","Pipelines with quality gates and approvals, from development to production.","ci/cd · approvals"],["Separate environments","Development, staging and production kept apart, so nothing untested reaches users.","dev · staging · prod"],["Observable","Logging, monitoring and alerts that show what's happening before users notice.","logs · metrics · alerts"],["Documented decisions","Architecture decisions and runbooks your team can rely on long after handover.","adr · runbooks"]];
$("#specs").innerHTML=stds.map((s,i)=>`<div class="spec rv"><span class="k">STD-0${i+1}</span><h4>${esc(s[0])}</h4><p>${esc(s[1])}</p><code>${esc(s[2])}</code></div>`).join("");
(function(){const m=$("#method"),f=$("#railFill"),ms=$$(".ms");
  function up(){const r=m.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.6-r.top)/r.height));f.style.height=(RM?100:p*100)+"%";ms.forEach((s,i)=>s.classList.toggle("lit",RM||p>=(i+.2)/ms.length))}
  addEventListener("scroll",up,{passive:true});up()})();}
/* ---------- pipeline console ---------- */
if($("#stages")){
(function(){
  const ico={c:'<circle cx="12" cy="12" r="4"/><path d="M12 2v6M12 16v6"/>',b:'<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 12l9 4 9-4M3 17l9 4 9-4"/>',t:'<path d="M9 3h6M10 3v6L4 20h16L14 9V3"/>',s:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',a:'<path d="M5 12l5 5L20 7"/>',d:'<path d="M5 19L19 5M19 5H9M19 5v10"/>'};
  const S=[["c","commit"],["b","build"],["t","test"],["s","scan"],["a","approve"],["d","deploy"]];
  $("#stages").innerHTML=S.map(s=>`<div class="stg"><div class="c"><svg viewBox="0 0 24 24">${ico[s[0]]}</svg></div><small>${s[1]}</small><span class="fill"></span></div>`).join("");
  const st=$$(".stg"),log=$("#log"),ps=$("#pstat");
  const L=[
    [["t","09:41:02"],["","git push origin main "],["b","a3f9c1e"]],
    [["t","09:41:04"],["","terraform validate ......... "],["g","ok"]],
    [["t","09:41:19"],["","docker build api:a3f9c1e ... "],["g","done"]],
    [["t","09:41:46"],["","unit 412 / integration 58 ... "],["g","passed"]],
    [["t","09:42:03"],["","sast + dependency scan ..... "],["g","0 critical"]],
    [["t","09:42:05"],["","secrets scan ............... "],["g","clean"]],
    [["t","09:42:30"],["b","staging"],[""," smoke tests ........ "],["g","green"]],
    [["t","09:43:11"],["p","approval"],[""," granted by release owner"]],
    [["t","09:43:40"],["","blue/green → "],["b","production"],[""," ...... "],["g","live"]],
    [["t","09:43:41"],["g","✓ pipeline passed in 2m 39s"]]
  ];
  const map=[0,1,2,3,3,4,4,5,5,5];let k=0;
  function add(i){const d=document.createElement("div");d.innerHTML=L[i].map(p=>`<span class="${p[0]}">${esc(p[1])}</span>`).join(" ");log.appendChild(d);while(log.children.length>11)log.firstChild.remove()}
  function set(stage,done){st.forEach((s,i)=>{s.classList.toggle("ok",i<stage||(done&&i===stage));s.classList.toggle("run",i===stage&&!done);s.querySelector(".fill").style.width=i<stage||(done&&i===stage)?"calc(100% - 34px)":"0"})}
  function step(){
    if(k<L.length){add(k);set(map[k],k===L.length-1);ps.textContent=k===L.length-1?"passed":"running";ps.classList.toggle("pass",k===L.length-1);k++;setTimeout(step,k===L.length?2600:700)}
    else{k=0;log.innerHTML="";set(-1);step()}
  }
  if(RM){for(let i=0;i<L.length;i++)add(i);set(5,true);ps.textContent="passed";ps.classList.add("pass")}
  else{const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();step()}});io.observe(log)}
})();}
/* ---------- waitlists ---------- */
const okEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
$$(".wl").forEach(f=>f.addEventListener("submit",e=>{e.preventDefault();
  const p=f.dataset.product,inp=f.querySelector("input"),note=f.nextElementSibling,v=inp.value.trim();
  if(!okEmail(v)){f.classList.add("err");note.textContent="Please enter a valid email address.";inp.focus();return}
  f.classList.remove("err");
  if(WAITLIST[p]){location.href=WAITLIST[p]+(WAITLIST[p].includes("?")?"&":"?")+"email="+encodeURIComponent(v);return}
  location.href=`mailto:${CONTACT}?subject=${encodeURIComponent(p+" waitlist")}&body=${encodeURIComponent("Please add me to the "+p+" waitlist.\n\nEmail: "+v)}`;
  note.textContent="Your email app is opening. Send it to lock in your spot.";
}));

/* ---------- why + faq ---------- */
const vals=[["Expertise","Engineers experienced across cloud, cybersecurity, identity and infrastructure."],["Tailored","We start from how your business works and design around that."],["End to end","From first assessment through implementation to ongoing management."],["Practical","We use proven technology where it helps, and skip it where it does not."]];
if($("#vals"))$("#vals").innerHTML=vals.map((v,i)=>`<div class="val rv"><div class="n">0${i+1}</div><h4>${esc(v[0])}</h4><p>${esc(v[1])}</p></div>`).join("");
const faqs=[["What services does Albacorre offer?","Cloud computing, cybersecurity, identity and access management, Active Directory to Entra ID migration, Microsoft 365 and hybrid migration, from strategy through to ongoing support."],["Which cloud platforms do you work with?","Amazon Web Services, Microsoft Azure, Google Cloud and Oracle Cloud. We help you choose the right platform, or combination of platforms, for your workloads."],["How do you approach cybersecurity?","We build it in from the start: risk assessments, threat detection, penetration testing, incident response and clear policies, plus DevSecOps so security is part of every release."],["Can you migrate us without disrupting our users?","Yes. We migrate in planned stages, test each one, keep a rollback path and synchronise data throughout, so your teams keep working while we move."],["What are C-Ride and Seatio?","Products built by Albacorre. C-Ride is food delivery from Lagos restaurants, and Seatio is restaurant reservations. Both launch soon in Lagos, and you can join their waitlists above."]];
if($("#faqs"))$("#faqs").innerHTML=faqs.map((f,i)=>`<details ${i===0?"open":""}><summary>${esc(f[0])}<i></i></summary><p>${esc(f[1])}</p></details>`).join("");

/* ---------- contact ---------- */
if($("#cform")){
const topics=["Cloud","Security","Identity","Entra ID migration","Microsoft 365","Hybrid","Something else"];
$("#chips").innerHTML=topics.map((t,i)=>`<input type="checkbox" id="t${i}" value="${esc(t)}"><label for="t${i}">${esc(t)}</label>`).join("");
$("#cform").addEventListener("submit",e=>{e.preventDefault();
  const n=$("#fn"),em=$("#fe"),m=$("#fm");let ok=true;
  [[n,n.value.trim()],[em,okEmail(em.value.trim())],[m,m.value.trim()]].forEach(([el,v])=>{el.classList.toggle("bad",!v);if(!v)ok=false});
  if(!ok){$("#fmsg").textContent="Please add your name, a valid email and a short message.";return}
  const t=$$("#chips input:checked").map(c=>c.value).join(", ")||"Not specified";
  const body=`Name: ${n.value.trim()}\nEmail: ${em.value.trim()}\nCompany: ${$("#fc").value.trim()||"-"}\nInterested in: ${t}\n\n${m.value.trim()}`;
  location.href=`mailto:${CONTACT}?subject=${encodeURIComponent("New project enquiry from "+n.value.trim())}&body=${encodeURIComponent(body)}`;
  $("#fmsg").textContent="Your email app is opening with everything filled in.";
});}
/* ---------- reveal ---------- */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");rio.unobserve(e.target)}}),{threshold:.12});
$$(".rv").forEach(el=>rio.observe(el));
