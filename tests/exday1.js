/* بطاقة يوم الامتحان (190) */
const {boot}=require('./e2elib'); const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const o={}, now=new Date(), ymd=n=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
 const sp={profile:{name:'س'},courses:[{id:'a',name:'شبكات',hours:3}],tasks:[],exams:[{id:'e1',name:'فاينل <b>x</b>',course:'شبكات',date:ymd(0),time:'23:30',room:'ح.ب 101'},{id:'e2',name:'ميد',course:'شبكات',date:ymd(1),time:'',room:''}],budget:[],attendance:{},grades:{},timetable:{}};
 const {w}=boot({welcomeDone:'true',ss_onboarding_done_v1:'true',space:JSON.stringify(sp)}); await sl(1200); const d=w.document, at=(h,m)=>{const x=new Date(now);x.setHours(h,m,0,0);return x}, X=(h,m)=>w.FocusUI.exDay(at(h,m));
 const a=X(9,0); o.A_today=/امتحانك اليوم/.test(a)&&/23:30/.test(a)&&/ح\.ب 101/.test(a)&&/بعد 14 س و30 د/.test(a)&&/23:15/.test(a); o.B_escaped=!/<b>x<\/b>/.test(a); o.C_started=/بالتوفيق/.test(X(23,40))&&!/كون عند القاعة/.test(X(23,40));
 w.space.exams.shift(); o.D_tomorrowEve=/امتحانك بكرة/.test(X(18,0))&&/الوقت مش محدد/.test(X(18,0))&&/كمّل الوقت والقاعة/.test(X(18,0)); o.E_notMorning=X(10,0)===''; w.space.exams=[]; o.F_none=X(20,0)==='';
 w.space.exams=[{id:'e3',name:'فاينل',course:'شبكات',date:ymd(0),time:'',room:'101'}]; w.FocusUI.go('today'); await sl(200); let b=d.querySelector('.fx-exd-b [data-v="1"]'); o.G_onPage=!!b&&b.getAttribute('aria-checked')==='false'&&!d.querySelector('#fx .fx-xmode');
 b.click(); await sl(150); b=d.querySelector('.fx-exd-b [data-v="1"]'); o.H_tick=b.getAttribute('aria-checked')==='true'&&JSON.parse(w.localStorage.getItem('ss_exday')).on.join()==='1'; b.click(); await sl(150); o.I_untick=d.querySelector('.fx-exd-b [data-v="1"]').getAttribute('aria-checked')==='false';
 console.log(JSON.stringify(o,null,1)); process.exit(0); })();
