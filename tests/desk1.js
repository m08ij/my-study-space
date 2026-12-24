/* ويندوز: محاضرات اليوم الباقية بقائمة الأيقونة (190) */
const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const o={}; const sp={profile:{name:'س'},courses:[{id:'a',name:'شبكات',hours:3},{id:'b',name:'خوارزميات',hours:3}],tasks:[],exams:[],budget:[],attendance:{},grades:{},timetable:{'Sun-08:00':{name:'شبكات',room:'101',end:'09:30'},'Sun-10:00':{name:'خوارزميات',end:'11:30'},'Mon-08:00':{name:'شبكات',end:'09:00'}}};
 const {w}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',space:JSON.stringify(sp)}); await sl(1200); const L=(h,m,d)=>w.FocusUI.deskLines(new Date(2026,11,d||27,h,m));
 const a=L(7,0); o.A_both=a.length===2&&/^08:00 · شبكات · .*101/.test(a[0])&&/^10:00 · خوارزميات/.test(a[1]); o.B_now=/^هلّق · شبكات/.test(L(8,20)[0]); o.C_afterFirst=L(9,30).length===1; o.D_done=L(12,0).length===0; o.E_otherDay=L(7,0,28).length===1&&L(7,0,29).length===0;
 const F=w.FocusUI, td=w.today(); w.space.tasks=[{id:'t1',title:'واجب <b>شبكات</b>',due:td},{id:'t2',title:'قديمة',due:'2020-01-01'},{id:'t3',title:'خالصة',due:td,done:true},{id:'t4',title:'بعدين',due:'2099-01-01'},{id:'t5',title:'بلا موعد'}];
 const T=F.deskTasks(); o.F_tasks=T.map(x=>x.i).join()==='t2,t1'&&/متأخرة/.test(T[0].t)&&!/متأخرة/.test(T[1].t); o.G_done=F.deskDone('t1')===true&&w.space.tasks[0].done===true; o.H_neverReopens=F.deskDone('t1')===false&&w.space.tasks[0].done===true&&F.deskDone('nope')===false; o.I_left=F.deskTasks().length===1;
 console.log(JSON.stringify(o,null,1)); process.exit(0); })();
