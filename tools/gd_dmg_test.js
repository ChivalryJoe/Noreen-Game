// 攻防公式單元測試(物理／魔法／真實、克制、防禦、元素抗性);node tools/gd_dmg_test.js
const vm=require('vm'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const ctx=vm.createContext({Math,console});
vm.runInContext(fs.readFileSync(root+'/pests.js','utf8').match(/const PESTS = \[[\s\S]*?\n\];/)[0],ctx);
for(const f of ['guard.js','guard_trait.js','guard_tech.js','guard_fx.js','guard_content.js','guard_lv.js','tools/gd_fix.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),ctx);
vm.runInContext('this.GD=GD;this.PESTS=PESTS',ctx);const FIX=vm.runInContext('FIX',ctx),GD=ctx.GD;let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
ok(Math.abs(GD.defMul(10)-1/1.6)<1e-9,'def10');ok(GD.defMul(-10)>1.79&&GD.defMul(-10)<1.80,'neg10');ok(GD.defMul(-100)>300,'exp unbounded');
GD.P_COUNTER.pierce.shell=.5;
const A={pType:'pierce'},T={pArmor:'shell',pDef:10,mDef:0};
ok(Math.abs(GD.hurt(10,[1,0,0],A,T)-10*.5/1.6)<1e-9,'phys');
ok(GD.hurt(10,[0,0,1],A,T)===10,'true ignores');
ok(Math.abs(GD.hurt(10,[.5,.5,0],A,T)-(10*.5*.5/1.6+5))<1e-9,'mix');
GD.P_COUNTER.pierce.shell=1;
// 實戰: 塔三種力氣
const L=FIX.LV[0];const W=GD.init(L,{pests:ctx.PESTS});W.gold=1e6;
GD.TOWERS.water.tags=[];GD.TOWERS.water.mType='thermal';GD.TOWERS.water.pAtk=[0,0,0];GD.TOWERS.water.mAtk=[5,5,5];GD.TOWERS.water.tAtk=[2,2,2];
const t=GD.build(W,160,200,'water');ok(t.stat.dmg===7&&t.stat.sh[1]>0.7,'tstat '+t.stat.dmg);
GD.spawn(W,'armyworm',0);const p=W.pests[W.pests.length-1];p.P=Object.assign({},p.P,{td:Object.assign({},p.P.td,{mDef:10,tags:[],mArmor:'mortal',res:{water:.5}})});
const h0=p.hp;GD.hit(W,p,7,'water',t);const lost=h0-p.hp;
console.log('lost',lost,'expect',(5/1.6+2)*.5);ok(Math.abs(lost-(5/1.6+2)*.5)<1e-6,'real fight');

// --- 批 3:最小射程、定身反擊、凍結階段、塔血量 ---
const mkW=()=>{const W=GD.init(FIX.LV[0],{pests:ctx.PESTS});W.gold=1e6;W.brk=false;W.wave=FIX.LV[0].waves.length-1;return W};
const SX=160,SY=200;      // 塔的位置;害蟲站在路上離塔最近的那點(不走)
const still=W=>{GD.spawn(W,'armyworm',0);const p=W.pests[W.pests.length-1],n=GD.near(W.routes[0],SX,SY);p.P=Object.assign({},p.P,{td:Object.assign({},p.P.td,{spd:0,atk:5,rng:400})});p.hp=p.max=1e6;p.d=n.d;[p.x,p.y]=GD.at(W.routes[0],n.d);p.dist=n.dist;return p};
const stay=(W,p,f)=>{for(let i=0;i<f;i++){GD.step(W);p.d=GD.near(W.routes[0],SX,SY).d;[p.x,p.y]=GD.at(W.routes[0],p.d);}};
{ const W=mkW();const t=GD.build(W,SX,SY,'water');ok(t,'build');const p=still(W);ok(p.dist<GD.TOWERS.water.rng,'in range '+p.dist);
  GD.TOWERS.water.minRng=p.dist+5;const W2=mkW();const t2=GD.build(W2,SX,SY,'water');const p2=still(W2);stay(W2,p2,60);ok(p2.hp===p2.max,'minRng blind');
  delete GD.TOWERS.water.minRng;const W3=mkW();GD.build(W3,SX,SY,'water');const p3=still(W3);stay(W3,p3,60);ok(p3.hp<p3.max,'no minRng hit');}
{ const mk=()=>{GD.TOWERS.water.hp=10;const W=mkW();const t=GD.build(W,SX,SY,'water');t.cd=1e9;const p=still(W);p.st.glued=100;return{W,t,p}};
  let {W,t,p}=mk();const paid=t.paid;stay(W,p,200);ok(t.hp===10&&W.towers.includes(t),'default glued: no fight');
  GD.FRZ.glued=1;({W,t,p}=mk());const g0=W.gold;for(let i=0;i<900&&W.towers.includes(t);i++){p.st.glued=100;stay(W,p,1);}
  ok(!W.towers.includes(t)&&t.dead,'tower wrecked');ok(W.gold-g0===Math.floor(paid*GD.WRECK),'wreck refund '+(W.gold-g0));GD.FRZ.glued=0;delete GD.TOWERS.water.hp;}
{ GD.TOWERS.water.hp=1000;GD.FRZ.pre=1;const W=mkW();const t=GD.build(W,SX,SY,'water');t.cd=1e9;const p=still(W);
  p.st.frozen=3;p.st.frzPre=1;let h0=t.hp;stay(W,p,50);ok(t.hp<h0,'frozen pre phase fights');
  p.eng=null;p.st.frozen=3;p.st.frzPre=0;h0=t.hp;for(let i=0;i<120;i++){p.st.frozen=3;p.st.frzPre=0;stay(W,p,1);}ok(t.hp>=h0,'ice block no fight');
  GD.FRZ.pre=0;delete GD.TOWERS.water.hp;}
console.log(bad?'BAD '+bad:'ALL OK');
