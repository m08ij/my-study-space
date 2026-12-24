/* (191) أرقام المواد الرسمية الثانية، الأيام الخمسة بنافذة الجدول، ومواقيت الصلاة بدون نت */
const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms));
const sp={profile:{name:'س'},courses:[],tasks:[],exams:[],attendance:{},grades:[],timetable:{},decks:[],budget:[],completedCourses:[]};
(async()=>{ const o={}; const {w}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',space:JSON.stringify(sp)}); await sl(2000);
 const d=w.document,Q=s=>d.querySelector(s),QA=s=>[...d.querySelectorAll(s)],name=c=>(w.findCourseByCode(c)||{}).name, DB=w.COURSES_DB;
 o.N_discrete=name('2010042101')==='رياضيات متقطعة'&&name('110101152')==='رياضيات متقطعة'&&name('0110101152')==='رياضيات متقطعة';
 o.N_db=name('151002240')==='نظم قواعد البيانات'; o.N_train=name('150408480')==='التدريب العملي'; o.N_old=name('110408340')==='تنظيم حاسوب'&&name('2104081443')==='معمارية حواسيب';
 o.N_tableMatchesDb=Object.keys(w.COURSE_NUMBERS).every(n=>!!DB[n]);
 const seen={}; let dup=''; Object.keys(DB).forEach(n=>{ [...new Set([DB[n].code].concat(DB[n].aliases||[]).filter(c=>/^\d+$/.test(c)).map(c=>c.replace(/^0+/,'')))].forEach(c=>{ if(seen[c]) dup+=c+' '; seen[c]=n; }); }); o.N_noNumberTwice=dup===''; if(dup) console.log('dup',dup);
 o.N_planHoursSame=w.validateCoursesDB().length===0;
 o.C_keepsRegistered=w.courseNumber('2010042101',DB['رياضيات متقطعة'])==='2010042101'; o.C_plainGetsPlan=w.courseNumber('110101152',DB['رياضيات متقطعة'])==='0110101152'&&w.courseNumber('',DB['رياضيات متقطعة'])==='0110101152';
 o.S_searchByNew=w.searchCourses('2010042101').length===1&&w.searchCourses('2010042101')[0].name==='رياضيات متقطعة'; o.S_searchOfficialName=w.searchCourses('التثقيف الدوائي')[0].name==='التثقيف الصيدلاني';
 /* من الصورة: رقم رسمي ثاني = ثقة عالية بلا «تأكّد»، ورقم المستخدم محفوظ */
 const row=(code,nm,x)=>Object.assign({code,name:nm,hours:3,days:['Sun','Tue','Thu'],timeFrom:'10:30',timeTo:'11:30',room:'تك 202',modality:'blended'},x||{});
 const g=w.OcrParse.fromStructured([row('2010042101','رياضيات متقطعة'),row('151002240','مقدمة في نظم قواعد البيانات'),row('999888777','رياضيات متقطعة'),row('110108112','برمجة حاسوب')]);
 o.G_high=g[0].matchedBy==='code'&&g[0].confidence==='high'&&g[1].name==='نظم قواعد البيانات'&&g[1].confidence==='high';
 o.G_unknownSaysNumber=g[2].matchedBy==='name'&&g[2].confidence==='medium'&&g[2].reasons.join().indexOf('999888777')>-1; o.G_banned=g[3].reasons.join().indexOf('110400102')>-1&&g[3].confidence!=='high';
 const t=w.OcrImport.toSttRows(g); o.G_rowKeepsPrinted=t[0].code==='2010042101'&&t[1].code==='151002240'; o.G_unknownGetsPlan=t[2].code==='0110101152';
 /* الأيام: خمسة بس، إلا لو الصف أصلاً سبت */
 w.openSmartTimetable([Object.assign(t[0],{room:'101'}),{code:'0110408591',name:'مشروع تخرج (1)',days:['Sat'],timeFrom:'08:00',timeTo:'11:00',room:'1'}]); await sl(150);
 const R=QA('.stt-row'), days=r=>[...r.querySelectorAll('.stt-day')].map(b=>b.dataset.day).join();
 o.D_five=days(R[0])==='Sun,Mon,Tue,Wed,Thu'; o.D_keepsSat=days(R[1])==='Sun,Mon,Tue,Wed,Thu,Sat'&&R[1].querySelector('.stt-day.active').dataset.day==='Sat';
 o.D_noWarn=!/مش عنا|رقمها/.test(R[0].textContent); const ci=R[0].querySelector('[data-field="code"]'), typ=async v=>{ ci.value=v; ci.dispatchEvent(new w.Event('input',{bubbles:true})); await sl(320); return R[0].querySelector('[data-match]').textContent; };
 o.D_tellsReg=(await typ('0110101152')).indexOf('2010042101')>-1; o.D_banned=/ممنوعة/.test(await typ('110108112'));
 /* الصلاة بدون نت: ترتيب منطقي طول السنة */
 let bad=0; for(let i=0;i<365;i+=7){ const p=w.FocusUI.prayerCalc(new Date(2027,0,1+i)), a=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].map(k=>{ const m=/^(\d\d):(\d\d)/.exec((p.timings||p)[k]||''); return m?+m[1]*60+ +m[2]:-1; }); if(a.some((v,j)=>v<0||(j&&v<=a[j-1]))) bad++; } o.P_order=bad===0;
 console.log(JSON.stringify(o,null,1)); process.exit(0); })().catch(e=>{ console.log('FAIL',e.stack); process.exit(1); });
