/* StudentHub — device-local, single-file application. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const icon=(name,size=18)=>{
  const paths={
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    calendar:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    chart:'<path d="M3 3v18h18M18 17V9M13 17V5M8 17v-3"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 1.8z"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    moon:'<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13z"/>',
    logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v7m6-7v7"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    award:'<circle cx="12" cy="8" r="6"/><path d="m8.2 13-1 9L12 19l4.8 3-1-9"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm13 10v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/>',
    checkcircle:'<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="m9 11 3 3L22 4"/>',
    download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3"/>',
    search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    close:'<path d="m18 6-12 12M6 6l12 12"/>'
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.grid}</svg>`
};
const DB='studenthub:v1',SESSION='studenthub:session',PAGES=['Overview','Courses','Tasks','Deadlines','GPA planner','Progress','Student Wrapped','Help','Settings'],NAV=['grid','book','checkcircle','calendar','target','chart','award','users','settings'];
let user=null,db=null,page='Overview',modal=null,deadlineFilter='All',courseFilter='',toastTimer,wrappedSlide=0;
const config=window.STUDENTHUB_CONFIG||{},supabaseClient=window.supabase&&config.supabaseUrl&&!config.supabaseUrl.includes('YOUR_')&&config.supabaseAnonKey&&!config.supabaseAnonKey.includes('YOUR_')?window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey):null;
let cloudVersion=0,cloudChannel=null,saveChain=Promise.resolve(),deviceId;
const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2), escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({
'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}
[c])),today=()=>new Date().toISOString().slice(0,10),dateFmt=d=>d?new Date(d+'T12:00:00').toLocaleDateString(undefined,{
  month:'short',day:'numeric',year:'numeric'
}):'—',num=(x,n=2)=>Number(x||0).toFixed(n),abbr=s=>String(s||'').split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
deviceId=localStorage.getItem('studenthub:device-id')||uid();
localStorage.setItem('studenthub:device-id',deviceId);
const defaultClassifications=()=>[
  {label:'First Class',min:4,scale:'4.0'},
  {label:'First Class',min:3.6,scale:'4.0'},
  {label:'Second Class Upper',min:3,scale:'4.0'},
  {label:'Second Class Lower',min:2.5,scale:'4.0'},
  {label:'Third Class',min:2,scale:'4.0'},
  {label:'Pass',min:1,scale:'4.0'},
  {label:'Fail',min:0,scale:'4.0'},
  {label:'A',min:90,scale:'percentage'},
  {label:'B+',min:85,scale:'percentage'},
  {label:'B',min:80,scale:'percentage'},
  {label:'C+',min:75,scale:'percentage'},
  {label:'C',min:70,scale:'percentage'},
  {label:'D+',min:65,scale:'percentage'},
  {label:'D',min:60,scale:'percentage'},
  {label:'F',min:0,scale:'percentage'}
];
const fresh=()=>({
  profile:{name:user?.name||'',institution:'',program:'',level:'L100',semester:'L100 First Semester',scale:'4.0',warning:75,sessionsPerSemester:12,semesterStart:'',semesterEnd:'',classifications:defaultClassifications(),passMark:1,gpaChampionMark:3.5,attendanceBadgeMark:90,creditCollectorMark:15,remindersEnabled:true,reminderHours:24},
  courses:[],tasks:[],deadlines:[],attendance:[],history:[],academicBaseline:null,theme:'light',_planner:{target:3.5},_settingsDefaultsVersion:2
});
function allUsers(){
  try{
    return JSON.parse(localStorage.getItem(DB)||'{}')
  }
  catch{
    return {
    }
  }
}
function persist(){
  if(supabaseClient&&user?.id){
    const snapshot=structuredClone(db);
    saveChain=saveChain.then(async()=>{
      const {data,error}=await supabaseClient.rpc('save_student_record',{p_expected_version:cloudVersion,p_payload:snapshot});
      if(error)throw error;
      const result=Array.isArray(data)?data[0]:data;
      if(!result?.ok){
        const latest=await supabaseClient.from('student_records').select('payload,version').eq('user_id',user.id).single();
        if(latest.error)throw latest.error;
        db=latest.data.payload;cloudVersion=latest.data.version;render();showToast('A newer update arrived from another device. Latest data loaded; please retry your change.');return;
      }
      cloudVersion=result.current_version;
    }).catch(error=>showToast(`Cloud save failed: ${error.message}`));
    return saveChain;
  }
  const d=allUsers();
  if(!d[user.email]||!d[user.email].account)d[user.email]={
    ...(d[user.email]||{
    }),
    account:user
  };
  d[user.email].data=db;
  localStorage.setItem(DB,JSON.stringify(d))
}
function showToast(m){
  const t=$('#toast');
  t.innerHTML=`<div class="toast">${escapeHTML(m)}</div>`;
  requestAnimationFrame(()=>$('.toast',t)?.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('.toast',t)?.classList.remove('show'),2800)
}
async function hash(p,salt){
  const bytes=new TextEncoder().encode(p),
  key=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({
    name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:180000,hash:'SHA-256'
  },key,256);
  return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')
}
function session(){
  try{
    const s=JSON.parse(localStorage.getItem(SESSION)||'null');
    if(s&&allUsers()[s.email]){
      user=allUsers()[s.email].account;
      db=allUsers()[s.email].data;
      return true
    }
  }
  catch{
  }
  return false
}
function authPage(mode='login',message=''){
  const register=mode==='register',reset=mode==='reset',update=mode==='update-password';
  const needsEmail=!update,needsPassword=!reset;
  $('#app').innerHTML=`<div class="auth-screen"><aside class="auth-art"><div class="brand"><span class="brandmark">${icon('book',20)}</span>StudentHub</div><div class="auth-copy"><p class="eyebrow" style="color:#9a91ff">YOUR ACADEMIC WORKSPACE</p><h1>Stay on top of your semester.</h1><p>Courses, grades, deadlines, attendance and your academic recap, in one place.</p><div class="auth-points"><div class="auth-point"><span>${icon('chart',14)}</span> Your progress, made clear</div><div class="auth-point"><span>${icon('calendar',14)}</span> Every deadline in one place</div><div class="auth-point"><span>${icon('target',14)}</span> Your data syncs across devices</div></div></div><div class="auth-foot">Private student accounts · Powered by Supabase</div></aside><main class="auth-main"><section class="auth-box"><h2>${update?'Choose a new password':reset?'Reset your password':register?'Create your account':'Welcome back'}</h2><p>${update?'Set a new password for your account.':reset?'We’ll email you a secure password reset link.':register?'Create a private workspace with your email and a password.':'Sign in to access your academic workspace.'}</p>${message?`<div class="alert">${escapeHTML(message)}</div><br>`:''}<form class="auth-form" id="authForm">${register?'<div class="form-group"><label for="authName">Full name</label><input class="field" id="authName" required maxlength="70" autocomplete="name" placeholder="Alex Morgan"></div>':''}${needsEmail?'<div class="form-group"><label for="authEmail">Email address</label><input class="field" id="authEmail" required type="email" autocomplete="email" placeholder="you@example.com"></div>':''}${needsPassword?`<div class="form-group"><label for="authPassword">${update?'New password':'Password'}</label><input class="field" id="authPassword" required type="password" minlength="8" autocomplete="${register||update?'new-password':'current-password'}" placeholder="At least 8 characters"></div>`:''}<button class="btn btn-primary" type="submit">${update?'Update password':reset?'Send reset link':register?'Create account':'Log in'} ${icon('grid',14)}</button></form><div class="auth-links">${update?'':reset?'<button class="text-btn" data-auth="login">← Back to login</button>':register?'<button class="text-btn" data-auth="login">I already have an account</button>':'<button class="text-btn" data-auth="reset">Forgot password?</button><button class="text-btn" data-auth="register">Create account</button>'}</div><div class="auth-note">${supabaseClient?'Your records sync securely through your Supabase project.':'Supabase is not configured yet. Add your project URL and anon key in config.js, then run supabase/schema.sql.'}</div></section></main></div>`;
  if(supabaseClient&&!reset&&!update){
    $('#authForm').insertAdjacentHTML('afterend',`<div class="auth-divider" aria-hidden="true"><span>or</span></div><button class="btn btn-google" id="googleAuth" type="button"><span class="google-mark" aria-hidden="true">G</span>Continue with Google</button>`);
  }
  const googleButton=$('#googleAuth');
  if(googleButton)googleButton.onclick=async()=>{
    googleButton.disabled=true;googleButton.innerHTML='<span class="google-mark" aria-hidden="true">G</span>Connecting to Google…';
    try{
      const {error}=await supabaseClient.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
      if(error)throw error;
    }catch(err){authPage(mode,err.message||'Unable to start Google sign-in. Please try again.')}
  };
  $$('[data-auth]').forEach(b=>b.onclick=()=>authPage(b.dataset.auth));
  $('#authForm').onsubmit=async e=>{
    e.preventDefault();const submit=$('button[type=submit]',e.currentTarget);submit.disabled=true;submit.textContent='Please wait…';
    const email=needsEmail?$('#authEmail').value.trim().toLowerCase():'';const password=needsPassword?$('#authPassword').value:'';
    try{
      if(supabaseClient){
        if(register){const {data,error}=await supabaseClient.auth.signUp({email,password,options:{data:{full_name:$('#authName').value.trim()},emailRedirectTo:location.origin+location.pathname}});if(error)throw error;if(data.session)await startStudent(data.user,true);else authPage('login','Check your email to confirm your account, then log in.')}
        else if(reset){const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw error;authPage('login','If an account exists for that email, a reset link has been sent.')}
        else if(update){const {error}=await supabaseClient.auth.updateUser({password});if(error)throw error;authPage('login','Password updated. Please log in again.')}
        else{const {data,error}=await supabaseClient.auth.signInWithPassword({email,password});if(error)throw error;await startStudent(data.user,true)}
      }else{
        if(reset)return authPage('reset','Configure Supabase to enable secure email password recovery.');
        if(update)return authPage('login','Password recovery requires Supabase configuration.');
        if(register){if(allUsers()[email])throw Error('An account with this email already exists.');const account={email,name:$('#authName').value.trim(),salt:uid()};const d=fresh();const users=allUsers();users[email]={account,data:d,passwordHash:await hash(password,account.salt)};localStorage.setItem(DB,JSON.stringify(users));user={...account,id:email};db=d;localStorage.setItem(SESSION,JSON.stringify({email}));render()}
        else{const record=allUsers()[email];if(!record||!record.account?.salt||await hash(password,record.account.salt)!==record.passwordHash)throw Error('Email or password is incorrect.');user={...record.account,id:email};db=record.data;localStorage.setItem(SESSION,JSON.stringify({email}));render()}
      }
    }catch(err){authPage(mode,err.message||'Unable to continue. Please try again.')}
  }
}
async function startStudent(authUser,explicitSignIn=false){
  user={id:authUser.id,email:authUser.email,name:authUser.user_metadata?.full_name||authUser.email?.split('@')[0]||'Student',last_sign_in_at:authUser.last_sign_in_at};
  const existingDevice=await supabaseClient.from('student_devices').select('revoked_at').eq('device_id',deviceId).maybeSingle();
  if(existingDevice.error)throw existingDevice.error;
  if(existingDevice.data?.revoked_at&&!explicitSignIn){await supabaseClient.auth.signOut({scope:'local'});throw Error('This device session was revoked. Sign in again to start a new session.')}
  const {data,error}=await supabaseClient.from('student_records').select('payload,version').eq('user_id',user.id).maybeSingle();
  if(error)throw error;
  if(data){db=data.payload;cloudVersion=data.version}
  else{const previous=allUsers()[user.email]?.data;db=previous||fresh();db.profile.name=db.profile.name||user.name;cloudVersion=0;await persist()}
  db.profile={...fresh().profile,...db.profile};db.courses||=[];db.tasks||=[];db.deadlines||=[];db.attendance||=[];db.history||=[];db.academicBaseline??=null;
  await registerDevice();subscribeCloud();page='Overview';render();startReminders();
}
async function registerDevice(){
  const label=`${navigator.userAgentData?.platform||navigator.platform||'Browser'} · ${deviceId.slice(0,6)}`;
  const {error}=await supabaseClient.from('student_devices').upsert({device_id:deviceId,user_id:user.id,label,last_active_at:new Date().toISOString(),revoked_at:null});if(error)throw error;
  clearInterval(window.studenthubHeartbeat);window.studenthubHeartbeat=setInterval(async()=>{const result=await supabaseClient.from('student_devices').select('revoked_at').eq('device_id',deviceId).maybeSingle();if(result.data?.revoked_at){await signOut(false);return}await supabaseClient.from('student_devices').update({last_active_at:new Date().toISOString()}).eq('device_id',deviceId)},60000);
}
function subscribeCloud(){
  if(cloudChannel)supabaseClient.removeChannel(cloudChannel);
  cloudChannel=supabaseClient.channel(`studenthub:${user.id}`).on('postgres_changes',{event:'UPDATE',schema:'public',table:'student_records',filter:`user_id=eq.${user.id}`},event=>{const row=event.new;if(row.version>cloudVersion){db=row.payload;cloudVersion=row.version;render();showToast('Your records synced from another device.')}}).on('postgres_changes',{event:'UPDATE',schema:'public',table:'student_devices',filter:`user_id=eq.${user.id}`},event=>{if(event.new.device_id===deviceId&&event.new.revoked_at)signOut(false)}).subscribe();
}
async function signOut(allDevices=false){
  if(supabaseClient&&user?.id){if(allDevices){await supabaseClient.from('student_devices').update({revoked_at:new Date().toISOString()}).eq('user_id',user.id);const {error}=await supabaseClient.auth.signOut({scope:'global'});if(error)showToast(error.message)}else{await supabaseClient.from('student_devices').delete().eq('device_id',deviceId);await supabaseClient.auth.signOut({scope:'local'})}if(cloudChannel)supabaseClient.removeChannel(cloudChannel)}
  localStorage.removeItem(SESSION);clearInterval(window.studenthubHeartbeat);user=db=null;authPage('login',allDevices?'Signed out of all active sessions.':'Signed out of this device.')
}
function boot(){
  if(!supabaseClient){if(session()){render();startReminders()}else authPage();return}
  supabaseClient.auth.getSession().then(({data})=>data.session?startStudent(data.session.user).catch(e=>authPage('login',e.message)):authPage());
  supabaseClient.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY')authPage('update-password');else if(event==='SIGNED_OUT'){user=db=null;authPage()}else if(event==='SIGNED_IN'&&!user&&session)setTimeout(()=>startStudent(session.user).catch(e=>authPage('login',e.message)),0)})
}
function calc(){
  const courses=db.courses.filter(c=>c.grade!==''&&c.grade!==null&&c.grade!==undefined&&Number.isFinite(Number(c.grade))&&c.semester===db.profile.semester);
  const credits=courses.reduce((s,c)=>s+Number(c.credits||0),0);
  const points=courses.reduce((s,c)=>s+Number(c.grade)*Number(c.credits||0),0);
  return {
    gpa:credits?points/credits:0,
    credits,
    courses:courses.length,
    allCredits:db.courses.filter(c=>c.semester===db.profile.semester).reduce((s,c)=>s+Number(c.credits||0),0)
  }
}
function gradeLabel(g){
  return db.profile.scale==='4.0'?num(g):`${num(g,0)}%`
}
function gpa(courses){
  const cs=courses.filter(c=>c.grade!==''&&c.grade!==undefined);
  const credits=cs.reduce((s,c)=>s+Number(c.credits),0);
  return credits?cs.reduce((s,c)=>s+Number(c.grade)*Number(c.credits),0)/credits:0
}
function historyAfterBaseline(){
  const history=db.history||[],baseline=db.academicBaseline;
  if(!baseline)return history;
  const cutoff=semesterNames().indexOf(baseline.throughSemester);
  if(cutoff<0)return history;
  return history.filter(record=>{
    const index=semesterNames().indexOf(record.name);
    return index<0||index>cutoff
  })
}
function cumulativeSummary(){
  const history=historyAfterBaseline(),baseline=db.academicBaseline,current=calc();
  let points=0,credits=0;
  if(baseline&&Number.isFinite(Number(baseline.gpa))&&Number(baseline.credits)>0){
    points+=Number(baseline.gpa)*Number(baseline.credits);
    credits+=Number(baseline.credits)
  }
  for(const record of history){
    points+=Number(record.gpa)*Number(record.credits);
    credits+=Number(record.credits)
  }
  if(current.courses&&!history.some(record=>record.name===db.profile.semester)){
    points+=current.gpa*current.credits;
    credits+=current.credits
  }
  return {gpa:credits?points/credits:null,credits,history}
}
function dueClass(d){
  if(d.completed)return 'green';
  const days=Math.ceil((new Date(d.due+'T23:59:59')-new Date())/86400000);
  return days<0?'red':days<4?'amber':''
}
function normalizeAcademicLabels(){
  if(!db?.profile)return false;
  const semesterMap={'Semester 1':'L100 First Semester','Semester 2':'L100 Second Semester','Semester 3':'L200 First Semester','Semester 4':'L200 Second Semester','Semester 5':'L300 First Semester','Semester 6':'L300 Second Semester','Semester 7':'L400 First Semester','Semester 8':'L400 Second Semester'};
  const levelMap={'Level 1':'L100','Level 2':'L200','Level 3':'L300','Level 4':'L400'};
  let changed=false;
  if((db._settingsDefaultsVersion||0)<1){
    const scaleDefaults=db.profile.scale==='4.0'
      ?{passMark:1,gpaChampionMark:3.5}
      :{passMark:60,gpaChampionMark:85};
    for(const [key,value] of Object.entries({...scaleDefaults,attendanceBadgeMark:90,creditCollectorMark:15})){
      if(db.profile[key]===null||db.profile[key]===undefined){db.profile[key]=value;changed=true}
    }
    let rules=Array.isArray(db.profile.classifications)?db.profile.classifications:[];
    for(const scale of ['4.0','percentage']){
      if(!rules.some(rule=>rule.scale===scale))rules=rules.concat(defaultClassifications().filter(rule=>rule.scale===scale));
    }
    db.profile.classifications=rules;
    db._settingsDefaultsVersion=1;
    changed=true;
  }
  if((db._settingsDefaultsVersion||0)<2){
    const current4=(db.profile.classifications||[]).filter(rule=>rule.scale==='4.0').map(rule=>rule.label+'|'+Number(rule.min)).sort();
    const previous4=['A|4','B+|3.5','B|3','C+|2.5','C|2','D+|1.5','D|1','F|0'].sort();
    if(current4.length===previous4.length&&current4.every((rule,index)=>rule===previous4[index])){
      db.profile.classifications=(db.profile.classifications||[]).filter(rule=>rule.scale!=='4.0').concat(defaultClassifications().filter(rule=>rule.scale==='4.0'));
    }
    db._settingsDefaultsVersion=2;
    changed=true;
  }
  const rename=(record,key,map)=>{if(record?.[key]&&map[record[key]]){record[key]=map[record[key]];changed=true}};
  rename(db.profile,'semester',semesterMap);
  rename(db.profile,'level',levelMap);
  (db.courses||[]).forEach(course=>{rename(course,'semester',semesterMap);rename(course,'level',levelMap)});
  (db.history||[]).forEach(record=>rename(record,'name',semesterMap));
  return changed;
}
function render(){
  if(!user||!db)return authPage();
  if(normalizeAcademicLabels())persist();
  document.body.classList.toggle('dark',db.theme==='dark');
  const current=calc();
  $('#app').innerHTML=`<div class="shell"><aside class="sidebar"><div class="brand"><span class="brandmark">${icon('book',20)}</span>StudentHub</div><div class="nav-label">WORKSPACE</div><nav class="nav">${PAGES.map((p,i)=>`<button class="${p===page?'active':''}" data-page="${p}">${icon(NAV[i])}<span>${p}</span></button>`).join('')}</nav><div class="sidebar-foot"><button data-page="Settings">${icon('settings')}<span>Preferences</span></button><button id="logout">${icon('logout')}<span>Log out</span></button></div><div class="user-mini"><div class="avatar">${escapeHTML(abbr(db.profile.name||user.name))}</div><div><strong>${escapeHTML(db.profile.name||user.name)}</strong><small>${escapeHTML(db.profile.institution||'Your workspace')}</small></div></div></aside><main class="main"><header class="topbar"><div class="mobile-top"><span class="brandmark">${icon('book',17)}</span>StudentHub</div><div class="crumb">Workspace <span style="color:var(--line);padding:0 8px">/</span> ${page}</div><div class="top-actions"><button class="icon-btn" id="theme" aria-label="Toggle theme">${icon(db.theme==='dark'?'sun':'moon')}</button><button class="icon-btn" data-page="Settings" aria-label="Settings">${icon('settings')}</button></div></header><section id="content"></section></main></div>`;
  $$('[data-page]').forEach(b=>b.onclick=()=>{
    page=b.dataset.page;
    render()
  });
  $('#logout').onclick=()=>signOut(false);
  $('#theme').onclick=()=>{
    db.theme=db.theme==='dark'?'light':'dark';
    persist();
    render()
  };
  const c=$('#content');
  if(page==='Overview')overview(c,current);
  if(page==='Courses')coursesPage(c);
  if(page==='Tasks')tasksPage(c);
  if(page==='Deadlines')deadlinesPage(c);
  if(page==='GPA planner')plannerPage(c);
  if(page==='Progress')progressPage(c,current);
  if(page==='Student Wrapped')wrappedPage(c);
  if(page==='Help')helpPage(c);
  if(page==='Settings')settingsPage(c)
}
function head(title,sub,button=''){
  return `<div class="page-head"><div><p class="eyebrow">${escapeHTML(db.profile.semester||'ACADEMIC OVERVIEW')}</p><h1>${title}</h1><p class="subhead">${sub}</p></div>${button}</div>`
}
function button(label,action,iconName='plus',cl='btn-primary'){
  return `<button class="btn ${cl}" data-action="${action}">${icon(iconName)}${label}</button>`
}
function overview(el,x){
  const upcoming=db.deadlines
    .filter(d=>!d.completed)
    .sort((a,b)=>a.due.localeCompare(b.due))
    .slice(0,4);
  const att=db.courses
    .map(c=>{
      const records=db.attendance.filter(v=>v.courseId===c.id);
      const pct=records.length?100*records.filter(v=>v.present).length/records.length:null;
      return {c,pct}
    })
    .filter(item=>item.pct!==null)
    .sort((a,b)=>a.pct-b.pct)
    .slice(0,4);
  const avg=att.length?att.reduce((sum,item)=>sum+item.pct,0)/att.length:0;
  const cumulative=cumulativeSummary();
  const currentCourses=db.courses.filter(c=>c.semester===db.profile.semester);
  const gradedCurrent=currentCourses.filter(c=>c.grade!==''&&Number.isFinite(Number(c.grade)));
  const averageGrade=gradedCurrent.length
    ?gradedCurrent.reduce((sum,c)=>sum+Number(c.grade),0)/gradedCurrent.length
    :null;
  const maxGrade=db.profile.scale==='4.0'?4:100;
  const gpaRatio=x.courses?Math.max(0,Math.min(1,Number(x.gpa)/maxGrade)):0;
  const gpaCircumference=2*Math.PI*48;
  const currentDeadlines=db.deadlines.filter(d=>!d.completed);
  const overdue=currentDeadlines.filter(d=>d.due&&d.due<today()).length;
  const courseMarkup=currentCourses.slice(0,5).map(c=>{
    const gradeEntered=c.grade!==''&&Number.isFinite(Number(c.grade));
    const gradePercent=gradeEntered?Math.max(0,Math.min(100,Number(c.grade)/maxGrade*100)):0;
    const records=db.attendance.filter(record=>record.courseId===c.id);
    const attendance=records.length?100*records.filter(record=>record.present).length/records.length:null;
    return `<details class="course-accordion">
      <summary class="course-summary">
        <span class="course-dot">${escapeHTML(abbr(c.code))}</span>
        <span class="list-info"><strong>${escapeHTML(c.name)}</strong><small>${escapeHTML(c.code)} · ${formatCredits(c.credits)} credits</small></span>
        <span class="course-summary-grade">${gradeEntered?gradeLabel(c.grade):'—'}<small>${gradeEntered?'grade':'not graded'}</small></span>
        <span class="course-chevron" aria-hidden="true">⌄</span>
      </summary>
      <div class="course-details">
        <div class="course-detail-grid">
          <div><span>Semester</span><strong>${escapeHTML(c.semester)}</strong></div>
          <div><span>Level</span><strong>${escapeHTML(c.level||db.profile.level||'Level not set')}</strong></div>
          <div><span>Attendance</span><strong>${attendance===null?'Not logged':num(attendance,0)+'%'}</strong></div>
        </div>
        <div class="course-grade-progress" role="progressbar" aria-label="${escapeHTML(c.code)} grade progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${gradePercent}">
          <span style="width:${gradePercent}%"></span>
        </div>
        <div class="course-detail-actions">
          <button class="btn btn-secondary btn-sm" data-edit-course="${c.id}">${icon('edit',13)} Edit course</button>
          <button class="btn btn-quiet btn-sm" data-course-att="${c.id}">${icon('checkcircle',13)} Log attendance</button>
        </div>
      </div>
    </details>`
  }).join('');
  const fabMarkup=`<div class="dashboard-fabs" role="group" aria-label="Quick add">
    <button class="fab fab-primary" type="button" data-fab="course" aria-label="Add course" title="Add course">${icon('plus',19)}<span>Add course</span></button>
    <button class="fab" type="button" data-fab="task" aria-label="Add task" title="Add task">${icon('checkcircle',18)}<span>Add task</span></button>
  </div>`;
  el.innerHTML=head(
    `Good ${new Date().getHours()<12?'morning':new Date().getHours()<18?'afternoon':'evening'}, ${escapeHTML((db.profile.name||user.name).split(' ')[0])}`,
    `${escapeHTML(db.profile.program||'Your academic overview')}${db.profile.institution?' · '+escapeHTML(db.profile.institution):''}`
  )+taskTopCard()+semesterSummary()+`
    <section class="gpa-hero" aria-label="Semester GPA summary">
      <div class="gpa-hero-copy">
        <p class="eyebrow">${escapeHTML(db.profile.semester||'CURRENT SEMESTER')}</p>
        <h2>Academic snapshot</h2>
        <p class="gpa-hero-caption">Your progress, calculated from recorded grades and credits.</p>
        <div class="gpa-hero-values">
          <div><span>Semester GPA</span><strong>${x.courses?num(x.gpa):'—'}</strong><small>${x.courses} graded course${x.courses===1?'':'s'}</small></div>
          <div class="gpa-value-divider" aria-hidden="true"></div>
          <div><span>Cumulative GPA</span><strong>${cumulative.credits?num(cumulative.gpa):'—'}</strong><small>${formatCredits(cumulative.credits)} credits counted</small></div>
        </div>
        <div class="gpa-hero-class">${x.courses?escapeHTML(classificationFor(x.gpa)):'Add grades to see your classification'}</div>
      </div>
      <div class="gpa-hero-orbit" role="img" aria-label="Semester GPA ${x.courses?num(x.gpa):'not available'} out of ${maxGrade}">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="gpa-orbit-track" cx="60" cy="60" r="48"/><circle class="gpa-orbit-value" cx="60" cy="60" r="48" stroke-dasharray="${gpaCircumference}" stroke-dashoffset="${gpaCircumference*(1-gpaRatio)}"/></svg>
        <div><strong>${x.courses?num(x.gpa):'—'}</strong><span>of ${maxGrade}</span></div>
      </div>
      <div class="gpa-hero-glint" aria-hidden="true"></div>
    </section>
    <div class="grid stats">
      <article class="card stat"><div class="stat-top"><span class="stat-label">Credits this semester</span><span class="stat-icon">${icon('book')}</span></div><div class="stat-value">${num(x.allCredits,0)}</div><div class="stat-foot">${currentCourses.length} course${currentCourses.length===1?'':'s'} enrolled</div></article>
      <article class="card stat"><div class="stat-top"><span class="stat-label">Average course grade</span><span class="stat-icon">${icon('chart')}</span></div><div class="stat-value">${averageGrade===null?'—':gradeLabel(averageGrade)}</div><div class="stat-foot">Across graded courses this semester</div></article>
      <article class="card stat"><div class="stat-top"><span class="stat-label">Upcoming deadlines</span><span class="stat-icon">${icon('calendar')}</span></div><div class="stat-value">${currentDeadlines.length}</div><div class="stat-foot">${overdue} overdue</div></article>
    </div>
    <div class="grid dashboard-grid">
      <article class="card performance-card"><div class="card-head"><div><h3>GPA progression</h3><p>Your academic history by semester</p></div><span class="legend"><span>GPA</span></span></div><div class="chart-wrap">${lineChart()}</div></article>
      <article class="card attendance-card"><div class="card-head"><div><h3>Attendance</h3><p>${att.length?'Across courses with attendance logged':'Attendance snapshot'}</p></div><span class="badge ${avg<Number(db.profile.warning)?'amber':'green'}">${att.length?(avg<Number(db.profile.warning)?'Attention':'On track'):'No data yet'}</span></div><div class="progress-ring"><svg width="128" height="128" viewBox="0 0 128 128" aria-hidden="true"><circle class="ring-bg" cx="64" cy="64" r="51"/><circle class="ring-fg" cx="64" cy="64" r="51" stroke-dasharray="320.4" stroke-dashoffset="${320.4*(1-avg/100)}"/></svg><div class="ring-center"><strong>${att.length?num(avg,0)+'%':'—'}</strong><small>attendance</small></div></div><div class="attendance-list">${att.length?att.map(item=>`<div class="attendance-row"><b>${escapeHTML(item.c.code)}</b><span>${num(item.pct,0)}%</span><div class="mini-bar"><i style="width:${item.pct}%;background:${item.pct<db.profile.warning?'var(--amber)':'var(--primary)'}"></i></div></div>`).join(''):`<p class="help-text attendance-empty">Log classes in Courses to see attendance.</p>`}</div></article>
    </div>
    <div class="grid lower-grid">
      <article class="card course-dashboard-card"><div class="card-head"><div><h3>Current courses</h3><p>Expand a course for grades and attendance</p></div>${button('Manage','courses','book','btn-quiet btn-sm')}</div>
        <div class="course-accordion-list">${courseMarkup||`<div class="empty">${icon('book')}<strong>No courses this semester</strong>Add courses to see your academic progress here.</div>`}</div>
      </article>
      <article class="card deadlines-card"><div class="card-head"><div><h3>Coming up</h3><p>Assignments and exams on your calendar</p></div>${button('View all','deadlines','calendar','btn-quiet btn-sm')}</div><div class="list">${upcoming.length?upcoming.map(d=>`<div class="list-row"><div class="course-dot">${icon(d.type==='Exam'?'file':'calendar',15)}</div><div class="list-info"><strong>${escapeHTML(d.title)}</strong><small>${escapeHTML(courseName(d.courseId))} · ${dateFmt(d.due)}</small></div><span class="badge ${dueClass(d)}">${d.due<today()?'Overdue':d.due===today()?'Today':dateFmt(d.due)}</span></div>`).join(''):`<div class="empty">${icon('checkcircle')}<strong>Nothing due</strong>Your upcoming deadlines will appear here.</div>`}</div></article>
    </div>${fabMarkup}`;
  $$('[data-action]',el).forEach(b=>b.onclick=()=>{
    if(b.dataset.action==='add-task'){taskModal();return}
    page=b.dataset.action==='courses'?'Courses':'Deadlines';
    render()
  });
  $$('[data-fab="course"]',el).forEach(b=>b.onclick=()=>courseModal());
  $$('[data-fab="task"]',el).forEach(b=>b.onclick=()=>taskModal());
  $$('[data-edit-course]',el).forEach(b=>b.onclick=()=>courseModal(db.courses.find(c=>c.id===b.dataset.editCourse)));
  $$('[data-course-att]',el).forEach(b=>b.onclick=()=>attendanceModal(b.dataset.courseAtt));
  $$('[data-page]',el).forEach(b=>b.onclick=()=>{page=b.dataset.page;render()});
  $$('[data-task-done]',el).forEach(b=>b.onchange=()=>{
    const task=db.tasks.find(item=>item.id===b.dataset.taskDone);
    task.completed=b.checked;
    task.status=task.completed?'Completed':'To do';
    task.completedAt=task.completed?today():'';
    persist();
    overview(el,calc())
  });
  $$('[data-task-edit]',el).forEach(b=>b.onclick=()=>taskModal(db.tasks.find(task=>task.id===b.dataset.taskEdit)))
}
function lineChart(){
  let hist=[...historyAfterBaseline()];
  const x=calc();
  if(x.courses&&!hist.some(h=>h.name===db.profile.semester))hist.push({
    name:db.profile.semester||'Current',gpa:x.gpa
  });
  if(!hist.length)return `<div class="empty">${icon('chart')}<strong>Your GPA history starts here</strong>Save this semester’s results to see your progress.</div>`;
  const values=hist.slice(-8),
  W=620,
  H=200,
  L=35,
  R=12,
  T=12,
  B=28,
  max=db.profile.scale==='4.0'?4:100,
  points=values.map((d,i)=>({
    x:L+i*(W-L-R)/Math.max(values.length-1,1),y:T+(H-T-B)*(1-Number(d.gpa)/max)
  })),
  path=points.map((p,i)=>`${i?'L':'M'}${p.x},${p.y}`).join(' '),
  fill=`${path} L${points.at(-1).x},${H-B} L${points[0].x},${H-B} Z`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="GPA history chart"><defs><linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3d61d9" stop-opacity=".2"/><stop offset="1" stop-color="#3d61d9" stop-opacity="0"/></linearGradient></defs>${[0,.25,.5,.75,1].map(v=>`<line class="chart-grid" x1="${L}" x2="${W-R}" y1="${T+v*(H-T-B)}" y2="${T+v*(H-T-B)}"/><text class="chart-label" x="0" y="${T+v*(H-T-B)+3}">${num(max*(1-v),0)}</text>`).join('')}<path class="chart-fill" d="${fill}"/><path class="chart-line" pathLength="1" d="${path}"/>${points.map((p,i)=>`<circle class="chart-dot" cx="${p.x}" cy="${p.y}" r="4"><title>${escapeHTML(values[i].name)}: ${num(values[i].gpa)}</title></circle><text class="chart-label" text-anchor="middle" x="${p.x}" y="${H-5}">${escapeHTML(values[i].name.slice(0,11))}</text>`).join('')}</svg>`
}
function courseName(id){
  return db.courses.find(c=>c.id===id)?.code||'No course'
}
function openModal(title,body,onSave,submit='Save'){
  modal=document.createElement('div');
  modal.className='modal-backdrop';
  modal.innerHTML=`<section class="modal"><header class="modal-head"><h2>${title}</h2><button class="modal-x" aria-label="Close">×</button></header><form class="modal-body" id="modalForm">${body}<div class="modal-actions"><button type="button" class="btn btn-secondary" id="cancelModal">Cancel</button><button class="btn btn-primary" type="submit">${submit}</button></div></form></section>`;
  document.body.appendChild(modal);
  const currentModal=modal;
  const close=()=>{
    if(!currentModal.isConnected)return;
    if(modal===currentModal)modal=null;
    currentModal.classList.add('is-closing');
    const closeDelay=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:180;
    window.setTimeout(()=>currentModal.remove(),closeDelay)
  };
  $('.modal-x',currentModal).onclick=close;
  $('#cancelModal',currentModal).onclick=close;
  currentModal.onclick=e=>{
    if(e.target===currentModal)close()
  };
  $('#modalForm',currentModal).onsubmit=async e=>{
    e.preventDefault();
    const btn=$('button[type=submit]',e.currentTarget);
    btn.disabled=true;
    btn.textContent='Saving…';
    try{
      await onSave(new FormData(e.currentTarget));
      close()
    }
    catch(err){
      showToast(err.message||'Unable to save.');
      btn.disabled=false;
      btn.textContent=submit
    }
  }
}
function courseFields(c={
}){
  return `<div class="form-grid"><div class="form-group"><label>Course code</label><input class="field" name="code" required maxlength="20" value="${escapeHTML(c.code||'')}" placeholder="CS 204"></div><div class="form-group"><label>Course name</label><input class="field" name="name" required maxlength="80" value="${escapeHTML(c.name||'')}" placeholder="Data Structures"></div><div class="form-group"><label>Credit hours</label><input class="field" name="credits" type="number" min="0.5" max="30" step="0.5" required value="${c.credits||3}"></div><div class="form-group"><label>Grade (${db.profile.scale==='4.0'?'0–4.0':'0–100'})</label><input class="field" name="grade" type="number" min="0" max="${db.profile.scale==='4.0'?4:100}" step="${db.profile.scale==='4.0'?'.01':'1'}" value="${c.grade??''}" placeholder="Not graded"></div><div class="form-group"><label>Semester</label><select class="field" name="semester" required>${semesterOptions(c.semester||db.profile.semester)}</select></div><div class="form-group"><label>Course level</label><select class="field" name="level">${levelOptions(c.level||db.profile.level||'L100')}</select></div></div>`
}
function coursesPage(el){
  const q=courseFilter.toLowerCase(),
  cs=db.courses.filter(c=>`${c.code} ${c.name}`.toLowerCase().includes(q));
  el.innerHTML=head('Courses','Manage your courses, credit hours, grades and attendance.',button('Add course','add-course'))+`<div class="card section-card"><div class="toolbar"><div class="toolbar-left"><input class="field search" id="courseSearch" placeholder="Search courses…" value="${escapeHTML(courseFilter)}">${db.courses.length?`<span class="semester-pill">${db.courses.length} total</span>`:''}</div><div class="toolbar-right"><span class="help-text">Grades update GPA automatically</span></div></div><div class="table-wrap"><table><thead><tr><th>Course</th><th>Semester</th><th>Credits</th><th>Grade</th><th>Attendance</th><th>Actions</th></tr></thead><tbody>${cs.map(c=>{const a=db.attendance.filter(v=>v.courseId===c.id),pct=a.length?100*a.filter(v=>v.present).length/a.length:null;return `<tr><td><strong>${escapeHTML(c.code)}</strong><div class="help-text">${escapeHTML(c.name)}</div><span class="level-tag">${escapeHTML(c.level||'Level not set')}</span></td><td>${escapeHTML(c.semester)}</td><td>${formatCredits(c.credits)}</td><td>${c.grade!==''?gradeLabel(c.grade):'<span class="help-text">Not graded</span>'}</td><td>${pct===null?'—':`<span class="badge ${pct<db.profile.warning?'amber':'green'}">${num(pct,0)}%</span>`}</td><td><div class="actions"><button class="btn btn-secondary btn-sm" data-course-att="${c.id}" title="Log attendance">${icon('checkcircle',13)}</button><button class="btn btn-secondary btn-sm" data-edit-course="${c.id}" title="Edit">${icon('edit',13)}</button><button class="btn btn-danger btn-sm" data-delete-course="${c.id}" title="Delete">${icon('trash',13)}</button></div></td></tr>`}).join('')||`<tr><td colspan="6"><div class="empty">${icon('book')}<strong>${db.courses.length?'No matching courses':'Your semester starts here'}</strong>${db.courses.length?'Try a different search.':'Add a course and enter grades to start calculating your GPA.'}</div></td></tr>`}</tbody></table></div></div>`;
  $('#courseSearch').oninput=e=>{
    courseFilter=e.target.value;
    coursesPage(el);
    $('#courseSearch').focus();
    $('#courseSearch').setSelectionRange(courseFilter.length,courseFilter.length)
  };
  $$('[data-action]',el).forEach(b=>b.onclick=()=>courseModal());
  $$('[data-edit-course]',el).forEach(b=>b.onclick=()=>courseModal(db.courses.find(c=>c.id===b.dataset.editCourse)));
  $$('[data-delete-course]',el).forEach(b=>b.onclick=()=>{
    const c=db.courses.find(x=>x.id===b.dataset.deleteCourse);
    if(confirm(`Delete ${c.code}? Related deadlines and attendance entries will also be removed.`)){
      db.courses=db.courses.filter(x=>x.id!==c.id);
      db.attendance=db.attendance.filter(x=>x.courseId!==c.id);
      db.deadlines=db.deadlines.filter(x=>x.courseId!==c.id);
      persist();
      coursesPage(el);
      showToast('Course deleted.')
    }
  });
  $$('[data-course-att]',el).forEach(b=>b.onclick=()=>attendanceModal(b.dataset.courseAtt))
}
function courseModal(c){
  openModal(c?'Edit course':'Add a course',courseFields(c),f=>{
    const code=f.get('code').trim().toUpperCase();
    if(db.courses.some(x=>x.code===code&&x.id!==c?.id))throw Error('That course code already exists.');
    const values={
      code,name:f.get('name').trim(),credits:Number(f.get('credits')),grade:f.get('grade')===''?'':Number(f.get('grade')),semester:f.get('semester').trim(),level:f.get('level').trim()
    };
    if(c)Object.assign(c,values);
    else db.courses.push({
      id:uid(),...values
    });
    persist();
    page='Courses';
    render();
    showToast(c?'Course updated.':'Course added.')
  })
}
function attendanceModal(id){
  const c=db.courses.find(x=>x.id===id),records=db.attendance.filter(a=>a.courseId===id),limit=Number(db.profile.sessionsPerSemester||12),pct=records.length?100*records.filter(a=>a.present).length/records.length:null;if(records.length>=limit){showToast(`All ${limit} attendance sessions are recorded for this course.`);return}
  openModal(`Log attendance · ${escapeHTML(c.code)}`,`<div class="form-grid"><div class="form-group full"><label>Session (${records.length}/${limit} recorded)</label><select class="field" name="session">${Array.from({length:limit},(_,i)=>i+1).map(n=>`<option value="${n}" ${records.some(a=>Number(a.session)===n)?'disabled':''}>Session ${n}${records.some(a=>Number(a.session)===n)?' · already recorded':''}</option>`).join('')}</select></div><div class="form-group full"><label>Class date</label><input class="field" name="date" type="date" value="${today()}" required max="${today()}"></div><div class="form-group full"><label>Attendance</label><select name="present" class="field"><option value="true">Present</option><option value="false">Absent</option></select></div><div class="help-text full">${records.length?`${records.filter(a=>a.present).length} attended · ${records.filter(a=>!a.present).length} missed · ${records.length} of ${limit} sessions recorded · ${num(pct,0)}% of logged sessions`:'No previous sessions logged.'}</div></div>`,f=>{
    const date=f.get('date'),session=Number(f.get('session'));
    if(db.attendance.some(a=>a.courseId===id&&Number(a.session)===session))throw Error('That attendance session is already recorded.');
    db.attendance.push({id:uid(),courseId:id,session,date,present:f.get('present')==='true'});
    persist();
    render();
    showToast('Attendance saved.')
  },'Log class')
}
function deadlineFields(d={
}){
  return `<div class="form-grid"><div class="form-group full"><label>Title</label><input class="field" name="title" required maxlength="100" value="${escapeHTML(d.title||'')}" placeholder="Research paper"></div><div class="form-group"><label>Type</label><select class="field" name="type"><option ${d.type==='Assignment'||!d.type?'selected':''}>Assignment</option><option ${d.type==='Exam'?'selected':''}>Exam</option><option ${d.type==='Project'?'selected':''}>Project</option><option ${d.type==='Other'?'selected':''}>Other</option></select></div><div class="form-group"><label>Course</label><select class="field" name="courseId"><option value="">No course</option>${db.courses.map(c=>`<option value="${c.id}" ${d.courseId===c.id?'selected':''}>${escapeHTML(c.code)} · ${escapeHTML(c.name)}</option>`).join('')}</select></div><div class="form-group"><label>Due date</label><input class="field" name="due" type="date" value="${d.due||today()}" required></div><div class="form-group"><label>Reminder</label><select class="field" name="reminderHours"><option value="0" ${Number(d.reminderHours)===0?'selected':''}>Off</option><option value="1" ${Number(d.reminderHours)===1?'selected':''}>1 hour before</option><option value="24" ${Number(d.reminderHours??24)===24?'selected':''}>1 day before</option><option value="72" ${Number(d.reminderHours)===72?'selected':''}>3 days before</option></select></div><div class="form-group"><label>Status</label><select class="field" name="completed"><option value="false" ${!d.completed?'selected':''}>To do</option><option value="true" ${d.completed?'selected':''}>Completed</option></select></div></div>`
}
function deadlinesPage(el){
  let ds=[...db.deadlines].sort((a,b)=>a.due.localeCompare(b.due));
  if(deadlineFilter!=='All')ds=ds.filter(d=>deadlineFilter==='Completed'?d.completed:deadlineFilter==='Overdue'?!d.completed&&d.due<today():!d.completed&&d.due>=today());
  el.innerHTML=head('Deadlines','Assignments and examinations, organized around your due dates.',button('Add deadline','add-deadline','plus')+button('Enable reminders','enable-reminders','bell','btn-secondary'))+`<div class="card section-card"><div class="toolbar"><div class="filters">${['All','Upcoming','Overdue','Completed'].map(f=>`<button class="filter-btn ${deadlineFilter===f?'active':''}" data-filter="${f}">${f}${f==='All'?` (${db.deadlines.length})`:''}</button>`).join('')}</div><span class="help-text">${ds.length} item${ds.length===1?'':'s'}</span></div><div class="table-wrap"><table><thead><tr><th>Deadline</th><th>Type</th><th>Course</th><th>Due date</th><th>Status</th><th>Actions</th></tr></thead><tbody>${ds.map(d=>`<tr><td><strong>${escapeHTML(d.title)}</strong></td><td>${d.type}</td><td>${escapeHTML(courseName(d.courseId))}</td><td>${dateFmt(d.due)}${d.due<today()&&!d.completed?`<div class="help-text" style="color:var(--red)">Past due</div>`:''}</td><td><button class="badge ${d.completed?'green':dueClass(d)}" data-toggle-deadline="${d.id}" style="border:0;cursor:pointer">${d.completed?'Completed':'To do'}</button></td><td><div class="actions"><button class="btn btn-secondary btn-sm" data-edit-deadline="${d.id}">${icon('edit',13)}</button><button class="btn btn-danger btn-sm" data-delete-deadline="${d.id}">${icon('trash',13)}</button></div></td></tr>`).join('')||`<tr><td colspan="6"><div class="empty">${icon('calendar')}<strong>No deadlines here</strong>Add assignments and examinations to keep due dates in view.</div></td></tr>`}</tbody></table></div></div>`;
  $$('[data-filter]',el).forEach(b=>b.onclick=()=>{
    deadlineFilter=b.dataset.filter;
    deadlinesPage(el)
  });
  $$('[data-action]',el).forEach(b=>b.onclick=()=>b.dataset.action==='enable-reminders'?requestReminderPermission():deadlineModal());
  $$('[data-toggle-deadline]',el).forEach(b=>b.onclick=()=>{
    const d=db.deadlines.find(x=>x.id===b.dataset.toggleDeadline);
    d.completed=!d.completed;
    persist();
    deadlinesPage(el);
    showToast(d.completed?'Marked completed.':'Moved back to to do.')
  });
  $$('[data-edit-deadline]',el).forEach(b=>b.onclick=()=>deadlineModal(db.deadlines.find(d=>d.id===b.dataset.editDeadline)));
  $$('[data-delete-deadline]',el).forEach(b=>b.onclick=()=>{
    const d=db.deadlines.find(x=>x.id===b.dataset.deleteDeadline);
    if(confirm(`Delete “${d.title}”?`)){
      db.deadlines=db.deadlines.filter(x=>x.id!==d.id);
      persist();
      deadlinesPage(el);
      showToast('Deadline deleted.')
    }
  })
}
function deadlineModal(d){
  openModal(d?'Edit deadline':'Add a deadline',deadlineFields(d),f=>{
    const v={
      title:f.get('title').trim(),type:f.get('type'),courseId:f.get('courseId'),due:f.get('due'),completed:f.get('completed')==='true',reminderHours:Number(f.get('reminderHours')||0)
    };
    if(d)Object.assign(d,v);
    else db.deadlines.push({
      id:uid(),...v
    });
    persist();
    page='Deadlines';
    render();
    showToast(d?'Deadline updated.':'Deadline added.')
  })
}
function currentCumulativeGPA(){
  return cumulativeSummary().gpa
}
function plannerGradeBands(scale){
  const defaults=scale==='4.0'
    ?[{label:'A',min:4},{label:'B+',min:3.5},{label:'B',min:3},{label:'C+',min:2.5},{label:'C',min:2},{label:'D+',min:1.5},{label:'D',min:1},{label:'F',min:0}]
    :[{label:'A',min:90},{label:'B+',min:85},{label:'B',min:80},{label:'C+',min:75},{label:'C',min:70},{label:'D+',min:65},{label:'D',min:60},{label:'F',min:0}];
  const configured=(db.profile.classifications||[]).filter(item=>item.scale===scale);
  return defaults.map(item=>{
    const match=configured.find(rule=>rule.label.trim().toUpperCase()===item.label);
    return match?{label:item.label,min:Number(match.min)}:item;
  }).sort((a,b)=>b.min-a.min);
}
function plannerGradeGuidance(target,scale){
  const bands=plannerGradeBands(scale);
  const exact=bands.find(item=>Math.abs(item.min-target)<0.005);
  const value=num(target,scale==='4.0'?2:0);
  const unit=scale==='4.0'?' GPA points.':'%.';
  if(exact)return {title:exact.label+' average',detail:'Keep your credit-weighted course average at '+value+unit+' That matches the '+exact.label+' grade.'};
  if(target<=0)return {title:'Any grade',detail:'A target of zero is met by every grade on this scale.'};
  const lower=bands.find(item=>item.min<target);
  const upper=[...bands].reverse().find(item=>item.min>target);
  if(!lower)return {title:bands[0].label+' average',detail:'Keep your credit-weighted average at '+value+(scale==='4.0'?' points or higher.':'% or higher.')};
  if(!upper)return {title:bands.at(-1).label+' average or higher',detail:'Your target is at the bottom of the selected grading scale.'};
  return {title:lower.label+'–'+upper.label+' average',detail:'Aim for a mix of '+lower.label+' and '+upper.label+' grades. Keep your credit-weighted average at '+value+(scale==='4.0'?' points or higher.':'% or higher.')};
}
function plannerPage(el){
  const scale=db.profile.scale;
  const max=scale==='4.0'?4:100;
  const target=Number(db._planner?.target??(scale==='4.0'?3.5:85));
  const current=currentCumulativeGPA();
  const guidance=plannerGradeGuidance(target,scale);
  const precision=scale==='4.0'?2:0;
  const metric=scale==='4.0'?'cumulative GPA':'cumulative average score';
  let status='Enter grades in Courses or save semester results to see your current '+metric+'.';
  if(current!==null){
    if(Math.abs(current-target)<0.005)status='Your current '+metric+' of '+num(current,precision)+(scale==='4.0'?' matches':'% matches')+' your target.';
    else if(current>target)status='Your current '+metric+' of '+num(current,precision)+(scale==='4.0'?' is above':'% is above')+' your target.';
    else status='Your current '+metric+' is '+num(current,precision)+(scale==='4.0'?'.':'%.')+' Use the grade guide to plan toward your target of '+num(target,precision)+(scale==='4.0'?'.':'%.');
  }
  el.innerHTML=head('GPA target planner','Choose a target and see the grades that match it.')+
    '<div class="planner"><article class="card planner-form"><h3 style="font:700 14px Manrope">Set your goal</h3><p class="help-text" style="margin-bottom:18px">Set the GPA or average score you want to maintain.</p><div class="form-grid"><div class="form-group"><label>Target '+(scale==='4.0'?'GPA (0–4.0)':'average score (0–100%)')+'</label><input class="field" id="planTarget" type="number" min="0" max="'+max+'" step="'+(scale==='4.0'?'.01':'1')+'" value="'+target+'"></div><div class="form-group full"><label>Current cumulative '+(scale==='4.0'?'GPA':'average score')+'</label><input class="field" value="'+(current===null?'No grades recorded yet':num(current,precision)+(scale==='4.0'?'':'%'))+'" readonly></div></div><div style="margin-top:17px"><span class="badge">'+(scale==='4.0'?'4.0 GPA scale':'Percentage scale')+'</span></div></article><article class="card planner-results"><p class="eyebrow">GRADE GUIDE</p><h3 style="font:700 14px Manrope;margin-bottom:0">Grades to maintain</h3><div class="grade-equivalent"><span>Required average grade</span><strong>'+escapeHTML(guidance.title)+'</strong><small>'+escapeHTML(guidance.detail)+'</small></div><div class="recommend"><strong>Your progress</strong><div class="recs"><div class="rec">'+escapeHTML(status)+'</div><div class="rec">GPA uses a credit-weighted average, so grades in courses with more credits have more effect.</div></div></div></article></div>';
  $('#planTarget').onchange=()=>{
    const input=$('#planTarget');
    if(!input.reportValidity())return;
    db._planner={...db._planner,target:Number(input.value)};
    persist();
    plannerPage(el);
  };
}
function progressPage(el,x){
  const summary=cumulativeSummary(),history=summary.history,baseline=db.academicBaseline;
  const currentRecord=x.courses&&!history.some(h=>h.name===db.profile.semester)?{id:'current',name:db.profile.semester,gpa:x.gpa,credits:x.credits,current:true}:null;
  const terms=[...history,...(currentRecord?[currentRecord]:[])];
  const best=[...terms].sort((a,b)=>b.gpa-a.gpa)[0];
  const baselineCard=baseline
    ?`<article class="card starting-point-card"><div><p class="eyebrow">STARTING POINT</p><strong>${num(baseline.gpa)} cumulative GPA</strong><p class="help-text">${formatCredits(baseline.credits)} GPA credits through ${escapeHTML(baseline.throughSemester)}. Your CGPA includes this record plus semesters you save after it.</p></div><div class="starting-point-actions"><button class="btn btn-secondary btn-sm" data-action="set-baseline">Edit starting GPA</button><button class="btn btn-danger btn-sm" id="clearAcademicBaseline">Remove</button></div></article>`
    :`<article class="card starting-point-card"><div><p class="eyebrow">ALREADY COMPLETED A SEMESTER?</p><strong>Continue from your existing GPA</strong><p class="help-text">Enter your previous cumulative GPA and total completed credits. Then choose your current semester in Settings, such as L100 Second Semester or L300 First Semester.</p></div><button class="btn btn-secondary btn-sm" data-action="set-baseline">Enter prior GPA</button></article>`;
  const baselineRow=baseline?`<tr><td><strong>Starting CGPA through ${escapeHTML(baseline.throughSemester)}</strong></td><td>${num(baseline.gpa)}</td><td><span class="classification-tag">${escapeHTML(classificationFor(baseline.gpa))}</span></td><td>${formatCredits(baseline.credits)}</td><td>Imported starting point</td><td><button class="btn btn-secondary btn-sm" data-action="set-baseline">Edit</button></td></tr>`:'';
  el.innerHTML=head('Academic progress','Semester snapshots and your cumulative GPA over time.',button(baseline?'Edit prior GPA':'Enter prior GPA','set-baseline','chart','btn-secondary')+button('Save semester','save-semester','check'))+baselineCard+`<div class="grid stats"><article class="card stat"><div class="stat-top"><span class="stat-label">Cumulative GPA</span><span class="stat-icon">${icon('award')}</span></div><div class="stat-value">${summary.gpa===null?'—':num(summary.gpa)}</div><div class="stat-foot">${num(summary.credits,0)} completed credits counted</div></article><article class="card stat"><div class="stat-top"><span class="stat-label">Semesters recorded</span><span class="stat-icon">${icon('calendar')}</span></div><div class="stat-value">${history.length}</div><div class="stat-foot">Current semester ${x.courses?'included above':'not graded yet'}</div></article><article class="card stat"><div class="stat-top"><span class="stat-label">Best semester</span><span class="stat-icon">${icon('chart')}</span></div><div class="stat-value">${best?num(best.gpa):'—'}</div><div class="stat-foot">${escapeHTML(best?.name||'No semester saved')}</div></article><article class="card stat"><div class="stat-top"><span class="stat-label">Credits completed</span><span class="stat-icon">${icon('book')}</span></div><div class="stat-value">${num(summary.credits,0)}</div><div class="stat-foot">Across starting point, saved and current semesters</div></article></div><div class="card section-card"><div class="card-head"><div><h3>Semester history</h3><p>Weighted by completed credit hours</p></div></div><div class="table-wrap"><table><thead><tr><th>Semester</th><th>GPA</th><th>Classification</th><th>Credits</th><th>Recorded</th><th>Actions</th></tr></thead><tbody>${baselineRow}${history.map(h=>`<tr><td><strong>${escapeHTML(h.name)}</strong></td><td>${num(h.gpa)}</td><td><span class="classification-tag">${escapeHTML(classificationFor(h.gpa))}</span></td><td>${formatCredits(h.credits)}</td><td>${dateFmt(h.date)}</td><td><button class="btn btn-danger btn-sm" data-delete-history="${h.id}">${icon('trash',13)} Remove</button></td></tr>`).join('')||(!baseline?`<tr><td colspan="6"><div class="empty">${icon('chart')}<strong>No semesters saved yet</strong>Enter a prior GPA or save this semester to build your history.</div></td></tr>`:'') }</tbody></table></div></div>`;
  $$('[data-action]',el).forEach(b=>b.onclick=()=>{
    if(b.dataset.action==='set-baseline'){
      startingPointModal();
      return
    }
    if(!x.courses){
      showToast('Enter at least one course grade before saving.');
      return
    }
    if(db.history.some(h=>h.name===db.profile.semester)){
      showToast('This semester is already in your history.');
      return
    }
    db.history.push({
      id:uid(),name:db.profile.semester,gpa:x.gpa,credits:x.credits,date:today()
    });
    persist();
    render();
    showToast('Semester saved to your history.')
  });
  $$('[data-delete-history]',el).forEach(b=>b.onclick=()=>{
    const h=db.history.find(x=>x.id===b.dataset.deleteHistory);
    if(confirm(`Remove ${h.name} from semester history?`)){
      db.history=db.history.filter(x=>x.id!==h.id);
      persist();
      progressPage(el,calc());
      showToast('Semester removed.')
    }
  });
  const clearBaseline=$('#clearAcademicBaseline',el);
  if(clearBaseline)clearBaseline.onclick=()=>{
    if(confirm('Remove the imported starting GPA and credits?')){
      db.academicBaseline=null;
      persist();
      progressPage(el,calc());
      showToast('Starting GPA removed.')
    }
  }
}
function startingPointModal(){
  const semesters=semesterNames(),currentIndex=semesters.indexOf(db.profile.semester),prior=semesters.slice(0,Math.max(0,currentIndex));
  if(!prior.length){showToast('Choose a semester after L100 First Semester in Settings before adding prior GPA.');return}
  const baseline=db.academicBaseline||{},max=db.profile.scale==='4.0'?4:100,step=db.profile.scale==='4.0'?'.01':'1';
  const through=prior.includes(baseline.throughSemester)?baseline.throughSemester:prior.at(-1);
  const body=`<p class="help-text">Enter the cumulative GPA from semesters you already completed and the credit hours included in that GPA. StudentHub combines this starting point with your future semester results.</p><div class="form-grid"><div class="form-group"><label>Prior cumulative ${db.profile.scale==='4.0'?'GPA (0–4.0)':'average (0–100%)'}</label><input class="field" name="gpa" type="number" min="0" max="${max}" step="${step}" value="${baseline.gpa??''}" required></div><div class="form-group"><label>Credits counted in that GPA</label><input class="field" name="credits" type="number" min="0.5" max="1000" step="0.5" value="${baseline.credits??''}" required></div><div class="form-group full"><label>Last completed semester</label><select class="field" name="throughSemester" required>${prior.map(value=>`<option value="${escapeHTML(value)}" ${value===through?'selected':''}>${escapeHTML(value)}</option>`).join('')}</select><small class="help-text">Use the credit hours that your transcript CGPA actually counts. Current semester: ${escapeHTML(db.profile.semester)}. Change it in Settings if needed.</small></div></div>`;
  openModal(baseline?'Edit prior academic results':'Enter prior academic results',body,f=>{
    const gpa=Number(f.get('gpa')),credits=Number(f.get('credits')),throughSemester=f.get('throughSemester');
    if(!Number.isFinite(gpa)||gpa<0||gpa>max)throw Error(`Enter a GPA between 0 and ${max}.`);
    if(!Number.isFinite(credits)||credits<=0||credits>1000)throw Error('Completed credits must be greater than zero.');
    if(!prior.includes(throughSemester))throw Error('Select a semester before your current semester.');
    db.academicBaseline={gpa,credits,throughSemester};
    persist();
    render();
    showToast('Starting GPA and completed credits saved.')
  })
}
function classificationText(scale){return (db.profile.classifications||[]).filter(x=>x.scale===scale).sort((a,b)=>b.min-a.min).map(x=>`${x.label}|${x.min}`).join('\n')}
function parseClassification(text,scale){const max=scale==='4.0'?4:100;return text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>{const [label,raw]=line.split('|');const min=Number(raw);if(!label?.trim()||!Number.isFinite(min)||min<0||min>max)throw Error(`Enter each classification as Label|minimum grade (0–${max}).`);return {label:label.trim(),min,scale}})}
function settingsPage(el){
  el.innerHTML=head('Settings','Profile, institutional grading rules, reminders, and account security.')+`<div class="grid settings-grid"><article class="card settings-card"><h3>Student profile</h3><p>4.0 defaults: First Class|4, First Class|3.6, Second Class Upper|3, Second Class Lower|2.5, Third Class|2, Pass|1, Fail|0. Edit to match your institution.</p><form id="profileForm" class="form-grid"><div class="form-group full"><label>Full name</label><input class="field" name="name" required maxlength="70" value="${escapeHTML(db.profile.name||user.name)}"></div><div class="form-group full"><label>Institution</label><input class="field" name="institution" maxlength="100" value="${escapeHTML(db.profile.institution||'')}" placeholder="University or college"></div><div class="form-group"><label>Program</label><input class="field" name="program" maxlength="80" value="${escapeHTML(db.profile.program||'')}" placeholder="Computer science"></div><div class="form-group"><label>Level</label><select class="field" name="level">${levelOptions(db.profile.level||'L100')}</select></div><div class="form-group"><label>Current semester</label><select class="field" name="semester" required>${semesterOptions(db.profile.semester||'L100 First Semester')}</select></div><div class="form-group"><label>Grading scale</label><select class="field" name="scale"><option value="4.0" ${db.profile.scale==='4.0'?'selected':''}>4.0 GPA scale</option><option value="percentage" ${db.profile.scale==='percentage'?'selected':''}>Percentage (0–100)</option></select></div><div class="form-group"><label>Semester start date</label><input class="field" name="semesterStart" type="date" value="${db.profile.semesterStart||''}"></div><div class="form-group"><label>Semester end / vacation</label><input class="field" name="semesterEnd" type="date" value="${db.profile.semesterEnd||''}"></div><div class="form-group"><label>Attendance sessions per semester</label><input class="field" name="sessionsPerSemester" type="number" min="1" max="60" step="1" value="${db.profile.sessionsPerSemester||12}" required></div><div class="form-group"><label>Attendance warning threshold (%)</label><input class="field" name="warning" type="number" min="0" max="100" required value="${db.profile.warning||75}"></div><div class="form-group"><label>Pass mark (${db.profile.scale})</label><input class="field" name="passMark" type="number" min="0" max="${db.profile.scale==='4.0'?4:100}" step="${db.profile.scale==='4.0'?'.01':'1'}" value="${db.profile.passMark??''}" placeholder="Set by your institution"></div><div class="form-group"><label>GPA Champion threshold (${db.profile.scale})</label><input class="field" name="gpaChampionMark" type="number" min="0" max="${db.profile.scale==='4.0'?4:100}" step="${db.profile.scale==='4.0'?'.01':'1'}" value="${db.profile.gpaChampionMark??''}" placeholder="Optional rule"></div><div class="form-group"><label>Attendance badge threshold (%)</label><input class="field" name="attendanceBadgeMark" type="number" min="0" max="100" value="${db.profile.attendanceBadgeMark??''}" placeholder="Optional rule"></div><div class="form-group"><label>Credit Collector threshold</label><input class="field" name="creditCollectorMark" type="number" min="1" max="500" value="${db.profile.creditCollectorMark??''}" placeholder="Optional rule"></div><div class="form-group full"><label>Classification cutoffs for 4.0 scale (one per line: Label|minimum grade)</label><textarea class="field" name="classes4" rows="4" placeholder="Use boundaries supplied by your institution">${escapeHTML(classificationText('4.0'))}</textarea></div><div class="form-group full"><label>Classification cutoffs for percentage scale (Label|minimum grade)</label><textarea class="field" name="classesPercent" rows="4" placeholder="Use boundaries supplied by your institution">${escapeHTML(classificationText('percentage'))}</textarea></div><div class="form-group full"><label>Default reminder lead time</label><select class="field" name="reminderHours"><option value="1" ${Number(db.profile.reminderHours)===1?'selected':''}>1 hour</option><option value="24" ${Number(db.profile.reminderHours||24)===24?'selected':''}>24 hours</option><option value="72" ${Number(db.profile.reminderHours)===72?'selected':''}>3 days</option></select></div><div class="form-group full"><label><input type="checkbox" name="remindersEnabled" ${db.profile.remindersEnabled===false?'':'checked'}> Enable deadline reminders while StudentHub is open</label></div><div class="full"><button class="btn btn-primary">Save profile & rules</button></div></form></article><div class="grid"><article class="card settings-card"><h3>Preferences</h3><p>Appearance and browser notification access.</p><div class="setting-row"><div><strong>Dark mode</strong><small>Use a darker interface across the app.</small></div><button class="toggle ${db.theme==='dark'?'on':''}" id="themeToggle" aria-label="Toggle dark mode"></button></div><div class="setting-row"><div><strong>Browser notifications</strong><small>${'Notification'in window?`Current permission: ${Notification.permission}`:'Not supported in this browser'}</small></div><button class="btn btn-secondary btn-sm" id="enableNotifications">Enable</button></div><div class="setting-row"><div><strong>Grading system</strong><small>${db.profile.scale==='4.0'?'0–4.0 points':'Percentage scores from 0–100'}</small></div><span class="badge">${db.profile.scale==='4.0'?'4.0 scale':'Percentage'}</span></div></article><article class="card settings-card"><h3>Account security</h3><p>Supabase manages your password and individual device sessions.</p><div class="setting-row"><div><strong>Account email</strong><small>${escapeHTML(user.email)}</small></div></div><div class="setting-row"><div><strong>Last sign in</strong><small>${user.last_sign_in_at?new Date(user.last_sign_in_at).toLocaleString():'Available after Supabase sign-in'}</small></div></div><div class="setting-row"><div><strong>This device</strong><small>Session stays local to this browser.</small></div><button class="btn btn-secondary btn-sm" id="signOutThis">Sign out</button></div><div class="setting-row"><div><strong>All devices</strong><small>Sign out other active sessions as well.</small></div><button class="btn btn-danger btn-sm" id="signOutAll">Sign out all</button></div></article><article class="card settings-card"><h3>My active devices</h3><p>Devices registered to this account, with last activity.</p><div id="deviceList"><span class="help-text">${supabaseClient?'Loading devices…':'Configure Supabase to sync and manage devices.'}</span></div><button class="btn btn-secondary btn-sm" id="refreshDevices" style="margin-top:12px">Refresh devices</button></article><article class="card settings-card"><h3>Your data</h3><p>${supabaseClient?'Encrypted in transit and stored under your Supabase account with row-level access rules.':'Local demo data. Configure Supabase for centralized storage and multi-device sync.'}</p><div class="setting-row"><div><strong>Export account data</strong><small>Download a JSON backup of your profile and records.</small></div><button class="btn btn-secondary btn-sm" id="exportData">${icon('download',14)} Export</button></div>${supabaseClient?'':'<div class="help-text">To enable multi-device accounts: set config.js, then run supabase/schema.sql in your Supabase project.</div>'}${supabaseClient?'':'<div class="setting-row"><div><strong>Delete local demo account</strong><small>Permanently remove local demo data.</small></div><button class="btn btn-danger btn-sm" id="deleteAccount">Delete</button></div>'}</article></div></div>`;
  $('#profileForm [name=semester]').onchange=e=>{const level=e.target.value.match(/^L\d+/)?.[0];if(level)$('#profileForm [name=level]').value=level};
  $('#profileForm [name=scale]').onchange=e=>{
    const previous=db.profile.scale,next=e.target.value;
    const oldPass=previous==='4.0'?1:60,newPass=next==='4.0'?1:60;
    const oldChampion=previous==='4.0'?3.5:85,newChampion=next==='4.0'?3.5:85;
    const pass=$('#profileForm [name=passMark]'),champion=$('#profileForm [name=gpaChampionMark]');
    if(pass.value===''||Number(pass.value)===oldPass)pass.value=newPass;
    if(champion.value===''||Number(champion.value)===oldChampion)champion.value=newChampion;
    const defaultTarget=previous==='4.0'?3.5:85;
    if(Number(db._planner?.target)===defaultTarget)db._planner.target=next==='4.0'?3.5:85;
  };
  $('#profileForm').onsubmit=e=>{e.preventDefault();try{const f=new FormData(e.currentTarget),scale=f.get('scale');const rules=[...parseClassification(f.get('classes4'), '4.0'),...parseClassification(f.get('classesPercent'),'percentage')];const start=f.get('semesterStart'),end=f.get('semesterEnd'),semester=f.get('semester').trim();if(start&&end&&end<start)throw Error('Semester end must be on or after the start date.');if(scale!==db.profile.scale&&(db.academicBaseline||db.courses.some(c=>c.grade!==''&&c.grade!==null&&c.grade!==undefined)))throw Error('Remove or update your recorded grades and starting GPA before changing scales so existing values are not silently reinterpreted.');if(db.academicBaseline){const currentIndex=semesterNames().indexOf(semester),cutoff=semesterNames().indexOf(db.academicBaseline.throughSemester);if(cutoff>=currentIndex)throw Error('Your current semester must come after the last semester in your starting GPA. Update the starting GPA or semester.');}db.profile={...db.profile,name:f.get('name').trim(),institution:f.get('institution').trim(),program:f.get('program').trim(),level:f.get('level').trim(),semester,scale,warning:Number(f.get('warning')),sessionsPerSemester:Number(f.get('sessionsPerSemester')),semesterStart:start,semesterEnd:end,classifications:rules,passMark:f.get('passMark')===''?null:Number(f.get('passMark')),gpaChampionMark:f.get('gpaChampionMark')===''?null:Number(f.get('gpaChampionMark')),attendanceBadgeMark:f.get('attendanceBadgeMark')===''?null:Number(f.get('attendanceBadgeMark')),creditCollectorMark:f.get('creditCollectorMark')===''?null:Number(f.get('creditCollectorMark')),reminderHours:Number(f.get('reminderHours')),remindersEnabled:f.get('remindersEnabled')==='on'};user.name=db.profile.name;persist();render();showToast('Profile and institutional rules saved.')}catch(err){showToast(err.message)}};
  $('#themeToggle').onclick=()=>{db.theme=db.theme==='dark'?'light':'dark';persist();render()};$('#enableNotifications').onclick=requestReminderPermission;$('#signOutThis').onclick=()=>signOut(false);$('#signOutAll').onclick=()=>signOut(true);$('#refreshDevices').onclick=loadDevices;
  $('#exportData').onclick=()=>{const blob=new Blob([JSON.stringify({account:{email:user.email,name:user.name},exportedAt:new Date().toISOString(),data:db},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`studenthub-${user.email.replace(/[^a-z0-9]/gi,'-')}.json`;a.click();URL.revokeObjectURL(a.href);showToast('Account data exported.')};
  if($('#deleteAccount'))$('#deleteAccount').onclick=()=>{if(confirm('Permanently delete this local demo account and its data?')){const d=allUsers();delete d[user.email];localStorage.setItem(DB,JSON.stringify(d));localStorage.removeItem(SESSION);user=db=null;authPage();showToast('Local account deleted.')}};
  if(supabaseClient)loadDevices();
}
async function loadDevices(){const list=$('#deviceList');if(!list)return;if(!supabaseClient){list.innerHTML='<span class="help-text">Supabase is not configured.</span>';return}const {data,error}=await supabaseClient.from('student_devices').select('device_id,label,last_active_at,revoked_at').eq('user_id',user.id).order('last_active_at',{ascending:false});if(error){list.textContent=error.message;return}list.innerHTML=data.filter(d=>!d.revoked_at).map(d=>`<div class="device-row"><div><strong>${escapeHTML(d.label)} ${d.device_id===deviceId?'<span class="badge green">This device</span>':''}</strong><small>Last active ${new Date(d.last_active_at).toLocaleString()}</small></div>${d.device_id===deviceId?'<span class="help-text">Current</span>':`<button class="btn btn-danger btn-sm" data-revoke-device="${escapeHTML(d.device_id)}">Revoke</button>`}</div>`).join('')||'<div class="help-text">No active devices listed.</div>';$$('[data-revoke-device]',list).forEach(b=>b.onclick=async()=>{if(!confirm('Revoke this device session? It will be signed out when it next connects.'))return;const {error}=await supabaseClient.from('student_devices').update({revoked_at:new Date().toISOString()}).eq('device_id',b.dataset.revokeDevice);if(error)showToast(error.message);else{showToast('Device session revoked.');loadDevices()}})}
function formatCredits(value){const n=Number(value||0);return Number.isInteger(n)?String(n):String(n).replace(/0+$/,'').replace(/\.$/,'')}
function classificationFor(score){const scale=db.profile.scale;const rules=(db.profile.classifications||[]).filter(x=>x.scale===scale).sort((a,b)=>b.min-a.min);return rules.find(r=>Number(score)>=Number(r.min))?.label||'Classification not configured'}
function semesterNames(){
  return [100,200,300,400].flatMap(level=>[
    'L'+level+' First Semester',
    'L'+level+' Second Semester'
  ])
}
function semesterOptions(selected){
  const values=semesterNames();
  if(selected&&!values.includes(selected))values.unshift(selected);
  return values.map(value=>'<option value="'+escapeHTML(value)+'" '+(value===selected?'selected':'')+'>'+escapeHTML(value)+'</option>').join('')
}
function levelOptions(selected){
  const values=['L100','L200','L300','L400'];
  if(selected&&!values.includes(selected))values.unshift(selected);
  return values.map(value=>'<option value="'+escapeHTML(value)+'" '+(value===selected?'selected':'')+'>'+escapeHTML(value)+'</option>').join('')
}
function requiredGradeBand(score,scale){
  const bands=scale==='4.0'
    ?[{label:'F',min:0},{label:'D',min:1},{label:'C',min:2},{label:'C+',min:2.3},{label:'B−',min:2.7},{label:'B',min:3},{label:'B+',min:3.3},{label:'A−',min:3.7},{label:'A',min:4}]
    :[{label:'F',min:0},{label:'D',min:60},{label:'C',min:73},{label:'C+',min:77},{label:'B−',min:80},{label:'B',min:83},{label:'B+',min:87},{label:'A−',min:90},{label:'A',min:95}];
  const value=Number(score);
  const exact=bands.find(b=>Math.abs(value-b.min)<0.005);
  if(exact)return exact.label;
  let upper=bands.findIndex(b=>b.min>value);
  if(upper<=0)return bands[0].label;
  if(upper<0)return bands.at(-1).label;
  return bands[upper-1].label+'–'+bands[upper].label;
}
function taskTopCard(){const pending=(db.tasks||[]).filter(t=>!t.completed).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')).slice(0,3);return `<article class="card task-strip"><div class="task-strip-head"><div><p class="eyebrow">YOUR TO-DO LIST</p><h3>What needs your attention?</h3></div><div>${button('Add task','add-task')} <button class="btn btn-quiet btn-sm" data-page="Tasks">View tasks</button></div></div><div class="task-items">${pending.length?pending.map(t=>`<div class="task-item"><label><input type="checkbox" data-task-done="${t.id}"><span><strong>${escapeHTML(t.title)}</strong><small>${t.due?`Due ${dateFmt(t.due)}`:'No deadline'} · ${escapeHTML(t.status||'To do')}</small></span></label><button class="btn btn-secondary btn-sm" data-task-edit="${t.id}">${icon('edit',13)}</button></div>`).join(''):'<div class="help-text">No pending tasks. Add one when you’re ready.</div>'}</div></article>`}
function taskFields(t={}){return `<div class="form-grid"><div class="form-group full"><label>Task</label><input class="field" name="title" required maxlength="100" value="${escapeHTML(t.title||'')}" placeholder="Review lecture notes"></div><div class="form-group"><label>Deadline (optional)</label><input class="field" type="date" name="due" value="${t.due||''}"></div><div class="form-group"><label>Status</label><select class="field" name="status"><option ${!t.completed?'selected':''}>To do</option><option ${t.completed?'selected':''}>Completed</option></select></div><div class="form-group"><label>Reminder</label><select class="field" name="reminderHours"><option value="0" ${Number(t.reminderHours)===0?'selected':''}>Off</option><option value="1" ${Number(t.reminderHours)===1?'selected':''}>1 hour</option><option value="24" ${Number(t.reminderHours??24)===24?'selected':''}>24 hours</option><option value="72" ${Number(t.reminderHours)===72?'selected':''}>3 days</option></select></div><div class="form-group full"><label>Notes (optional)</label><textarea class="field" name="notes" rows="3" maxlength="500">${escapeHTML(t.notes||'')}</textarea></div></div>`}
function taskModal(t){openModal(t?'Edit task':'Add task',taskFields(t),f=>{const completed=f.get('status')==='Completed',v={title:f.get('title').trim(),due:f.get('due'),status:f.get('status'),completed,completedAt:completed?(t?.completedAt||today()):'',reminderHours:Number(f.get('reminderHours')||0),notes:f.get('notes').trim()};if(t)Object.assign(t,v);else db.tasks.push({id:uid(),...v});persist();render();showToast(t?'Task updated.':'Task added.')})}
function tasksPage(el){const tasks=[...(db.tasks||[])].sort((a,b)=>Number(a.completed)-Number(b.completed)||(a.due||'9999').localeCompare(b.due||'9999'));el.innerHTML=head('Tasks','Add, update, complete, and remove personal academic tasks.',button('Add task','add-task'))+`<div class="card section-card"><div class="table-wrap"><table><thead><tr><th>Task</th><th>Due date</th><th>Status</th><th>Notes</th><th>Actions</th></tr></thead><tbody>${tasks.map(t=>`<tr><td><strong>${escapeHTML(t.title)}</strong></td><td>${dateFmt(t.due)}</td><td><button class="badge ${t.completed?'green':''}" data-task-toggle="${t.id}">${t.completed?'Completed':'To do'}</button></td><td>${escapeHTML(t.notes||'—')}</td><td><div class="actions"><button class="btn btn-secondary btn-sm" data-task-edit="${t.id}">${icon('edit',13)}</button><button class="btn btn-danger btn-sm" data-task-delete="${t.id}">${icon('trash',13)}</button></div></td></tr>`).join('')||'<tr><td colspan="5"><div class="empty"><strong>No tasks yet</strong>Add a task to get started.</div></td></tr>'}</tbody></table></div></div>`;$$('[data-action]',el).forEach(b=>b.onclick=()=>taskModal());$$('[data-task-toggle]',el).forEach(b=>b.onclick=()=>{const t=db.tasks.find(x=>x.id===b.dataset.taskToggle);t.completed=!t.completed;t.status=t.completed?'Completed':'To do';t.completedAt=t.completed?today():'';persist();tasksPage(el)});$$('[data-task-edit]',el).forEach(b=>b.onclick=()=>taskModal(db.tasks.find(t=>t.id===b.dataset.taskEdit)));$$('[data-task-delete]',el).forEach(b=>b.onclick=()=>{db.tasks=db.tasks.filter(t=>t.id!==b.dataset.taskDelete);persist();tasksPage(el);showToast('Task deleted.')})}
function supportPage(el){const support=config.supportEmail||'';el.innerHTML=head('Help & support','Guides and answers for your StudentHub workspace.')+`<div class="help-grid"><article class="card help-card"><h3>How GPA and CGPA work</h3><p>For each semester, StudentHub multiplies each course grade by its credit hours, adds the results, then divides by graded credit hours. CGPA combines your entered starting GPA and credit hours with saved semester results. Set your current level and semester in Settings to continue from L100 Second Semester, L300, or your actual position.</p></article><article class="card help-card"><h3>Grading & classifications</h3><p>The 4.0 scale starts with First Class through Fail cutoffs shown in Settings. Review and adjust these boundaries to match your institution.</p></article><article class="card help-card"><h3>Courses & attendance</h3><p>Add a course with its code, level, credit hours, and grade. Log each attendance session as present or absent. The session limit is configurable in Settings.</p></article><article class="card help-card"><h3>Deadlines & reminders</h3><p>Set a reminder lead time for each assignment or exam. Browser notifications require permission and the app to be open. Supabase syncs your reminder records across signed-in devices.</p></article><article class="card help-card"><h3>Student Wrapped</h3><p>Wrapped uses recorded grades, course credits, and completed tasks. Attendance is shown elsewhere in StudentHub, not in Wrapped. Missing records are shown as unavailable instead of estimated.</p></article><article class="card help-card"><h3>Troubleshooting & contact</h3><p>If sync is unavailable, check your internet connection and Supabase project configuration. For project support, contact your team at the address below.</p>${support?`<a class="btn btn-quiet btn-sm" href="mailto:${encodeURIComponent(support)}?subject=StudentHub%20support">Contact support team</a>`:`<p class="help-text">Add your team’s support address in config.js to enable the contact link.</p>`}</article></div>`}
function wrappedSlides(){
  const x=calc();
  const semesterCourses=db.courses.filter(course=>course.semester===db.profile.semester);
  const graded=semesterCourses.filter(course=>course.grade!==''&&Number.isFinite(Number(course.grade)));
  const ordered=[...graded].sort((a,b)=>Number(b.grade)-Number(a.grade));
  const credits=graded.reduce((sum,course)=>sum+Number(course.credits),0);
  const average=graded.length?graded.reduce((sum,course)=>sum+Number(course.grade),0)/graded.length:null;
  const passed=db.profile.passMark===null||db.profile.passMark===undefined?null:graded.filter(course=>Number(course.grade)>=Number(db.profile.passMark)).length;
  const cumulative=cumulativeSummary(),history=cumulative.history,cgpaCredits=cumulative.credits,cgpa=cumulative.gpa||0;
  const achievements=[];
  if(x.courses&&db.profile.gpaChampionMark!==null&&db.profile.gpaChampionMark!==undefined&&x.gpa>=Number(db.profile.gpaChampionMark))achievements.push(['🏆','GPA Champion','Semester GPA '+num(x.gpa)]);
  if(x.courses&&classificationFor(x.gpa).toLowerCase().includes('first class'))achievements.push(['🎓','First Class Achiever','Reached your configured First Class threshold']);
  if(history.length&&x.courses&&x.gpa>history.at(-1).gpa)achievements.push(['↗','Academic Comeback','GPA improved from the previous saved semester']);
  if(db.profile.creditCollectorMark!==null&&db.profile.creditCollectorMark!==undefined&&credits>=Number(db.profile.creditCollectorMark))achievements.push(['📚','Credit Collector',formatCredits(credits)+' graded credit hours']);
  if(db.tasks?.length&&db.tasks.every(task=>task.completed&&(!task.due||(task.completedAt&&task.completedAt<=task.due))))achievements.push(['✅','Deadline Crusher','Completed every recorded task']);
  return [
    {kicker:'YOUR SEMESTER RECAP',title:'Welcome to Student Wrapped',body:'A recap built from your recorded academic data. Nothing is estimated.',metric:semesterCourses.length?semesterCourses.length+' courses':'Not enough data yet',detail:semesterCourses.length?formatCredits(x.allCredits)+' credit hours enrolled':'Add courses and grades to create your recap.'},
    {kicker:'AT A GLANCE',title:'Your semester in numbers',body:'Course and credit totals from this semester.',metric:x.courses?formatCredits(x.credits)+' credits earned':'—',detail:semesterCourses.length+' courses · '+(passed===null?'pass mark not set':passed+' passed')},
    {kicker:'YOUR GPA JOURNEY',title:'The grades behind your progress',body:'Semester GPA and cumulative GPA from saved history.',metric:x.courses?num(x.gpa):'—',detail:'Semester GPA · '+(cumulative.credits?num(cgpa):'—')+' CGPA · Average course grade '+(average===null?'—':gradeLabel(average))},
    {kicker:'COURSE HIGHLIGHTS',title:'Your strongest and next focus',body:'Based on the grade values you recorded.',metric:ordered[0]?escapeHTML(ordered[0].code):'Not enough data',detail:ordered[0]?'Top: '+escapeHTML(ordered[0].name)+' ('+gradeLabel(ordered[0].grade)+') · Needs focus: '+escapeHTML(ordered.at(-1).name)+' ('+gradeLabel(ordered.at(-1).grade)+')':'Enter course grades to see course highlights.'},
    {kicker:'TOP THREE',title:'Your top-performing courses',body:'Sorted by the grades you entered.',metric:ordered.length?ordered.slice(0,3).map(course=>escapeHTML(course.code)+' '+gradeLabel(course.grade)).join(' · '):'No graded courses yet',detail:ordered.slice(0,3).map(course=>escapeHTML(course.name)).join(' · ')||'Add course grades to build this recap.'},
    {kicker:'GRADE DISTRIBUTION',title:'How your grades are spread',body:'Counts recorded course grades in the current semester.',metric:graded.length+' graded courses',detail:db.profile.scale==='4.0'?'3.5–4.0: '+graded.filter(course=>Number(course.grade)>=3.5).length+' · 3.0–3.49: '+graded.filter(course=>Number(course.grade)>=3&&Number(course.grade)<3.5).length+' · Below 3.0: '+graded.filter(course=>Number(course.grade)<3).length:'90–100: '+graded.filter(course=>Number(course.grade)>=90).length+' · 80–89: '+graded.filter(course=>Number(course.grade)>=80&&Number(course.grade)<90).length+' · Below 80: '+graded.filter(course=>Number(course.grade)<80).length},
    {kicker:'SEMESTER COMPARISON',title:'Your GPA across saved semesters',body:'Historical comparisons use only semesters you saved.',metric:history.length?history.slice(-3).map(record=>escapeHTML(record.name)+' '+num(record.gpa)).join(' · '):'No prior semesters saved',detail:history.length>1?'Change from first shown to latest: '+num(history.at(-1).gpa-history.at(-2).gpa)+' points.':'Save semesters in Academic Progress to compare results.'},
    {kicker:'ACHIEVEMENTS',title:'Badges earned from your actual records',body:'Each badge uses your configured academic rules and recorded activity.',metric:achievements.length?achievements.length+' earned':'No badges yet',achievements},
    {kicker:'YOUR CLASS',title:'Your institutional class',body:'This class uses the classification cutoffs entered in Settings.',metric:x.courses?classificationFor(x.gpa):'Not enough data',detail:x.courses?'Classification for '+db.profile.semester:'Record course results to see your class.'},
    {kicker:'FINAL SUMMARY',title:'That was your semester',body:'Download or share only when you choose.',metric:x.courses?'Semester GPA '+num(x.gpa):'Your recap is ready when you have data',detail:x.courses+' courses · '+formatCredits(x.credits)+' graded credits'}
  ];
}
function wrappedPage(el){const slides=wrappedSlides(),s=slides[wrappedSlide]||slides[0];el.innerHTML=head('Student Wrapped','A personal recap drawn from your saved academic records.')+`<article class="card wrapped-card"><div class="wrapped-kicker">${s.kicker}</div><div class="wrapped-progress"><i style="width:${(wrappedSlide+1)/slides.length*100}%"></i></div><h2>${s.title}</h2><p>${s.body}</p><div class="wrapped-metric">${s.metric}</div><p>${s.detail||''}</p>${s.achievements?`<div class="achievement-grid">${s.achievements.length?s.achievements.map(a=>`<div class="achievement"><span>${a[0]}</span><strong>${escapeHTML(a[1])}</strong><small>${escapeHTML(a[2])}</small></div>`).join(''):'<div class="achievement">No achievements yet. Keep records up to date to see earned badges.</div>'}</div>`:''}<div class="wrapped-controls"><button class="btn btn-secondary" id="wrappedPrev" ${wrappedSlide===0?'disabled':''}>← Previous</button><span class="wrapped-count">${wrappedSlide+1} / ${slides.length}</span><button class="btn btn-secondary" id="wrappedNext" ${wrappedSlide===slides.length-1?'disabled':''}>Next →</button></div><div style="display:flex;gap:9px;margin-top:19px"><button class="btn btn-secondary" id="wrappedShare">Share summary</button><button class="btn btn-secondary" id="wrappedDownload">Download recap card</button><button class="btn btn-secondary" id="wrappedPrint">Print / save PDF</button></div></article>`;$('#wrappedPrev').onclick=()=>{wrappedSlide=Math.max(0,wrappedSlide-1);wrappedPage(el)};$('#wrappedNext').onclick=()=>{wrappedSlide=Math.min(slides.length-1,wrappedSlide+1);wrappedPage(el)};$('#wrappedShare').onclick=async()=>{const text=`Student Wrapped · ${s.title}: ${s.metric}. ${s.detail||''}`;if(navigator.share)await navigator.share({title:'Student Wrapped',text});else if(navigator.clipboard){await navigator.clipboard.writeText(text);showToast('Summary copied to clipboard.')}else showToast(text)};$('#wrappedDownload').onclick=()=>downloadWrappedCard(s);$('#wrappedPrint').onclick=()=>window.print()}
function downloadWrappedCard(s){const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#3d61d9');g.addColorStop(1,'#171b36');c.fillStyle=g;c.fillRect(0,0,1080,1350);c.fillStyle='#e4e1ff';c.font='700 32px sans-serif';c.fillText('STUDENT WRAPPED',88,120);c.fillStyle='#fff';c.font='800 62px sans-serif';wrapCanvasText(c,s.title,88,270,900,80);c.font='800 94px sans-serif';wrapCanvasText(c,String(s.metric),88,560,900,115);c.font='400 34px sans-serif';wrapCanvasText(c,String(s.detail||''),88,800,900,52);c.font='400 24px sans-serif';c.fillStyle='#d0ccff';c.fillText('Generated from your saved records · StudentHub',88,1235);const a=document.createElement('a');a.download='student-wrapped.png';a.href=canvas.toDataURL('image/png');a.click()}
function wrapCanvasText(c,text,x,y,maxWidth,lineHeight){let line='';for(const word of text.split(' ')){const test=line?`${line} ${word}`:word;if(c.measureText(test).width>maxWidth&&line){c.fillText(line,x,y);line=word;y+=lineHeight}else line=test}if(line)c.fillText(line,x,y)}
function helpPage(el){supportPage(el)}
function startReminders(){clearInterval(window.studenthubReminderTimer);const check=()=>{if(!db?.profile?.remindersEnabled)return;const now=Date.now(),records=[...(db.deadlines||[]),...(db.tasks||[])].filter(x=>!x.completed&&x.due&&x.reminderHours!==0);for(const item of records){const due=new Date(`${item.due}T23:59:00`).getTime(),hours=Number(item.reminderHours??db.profile.reminderHours??24),key=`studenthub:reminded:${user.id||user.email}:${item.id}:${item.due}`;if(due-hours*3600000<=now&&!localStorage.getItem(key)){localStorage.setItem(key,'1');if('Notification'in window&&Notification.permission==='granted')new Notification('StudentHub deadline reminder',{body:`${item.title} is due ${dateFmt(item.due)}.`});else showToast(`Reminder: ${item.title} is due ${dateFmt(item.due)}.`)}}};check();window.studenthubReminderTimer=setInterval(check,300000)}
function requestReminderPermission(){if(!('Notification'in window)){showToast('Browser notifications are not supported here. In-app reminders remain available while StudentHub is open.');return}Notification.requestPermission().then(x=>showToast(x==='granted'?'Browser reminders enabled.':'Permission declined; reminders will appear in StudentHub.'))}

function encouragementCard(x,attendanceAverage){const history=historyAfterBaseline();let title='Add course grades to start your academic recap.',detail='Your dashboard will summarize your progress as you record the semester.';if(x.courses){if(db.profile.gpaChampionMark!==null&&db.profile.gpaChampionMark!==undefined&&x.gpa>=db.profile.gpaChampionMark){title='You’ve reached your configured GPA goal.';detail=`Your current semester GPA is ${num(x.gpa)}.`}else if(history.length&&x.gpa>history.at(-1).gpa){title='Your GPA is up from the previous saved semester.';detail=`Previous ${num(history.at(-1).gpa)} · Current ${num(x.gpa)}.`}else if(attendanceAverage!==null&&attendanceAverage<Number(db.profile.warning)){title='Your recorded attendance is below your warning threshold.';detail=`${num(attendanceAverage,0)}% recorded · Threshold ${db.profile.warning}%. Check your remaining sessions.`}else{title='Your semester progress is being tracked.';detail=`Current GPA ${num(x.gpa)} · ${formatCredits(x.allCredits)} credits enrolled.`}}return `<article class="card motivation-card"><p class="eyebrow">ACADEMIC CHECK-IN</p><strong>${escapeHTML(title)}</strong><p class="subhead">${escapeHTML(detail)}</p></article>`}
function semesterSummary(){const end=db.profile.semesterEnd;if(!end)return '';const days=Math.max(0,Math.ceil((new Date(`${end}T23:59:59`)-new Date())/86400000));return `<article class="card semester-card"><div class="semester-dates"><div><strong>${db.profile.semesterStart?dateFmt(db.profile.semesterStart):'Semester start not set'} — ${dateFmt(end)}</strong><div class="help-text">Semester period · configured in Settings</div></div><div class="countdown">${days} day${days===1?'':'s'} to semester end</div></div></article>`}

boot();
