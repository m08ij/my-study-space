/* استرجاع الحساب بالرمز (189): معاينة قبل الفتح، رمز غلط ما بيغيّر إشي، والرموز القديمة بتضل محفوظة */
const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms));
const sp=(name,n)=>({profile:{name},courses:Array.from({length:n},(_,i)=>({id:'c'+i,name:'م'+i,code:'',hours:3})),tasks:[{id:'t',title:'x'}],exams:[],attendance:{},grades:[],timetable:{},decks:[],budget:[],completedCourses:[]});
(async()=>{
 const o={};
 /* جهاز جديد: شاشة البداية فيها «عندي حساب» */
 { const {w}=boot({}); await sl(2300); const d=w.document,Q=s=>d.querySelector(s); o.W_button=!!Q('#welcomeHave')&&Q('#welcomeOverlay').classList.contains('show');
   const cloud={ABCD2345EFGH:{status:'ok',updated_at:'2026-12-01T10:00:00Z',data:{space:sp('سامي <b>',3),welcomeDone:true}}}; const asked=[]; w.SB.loadCode=async c=>{asked.push(c);return cloud[c]||{status:'empty'}};
   const c0=w.SB.getCode(); Q('#welcomeHave').click(); await sl(120); o.W_opens=!!Q('#accCode')&&!Q('#accNew');
   const find=async v=>{Q('#accCode').value=v;Q('#accGo').click();await sl(40)};
   await find('AB'); o.F_short=/كامل/.test(Q('#accMsg').textContent)&&!asked.length;
   await find('ABCD2345EFGZ'); o.F_notFound=/ما في حساب/.test(Q('#accMsg').textContent)&&w.SB.getCode()===c0&&!Q('#accOpen');
   await find('ABCO2345EFGH'); o.F_confusable=/ما فيها O/.test(Q('#accMsg').textContent);
   w.SB.loadCode=async()=>({status:'error'}); await find('ABCD2345EFGH'); o.F_offline=/الإنترنت/.test(Q('#accMsg').textContent)&&w.SB.getCode()===c0; w.SB.loadCode=async c=>cloud[c]||{status:'empty'};
   o.P_parse=w.Account.parse('🎓 مساحتي الدراسية\n\nرمز المزامنة: abcd-2345 efgh\n\nافتح: https://x.y/z')==='ABCD2345EFGH'&&w.Account.parse(' ab cd-12 ')==='ABCD12';
   await find('abcd 2345 efgh'); o.V_preview=/سامي <b>/.test(Q('.acc-found').textContent)&&!Q('.acc-found b b')&&/3 مواد/.test(Q('.acc-found').textContent)&&w.SB.getCode()===c0;
   Q('#accOpen').click(); await sl(60); o.A_applied=w.SB.getCode()==='ABCD2345EFGH'&&w.space.courses.length===3&&w.localStorage.getItem('welcomeDone')==='true'&&w.cloudSyncBlocked===true;
   o.A_noEmptyInHistory=w.Account.history().length===1&&w.Account.history()[0].c==='ABCD2345EFGH'; }
 /* جهاز فيه حساب: التبديل بيحفظ القديم وبيرجعله */
 { const {w}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',ss_sync_code:'OLDQWE234567',space:JSON.stringify(sp('قديم',2))}); await sl(2300); const d=w.document,Q=s=>d.querySelector(s);
   const cloud={NEWQWE234567:{status:'ok',updated_at:'2026-12-20T10:00:00Z',data:{space:sp('جديد',5)}},OLDQWE234567:{status:'ok',updated_at:'2026-12-19T10:00:00Z',data:{space:sp('قديم',2)}}}; w.SB.loadCode=async c=>cloud[c]||{status:'empty'};
   w.FocusUI.go('settings'); await sl(60); o.S_row=!!Q('#fxMain [data-account]'); Q('#fxMain [data-account]').click(); await sl(60); Q('#accCode').value='OLDQWE234567'; Q('#accGo').click(); await sl(30); o.S_same=/المفتوح هلّق/.test(Q('#accMsg').textContent);
   Q('#accCode').value='NEWQWE234567'; Q('#accGo').click(); await sl(30); Q('#accOpen').click(); await sl(50);
   o.S_switched=w.space.profile.name==='جديد'; o.S_oldKept=w.Account.history().some(x=>x.c==='OLDQWE234567'&&x.n==='قديم'); o.S_restorePoint=/قديم/.test(w.localStorage.getItem('ss_pre_restore_backup')||'');
   w.Account.open(); o.B_listed=!!Q('[data-acc="OLDQWE234567"]')&&!Q('[data-acc="NEWQWE234567"]')&&!/OLDQWE234567/.test(Q('#accBd').textContent); Q('[data-acc="OLDQWE234567"]').click(); await sl(30); Q('#accOpen').click(); await sl(50); o.B_back=w.space.profile.name==='قديم'&&w.SB.getCode()==='OLDQWE234567'; }
 /* الجولة التعريفية ما بتسحبك من صفحة ثانية ولا بتطلع فوق نافذة، وبتطلع لما ترجع لـ«اليوم» */
 { const {w}=boot({welcomeDone:'true',space:JSON.stringify(sp('م',2))}); await sl(1800); const d=w.document; w.FocusUI.go('budget'); await sl(2600);
   o.T_staysOnPage=w.FocusUI.view()==='budget'&&!d.querySelector('#onbOverlay.ss-tour'); w.FocusUI.go('today'); await sl(3300); o.T_showsOnToday=!!d.querySelector('#onbOverlay .ss-tour-card'); }
 console.log(JSON.stringify(o,null,1)); process.exit(0);
})();
