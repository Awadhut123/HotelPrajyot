const AU=firebase.auth(),DB=firebase.firestore();DB.enablePersistence().catch(()=>{});
let stop=[];
const oops=e=>say("अडचण: "+e.code);
loginAs="customer";Object.assign(db,{customers:[],orders:[],notes:[],menu:""});render();
function show(){if(user){keep();render()}}
doLogin=function(){AU.signInWithEmailAndPassword(val("ph")+"@prajyot.app",val("pin")).catch(e=>say("लॉगिन झाले नाही: "+e.code))};
AU.onAuthStateChanged(async u=>{
 if(!u)return;
 const m=await DB.doc("members/"+u.uid).get().catch(oops);
 if(!m||!m.exists)return say("मालकाने तुम्हाला जोडलेले नाही.");
 db.customers=[{...m.data(),pin:""}];user=m.data().phone;render();
 stop.push(DB.doc("notice/latest").onSnapshot(d=>{const n=d.data()||{};db.menu=n.text||"";db.rates=n.rates||db.rates;db.off=n.off||[];db.wa=n.wa||"";show()},oops));
 stop.push(DB.collection("orders").where("uid","==",u.uid).onSnapshot(s=>{all=s.docs.sort((a,b)=>a.data().at-b.data().at).map((d,i)=>({...d.data(),id:i+1,cid:d.id}));apply();show()},oops));
});
create=function(phone,date,time){
 const old=db.orders.find(o=>o.id===editId);
 const data={uid:AU.currentUser.uid,phone,date,time,q:[...qty],total:total(),status:"नवीन",paid:false,at:Date.now()};
 editId=null;qty=[0,0,0,0];form={};
 DB.collection("orders").add(data).then(()=>old&&DB.doc("orders/"+old.cid).update({status:"रद्द"})).catch(oops);
};
cancel=function(id){const o=db.orders.find(o=>o.id===id);if(o.status==="नवीन")DB.doc("orders/"+o.cid).update({status:"रद्द"}).catch(oops)};
logout=function(){stop.forEach(f=>f());stop=[];AU.signOut().then(()=>location.reload())};
changePin=async function(){
 if(!/^\d{6}$/.test(val("newp")))return say("६ अंकी PIN टाका.");
 try{const u=AU.currentUser;await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,val("oldp")));await u.updatePassword(val("newp"));say("PIN बदलला.")}catch(e){oops(e)}
};
let all=[];
const gone=()=>JSON.parse(localStorage.getItem("gone")||"[]");
const old=o=>o.status==="रद्द"||(o.paid&&(o.status==="पूर्ण"||o.date<ymd()));
function apply(){const g=gone();db.orders=all.filter(o=>!g.includes(o.cid))}
function hide(id){const o=db.orders.find(o=>o.id===id);const q=o.status==="नवीन"?"ही ऑर्डर रद्द होईल आणि यादीतून निघेल. चालेल?":o.paid||o.status==="रद्द"?"ही ऑर्डर यादीतून काढायची?":"या ऑर्डरचे पैसे बाकी आहेत. ते द्यावे लागतील. यादीतून काढायची?";if(!confirm(q))return;if(o.status==="नवीन")cancel(id);localStorage.setItem("gone",JSON.stringify([...gone(),o.cid]));apply();keep();render()}
