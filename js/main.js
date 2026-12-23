(()=>{
 'use strict';
 const CONFIG={repo:'Tysnnn23/Ketvoice',discordInvite:'https://discord.gg/FyKjAXHvfY',activeListenersEndpoint:'https://xodklrunqlzyeiqtovgx.supabase.co/functions/v1/ketvoice-api/listeners'};
 const $=(s)=>document.querySelector(s), $$=(s)=>[...document.querySelectorAll(s)];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const toggle=$('#menu-toggle'),mobile=$('#mobile-menu');toggle.addEventListener('click',()=>{const open=mobile.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation')});mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mobile.classList.remove('open');toggle.setAttribute('aria-expanded','false')}));
 let toastTimer;function toast(m){const el=$('#toast');el.textContent=m;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),4000)}
 $$('.discord-action').forEach(btn=>btn.addEventListener('click',()=>{if(/^https:\/\//.test(CONFIG.discordInvite))window.open(CONFIG.discordInvite,'_blank','noopener,noreferrer');else toast('Add your Discord invite URL in CONFIG.discordInvite to enable this button.')}));
 const sections=$$('main section[id]');let scheduled=false,lastY=scrollY;
 function scrollUpdate(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{const y=scrollY,doc=document.documentElement;doc.style.setProperty('--progress',Math.min(1,y/Math.max(1,doc.scrollHeight-innerHeight)));$('#topbar').classList.toggle('scrolled',y>30);
  // Topbar fades away while scrolling down and returns as soon as the user
  // scrolls up; never hidden while the mobile menu is open.
  const dz=y-lastY;lastY=y;const hz=$('.header-zone'),menuOpen=$('#mobile-menu').classList.contains('open');
  if(hz){if(!menuOpen&&y>430&&dz>6)hz.classList.add('idle');else if(dz<-6||y<=430||menuOpen)hz.classList.remove('idle')}
  const toTop=$('#to-top');if(toTop)toTop.classList.toggle('show',y>700);
  for(const s of sections){const r=s.getBoundingClientRect();if(r.top<innerHeight*.32&&r.bottom>120){$$('.nav-links a').forEach(a=>a.classList.toggle('active',a.hash==='#'+s.id));break}}scheduled=false})};window.addEventListener('scroll',scrollUpdate,{passive:true});scrollUpdate();
 const toTopBtn=$('#to-top');if(toTopBtn)toTopBtn.addEventListener('click',()=>{scrollTo({top:0,behavior:reduce?'auto':'smooth'})});
 if('IntersectionObserver'in window){const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target)}})},{threshold:.075,rootMargin:'0px 0px -25px 0px'});$$('.reveal,.reveal-group').forEach(x=>obs.observe(x))}else $$('.reveal,.reveal-group').forEach(x=>x.classList.add('visible'));

 const format=new Intl.NumberFormat('en-US');
 // Counts a number from the current displayed value to the next one with an
 // out-cubic ease; overlapping updates simply restart the tween.
 function animateNumber(el,next){
  if(!el)return;
  const cur=parseInt((el.textContent||'').replace(/[^0-9]/g,''),10)||0;
  if(reduce||cur===next){el.textContent=format.format(next);return}
  el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');
  const t0=performance.now(),dur=900;
  function frame(t){const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
   el.textContent=format.format(Math.round(cur+(next-cur)*e));
   if(p<1)requestAnimationFrame(frame)}
  requestAnimationFrame(frame)}async function api(path){const r=await fetch('https://api.github.com/repos/'+CONFIG.repo+path,{headers:{Accept:'application/vnd.github+json'}});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
  // Downloads always follow the latest STABLE release (/releases/latest excludes
  // prereleases and drafts). If the API is unreachable or rate limited, the buttons
  // fall back to the releases/latest page, which GitHub keeps current by itself.
  const LATEST_PAGE='https://github.com/'+CONFIG.repo+'/releases/latest';
  const store={get(k,ttl){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v&&Date.now()-v.t<ttl?v.d:null}catch(e){return null}},set(k,d){try{localStorage.setItem(k,JSON.stringify({t:Date.now(),d}))}catch(e){}}};
  // Each edition is its own asset of the release: Ketvoice-<v>.apk (mobile), -Quest.apk, -Lite.apk, -Wear.apk.
  // Ketvoice TV (Ketvoice-TV-<v>.apk) has its own tv-v<v> releases, linked directly from the page.
  // `edition` is 'mobile' | 'quest' | 'lite' | 'wear' (true/false still mean Quest/mobile).
  const apkUrl=(assets,edition)=>{const want=edition===true?'quest':(edition===false||edition==null)?'mobile':String(edition).toLowerCase();const kind=n=>/quest/i.test(n)?'quest':/wear/i.test(n)?'wear':/(^|[^a-z])tv([^a-z]|$)/i.test(n)?'tv':/(^|[^a-z])lite([^a-z]|$)/i.test(n)?'lite':'mobile';const matches=(assets||[]).filter(a=>/\.apk$/i.test(a.name||'')&&kind(a.name)===want);return(matches.find(a=>/^Ketvoice-/i.test(a.name))||matches[0]||{}).browser_download_url};
  // Mobile and Quest always show (falling back to the latest-release page); the Wear row only
  // appears when the latest release actually carries its APK.
  // A release can carry the phone APK alone (9.2.0): Quest and Lite then keep the last version that has theirs.
  const LAST_EDITION={quest:'v9.1.2/Ketvoice-9.1.2-Quest.apk',lite:'v9.1.2/Ketvoice-9.1.2-Lite.apk'};
  const lastEdition=k=>'https://github.com/'+CONFIG.repo+'/releases/download/'+LAST_EDITION[k];
  function showRelease(r){r={...r,quest:r.quest||lastEdition('quest'),lite:r.lite||lastEdition('lite')};const rv=$('#release-version');if(rv&&r.tag)rv.textContent='Latest release: '+r.tag;const a=$('#android-apk'),q=$('#quest-apk');if(a)a.href=r.android||LATEST_PAGE;if(q)q.href=r.quest||LATEST_PAGE;
   for(const k of ['lite','wear']){const row=$('#'+k+'-row'),btn=$('#'+k+'-apk');if(!row||!btn)continue;if(r[k])btn.href=r[k];row.hidden=!r[k]}
   // Every other download link on the page ([data-apk]: the split button, its menu, the call to action)
   // follows the same assets; the Lite and Wear entries only show when their APK exists.
   const urls={android:r.android,quest:r.quest,lite:r.lite,wear:r.wear};
   $$('[data-apk]').forEach(el=>{const k=el.dataset.apk,u=urls[k];if(k==='lite'||k==='wear'){el.hidden=!u;if(u)el.href=u}else if(el.getAttribute('href')!=='#download')el.href=u||LATEST_PAGE});
   const sub=$('#download-sub');if(sub)sub.textContent=r.wear?'Free for Android, Android TV, Windows, Meta Quest and Wear OS.':'Free for Android, Android TV, Windows and Meta Quest.'}
  // WHAT'S NEW: the download section mirrors the body of the latest GitHub
  // release, so the site stays in sync with every published version.
  function renderWhatsNew(tag,body){
    const box=$('#release-notes');if(!box||!body)return;
    const esc=v=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    // Each "## Section" keeps its bullet points as a list; a wrapped line continues its bullet.
    const items=[];let cur=null;
    for(const raw of body.split(/\r?\n/)){
      const line=raw.trim();
      if(/^##\s+(?:Install|Validation)/i.test(line))break;
      if(/^#\s/.test(line)||/^\*\*versionCode/.test(line)||/^!\[/.test(line))continue;
      if(/^##\s+/.test(line)){cur={title:line.replace(/^##\s+/,''),points:[]};items.push(cur)}
      else if(cur&&/^[-*]\s+/.test(line))cur.points.push(line.replace(/^[-*]\s+/,''));
      else if(cur&&line){if(cur.points.length)cur.points[cur.points.length-1]+=' '+line;else cur.points.push(line)}
    }
    if(!items.length)return;
    const t=$('#release-notes-title');if(t)t.textContent='What\'s new in '+tag;
    // **Lead.** becomes a bold lead-in; other markdown marks are dropped.
    const clean=v=>esc(v).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').split('*').join('').split('`').join('');
    $('#release-notes-list').innerHTML=items.slice(0,6).map(i=>'<li><strong>'+clean(i.title)+'</strong><ul class="rn-points">'+
      i.points.slice(0,8).map(pt=>'<li>'+clean(pt)+'</li>').join('')+'</ul></li>').join('');
    box.hidden=false;
    // The two first sections show; the rest opens on demand.
    const more=$('#rn-more');if(more){more.hidden=items.slice(0,6).length<3;box.classList.toggle('collapsed',more.getAttribute('aria-expanded')!=='true')}
  }
  const moreBtn=$('#rn-more');if(moreBtn)moreBtn.addEventListener('click',()=>{const open=moreBtn.getAttribute('aria-expanded')!=='true';moreBtn.setAttribute('aria-expanded',String(open));moreBtn.textContent=open?'Show less':'Show every change';$('#release-notes').classList.toggle('collapsed',!open)});
   let releaseBusy=false;
   async function updateLatest(force=false){
    if(releaseBusy)return;
    releaseBusy=true;
    try {
    let r=force?null:store.get('kv-latest',60000);
   // Old cached entries carry no body: refetch so the What's new card appears
   // even for visitors who already had a cached release from a previous visit.
   if(!r||!r.body||!('lite' in r)){
    const rel=await api('/releases/latest');
    r={tag:rel.tag_name,body:rel.body||'',android:apkUrl(rel.assets,'mobile'),quest:apkUrl(rel.assets,'quest'),lite:apkUrl(rel.assets,'lite')||'',wear:apkUrl(rel.assets,'wear')||''};
    store.set('kv-latest',r);
   }
    renderWhatsNew(r.tag,r.body);showRelease(r)
    } finally {releaseBusy=false}}
  // The releases counter (js/motion.js counts it up once seen) follows the live total.
  function tallyReleases(n){const t=$('#tally-releases');if(!t||!n)return;t.dataset.count=n;if(reduce||t.dataset.counted)animateNumber(t,n)}
  async function updateStats(){let s=store.get('kv-stats',180000);if(!s){const releases=[];for(let p=1;p<=5;p++){const r=await api('/releases?per_page=100&page='+p);releases.push(...r);if(r.length<100)break}let count=0;for(const rel of releases)for(const a of rel.assets||[])if(/\.apk$/i.test(a.name||''))count+=Number(a.download_count||0);s={count,releases:releases.length};store.set('kv-stats',s)}animateNumber($('#stat-downloads'),s.count);$('#downloads-caption').textContent='APK downloads · '+s.releases+' releases';tallyReleases(s.releases)}
   async function updateGitHub(force=false){const cached=store.get('kv-stats',180000);if(cached){animateNumber($('#stat-downloads'),cached.count);$('#downloads-caption').textContent='APK downloads · '+cached.releases+' releases';tallyReleases(cached.releases)}try{await updateLatest(force)}catch(e){showRelease({});console.info('GitHub releases unavailable; download buttons use the latest-release page.')}try{await updateStats()}catch(e){console.info('GitHub download statistics unavailable.')}}
 async function updateListeners(){
   if(!CONFIG.activeListenersEndpoint||listenersBusy)return;listenersBusy=true;
   try{
    const r=await fetch(CONFIG.activeListenersEndpoint,{cache:'no-store'});
    if(!r.ok)throw Error('Listener API offline');
    const json=await r.json();
    const n=json.activeListeners??json.count;
    if(!Number.isInteger(n)||n<0)throw Error('Invalid count');
    animateNumber($('#stat-listeners'),n);
    const np=json.nowPlaying||null,box=$('#now-playing');
    if(np&&np.title){
     const titleEl=$('#np-title'),changed=!!titleEl.textContent&&titleEl.textContent!==np.title;
     titleEl.textContent=np.title;
     $('#np-artist').textContent=np.artist||'';
     const cov=$('#np-cover');
     if(np.cover){if(cov.getAttribute('src')!==np.cover){cov.classList.add('swap');cov.src=np.cover;setTimeout(()=>cov.classList.remove('swap'),260)}cov.hidden=false}else{cov.removeAttribute('src');cov.hidden=true}
     if(box.hidden||changed){box.hidden=false;box.classList.remove('tick');void box.offsetWidth;box.classList.add('tick')}
     $('#listeners-caption').textContent='Listening right now: '+np.title+(np.artist?' — '+np.artist:'');
    }else{box.hidden=true;$('#listeners-caption').textContent='Anonymous recent active listeners'}
    listenerFailures=0;
   }catch(e){
    listenerFailures++;
    $('#listeners-caption').textContent='Activity tracking temporarily unavailable';
   }finally{listenersBusy=false}
  }
  // "Listening Now" refreshes every 10 s without reloading the page. Requests
  // never overlap (in-flight flag), pause while the tab is hidden, and back off
  // to one call per minute after repeated failures instead of hammering a
  // struggling API. One single interval for the whole page life: no leaks.
  let listenersBusy=false,listenerFailures=0;
  function scheduleListeners(){
   if(!CONFIG.activeListenersEndpoint)return;
   setInterval(()=>{
    if(document.hidden)return;
    // After 3 consecutive failures, poll at most once per minute.
    if(listenerFailures>=3&&Date.now()-(updateListeners.lastFail||0)<60000)return;
    const wasBusy=listenersBusy;
    updateListeners();
    if(!wasBusy&&listenerFailures>=3)updateListeners.lastFail=Date.now();
   },10000);
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateListeners()});
  }
   updateGitHub();updateListeners();scheduleListeners();
   // New releases become visible in an already open tab, not just after reload.
   setInterval(()=>{if(!document.hidden)updateGitHub(true)},60000);
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateGitHub(true)});
})();
// A hairline at the top follows the reading position (hidden with reduced motion).
(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const bar=document.createElement('div');bar.className='scroll-progress';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);let queued=false;const update=()=>{queued=false;const max=document.documentElement.scrollHeight-innerHeight;bar.style.setProperty('--scroll',max>0?Math.min(1,scrollY/max).toFixed(4):'0')};addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true});addEventListener('resize',update);update()})();
