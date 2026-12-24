/* (194) تطوّر العلامة: الترتيب، الحكم (كويز صغير/معدل الطلاب/ثابت)، الرسم بورقة المادة، كرت العلامات، تعديل العلامة والتراجع عن الحذف */
const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms)); const T=require('../js/grade-trend.js');
const I=(name,score,weight,x)=>Object.assign({name,score,weight},x||{}), V=(L,ex)=>T.verdict(T.points(L,ex));
(async()=>{ const o={}, J=JSON.stringify;
 o.P_skip=T.points([I('أ','x',10),I('ب',5,0),null,I('ج','7','10')]).map(x=>x.name).join()==='ج'&&T.points(null).length===0;
 o.V_one=V([I('أ',5,10)])===null&&T.text(null)==='';
 const up=V([I('أول',12,20),I('ثاني',16,20)]); o.V_up=up.dir==='up'&&up.d===20&&up.was===60&&up.now===80&&/طالع: «ثاني»/.test(T.text(up));
 const dn=V([I('أول',16,20),I('ثاني',11,20)]); o.V_down=dn.dir==='down'&&dn.d===-25&&/نازل/.test(T.text(dn)); o.V_flat=V([I('أ',14,20),I('ب',14.8,20)]).dir==='flat'&&V([I('أ',15,20),I('ب',14,20)]).dir==='down';
 o.V_weighted=V([I('كويز',5,5),I('ميد',18,30),I('فاينل',30,40)]).was===66;
 const sm=V([I('أول',16,20),I('ك1',5,5),I('ك2',2,5)]); o.V_smallJoined=sm.last.length===2&&sm.now===70&&sm.was===80&&!sm.one&&/آخر/.test(T.text(sm)); o.V_smallNoPrior=V([I('ك1',5,5),I('ك2',2,5)]).last.length===1;
 const hd=V([I('أول',16,20),I('ثاني',11,20,{avg:9})]); o.V_hard=hd.dir==='hard'&&/صعب عالكل/.test(T.text(hd)); o.V_belowClass=V([I('أول',16,20),I('ثاني',11,20,{avg:13})]).dir==='down';
 o.A_versus=T.versus(T.points([I('أ',14,20,{avg:11.5})])[0])==='معدل الطلاب 11.5 · أعلى بـ2.5'&&/أقل بـ2/.test(T.versus(T.points([I('أ',9,20,{avg:11})])[0]))&&/زيّه/.test(T.versus(T.points([I('أ',11,20,{avg:11})])[0]))&&T.versus(T.points([I('أ',11,20)])[0])===''&&T.points([I('أ',11,20,{avg:25})])[0].avg===null;
 const ex=[{name:'الثاني',date:'2026-11-20'},{name:'x',kind:'first',date:'2026-10-20'}]; o.D_byDate=T.points([I('الثاني',1,10),I('الأول',2,10,{kind:'first'})],ex).map(x=>x.name).join()==='الأول,الثاني'; o.D_partialKeepsOrder=T.points([I('الثاني',1,10),I('كويز',2,10),I('الأول',2,10,{kind:'first'})],ex)[0].name==='الثاني';
 /* الموقع */
 const A='فيزياء عامة (1)',B='رياضيات متقطعة';
 const sp0={profile:{name:'س'},courses:[{id:'a',name:A,code:'1',hours:3},{id:'b',name:B,code:'2',hours:3}],tasks:[],exams:[],attendance:{},grades:[{name:A,items:[I('الأول',16,20),I('<img src=x>',10,20)]},{name:B,items:[I('الأول',10,20)]}],timetable:{},decks:[],budget:[],completedCourses:[],currentSemester:1};
 const {w,errs}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',space:J(sp0)}); await sl(2300); const d=w.document,Q=s=>d.querySelector(s),QA=s=>[...d.querySelectorAll(s)],G=n=>w.space.grades.find(g=>g.name===n).items; let undo=null; w.toastUndo=(m,f)=>{undo=f}; const toasts=[]; w.toast=m=>toasts.push(String(m));
 const save=()=>Q('#mSave').click(), set=(k,v)=>{ const e=Q('#mf_'+k); e.value=v; e.dispatchEvent(new w.Event('input',{bubbles:true})); return e; };
 w.FocusUI.go('grades'); await sl(80); const cards=QA('#fxMain .fx-gcard'); o.C_chip=/نازل/.test(cards[0].textContent)&&/30/.test(cards[0].textContent)&&!/نازل|طالع/.test(cards[1].textContent);
 cards[0].click(); await sl(250); o.S_chart=QA('.gt-b span').length===2&&Q('.gt').getAttribute('data-dir')==='down'&&!!Q('.gt [data-act="focus"]')&&!Q('.gt img')&&!Q('.gt-l'); o.S_role=/80%/.test(Q('.gt-b').getAttribute('aria-label'))&&/50%/.test(Q('.gt-b').getAttribute('aria-label'));
 Q('[data-grade-edit="1"]').click(); await sl(80); o.E_prefill=/تعديل علامة/.test(Q('.modal h3').textContent); set('name','الثاني'); set('score','30'); save(); await sl(40); o.E_tooHigh=G(A)[1].score===10&&toasts.some(t=>/أكبر من الوزن/.test(t));
 set('score','12'); set('avg','40'); save(); await sl(40); o.E_avgChecked=G(A)[1].avg===undefined&&toasts.some(t=>/معدل العلامة/.test(t)); set('avg','9'); save(); await sl(250); o.E_saved=J(G(A)[1])===J({name:'الثاني',score:12,weight:20,avg:9})&&G(A).length===2;
 o.S_hard=Q('.gt').getAttribute('data-dir')==='hard'&&!!Q('.gt-l')&&QA('.gt-b u').length===1&&/أعلى بـ3/.test(Q('#hs-grades .hub-list').textContent);
 Q('[data-grade-edit="1"]').click(); await sl(80); set('avg',''); save(); await sl(200); o.E_avgRemoved=!('avg' in G(A)[1])&&!Q('.gt-l');
 Q('[data-grade-del="0"]').click(); await sl(60); o.X_deleted=G(A).length===1&&!Q('.gt'); undo(); await sl(60); o.X_undo=G(A).length===2&&G(A)[0].name==='الأول'&&!!Q('.gt'); undo(); o.X_undoOnce=G(A).length===2;
 Q('[data-act="addgrade"]').click(); await sl(80); set('name','الفاينل'); set('score','36'); set('weight','40'); save(); await sl(200); o.N_added=J(G(A)[2])===J({name:'الفاينل',score:36,weight:40})&&Q('.gt').getAttribute('data-dir')==='up';
 o.R_saved=J(JSON.parse(w.localStorage.getItem('space')||'{}').grades||null).includes('الفاينل');
 o.errs=errs.filter(e=>!/offline|Not implemented|Could not parse/i.test(e)); console.log(J(o,null,1)); process.exit(0); })().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
