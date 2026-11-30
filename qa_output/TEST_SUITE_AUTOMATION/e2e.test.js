// E2E mobile web. Chạy: node qa_output/TEST_SUITE_AUTOMATION/e2e.test.js [đường-dẫn-index.html]
// Cần: npm i playwright && npx playwright install chromium
// Viewport 375x812 (iPhone X/11 Pro) và 430x932 (iPhone Pro Max), sáng + tối.
const { chromium } = require('playwright'); const path=require('path'); const fs=require('fs');
const PAGE='file://'+path.resolve(process.argv[2]||path.join(__dirname,'..','..','index.html'));
const H2C=path.join(__dirname,'vendor','h2c.js'); const SHOTS=path.join(__dirname,'..','shots'); fs.mkdirSync(SHOTS,{recursive:true});
let pass=0, fail=0; const fails=[];
async function t(name,fn){ try{ await fn(); pass++; console.log('  ✓',name);}catch(e){ fail++; fails.push(name); console.log('  ✗',name,'\n     ',String(e.message).split('\n')[0]); } }
function ok(c,m){ if(!c) throw new Error(m||'assert'); }
async function ctxFor(browser,vp,scheme,extra){
  const ctx=await browser.newContext(Object.assign({viewport:vp,deviceScaleFactor:1,isMobile:true,hasTouch:true,colorScheme:scheme,locale:'vi-VN'},extra||{}));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await ctx.route(/html2canvas/,r=>r.fulfill({path:H2C,contentType:'application/javascript'}));
  return ctx;
}
async function open(ctx){ const p=await ctx.newPage(); p._errs=[]; p.on('pageerror',e=>p._errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error'&&!/ERR_|Failed to load resource/.test(m.text())) p._errs.push(m.text()); }); await p.goto(PAGE); await p.waitForSelector('#mxh .chip'); return p; }
async function decode(p,text){ await p.fill('#msg',text); await p.click('#decodeBtn'); }
(async()=>{
  const browser=await chromium.launch();
  for(const vp of [{width:375,height:812},{width:430,height:932}]) for(const scheme of ['light','dark']){
    const tag=vp.width+'x'+vp.height+' '+scheme; console.log('\nE2E · '+tag);
    const ctx=await ctxFor(browser,vp,scheme); const p=await open(ctx);
    await t('Không tràn ngang màn hình',async()=>{ const o=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth); ok(o<=0,'tràn '+o+'px'); });
    await t('Vùng chạm ≥ 44px cho mọi nút hiển thị',async()=>{ const small=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>{const r=b.getBoundingClientRect();return [b.textContent.trim().slice(0,20),Math.round(r.height),Math.round(r.width)]}).filter(x=>x[1]<44||x[2]<44)); ok(small.length===0,JSON.stringify(small.slice(0,4))); });
    await t('Nền đúng theme (kem sáng / tối)',async()=>{ await p.waitForTimeout(400); const bg=await p.evaluate(()=>getComputedStyle(document.body).backgroundColor); ok(scheme==='light'?bg==='rgb(250, 249, 246)':bg==='rgb(18, 18, 16)',bg); });
    await t('Giải mã câu có sẵn → thẻ kết quả, con dấu, 3 vũ khí',async()=>{ await decode(p,'dạo này em bận lắm'); await p.waitForSelector('#resCard .rstamp'); ok(await p.locator('.rep').count()===3); ok(/Thảo mai/.test(await p.textContent('#reps'))); ok(await p.locator('#resCard.slam').count()===1,'thiếu animation'); });
    await t('Tiêu đề kết quả không tràn chữ',async()=>{ const o=await p.evaluate(()=>[...document.querySelectorAll('#resCard *')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='hidden'&&e.clientWidth>0).map(e=>e.className).slice(0,3)); ok(o.length===0,JSON.stringify(o)); });
    await t('Đổi câu xoay 3 biến thể rồi quay lại',async()=>{ const a=await p.textContent('.rep p'); for(let i=0;i<3;i++) await p.click('[data-sw="0"]'); ok(await p.textContent('.rep p')===a); await p.click('[data-sw="0"]'); ok(await p.textContent('.rep p')!==a); });
    await t('Đổi giọng Mỏ hỗn ↔ Điềm tĩnh đổi dòng Dịch sang tiếng người',async()=>{ const a=await p.textContent('.hum'); await p.click('[data-k="voice"] [data-v="calm"]'); const b=await p.textContent('.hum'); ok(a!==b); await p.click('[data-k="voice"] [data-v="savage"]'); });
    await t('Thái độ "Lạnh như tiền" hạ %',async()=>{ const a=parseInt(await p.textContent('.pct b')); await p.click('[data-k="tone"] [data-v="cold"]'); const b=parseInt(await p.textContent('.pct b')); ok(b<a,a+'→'+b); await p.click('[data-k="tone"] [data-v="normal"]'); });
    await t('Đổi vai sang Nữ giải mã Nam → xưng hô đảo',async()=>{ await p.click('[data-k="role"] [data-v="fm"]'); ok(await p.getAttribute('[data-k="xh"] [data-v="em-anh"]','aria-pressed')==='true'); await decode(p,'Đợi anh ổn định sự nghiệp đã'); await p.waitForSelector('.quote'); ok(/anh ổn định/.test(await p.textContent('.quote'))); await p.click('[data-k="role"] [data-v="mf"]'); });
    await t('Câu lạ → 3 nút sắc thái → có kết quả',async()=>{ await decode(p,'trời hôm nay đẹp quá'); await p.waitForSelector('#toneAsk:not([hidden])'); await p.click('#toneAsk [data-g="vague"]'); await p.waitForSelector('#resCard'); ok(await p.isHidden('#toneAsk')); });
    await t('Nút Giải mã khi ô trống → nhắc, không lỗi',async()=>{ await p.fill('#msg',''); await p.click('#decodeBtn'); ok(/Ném tin nhắn/.test(await p.textContent('#toast'))); });
    await t('Chống XSS: tin nhắn chứa HTML được hiển thị dạng chữ',async()=>{ await decode(p,'<img src=x onerror="window.__x=1"> haha'); await p.waitForSelector('#resCard'); ok(await p.locator('#result img').count()===0); ok(!(await p.evaluate(()=>window.__x))); });
    await t('Emoji & ký tự đặc biệt',async()=>{ await decode(p,'ok 👍😂 “”%$#@!'); await p.waitForSelector('#resCard'); });
    await t('Không còn Kho câu kinh điển; 6 nút tín hiệu MXH chọn nhanh mở kết quả',async()=>{ ok(await p.locator('#libSec,.lib,.ph').count()===0); ok(await p.locator('#mxh .chip').count()===6); await p.click('#mxh .chip >> nth=0'); await p.waitForSelector('#resCard'); ok(await p.getAttribute('#mxh .chip >> nth=0','aria-pressed')==='true'); });
    await t('Chế độ B: 4 tình huống, có lý do + điểm dừng',async()=>{ await p.click('#tabB'); ok(await p.locator('.gh').count()===4); for(let i=0;i<4;i++){ await p.click('.gh >> nth='+i); await p.waitForSelector('.cause'); ok(await p.locator('.stop').count()===1); } await p.click('#tabA'); ok(await p.textContent('#result')===''); });
    await t('Thẻ meme 9:16: sửa chữ, xuất PNG 1080×1920, popup nhấn giữ',async()=>{ await decode(p,'em coi anh như anh trai thôi'); await p.click('#shotBtn'); await p.waitForSelector('#vcard'); await p.click('#vcard .hu'); await p.keyboard.press('End'); await p.keyboard.type(' 💀'); await p.click('#saveBtn'); await p.waitForSelector('#outImg',{timeout:15000}); const sz=await p.evaluate(()=>{const i=document.getElementById('outImg');return [i.naturalWidth,i.naturalHeight]}); ok(sz[0]===1080&&sz[1]===1920,sz.join('x')); ok(/Nhấn giữ vào ảnh 2 giây/.test(await p.textContent('#out'))); ok(await p.locator('#dlBtn').count()===1); if(vp.width===375&&scheme==='light'){ const b=await p.evaluate(()=>document.getElementById('outImg').src.split(',')[1]); fs.writeFileSync(path.join(SHOTS,'card-1080x1920.png'),Buffer.from(b,'base64')); } });
    await t('Chống bấm đúp nút Lưu ảnh (nút khoá khi đang render)',async()=>{ await p.evaluate(()=>{ window.__n=0; const o=window.html2canvas; window.html2canvas=function(){ window.__n++; return o.apply(this,arguments) }; }); await p.click('#saveBtn'); ok(await p.isDisabled('#saveBtn')); await p.click('#saveBtn',{force:true}).catch(()=>{}); await p.waitForFunction(()=>!document.getElementById('saveBtn').disabled,null,{timeout:15000}); ok(await p.evaluate(()=>window.__n)===1,'render '+await p.evaluate(()=>window.__n)+' lần'); });
    await t('Đóng popup bằng Esc, cuộn trang mở lại',async()=>{ await p.keyboard.press('Escape'); ok(await p.isHidden('#modal')); ok(await p.evaluate(()=>document.body.style.overflow==='')); });
    await t('Rút quẻ hôm nay: mở, lật, rút lại, copy',async()=>{ await p.click('#fortuneBtn'); await p.click('#fcard'); await p.waitForTimeout(250); ok(await p.locator('#fcard.flip').count()===1); const a=await p.textContent('#fText'); await p.click('#fAgain'); await p.waitForTimeout(700); ok(await p.textContent('#fText')!==a); await p.click('[data-close] >> nth=1'); ok(await p.isHidden('#fmodal')); });
    await t('Không có lỗi JS trong suốt phiên',async()=>{ ok(p._errs.length===0,p._errs.join(' | ')); });
    if(vp.width===375){ await decode(p,'dạo này em bận lắm'); await p.waitForTimeout(600); await p.screenshot({path:path.join(SHOTS,`result-${scheme}-375.png`),fullPage:false}); }
    await ctx.close();
  }
  console.log('\nE2E · Clipboard, lưu trạng thái, ngoại tuyến, storage bị chặn');
  { const ctx=await ctxFor(browser,{width:375,height:812},'light',{permissions:['clipboard-read','clipboard-write']}); const p=await open(ctx);
    await t('Dán đoạn chat vừa copy: lọc giờ + nick, tự giải mã',async()=>{ await p.evaluate(()=>navigator.clipboard.writeText('Hôm nay 21:45\nTôi: đi cà phê không?\n21:46 Minh Anh: Thôi để hôm khác nhé\nĐã xem')); await p.click('#pasteBtn'); await p.waitForSelector('#resCard'); ok(!/21:4|Đã xem/.test(await p.inputValue('#msg')),await p.inputValue('#msg')); ok(/thôi để hôm khác nhé/.test(await p.textContent('#focusNote'))); });
    await t('Tin nhắn đang nhập dở được giữ khi tải lại / app vào nền',async()=>{ await p.fill('#msg','nháp đang gõ dở'); await p.reload(); await p.waitForSelector('#mxh .chip'); ok(await p.inputValue('#msg')==='nháp đang gõ dở'); });
    await t('Trạng thái thiết lập được nhớ sau khi tải lại',async()=>{ await p.click('[data-k="xh"] [data-v="to-cau"]'); await p.click('[data-k="voice"] [data-v="calm"]'); await p.reload(); await p.waitForSelector('#mxh .chip'); ok(await p.getAttribute('[data-k="xh"] [data-v="to-cau"]','aria-pressed')==='true'); ok(await p.getAttribute('[data-k="voice"] [data-v="calm"]','aria-pressed')==='true'); });
    await ctx.close(); }
  { const ctx=await ctxFor(browser,{width:375,height:812},'light'); const p=await open(ctx);
    await t('Clipboard bị từ chối → hướng dẫn nhấn giữ để dán',async()=>{ await p.evaluate(()=>{ navigator.clipboard.readText=()=>Promise.reject(new Error('denied')) }); await p.click('#pasteBtn'); ok(/chặn đọc clipboard/.test(await p.textContent('#toast'))); });
    await ctx.close(); }
  { const ctx=await browser.newContext({viewport:{width:375,height:812},isMobile:true,hasTouch:true}); await ctx.route(/fonts\./,r=>r.abort()); await ctx.route(/html2canvas/,r=>r.abort()); const p=await open(ctx);
    await t('Mất mạng khi tạo ảnh → thông báo thân thiện, nút mở lại',async()=>{ await decode(p,'haha'); await p.click('#shotBtn'); await p.click('#saveBtn'); await p.waitForFunction(()=>/cần mạng/.test(document.getElementById('out').textContent)); ok(!(await p.isDisabled('#saveBtn'))); });
    await t('Giải mã vẫn chạy khi offline (thuần client)',async()=>{ await p.keyboard.press('Escape'); await ctx.setOffline(true); await decode(p,'dạo này em bận lắm'); await p.waitForSelector('#resCard'); await ctx.setOffline(false); });
    await ctx.close(); }
  { const ctx=await ctxFor(browser,{width:375,height:812},'light'); await ctx.addInitScript(()=>{ Object.defineProperty(window,'localStorage',{get(){ throw new Error('blocked') }}); }); const p=await open(ctx);
    await t('localStorage bị chặn (ẩn danh / WebView) → app vẫn chạy',async()=>{ await decode(p,'ok'); await p.waitForSelector('#resCard'); await p.click('#themeBtn'); ok(p._errs.length===0,p._errs.join('|')); });
    await ctx.close(); }
  { const ctx=await ctxFor(browser,{width:375,height:812},'light'); const p=await open(ctx);
    await t('Hiệu năng: giải mã < 100ms',async()=>{ const ms=await p.evaluate(()=>{ const ta=document.getElementById('msg'); ta.value='Đợi anh ổn định sự nghiệp đã'; const t0=performance.now(); document.getElementById('decodeBtn').click(); return performance.now()-t0; }); ok(ms<100,ms.toFixed(1)+'ms'); console.log('     (đo được '+ms.toFixed(1)+'ms)'); });
    await t('Không rò listener: 50 lần giải mã, số node ổn định',async()=>{ const n=await p.evaluate(()=>{ const c=[]; for(let i=0;i<50;i++){ document.getElementById('msg').value=i%2?'haha':'dạo này em bận lắm'; document.getElementById('decodeBtn').click(); c.push(document.getElementsByTagName('*').length); } return [c[1],c[49]]; }); ok(Math.abs(n[0]-n[1])<=40,n.join('→')); });
    await ctx.close(); }
  { const ctx=await ctxFor(browser,{width:320,height:568},'light'); const p=await open(ctx);
    await t('Màn nhỏ 320×568 (iPhone SE 1): không tràn ngang',async()=>{ await decode(p,'dạo này em bận lắm'); await p.waitForSelector('#resCard'); const o=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth); ok(o<=0,'tràn '+o+'px'); });
    await ctx.close(); }
  { const ctx=await ctxFor(browser,{width:820,height:1180},'light',{isMobile:false}); const p=await open(ctx);
    await t('Tablet 820×1180: bố cục căn giữa, không tràn',async()=>{ const o=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth); ok(o<=0); ok((await p.evaluate(()=>document.querySelector('main').getBoundingClientRect().width))<=760); });
    await ctx.close(); }
  console.log('\nE2E · Gemini qua /api/decode (giả lập), dự phòng offline');
  { const http=require('http'); const html=fs.readFileSync(PAGE.replace('file://',''),'utf8');
    const srv=http.createServer((q,r)=>{ r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}); r.end(html); }); await new Promise(r=>srv.listen(0,r)); const URL0='http://127.0.0.1:'+srv.address().port+'/';
    const GOOD={ok:true,item:{group:'flirt',temp:72,focus:'Trời hôm nay đẹp quá',lit:'Khen thời tiết.',truth:'Đang mở chuyện để được nói tiếp với bạn.',hu:['Đang tìm cớ nói chuyện với bạn.','Khen trời là cớ, muốn bạn rủ đi chơi đó.'],check:'Rủ đi dạo trong 48h.',note:null,stamp:'BẬT ĐÈN XANH RỒI ĐẤY',safety:null,replies:[['A1','A2','A3'],['B1','B2','B3'],['C1','C2','C3']]}};
    async function aiCtx(handler){ const ctx=await ctxFor(browser,{width:375,height:812},'light'); let n=0; await ctx.route(/\/api\/decode/,async r=>{ if(r.request().method()==='GET') return r.fulfill({json:{ok:true,ai:true}}); n++; return handler(r,n); }); const p=await ctx.newPage(); p._errs=[]; p.on('pageerror',e=>p._errs.push(e.message)); await p.goto(URL0); await p.waitForSelector('#aiRow:not([hidden])'); return {ctx,p,count:()=>n}; }
    { const {ctx,p,count}=await aiCtx(async r=>{ await new Promise(x=>setTimeout(x,300)); r.fulfill({json:GOOD}); });
      await t('Có server AI → hiện nút Bật Gemini',async()=>{ ok(await p.getAttribute('[data-k="ai"] [data-v="on"]','aria-pressed')==='true'); });
      await t('Câu lạ → chờ Gemini → kết quả AI, 3×3 câu, nhãn 🤖',async()=>{ await decode(p,'trời hôm nay đẹp quá'); await p.waitForSelector('.ai-wait'); await p.waitForSelector('.aib'); ok(/Khen trời là cớ/.test(await p.textContent('.hum'))); ok(await p.textContent('.rep p')==='A1'); ok(/BẬT ĐÈN XANH/.test(await p.textContent('.rstamp'))); });
      await t('Đổi giọng dùng lại kết quả AI, không gọi lại',async()=>{ const n=count(); await p.click('[data-k="voice"] [data-v="calm"]'); ok(/tìm cớ/.test(await p.textContent('.hum'))); ok(count()===n); await p.click('[data-k="voice"] [data-v="savage"]'); });
      await t('Câu đã biết → hiện offline ngay, rồi AI thay vào',async()=>{ await decode(p,'dạo này em bận lắm'); await p.waitForSelector('#resCard'); ok(await p.locator('.aib').count()===0); ok(/Gemini đang đọc/.test(await p.textContent('#aiState'))); await p.waitForSelector('.aib'); });
      await t('Tắt Gemini → chỉ offline, không gọi API',async()=>{ await p.click('[data-k="ai"] [data-v="off"]'); const n=count(); await decode(p,'haha'); await p.waitForSelector('#resCard'); await p.waitForTimeout(400); ok(count()===n); ok(await p.locator('.aib').count()===0); await p.click('[data-k="ai"] [data-v="on"]'); });
      await t('Không lỗi JS khi dùng AI',async()=>ok(p._errs.length===0,p._errs.join('|')));
      await ctx.close(); }
    { const {ctx,p}=await aiCtx(r=>r.fulfill({status:429,json:{ok:false,error:'quota'}}));
      await t('AI hết quota + câu đã biết → giữ kết quả offline, báo nhẹ',async()=>{ await decode(p,'dạo này em bận lắm'); await p.waitForFunction(()=>/quá tải/.test((document.getElementById('aiState')||{}).textContent||'')); ok(await p.locator('#resCard').count()===1); });
      await t('AI lỗi + câu lạ → hiện 3 nút sắc thái',async()=>{ await decode(p,'trời hôm nay đẹp quá'); await p.waitForSelector('#toneAsk:not([hidden])'); });
      await ctx.close(); }
    { const ctx=await ctxFor(browser,{width:375,height:812},'light'); await ctx.route(/\/api\/decode/,r=>r.fulfill({status:404,body:'<html>404</html>',contentType:'text/html'})); const p=await ctx.newPage(); await p.goto(URL0); await p.waitForSelector('#mxh .chip'); await p.waitForTimeout(300);
      await t('Không có API (GitHub Pages / artifact) → ẩn nút AI, chạy offline',async()=>{ ok(await p.isHidden('#aiRow')); await decode(p,'trời hôm nay đẹp quá'); await p.waitForSelector('#toneAsk:not([hidden])'); });
      await ctx.close(); }
    srv.close(); }
  await browser.close();
  console.log(`\n${pass} pass, ${fail} fail`); if(fail) console.log('FAIL:',fails.join(' · ')); process.exitCode=fail?1:0;
})();
