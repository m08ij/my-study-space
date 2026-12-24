/* (193) شُعب الفصل الجاي من جدول الجامعة: قراءة الموعد، الخيارات (نظري+عملي)، التعارض، «رتّبلي الجدول» مقابل تجربة كل الاحتمالات، والاعتماد بالصفحة */
const fs=require('fs'),path=require('path'); const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms));
const T=require('../tools/hu-sections.js'),X=require('../js/sections.js'),DATA=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/sections.json'),'utf8'));
const base={profile:{name:'س'},courses:[],tasks:[],exams:[],attendance:{},grades:[],timetable:{},decks:[],budget:[],completedCourses:[],currentSemester:1};
(async()=>{ const o={}, J=JSON.stringify;
 /* قراءة نص الموقع */
 o.T_one=J(T.slots('08,30 - 10,00 ن ر / المادة تدرس وجاهي في مبنى الهندسة هـ2007'))==='[["13","08:30","10:00","الهندسة هـ2007",0]]';
 o.T_two=J(T.slots('10,00 - 11,30 ن / المادة تدرس وجاهي في مبنى الحسين الباني ح.ب 209 ** 10,00 - 11,30 ر / المادة تدرس وجاهي في مبنى الحسين الباني ح.ب 310').map(x=>x[3]))==='["الحسين الباني ح.ب 209","الحسين الباني ح.ب 310"]';
 o.T_remote=T.slots('16,30 - 17,30 ح ث خ / المادة تدرس عن بعد / على منصة(مايكروسوفت teams)')[0].join()==='024,16:30,17:30,,2'; o.T_none=T.slots('/ المادة تدرس وجاهي في').length===0&&T.slots('').length===0&&T.slots(null).length===0;
 const b=T.build([['0110','2','0','س','3','د.أ','08,30 - 09,30 ح ث / المادة تدرس وجاهي في'],['999','1','0','س','3','','']],{110:'س'},'2026','2'); o.T_build=b.out.name==='الفصل الثاني 2026/2027'&&Object.keys(b.out.c).join()==='110'&&!b.bad.length&&T.build([['110','1','0','','','','99 غريب']],{110:1},'2026','1').bad.length===1;
 /* الملف المنشور */
 const all=Object.values(DATA.c).flat(); o.D_file=/^الفصل (الأول|الثاني|الصيفي) \d{4}\/\d{4}$/.test(DATA.name)&&all.length>150&&all.every(s=>s.length===4&&s[3].every(t=>/^[0-6]+$/.test(t[0])&&/^\d\d:\d\d$/.test(t[1])&&t[1]<t[2]&&[0,1,2].includes(t[4])));
 o.D_noFriday=all.every(s=>s[3].every(t=>!/5/.test(t[0])));
 /* الخيارات */
 const D={name:'الفصل الثاني 2026/2027',at:'2026-12-24',c:{1:[[1,0,'د.أ',[['024','08:30','09:30','الهندسة هـ2007',0]]],[2,0,'د.ب',[['13','10:00','11:30','',2]]],[3,0,'',[]]],2:[[1,0,'م.ج',[['0','12:30','13:30','',0]]],[1,1,'م.د',[['0','13:30','16:30','الهندسة م.يدوي1024',0]]],[2,1,'م.ج',[['2','13:30','16:30','',0]]],[2,0,'م.هـ',[['1','12:30','13:30','',1]]]]}};
 const a1=X.options(D,['1']),a2=X.options(D,['2']); o.O_plain=a1.length===3&&a1[0].t.length===3&&a1[0].t[0].room==='هـ2007'&&a1[1].mode===2&&a1[1].t[0].room==='عن بعد'; o.O_labs=a2.map(x=>x.id).join()==='2:1/1,2:1/2,2:2'&&a2[0].t.length===2&&a2[0].labProf==='م.د'&&a2[1].labProf===''&&a2[2].lab===0;
 o.O_codes=X.codesOf('0110101152',{code:'0110101152',now:'2010042101',aliases:['2010042101','اسم']}).join()==='110101152,2010042101';
 o.O_measure=J(X.measure(a1[0].t.concat(a2[0].t)))===J({days:3,gap:180,early:270,first:510,mins:420,set:'024'})&&X.measure(a1[1].t).days===0;
 const big0=()=>Object.keys(DATA.c).map(k=>({name:k,opts:X.options(DATA,[k]).filter(x=>x.t.length)})).sort((x,y)=>y.opts.length-x.opts.length).slice(0,5);
 /* الترتيب: نفس أفضل نتيجة من تجربة كل الاحتمالات، على بيانات عشوائية ثابتة */
 let sd=7; const rnd=n=>(sd=(sd*1103515245+12345)%2147483648)%n, W={days:[600,1,1],late:[90,6,1],gaps:[120,1,6]}; let same=true,noClash=true,cases=0;
 for(let q=0;q<40;q++){ const items=[...Array(3+rnd(2))].map((_,i)=>({name:'م'+i,opts:[...Array(2+rnd(5))].map((_,k)=>{ const s=480+rnd(14)*30,two=rnd(2); return {id:i+'-'+k,t:(two?[1,3]:[0,2,4]).map(d=>({d,s,e:s+(two?90:60),mode:rnd(5)?0:2,room:'',lab:0}))}; })}));
  for(const p of ['days','late','gaps']){ const sc=t=>{const m=X.measure(t),w=W[p];return m.days*w[0]+m.early*w[1]+m.gap*w[2]}; let best=Infinity; (function go(k,ts){ if(k===items.length){ best=Math.min(best,sc(ts)); return; } items[k].opts.forEach(x=>{ if(!X.hit(x.t,ts)) go(k+1,ts.concat(x.t)); }); })(0,[]);
   const r=X.arrange(items,p); cases++; if((r.list[0]?r.list[0].s:Infinity)!==best) same=false; r.list.forEach(b=>b.pick.forEach((x,i)=>b.pick.forEach((y,j)=>{ if(i<j&&X.hit(x.o.t,y.o.t)) noClash=false; }))); } }
 { const r=X.arrange(big0(),'days').list; o.A_different=r.length===3&&new Set(r.map(b=>[b.m.days,b.m.first,b.m.gap,b.m.set].join())).size===3; }
 o.A_optimal=same&&cases===120; o.A_noClash=noClash;
 const cl=[{name:'أ',opts:[{id:'1',t:[{d:0,s:600,e:660,mode:0}]}]},{name:'ب',opts:[{id:'2',t:[{d:0,s:630,e:690,mode:0}]}]},{name:'ج',opts:[{id:'3',t:[{d:1,s:630,e:690,mode:0}]}]}]; o.A_impossible=!X.arrange(cl,'days').list.length&&X.blockers(cl,'days').join()==='أ,ب';
 const big=Object.keys(DATA.c).map(k=>({name:k,opts:X.options(DATA,[k]).filter(x=>x.t.length)})).sort((x,y)=>y.opts.length-x.opts.length).slice(0,8); const t0=Date.now(); ['days','late','gaps'].forEach(p=>X.arrange(big,p)); o.A_fast=Date.now()-t0<4000;
 /* الصفحة */
 const {w,errs}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',space:J(base)}); await sl(2300); const d=w.document,Q=s=>d.querySelector(s),QA=s=>[...d.querySelectorAll(s)],N=w.NextSem,sp=()=>w.space;
 const toasts=[]; let undo=null; w.toast=m=>toasts.push(String(m)); w.toastUndo=(m,f)=>{toasts.push(String(m));undo=f}; let copied=''; w.copyText=t=>{copied=t}; let calls=0;
 const M='رياضيات متقطعة',P='فيزياء عامة (1)',H='رسم هندسي يدوي',Z='مادة من عندي';
 w.fetch=()=>{calls++;return Promise.reject(new Error('offline'))}; w.FocusUI.go('next'); N.addNames([M,P,H]); await sl(120); o.P_offlineQuiet=!toasts.some(t=>/ما قدرت/.test(t)); Q('[data-ns="auto"]').click(); await sl(60); o.P_offlineMsg=toasts.some(t=>/ما قدرت أحمّل/.test(t))&&!Q('.ns-secs');
 w.fetch=u=>{calls++;return Promise.resolve({ok:/data\/sections\.json$/.test(u),json:()=>Promise.resolve(JSON.parse(J(DATA)))})}; sp().nextSem.name=DATA.name;
 Q('[data-ns="sec"][data-n="'+M+'"]').click(); await sl(80); const so=QA('.ns-secs .ns-so'); o.S_lists=so.length===X.options(DATA,X.codesOf(w.COURSES_DB[M].code,w.COURSES_DB[M])).length&&so.length>1&&/رسمي|جدول الجامعة/.test(Q('.ns-ssub').textContent);
 so[0].click(); await sl(80); const c0=()=>sp().nextSem.courses.find(c=>c.name===M),keys=n=>Object.keys(sp().nextSem.timetable).filter(k=>sp().nextSem.timetable[k].name===n);
 o.S_applied=/^\d+:\d+/.test(c0().sec)&&c0().code.replace(/^0+/,'')===c0().sec.split(':')[0]&&keys(M).length>0&&!!sp().nextSem.timetable[keys(M)[0]].instructor&&!Q('.ns-secs'); o.S_shown=/شعبة \d+ · /.test(Q('#fxMain .ns-list').textContent);
 undo(); await sl(30); o.S_undo=!c0().sec&&!keys(M).length;
 Q('[data-ns="auto"]').click(); await sl(80); o.B_three=QA('.ns-sp').length>=1&&QA('.ns-sp').length<=3&&!Q('.ns-skeep')&&/أيام|يومين|يوم/.test(Q('.ns-sp').textContent); Q('.ns-spref [data-p="late"]').click(); await sl(20); o.B_pref=Q('.ns-spref [data-p="late"]').getAttribute('aria-pressed')==='true';
 Q('.ns-sp [data-use="0"]').click(); await sl(80); o.B_applied=sp().nextSem.courses.every(c=>c.sec)&&[M,P,H].every(n=>keys(n).length)&&!N.checks().list.some(x=>/تعارض|بدون مواعيد/.test(x.t));
 Q('[data-ns="reg"]').click(); o.B_regText=copied.split('\n').length===4&&/ — شعبة \d+/.test(copied)&&copied.includes(c0().code);
 const s0=c0().sec, prof=sp().nextSem.timetable[keys(M)[0]].instructor; N.setRows(N.toRows()); o.E_keptOnSave=c0().sec===s0&&sp().nextSem.timetable[keys(M)[0]].instructor===prof; const rows=N.toRows(); rows.filter(r=>r.name===M).forEach(r=>{r.timeFrom='17:00';r.timeTo='18:00'}); N.setRows(rows); o.E_droppedOnChange=!c0().sec;
 N.setRows([{name:M,code:'',matched:null,days:['Sun','Tue','Thu'],timeFrom:'08:00',timeTo:'18:00',room:''},{name:P,code:'',matched:null,days:['Mon','Wed'],timeFrom:'08:00',timeTo:'18:00',room:''},{name:H,code:'',matched:null,days:[],timeFrom:'',timeTo:'',room:''},{name:Z,code:'',matched:null,days:[],timeFrom:'',timeTo:'',room:''}]); await sl(30);
 Q('[data-ns="sec"][data-n="'+H+'"]').click(); await sl(60); o.C_clash=QA('.ns-so').every(b=>b.disabled)&&/بتتعارض مع/.test(Q('.ns-so').textContent); Q('.ns-secs [data-close]').click(); await sl(300);
 Q('[data-ns="auto"]').click(); await sl(60); o.C_keep=Q('.ns-skeep input').checked&&!Q('.ns-sp')&&/ما في ترتيب/.test(Q('.ns-slist').textContent); Q('.ns-skeep input').click(); await sl(40); o.C_release=QA('.ns-sp').length>=1; o.C_notOffered=/مادة من عندي/.test(Q('.ns-scount').textContent); QA('.ns-secs [data-close]').forEach(b=>b.click()); await sl(300);
 o.N_note=/مش موجودة بجدول الجامعة/.test(Q('#fxMain .ns-list').textContent);
 const g=N.work(); g.courses.find(c=>c.name===M).sec='2010042101:999'; sp().nextSem=g; o.N_gone=/ما عادت بجدول/.test(N.checks().course[M].t); g.courses.find(c=>c.name===M).sec=s0; o.N_moved=/غير اللي بجدول الجامعة/.test(N.checks().course[M].t);
 sp().nextSem.name='الفصل الأول 2027/2028'; toasts.length=0; Q('[data-ns="auto"]').click(); await sl(60); o.N_otherTerm=toasts.some(t=>/لسا مش عنا/.test(t))&&!Q('.ns-secs')&&!/ما عادت|غير اللي/.test(N.checks().course[M].t);
 o.F_once=calls<=4; o.errs=errs.filter(e=>!/offline|Not implemented|Could not parse/i.test(e)); console.log(J(o,null,1)); process.exit(0); })().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
