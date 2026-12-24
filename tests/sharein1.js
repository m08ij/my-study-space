/* «شارك مع مساحتي» (190): بنسأل وين نحط، ما بنحفظ لحالنا، وما بنطلع فوق نافذة مفتوحة */
const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms));
const sp={profile:{name:'س'},courses:[{id:'c1',name:'شبكات',code:'',hours:3},{id:'c2',name:'خوارزميات',code:'',hours:3}],tasks:[],exams:[],attendance:{},grades:[],timetable:{},decks:[],budget:[],completedCourses:[]};
(async()=>{
 const o={}; const {w}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',space:JSON.stringify(sp)}); await sl(2300); const d=w.document,Q=s=>d.querySelector(s),S=w.ShareIn;
 const pick=t=>[...d.querySelectorAll('#shInBd [data-shi]')].find(b=>b.textContent.indexOf(t)>-1), shut=()=>{d.querySelectorAll('.modal-backdrop').forEach(x=>x.remove())};
 const p=S.split('واجب شبكات بكرة\nhttps://x.y/a?b=1).\nتفاصيل'); o.S_title=p.title==='واجب شبكات بكرة'; o.S_url=p.url==='https://x.y/a?b=1'; o.S_urlOnly=S.split('https://www.site.com/p').title==='site.com/p'; o.S_empty=S.handle({text:'  '})===false&&!Q('#shInBd');
 S.handle({text:'واجب شبكات <img src=x onerror=1> بكرة\nhttps://x.y/z'}); o.T_sheet=!!Q('#shInBd'); o.T_escaped=!Q('#shInBd .shin-prev img'); o.T_nothingSaved=w.space.tasks.length===0;
 pick('مهمة').click(); await sl(320); const inp=[...d.querySelectorAll('.modal-backdrop input,.modal-backdrop select')]; o.T_prefilled=inp.some(i=>/شبكات/.test(i.value)); o.T_course=inp.some(i=>i.tagName==='SELECT'&&i.value==='شبكات'); o.T_notSavedYet=w.space.tasks.length===0; shut();
 w.addTask(); await sl(60); o.T_plainStillEmpty=[...d.querySelectorAll('.modal-backdrop input[type=text],.modal-backdrop input:not([type])')].every(i=>!i.value); shut();
 const f=new w.File([new Uint8Array([1,2])],'خوارزميات ch1.pdf',{type:'application/pdf'}); S.handle({files:[f]}); o.F_pdfOnlyCourse=d.querySelectorAll('#shInBd [data-shi]').length===1; let up=null; w.handleCourseFiles=(id,fs)=>{up=[id,fs.length]}; pick('ملف لمادة').click(); await sl(40);
 o.F_guess=Q('#uhCourse')&&Q('#uhCourse').value==='c2'; Q('#uhSend').click(); await sl(200); o.F_upload=!!up&&up[0]==='c2'&&up[1]===1; shut();
 const png='data:image/png;base64,iVBORw0KGgo='; o.I_file=S.dataUrlToFile(png).type==='image/png'&&S.dataUrlToFile('data:text/html;base64,AAAA')===null&&S.dataUrlToFile('javascript:1')===null;
 let ocr=0,ex=0; w.OcrImport.handleFiles=(l,cb)=>{ocr=l.length*(cb===w.OcrImport.afterRows?1:9)}; w.OcrImport.gate=f=>f(); w.OcrImport.askFiles=l=>{ex=l.length};
 S.handle({image:png}); o.I_three=d.querySelectorAll('#shInBd [data-shi]').length===3; pick('جدول').click(); o.I_ocr=ocr===1; S.handle({image:png}); pick('امتحانات').click(); o.I_exam=ex===1;
 S.handle({text:'نص'}); d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true})); o.E_escape=!Q('#shInBd');
 w.addTask(); await sl(40); S.deliver({text:'وصل وإنت مشغول'}); o.B_waits=!Q('#shInBd'); shut(); await sl(1700); o.B_thenShows=!!Q('#shInBd'); shut();
 w.Capacitor={isNativePlatform:()=>true,Plugins:{WidgetBridge:{takeShared:async()=>({text:'من التلفون'})}}}; await w.NativeApp.pullShared(); o.N_native=/من التلفون/.test((Q('#shInBd')||{}).textContent||''); shut(); w.Capacitor.Plugins.WidgetBridge.takeShared=async()=>{throw 1}; {const r=await w.NativeApp.pullShared(); o.N_oldApk=!!r.error;}
 /* تطبيق ويندوز: نسخة أحدث بالموقع ← صف «حدّث» شغّال، ونفس النسخة ← صف معلومات بس */
 w.StudyDesktop={version:'1.0'}; w.localStorage.setItem('ss_win_new','1.1'); w.FocusUI.go('settings'); await sl(60); const wr=()=>Q('#fxMain [data-fx="winapp"]'); o.D_update=!!wr()&&!wr().disabled&&/1\.1/.test(wr().textContent); let upN=0; w.StudyDesktop={version:"1.2",update:()=>upN++}; w.localStorage.setItem('ss_win_new','1.2'); w.FocusUI.go('today'); await sl(30); w.FocusUI.go('settings'); await sl(60); o.D_check=!!wr()&&!wr().disabled&&/فحص التحديثات/.test(wr().textContent); if(wr()) wr().click(); o.D_checkCalls=upN===1&&!/يفتح|StudySpace\.exe/.test((Q('.modal')||{}).textContent||'');
 w.StudyDesktop={version:'1.10'}; w.FocusUI.go('today'); w.FocusUI.go('settings'); await sl(60); o.D_current=!!wr()&&wr().disabled&&!/نزلت نسخة/.test(wr().textContent);
 console.log(JSON.stringify(o,null,1)); process.exit(0);
})();
