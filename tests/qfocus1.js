/* زر «تركيز» السريع + مربع أندرويد (190) */
const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const o={}; const sp={profile:{name:'س'},courses:[{id:'a',name:'شبكات',hours:3}],tasks:[],exams:[],budget:[],attendance:{},grades:{},timetable:{}};
 const {w}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',ss_fx_dur:'45',space:JSON.stringify(sp)}); await sl(2200); const d=w.document, live=()=>JSON.parse(w.localStorage.getItem('ss_study_live')||'null'), N=()=>d.querySelectorAll('.fx-study').length;
 const ends=[],tiles=[]; let mode='ok'; w.Capacitor={isNativePlatform:()=>true,Plugins:{WidgetBridge:{focusTile:x=>{ends.push(x.end);return Promise.resolve()},addTile:x=>{tiles.push(x.type);return mode==='old'?Promise.reject(new Error('not implemented')):Promise.resolve(mode==='ok'?{supported:true,added:true}:{supported:false})},update:()=>Promise.resolve(),pin:()=>Promise.resolve({requested:true})},LocalNotifications:{cancel:()=>Promise.resolve(),schedule:()=>Promise.resolve()}}};
 w.FocusUI.quickFocus(); await sl(200); const l=live(); o.A_startsUsualLength=N()===1&&l&&l.len===45; o.B_tileGetsEnd=ends[ends.length-1]===Math.round(l.end); w.FocusUI.quickFocus(); await sl(100); o.C_noSecond=N()===1&&live().id===l.id;
 d.querySelector('[data-st=pause]').click(); await sl(100); o.D_pauseClearsTile=ends[ends.length-1]===0;
 const T=[]; w.toast=(m)=>T.push(m); for(const m of ['ok','unsup','old']){ mode=m; w.NativeApp.openWidgetPicker(); d.querySelector('[data-tile="focus"]').click(); await sl(60); } o.E_messages=/صار بالإعدادات/.test(T[0])&&/اسحب الشاشة/.test(T[1])&&/آخر إصدار/.test(T[2])&&!d.getElementById('wgPicker')&&tiles.join()==='focus,focus,focus';
 console.log(JSON.stringify(o,null,1)); process.exit(0); })();
