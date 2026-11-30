(function(){
  'use strict';
  var $=function(id){return document.getElementById(id)};
  var KEY='sos.v2', TKEY='sos.v1.theme';
  function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  var S=Object.assign({ai:'on',voice:'savage',role:'mf',xh:'anh-em',tone:'normal',mode:'A',cardDark:false},load(KEY,{}));
  var last=null, cur=null, vi=[0,0,0];

  function toast(t){var el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){el.classList.remove('show')},1800)}
  function copy(text){
    function fb(){var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('Đã copy')}catch(e){toast('Hãy bôi đen để copy')}ta.remove()}
    try{navigator.clipboard.writeText(text).then(function(){toast('Đã copy')},fb)}catch(e){fb()}
  }
  function applyTheme(t){ if(t) document.documentElement.setAttribute('data-theme',t); else document.documentElement.removeAttribute('data-theme'); }
  applyTheme(load(TKEY,null));
  $('themeBtn').addEventListener('click',function(){
    var c=document.documentElement.getAttribute('data-theme');
    var dark=c?c==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;
    var n=dark?'light':'dark'; applyTheme(n); save(TKEY,n);
  });

  function opts(){return {role:S.role,xh:S.xh,tone:S.tone}}
  function V(){return S.voice==='savage'?1:0}
  function syncChips(){
    document.querySelectorAll('.ctx .seg').forEach(function(seg){
      seg.querySelectorAll('.chip').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.v===S[seg.dataset.k]))});
    });
    ['A','B'].forEach(function(m){ $('tab'+m).setAttribute('aria-selected',String(S.mode===m)); });
    $('modeA').hidden=S.mode!=='A'; $('modeB').hidden=S.mode!=='B';
  }
  document.querySelector('.ctx').addEventListener('click',function(e){
    var b=e.target.closest('.chip'); if(!b) return;
    var k=b.parentNode.dataset.k; if(S[k]===b.dataset.v) return; S[k]=b.dataset.v;
    if(k==='role'){ if(S.role==='mf'&&S.xh==='em-anh') S.xh='anh-em'; if(S.role==='fm'&&S.xh==='anh-em') S.xh='em-anh'; }
    save(KEY,S); syncChips(); renderMxh(); rerun(false, k==='tone'||k==='voice');
  });
  document.querySelector('.tabs').addEventListener('click',function(e){
    var b=e.target.closest('.tab'); if(!b) return; S.mode=b.dataset.mode; save(KEY,S); syncChips();
    $('result').innerHTML=''; last=null; cur=null; $('toneAsk').hidden=true; renderGhosts();
  });

  /* ---------- input ---------- */
  function showFocus(raw){
    var f=Lib.focusLine(raw), note=$('focusNote');
    var rawN=raw.trim().toLowerCase().normalize('NFC').replace(/\s+/g,' ');
    if(f.line && f.line!==rawN){ note.hidden=false; note.textContent='🔎 Đang đọc câu: “'+f.line+'”'+(f.who?' (của '+f.who+')':''); }
    else note.hidden=true;
  }
  $('pasteBtn').addEventListener('click',function(){
    function fail(){ toast('Trình duyệt chặn đọc clipboard. Nhấn giữ ô bên dưới và chọn Dán.'); $('msg').focus(); }
    try{
      if(!navigator.clipboard||!navigator.clipboard.readText) return fail();
      navigator.clipboard.readText().then(function(t){
        if(!t||!t.trim()) return toast('Clipboard đang trống');
        var c=Lib.cleanChat(t); $('msg').value=c||t; saveDraft(); showFocus(t); runText(t);
      },fail);
    }catch(e){fail()}
  });
  $('msg').addEventListener('paste',function(){ setTimeout(function(){ var t=$('msg').value; var c=Lib.cleanChat(t); if(c&&c!==t.trim()){ $('msg').value=c; } showFocus(t); },0); });
  var DKEY='sos.v2.draft';
  function saveDraft(){ try{ sessionStorage.setItem(DKEY,$('msg').value); }catch(e){} }
  try{ var dr=sessionStorage.getItem(DKEY); if(dr) $('msg').value=dr; }catch(e){}
  $('msg').addEventListener('input',function(){ $('focusNote').hidden=true; saveDraft(); });
  document.addEventListener('visibilitychange',function(){ if(document.hidden) saveDraft(); });
  function runText(t){ last={k:'text',text:t}; vi=[0,0,0]; renderMxh(); rerun(true,true); }
  $('decodeBtn').addEventListener('click',function(){
    var t=$('msg').value.trim(); if(!t){ toast('Ném tin nhắn của họ vào trước đã'); $('msg').focus(); return; }
    showFocus(t); runText(t);
  });
  $('msg').addEventListener('keydown',function(e){ if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)) $('decodeBtn').click(); });
  $('toneAsk').addEventListener('click',function(e){
    var b=e.target.closest('[data-g]'); if(!b||!last) return;
    var f=Lib.focusLine(last.text||''); last={k:'gen',g:b.dataset.g,text:f.line||last.text}; vi=[0,0,0]; rerun(true,true);
  });

  /* ---------- AI (Gemini qua /api/decode, key nằm ở server) ---------- */
  var ai={ok:false, ctrl:null, seq:0, cache:{}};
  function sig(){ return S.role+'|'+S.xh+'|'+S.tone; }
  (function probe(){
    if(!/^https?:$/.test(location.protocol)) return;
    try{ fetch('/api/decode',{method:'GET',cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).then(function(j){
      if(j&&j.ok&&j.ai){ ai.ok=true; $('aiRow').hidden=false; syncChips(); }
    }).catch(function(){}); }catch(e){}
  })();
  function aiOn(){ return ai.ok && S.ai!=='off'; }
  function fromAI(x, text){
    var t=Math.max(0,Math.min(100,x.temp|0));
    return {id:null, ai:true, group:x.group, groupT:(Lib.GROUPS[x.group]||Lib.GROUPS.vague).t, temp:t, light:Lib.light(t), stageNote:x.note||null,
      hu:x.hu, stamp:x.stamp||'ĐÃ GIẢI MÃ', bub:null, q:x.focus||String(text).trim().slice(0,160), lit:x.lit||null, truth:x.truth, check:x.check, safety:x.safety||null,
      replies:Lib.STYLES.map(function(st,i){ return {style:st, variants:x.replies[i], text:x.replies[i][0]}; })};
  }
  function askAI(text, haveOffline){
    var key=sig()+'|'+text;
    if(ai.cache[key]){ vi=[0,0,0]; show(fromAI(ai.cache[key],text), false, !haveOffline); return; }
    if(ai.pendingKey===key){ setAIState('pending'); return; }
    if(ai.ctrl) try{ ai.ctrl.abort(); }catch(e){}
    ai.pendingKey=key;
    var my=++ai.seq, ctrl=(typeof AbortController!=='undefined')?new AbortController():null; ai.ctrl=ctrl;
    setAIState('pending');
    var timer=setTimeout(function(){ if(ctrl) ctrl.abort(); },15000);
    fetch('/api/decode',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl?ctrl.signal:undefined,
      body:JSON.stringify({text:text, role:S.role, xh:S.xh, tone:S.tone})})
    .then(function(r){ return r.json().catch(function(){ return {ok:false,error:'http_'+r.status}; }); })
    .then(function(j){
      clearTimeout(timer); if(my!==ai.seq) return; ai.pendingKey=null;
      if(!j||!j.ok||!j.item) throw new Error(j&&j.error||'error');
      ai.cache[key]=j.item; vi=[0,0,0];
      if(last&&last.k==='text'&&last.text===text) show(fromAI(j.item,text), !haveOffline, !haveOffline);
    })
    .catch(function(err){
      clearTimeout(timer); if(my!==ai.seq) return; ai.pendingKey=null;
      var m=String(err&&err.message||'');
      if(/abort/i.test(m)&&ai.ctrl!==ctrl) return;
      if(!haveOffline){ $('result').innerHTML=''; cur=null; $('toneAsk').hidden=false; toast(/quota|rate/.test(m)?'AI đang quá tải, chọn sắc thái để giải mã offline':'AI chưa phản hồi, chọn sắc thái để giải mã offline'); }
      else setAIState(/quota|rate/.test(m)?'busy':'fail');
    });
  }
  function setAIState(s){
    var el=$('aiState'); if(!el) return;
    el.hidden=false; el.className='ai-state '+s;
    el.textContent={pending:'🤖 Gemini đang đọc kỹ hơn…',fail:'Đang dùng bộ giải mã offline (AI chưa phản hồi)',busy:'AI đang quá tải, đang dùng bộ giải mã offline'}[s]||'';
  }

  /* ---------- run ---------- */
  function rerun(scroll, slam){
    if(!last) return;
    var o=opts(), item=null;
    if(last.k==='text'){
      var d=Lib.decode(last.text,o); if(!d) return;
      var cached=aiOn()&&ai.cache[sig()+'|'+last.text];
      if(cached){ $('toneAsk').hidden=true; show(fromAI(cached,last.text), scroll, slam); return; }
      if(d.match==='none'){
        if(aiOn()){ $('toneAsk').hidden=true; $('result').innerHTML='<div class="res ai-wait"><p>🤖 Câu này lạ, Gemini đang đọc kỹ…</p></div>'; cur=null; askAI(last.text,false); return; }
        $('result').innerHTML=''; cur=null; $('toneAsk').hidden=false; return;
      }
      item=d.item; $('toneAsk').hidden=true; show(item, scroll, slam);
      if(aiOn()) askAI(last.text,true);
      return;
    }
    else if(last.k==='gen'){ item=Lib.generic(last.g,o,last.text); }
    else if(last.k==='phrase'){ item=Lib.list(o).filter(function(x){return x.id===last.id})[0]; if(!item){ $('result').innerHTML=''; last=null; cur=null; return; } }
    else if(last.k==='ghost'){ item=Lib.ghost(last.id,o); }
    $('toneAsk').hidden=true; show(item, scroll, slam);
  }

  /* ---------- result ---------- */
  function lamp(k){return '<span class="lamp" aria-hidden="true"><i class="red'+(k==='red'?' on':'')+'"></i><i class="amber'+(k==='amber'?' on':'')+'"></i><i class="green'+(k==='green'?' on':'')+'"></i></span>'}
  function show(it, scroll, slam){
    cur=it; if(!it) return;
    var k=it.light.k, h='';
    h+='<article class="res" id="resCard"><div class="rstamp '+k+'">'+esc(it.stamp)+'</div><div class="res-top '+k+'"><div class="light">'+lamp(k)+'<span class="lt">'+esc(it.light.t)+'</span>'+
      '<div class="pct"><b>'+it.temp+'%</b><span>mức ưu tiên cho bạn</span></div></div>'+
      '<div class="meter"><i class="'+k+'" style="width:'+Math.max(3,it.temp)+'%"></i></div>'+
      '<span class="grp">'+esc(it.groupT)+'</span>'+(it.ai?'<span class="grp aib">🤖 Gemini</span>':'')+'<p class="ai-state" id="aiState" hidden></p><p class="quote">“'+esc(it.q)+'”</p>'+
      '<div class="hum-l">Dịch sang tiếng người '+(V()?'😈':'🧘')+'</div><p class="hum">'+esc(it.hu[V()])+'</p></div><div class="res-body">';
    if(it.lit) h+='<div class="blk"><div class="blk-l">Nghĩa đen</div><p>'+esc(it.lit)+'</p></div>';
    if(it.causes){ h+='<div class="blk"><div class="blk-l">Lý do thực tế thường gặp</div>'+it.causes.map(function(c){return '<div class="cause"><span>'+esc(c.t)+'</span><b>'+c.p+'%</b><div class="bar"><i style="width:'+c.p+'%"></i></div></div>'}).join('')+'</div>'; }
    h+='<div class="blk truth"><div class="blk-l">Sự thật phũ phàng</div><p>'+esc(it.truth)+'</p>'+(it.stageNote?'<div class="note">'+esc(it.stageNote)+'</div>':'')+'</div>';
    if(it.safety) h+='<div class="blk"><div class="safety">⚠️ '+esc(it.safety)+'</div></div>';
    h+='<div class="blk"><div class="blk-l">Bài test hành động · Kiểm chứng 48h</div><p>'+esc(it.check)+'</p></div>';
    if(it.stop) h+='<div class="blk"><div class="blk-l">Điểm dừng</div><p class="stop">'+esc(it.stop)+'</p></div>';
    h+='<div class="blk"><div class="blk-l">Chọn vũ khí đáp trả</div><div class="reps" id="reps"></div></div>';
    h+='</div><div class="res-act"><button class="btn primary block" id="shotBtn">📸 Lưu ảnh gửi Hội đồng bạn thân</button></div></article>';
    $('result').innerHTML=h; renderReps();
    $('shotBtn').addEventListener('click',openShot);
    if(slam){ var rc=$('resCard'); rc.classList.add('slam'); setTimeout(function(){ try{ if(navigator.vibrate) navigator.vibrate(40); }catch(e){} },300); }
    if(scroll) $('result').scrollIntoView({behavior:'smooth',block:'start'});
  }
  function renderReps(){
    $('reps').innerHTML=cur.replies.map(function(r,i){ var n=r.variants.length, v=r.variants[vi[i]%n];
      return '<div class="rep"><div><small>'+esc(r.style)+' · '+(vi[i]%n+1)+'/'+n+'</small><p>'+esc(v)+'</p></div>'+
        '<button class="cp" data-sw="'+i+'" aria-label="Đổi câu">↻ Đổi câu</button><button class="cp" data-cp="'+i+'">Copy</button></div>'; }).join('');
  }
  $('result').addEventListener('click',function(e){
    var b=e.target.closest('[data-sw],[data-cp]'); if(!b||!cur) return;
    if(b.dataset.sw!=null){ vi[+b.dataset.sw]++; renderReps(); }
    else { var i=+b.dataset.cp, r=cur.replies[i]; copy(r.variants[vi[i]%r.variants.length]); }
  });

  /* ---------- library ---------- */
  var MXH_SHORT={react:'❤️ Thả tim kết thúc chat',storynorep:'📸 Không rep vẫn up story',streak:'🔥 Chỉ gửi streak / Reel',closefriend:'💚 Close Friends + đăng thính',viewer:'👁 Xem story đầu, không nhắn',unsend:'↩ Thu hồi tin nhắn'};
  function renderMxh(){
    $('mxh').innerHTML=Lib.list(opts()).filter(function(x){return x.group==='social'}).map(function(x){return '<button class="chip" data-id="'+x.id+'" aria-pressed="'+!!(last&&last.k==='phrase'&&last.id===x.id)+'">'+esc(MXH_SHORT[x.id]||x.q)+'</button>'}).join('');
  }
  $('mxh').addEventListener('click',function(e){var b=e.target.closest('[data-id]'); if(!b) return; last={k:'phrase',id:b.dataset.id}; vi=[0,0,0]; renderMxh(); rerun(true,true);});

  /* ---------- ghosts ---------- */
  var GSUB={seen:'Đã xem, chưa trả lời',vanish:'Không một tin nhắn nào',cancel:'Huỷ xong không đề xuất ngày khác',fade:'Trả lời ngắn, chậm, ít hỏi lại'};
  function renderGhosts(){
    $('ghosts').innerHTML=Lib.GHOST.map(function(g){return '<button class="gh" data-gid="'+g.id+'" aria-pressed="'+!!(last&&last.k==='ghost'&&last.id===g.id)+'"><b>'+esc(g.t)+'</b><span>'+esc(GSUB[g.id])+'</span></button>'}).join('');
  }
  $('ghosts').addEventListener('click',function(e){var b=e.target.closest('[data-gid]'); if(!b) return; last={k:'ghost',id:b.dataset.gid}; vi=[0,0,0]; renderGhosts(); rerun(true,true);});

  /* ---------- modals ---------- */
  var openM=null;
  function openModal(id){ $(id).hidden=false; openM=id; document.body.style.overflow='hidden'; }
  function closeModal(){ if(!openM) return; $(openM).hidden=true; openM=null; document.body.style.overflow=''; }
  document.querySelectorAll('.modal').forEach(function(m){ m.addEventListener('click',function(e){ if(e.target===m||e.target.closest('[data-close]')) closeModal(); }); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeModal(); });

  /* ---------- meme card 9:16 ---------- */
  var HEX={green:'#3CC2AB',amber:'#F0B43C',red:'#FF7A63'};
  function cardHTML(){
    var it=cur, k=it.light.k, d=new Date(), ds=('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear();
    var q=it.q.length>120?it.q.slice(0,117)+'…':it.q;
    var who=S.role==='mf'?'Cô ấy':'Anh ấy';
    var chat = it.bub ? '<div class="who"><span class="av">?</span>'+who+'</div><div class="sys">'+esc(it.bub)+'</div>'
      : it.ghost ? '<div class="who"><span class="av">?</span>'+who+'</div><div class="sys">'+esc(it.q)+'</div>'
      : '<div class="who"><span class="av">?</span>'+who+'</div><div class="bub">'+esc(q)+'</div>';
    return '<div class="vcard'+(S.cardDark?' dk':'')+'" id="vcard"><div class="bl"><span>HỘI ĐỒNG BẠN THÂN ƠI</span><span>'+ds+'</span></div>'+chat+
      '<div class="tl">DỊCH SANG TIẾNG NGƯỜI</div><p class="hu" contenteditable="true" spellcheck="false">'+esc(it.hu[V()])+'</p>'+
      '<div class="stp '+k+'" contenteditable="true" spellcheck="false">'+esc(it.stamp)+'</div>'+
      '<div class="lt">'+lamp(k)+'<span style="color:'+HEX[k]+'">'+esc(it.light.t)+'</span><em style="color:'+HEX[k]+'">'+it.temp+'%</em></div>'+
      '<div class="vote"><span><i></i>Đẩy tới đi</span><span><i></i>Quay xe gấp</span></div><div class="ft">SOS GIẢI MÃ</div></div>';
  }
  function fit(){ var box=$('prev'), n=$('vcard'); if(!n) return; var s=Math.min(1,(box.clientWidth-28)/360); n.style.transform='scale('+s+')'; n.style.transformOrigin='top center'; box.style.height=(640*s+28)+'px'; }
  function openShot(){ $('prev').innerHTML=cardHTML(); $('out').innerHTML=''; openModal('modal'); fit(); }
  $('cardTheme').addEventListener('click',function(){ S.cardDark=!S.cardDark; save(KEY,S); var n=$('vcard'); if(n) n.classList.toggle('dk',S.cardDark); $('out').innerHTML=''; });
  $('prev').addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); e.target.blur(); } });
  $('prev').addEventListener('input',function(e){ var el=e.target; if(el.textContent.length>90){ el.textContent=el.textContent.slice(0,90); } $('out').innerHTML=''; });
  window.addEventListener('resize',function(){ if(openM==='modal') fit(); });

  var H2C='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
  function loadH2C(){ return new Promise(function(res,rej){ if(window.html2canvas) return res(window.html2canvas);
    var s=document.createElement('script'); s.src=H2C; s.onload=function(){res(window.html2canvas)}; s.onerror=function(){rej(new Error('load'))}; document.head.appendChild(s); }); }
  var dl=null;
  try{ if(window.claude&&window.claude.use) window.claude.use('downloads').then(function(x){dl=x}).catch(function(){}); }catch(e){}
  var lastBlob=null, lastURL=null, lastName='';
  $('saveBtn').addEventListener('click',function(){
    var out=$('out'), btn=$('saveBtn'); btn.disabled=true; out.innerHTML='<p class="foot">Đang in thẻ…</p>';
    if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
    var holder=document.createElement('div'); holder.style.cssText='position:fixed;left:-10000px;top:0;';
    var c=$('vcard').cloneNode(true); c.removeAttribute('id'); c.style.transform='none';
    c.querySelectorAll('[contenteditable]').forEach(function(x){x.removeAttribute('contenteditable')});
    holder.appendChild(c); document.body.appendChild(holder);
    lastName='sos-giai-ma-'+Date.now()+'.png';
    loadH2C().then(function(h2c){ return (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){return h2c(c,{scale:3,backgroundColor:null,logging:false})}); })
    .then(function(canvas){
      holder.remove();
      lastURL=canvas.toDataURL('image/png');
      return new Promise(function(r){ canvas.toBlob(function(b){ lastBlob=b; r(); },'image/png'); });
    }).then(function(){
      var canShare=false; try{ canShare=!!(navigator.canShare&&navigator.canShare({files:[new File([lastBlob],lastName,{type:'image/png'})]})); }catch(e){}
      out.innerHTML='<div class="imgpop"><p class="big">📱 Nhấn giữ vào ảnh 2 giây để Lưu về máy hoặc Chia sẻ thẳng vào group bạn thân</p>'+
        '<img class="out-img" id="outImg" alt="Thẻ 9:16 gửi Hội đồng bạn thân" src="'+lastURL+'">'+
        '<div class="row" style="margin-top:10px"><button class="btn block" id="dlBtn">⬇ Tải xuống</button>'+(canShare?'<button class="btn block" id="shareBtn">↗ Chia sẻ</button>':'')+'</div></div>';
      $('outImg').scrollIntoView({behavior:'smooth',block:'nearest'});
    }).catch(function(){ holder.remove(); out.innerHTML='<p class="foot">Không tải được công cụ tạo ảnh (cần mạng). Bạn có thể chụp màn hình thẻ ở trên.</p>'; })
    .then(function(){ btn.disabled=false; });
  });
  $('out').addEventListener('click',function(e){
    if(e.target.closest('#dlBtn')){
      if(dl&&lastBlob){ dl.save({filename:lastName,data:lastBlob}).then(function(){toast('Đã lưu ảnh')},function(){toast('Chưa lưu được. Nhấn giữ ảnh để lưu nhé.')}); return; }
      try{ var a=document.createElement('a'); a.href=lastURL; a.download=lastName; document.body.appendChild(a); a.click(); a.remove(); toast('Đang tải ảnh…'); }catch(err){ toast('Nhấn giữ ảnh để lưu nhé'); }
    }
    if(e.target.closest('#shareBtn')){
      try{ navigator.share({files:[new File([lastBlob],lastName,{type:'image/png'})],title:'Hội đồng bạn thân ơi, xử giúp!'}).catch(function(){}); }catch(err){}
    }
  });

  /* ---------- fortune ---------- */
  var fi=-1;
  function dayIdx(){ var d=new Date(), s=d.getFullYear()*372+d.getMonth()*31+d.getDate(); return (s*2654435761>>>0)%Lib.FORTUNES.length; }
  function setFortune(i){ fi=i; var d=new Date(); $('fText').textContent=Lib.FORTUNES[i]; $('fDate').textContent='QUẺ NGÀY '+('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2); }
  function flip(){ var fc=$('fcard'); fc.classList.remove('flip'); void fc.offsetWidth; setTimeout(function(){ fc.classList.add('flip'); try{ if(navigator.vibrate) navigator.vibrate(25); }catch(e){} },120); }
  $('fortuneBtn').addEventListener('click',function(){ setFortune(dayIdx()); $('fcard').classList.remove('flip'); openModal('fmodal'); });
  $('fcard').addEventListener('click',flip);
  $('fAgain').addEventListener('click',function(){ var n=Lib.FORTUNES.length, j; do{ j=Math.floor(Math.random()*n); }while(j===fi&&n>1); $('fcard').classList.remove('flip'); setTimeout(function(){ setFortune(j); flip(); },250); });
  $('fCopy').addEventListener('click',function(){ if(fi>=0) copy('🔮 '+Lib.FORTUNES[fi]+' — SOS Giải Mã'); });

  syncChips(); renderMxh(); renderGhosts();
})();
