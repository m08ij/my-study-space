/* كم غياب ضايلك: خطة المادة أو 75% (190) */
const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const o={}; const plan={weeks:[{from:1,to:15,topics:['x']}],attendance:{maxAbsencePercent:15},grading:[],references:[],textbook:{}};
 const C=['مع خطة','تجاوز','بلا خطة','تحت','جديدة','بلا جدول'].map((n,i)=>({id:'c'+i,name:n,hours:3})); C[0].syllabus=plan; C[1].syllabus=plan; C[5].syllabus=plan; const tt={}; ['Sun','Tue'].forEach(d=>C.slice(0,5).forEach((c,i)=>{tt[d+'-'+('0'+(8+i)).slice(-2)+':00']={name:c.name,end:('0'+(8+i)).slice(-2)+':50'}}));
 const sp={profile:{name:'س'},courses:C,tasks:[],exams:[],budget:[],grades:{},timetable:tt,attendance:{'مع خطة':{present:1,absent:2},'تجاوز':{present:20,absent:6},'بلا خطة':{present:9,absent:1},'تحت':{present:2,absent:2}}};
 const {w}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',space:JSON.stringify(sp)}); await sl(1200); const d=w.document, I=w.FocusUI.absInfo;
 /* 2×15=30 محاضرة، 15% = 4.5 ← أقصى آمن 4 */
 o.A_plan=I('مع خطة').left===2&&I('مع خطة').plan&&I('مع خطة').txt==='ضايلك غيابين'; o.B_over=I('تجاوز').left===-2&&/تجاوزت/.test(I('تجاوز').txt)&&I('تجاوز').cls==='bad'; o.C_75=I('بلا خطة').left===2&&!I('بلا خطة').plan; o.D_under=/تحت 75%/.test(I('تحت').txt); o.E_noData=I('جديدة')===null&&I('بلا جدول')===null&&I('مش موجودة')===null;
 const aw=w.FocusUI.absWidget(); o.I_widget=aw.length===4&&aw[0].n==='تجاوز'&&aw[0].l===-2&&aw[0].m==='غبت 6'&&aw.some(x=>x.n==='مع خطة'&&x.t==='ضايلك غيابين'&&x.m==='غبت 2 من 4 مسموحة'); const wd=w.NativeApp.widgetData({now:new Date(),entries:[],space:{},absence:w.FocusUI.absWidget}); o.J_snapshot=wd.ab.length===4&&w.NativeApp.widgetData({now:new Date()}).ab.length===0;
 w.FocusUI.go('timetable'); await sl(150); const b=[...d.querySelectorAll('#fx .fx-abs button b')].map(x=>x.textContent); o.F_strip=b.length===4&&b[0]==='تجاوز'&&!b.includes('جديدة'); d.querySelector('#fx .fx-abs button').click(); await sl(150);
 const t=d.getElementById('fxMain').textContent; o.G_samePage=/غبت 2 من 4 مسموحة حسب خطة المادة/.test(t)&&/تجاوزت حد الغياب/.test(t)&&/بتقدر تغيب مرتين كمان/.test(t);
 w.space.attendance={}; w.space.courses.forEach(c=>delete c.syllabus); w.FocusUI.go('timetable'); await sl(150); o.H_hiddenWhenNothing=!d.querySelector('#fx .fx-abs');
 console.log(JSON.stringify(o,null,1)); process.exit(0); })();
