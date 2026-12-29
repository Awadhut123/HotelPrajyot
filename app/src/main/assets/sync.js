const fs=firebase.firestore(), au=firebase.auth();fs.enablePersistence().catch(()=>{});
document.addEventListener("click",()=>setTimeout(push,0));
const second=firebase.initializeApp(firebase.app().options,"second").auth();
loginAs="owner";render();document.querySelector("header h1").onclick=null;
const bar=document.createElement("div");bar.style.padding="12px";document.body.prepend(bar);
let synced=false,sent={};
au.onAuthStateChanged(u=>{
 if(!u){bar.innerHTML='<input id="fe" placeholder="Firebase email"><input id="fp" type="password" placeholder="password"><button onclick="fin()">Online सुरू करा</button>';return}
 bar.innerHTML='<button onclick="addOnline()">Members ऑनलाइन जोडा</button><div id="pins"></div>';
 fs.collection("orders").onSnapshot(snap=>{
  let changed=false;
  snap.docs.slice().sort((a,b)=>a.data().at-b.data().at).forEach(d=>{const r=d.data();let o=db.orders.find(o=>o.cid===d.id);
   if(!o){const total=r.q.reduce((a,n,i)=>a+n*db.rates[i],0);o={id:db.orders.length+1,cid:d.id,phone:r.phone,date:r.date,time:r.time,q:r.q,total,status:r.status,paid:false};db.orders.push(o);sent[d.id]="";changed=true;say("नवीन ऑर्डर आली")}
   else if(r.status==="रद्द"&&o.status!=="रद्द"){o.status="रद्द";changed=true}});
  synced=true;if(changed){save();if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))render()}
 },e=>say("Sync error: "+e.code));
});
function fin(){au.signInWithEmailAndPassword(val("fe"),val("fp")).catch(e=>say(e.code))}
const fail=e=>say("Sync error: "+e.code);
function push(){
 if(!au.currentUser||!synced)return;
 db.orders.filter(o=>o.cid).forEach(o=>{const v={status:o.status,paid:o.paid,total:o.total},k=JSON.stringify(v);if(sent[o.cid]!==k){sent[o.cid]=k;fs.doc("orders/"+o.cid).update(v).catch(fail)}});
 const n={text:db.menu||"",rates:db.rates,off:db.off||[],wa:db.wa||""},k=JSON.stringify(n);
 if(sent.notice!==k){sent.notice=k;fs.doc("notice/latest").set(n).catch(fail)}
 db.online=db.online||{};
 for(const uid in db.online)if(!db.customers.some(c=>c.uid===uid)){fs.doc("members/"+uid).delete().catch(fail);delete db.online[uid]}
}
setInterval(push,3000);
async function addOnline(){
 push();
 for(const c of db.customers.filter(c=>!c.uid&&c.phone!=="9000000000")){
  const pin=/^\d{6}$/.test(c.pin)?c.pin:String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
  try{const r=await second.createUserWithEmailAndPassword(c.phone+"@prajyot.app",pin);
   await fs.doc("members/"+r.user.uid).set({name:c.name,phone:c.phone});
   c.pin=pin;c.uid=r.user.uid;c.onlinePin=pin;db.online=db.online||{};db.online[c.uid]=c.phone;save()}
  catch(e){say(c.name+": "+e.code)}
 }
 $("pins").innerHTML=db.customers.filter(c=>c.onlinePin).map(c=>`<p>${link(c.phone,`हॉटेल प्रज्योत मेंबर app\nमोबाईल: ${c.phone}\nPIN: ${c.onlinePin}`,esc(c.name)+" ला PIN पाठवा")}</p>`).join("");
}
