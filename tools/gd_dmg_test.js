// 攻防公式單元測試(物理／魔法／真實、克制、防禦、元素抗性);node tools/gd_dmg_test.js
const vm=require('vm'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const ctx=vm.createContext({Math,console});
vm.runInContext(fs.readFileSync(root+'/pests.js','utf8').match(/const PESTS = \[[\s\S]*?\n\];/)[0],ctx);
for(const f of ['guard.js','guard_trait.js','guard_tech.js','guard_lv.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),ctx);
vm.runInContext('this.GD=GD;this.PESTS=PESTS',ctx);const GD=ctx.GD;let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
ok(Math.abs(GD.defMul(10)-1/1.6)<1e-9,'def10');ok(GD.defMul(-10)>1.79&&GD.defMul(-10)<1.80,'neg10');ok(GD.defMul(-100)>300,'exp unbounded');
GD.P_COUNTER.pierce.shell=.5;
const A={pType:'pierce'},T={pArmor:'shell',pDef:10,mDef:0};
ok(Math.abs(GD.hurt(10,[1,0,0],A,T)-10*.5/1.6)<1e-9,'phys');
ok(GD.hurt(10,[0,0,1],A,T)===10,'true ignores');
ok(Math.abs(GD.hurt(10,[.5,.5,0],A,T)-(10*.5*.5/1.6+5))<1e-9,'mix');
GD.P_COUNTER.pierce.shell=1;
// 實戰: 塔三種力氣
const L=GD.LV[0];const W=GD.init(L,{pests:ctx.PESTS});W.gold=1e6;
GD.TOWERS.water.pAtk=[0,0,0];GD.TOWERS.water.mAtk=[5,5,5];GD.TOWERS.water.tAtk=[2,2,2];
const t=GD.build(W,160,200,'water');ok(t.stat.dmg===7&&t.stat.sh[1]>0.7,'tstat '+t.stat.dmg);
GD.spawn(W,'armyworm',0);const p=W.pests[W.pests.length-1];p.P=Object.assign({},p.P,{td:Object.assign({},p.P.td,{mDef:10,res:{water:.5}})});
const h0=p.hp;GD.hit(W,p,7,'water',t);const lost=h0-p.hp;
console.log('lost',lost,'expect',(5/1.6+2)*.5);ok(Math.abs(lost-(5/1.6+2)*.5)<1e-6,'real fight');
console.log(bad?'BAD '+bad:'ALL OK');
