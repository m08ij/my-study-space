/* الفصل الجاي (189): التجهيز ما بيلمس الفصل الحالي، والنقل (أرشفة + رسوب/انسحاب + تنزيل الجديد + تراجع) */
const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms));
const pad=n=>String(n).padStart(2,'0'); const dsK=k=>{ const d=new Date(); d.setDate(d.getDate()+k); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); };
const base={profile:{name:'س'},courses:[],tasks:[],exams:[],attendance:{},grades:[],timetable:{},decks:[],budget:[],completedCourses:[],currentSemester:1,semesterStart:'2026-10-01'};
(async()=>{
 const {w,errs}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',space:JSON.stringify(base)}); await sl(2300);
 const d=w.document,o={},Q=s=>d.querySelector(s),sp=()=>w.space,DB=w.COURSES_DB,N=w.NextSem;
 const toasts=[]; w.toast=m=>toasts.push(String(m)); let undoFn=null; w.toastUndo=(m,fn)=>{ toasts.push(String(m)); undoFn=fn; }; let msg=null; w.customConfirm=(m,ok)=>{ msg=m; ok&&ok(); };
 const A='تفاضل وتكامل (1)',B='فيزياء عامة (1)',C='رسم هندسي يدوي',A2='تفاضل وتكامل (2)',B2='فيزياء عامة (2)';
 [A,B,C].forEach(n=>w.addCourseEverywhere(n,DB[n].code,DB[n].h,{silent:true,noPrompt:true}));
 sp().timetable['Sun-08:00']={name:A,room:'1',end:'09:00'}; sp().grades.find(g=>g.name===A).items=[{name:'ميد',score:45,weight:50}]; sp().exams.push({id:'x',name:'فاينل',course:B,date:dsK(5)});
 const cur=()=>JSON.stringify({c:sp().courses,a:sp().attendance,g:sp().grades,t:sp().timetable,e:sp().exams,s:sp().semesterStart,cc:sp().completedCourses});
 const before=cur();
 /* تجهيز */
 w.FocusUI.go('next'); await sl(60); o.V_empty=!!Q('#fxMain .ns-hero')&&!!Q('#fxMain [data-ns="edit"]'); o.V_navOnTimetable=!!Q('.fx-nav [data-v="timetable"].on');
 Q('#fxMain [data-ns="edit"]').click(); await sl(60); o.M_title=/الفصل الجاي/.test(Q('.stt-header h3').textContent); o.M_noDraftTouch=!w.localStorage.getItem('stt_draft'); Q('.stt-close').click();
 const row=(name,days,f,t,room)=>({name,code:'',matched:null,days,timeFrom:f,timeTo:t,room});
 N.setRows([row(A2,['Sun','Tue'],'09:00','10:00','101'),row(B2,['Sun'],'09:30','10:30','<b>x</b>'),row(A,['Mon'],'08:00','09:00','5'),row('مادة غريبة',[],'','','')]);
 o.P_currentUntouched=cur()===before; o.P_saved=sp().nextSem.courses.length===4&&Object.keys(sp().nextSem.timetable).length===4&&sp().nextSem.courses[0].code===DB[A2].code&&sp().nextSem.courses[0].hours===DB[A2].h;
 o.P_scheduleIgnoresNext=w.Schedule.entries().length===1;
 const k=N.checks(); o.K_conflict=k.list.some(x=>/تعارض/.test(x.t)); o.K_prereqWait=k.course[A2].lv==='wait'&&/لازم تنجح/.test(k.course[A2].t); o.K_noTime=k.list.some(x=>/بدون مواعيد/.test(x.t));
 const r=N.toRows(); o.R_roundtrip=r.length===4&&r.find(x=>x.name===A2).days.join()==='Sun,Tue'&&r.find(x=>x.name==='مادة غريبة').days.length===0; const s1=JSON.stringify(sp().nextSem.timetable); N.setRows(r); o.R_stable=JSON.stringify(sp().nextSem.timetable)===s1;
 w.FocusUI.go('today'); w.FocusUI.go('next'); await sl(60); o.V_board=w.document.querySelectorAll('#fxMain .ns-wk .fx-wkc').length===4&&!Q('#fxMain .ns-wk b b'); o.V_checklist=/ضايل امتحان واحد/.test(Q('#fxMain .ns-move').textContent);
 Q('#fxMain [data-ns="rm"][data-n="مادة غريبة"]').click(); await sl(30); o.E_removed=sp().nextSem.courses.length===3; undoFn(); o.E_undo=sp().nextSem.courses.length===4; N.setRows(N.toRows().filter(x=>x.name!=='مادة غريبة'));
 sp().nextSem.start='2027-02-07'; sp().nextSem.name='الثاني';
 /* النقل: A نجح (A) وبدّه يعيده، B راسب، C انسحاب */
 undoFn=null; w.closeSemester(); await sl(250); o.T_prefilled=Q('#mf_g0').value==='A (90-100)'; Q('#mf_name').value='الأول'; Q('#mf_g1').value='F (0-44)'; Q('#mf_g2').value='wd'; const snap=cur(), nx=JSON.stringify(sp().nextSem); Q('#mSave').click(); await sl(250);
 o.N_prev=N.prevName('الفصل الثاني 2026/2027')==='الفصل الأول 2026/2027'&&N.prevName('الفصل الأول 2027/2028')==='الفصل الثاني 2026/2027'&&N.prevName('x')==='';
 o.T_warns=/لسا عندك امتحان جاي/.test(msg)&&/«الثاني»: 3 مواد و4 محاضرات/.test(msg)&&/مادتين رسوب/.test(msg);
 o.T_archived=w.semesterArchive()[0].name==='الأول'&&w.semesterArchive()[0].courses.length===3;
 o.T_newCourses=sp().courses.map(c=>c.name).sort().join()===[A2,B2,A].sort().join()&&sp().courses.every(c=>!c.completed);
 o.T_newTimetable=Object.keys(sp().timetable).length===4&&sp().timetable['Tue-09:00'].name===A2; o.T_fresh=Object.values(sp().attendance).every(a=>!a.present&&!a.absent)&&sp().grades.length===3&&sp().grades.every(g=>!g.items.length);
 o.T_meta=sp().semesterStart==='2027-02-07'&&sp().semName==='الثاني'&&sp().currentSemester===2&&!sp().nextSem;
 o.T_failNotDone=!sp().completedCourses.includes(B)&&w.gpaRows.some(x=>x.name===B&&/^F/.test(x.grade)); o.T_wdNotDone=!sp().completedCourses.includes(C)&&!w.gpaRows.some(x=>x.name===C); o.T_passDone=sp().completedCourses.includes(A);
 o.T_restorePoint=/semester/.test(w.localStorage.getItem('ss_pre_restore_backup')||'');
 undoFn(); await sl(50); o.U_all=cur()===snap&&JSON.stringify(sp().nextSem)===nx&&sp().currentSemester===1&&w.semesterArchive().length===0;
 /* بدون فصل حالي: بيبلّش مباشرة */
 sp().courses=[];sp().attendance={};sp().grades=[];sp().timetable={}; w.closeSemester(); o.D_direct=sp().courses.length===3&&!sp().nextSem;
 o.errs=errs.filter(e=>!/offline|Not implemented|Could not parse/i.test(e));
 console.log(JSON.stringify(o,null,1)); process.exit(0);
})();
