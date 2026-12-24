/* بيانات تالفة ما بتوقف صفحة، وأزرار أقسام الإعدادات بتوصل (190) */
const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const o={};
 const sp={profile:{},courses:[{id:'a',name:'شبكات',syllabus:{}},null,{id:'b'}],tasks:[null,{id:'1',title:'سليمة'},{id:'2',title:'تاريخها غلط',due:'غلط'},5],exams:[null,{id:'e',name:'ميد',date:'2026-99-99'}],budget:[null,{id:'q',amount:'abc'}],attendance:{'شبكات':null},grades:{'شبكات':[null,{}]},timetable:{'Sun-08:00':{name:'شبكات'},'Mon-09:30':null}};
 const {w,errs}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',space:JSON.stringify(sp)}); await sl(1500); const d=w.document,M=()=>d.getElementById('fxMain');
 o.N_dropped=w.space.tasks.length===2&&w.space.courses.length===2&&w.space.exams.length===1&&w.space.budget.length===1; o.N_keepsBadDate=w.space.tasks[1].due==='غلط';
 const bad=[]; ['today','timetable','tasks','grades','more','courses','exams','attendance','budget','timer','settings','plan','tree','gpa','next','stats'].forEach(v=>{ try{ w.FocusUI.go(v); if(M().textContent.trim().length<15||/undefined|NaN|\[object/.test(M().textContent)) bad.push(v); }catch(e){ bad.push(v+':'+e.message); } });
 o.P_allPages=!bad.length; if(bad.length) console.error(bad.join(' '));
 w.FocusUI.go('tasks'); o.D_label=/تاريخ غير واضح/.test(M().textContent);
 w.FocusUI.go('settings'); await sl(80); let to=0; M().scrollTo=()=>to++; const bs=[...M().querySelectorAll('[data-fx="sjump"]')]; const n0=errs.length; bs.forEach(b=>b.click()); o.S_jump=bs.length>=5&&to===bs.length&&errs.length===n0;
 w.Hub.openCourse('a'); await sl(120); o.C_opensBadSyllabus=!!d.querySelector('.hub-sheet-title')&&/شبكات/.test(d.querySelector('.hub-sheet-title').textContent);
 d.querySelector('.hub-x').click(); await sl(500);
 /* كيبورد: Tab بيضل جوّا النافذة، والتركيز بيرجع لنفس الزر حتى لو الصفحة انرسمت من جديد */
 w.FocusUI.go('timer'); await sl(500); M().querySelector('[data-fx="tmgoal"]').focus(); w.ShareIn.deliver({text:'سلم واجب بكرة'}); await sl(60); const bd=d.getElementById('shInBd'), tab=s=>d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Tab',shiftKey:!!s,bubbles:true,cancelable:true}));
 bd.querySelector('#shInX').focus(); tab(); o.K_wraps=d.activeElement===bd.querySelector('[data-shi]'); tab(true); o.K_wrapsBack=d.activeElement===bd.querySelector('#shInX');
 w.FocusUI.render(true); bd.querySelector('#shInX').click(); await sl(600); o.K_focusBack=d.activeElement.getAttribute('data-fx')==='tmgoal';
 { const N=(h,m)=>new Date(2026,11,27,h,m), E=(t,x)=>({date:x||'2026-12-27',time:t}); o.E_over=!w.examOver(E('10:00'),N(10,59))&&w.examOver(E('10:00'),N(11,0))&&!w.examOver(E(''),N(23,59))&&w.examOver(E('','2026-12-26'),N(0,1))&&!w.examOver(E('00:30','2027-01-01'),N(23,0)); }
 o.C_healthy=w.migrateSpace({tasks:[{id:'1'}]}).tasks.length===1; 
 try{ const u=require('../tools/undef-check.js'),fs=require('fs'),os=require('os'),path=require('path'); const t=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'ss-u-')),'a.js'); fs.writeFileSync(t,"(function(){ 'use strict'; function f(q){ mm = q; } try{ f(1); }catch(e){ void e; } })();"); o.U_catches=u.scan([t]).join()==='a.js:1 mm'; const J=path.join(__dirname,'..','js'); if(fs.existsSync(J)&&!process.env.SS_ROOT) o.U_clean=!u.scan(fs.readdirSync(J).filter(f=>/\.js$/.test(f)&&!/^vendor-/.test(f)).map(f=>path.join(J,f))).length; }catch(e){ if(!/acorn/.test(e.message)) throw e; }
 console.log(JSON.stringify(o,null,1)); process.exit(0); })();
