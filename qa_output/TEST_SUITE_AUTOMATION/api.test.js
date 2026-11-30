// Unit test cho API Gemini (/api/decode) với fetch giả lập. Chạy: node qa_output/TEST_SUITE_AUTOMATION/api.test.js
const assert=require('assert'); const path=require('path');
const H=require(path.join(__dirname,'..','..','api','decode.js'));
let pass=0, fail=0; async function t(n,fn){ try{ await fn(); pass++; console.log('  ✓',n);}catch(e){ fail++; console.log('  ✗',n,'\n    ',e.message);} }
function call(method, body, headers){ return new Promise(res=>{ const r={statusCode:0,h:{},setHeader(k,v){this.h[k]=v},end(s){res({status:this.statusCode,json:JSON.parse(s),headers:this.h})}}; H({method,body,headers:headers||{'x-forwarded-for':'1.1.1.'+Math.random()},socket:{}},r); }); }
const GOOD={group:'refuse',temp:28,focus:'Dạo này em bận lắm',lit:'Đang bận.',truth:'Không đưa mốc thời gian thì là đang né.',hu_calm:'Bạn chưa được ưu tiên.',hu_savage:'Không bận, bận né bạn thôi.',check:'Rủ 2 lựa chọn giờ.',note:'',stamp:'đã bị từ chối khéo',safety:'',replies:{soft:['a','b','c'],fun:['d','e','f'],cool:['g','h','i']}};
function mockGemini(payload,status){ global.fetch=async(url,opt)=>{ global.__last={url,opt}; if(status&&status!==200) return {ok:false,status,json:async()=>({})}; return {ok:true,status:200,json:async()=>({candidates:[{content:{parts:[{text:typeof payload==='string'?payload:JSON.stringify(payload)}]}}]})}; }; }
(async()=>{
  console.log('API · /api/decode');
  delete process.env.GEMINI_API_KEY;
  await t('GET báo ai:false khi chưa có key',async()=>{ const r=await call('GET'); assert.strictEqual(r.json.ai,false); });
  await t('POST khi chưa có key → 503 no_key',async()=>{ const r=await call('POST',{text:'hi'}); assert.strictEqual(r.status,503); });
  process.env.GEMINI_API_KEY='test-key';
  await t('GET báo ai:true, không lộ key',async()=>{ const r=await call('GET'); assert.strictEqual(r.json.ai,true); assert(!JSON.stringify(r.json).includes('test-key')); });
  await t('Chặn method khác',async()=>{ const r=await call('PUT'); assert.strictEqual(r.status,405); });
  await t('Chặn input rỗng / quá dài',async()=>{ assert.strictEqual((await call('POST',{text:''})).status,400); assert.strictEqual((await call('POST',{text:'x'.repeat(2001)})).status,400); assert.strictEqual((await call('POST','{hỏng')).status,400); });
  await t('Gọi Gemini đúng: key ở header, không ở URL; có system prompt + xưng hô',async()=>{ mockGemini(GOOD); const r=await call('POST',{text:'Dạo này em bận lắm',role:'mf',xh:'to-cau',tone:'cold'}); assert.strictEqual(r.status,200); assert(!global.__last.url.includes('test-key')); assert.strictEqual(global.__last.opt.headers['x-goog-api-key'],'test-key'); const b=JSON.parse(global.__last.opt.body); assert(/xưng "tớ"/.test(b.systemInstruction.parts[0].text)); assert(/lạnh nhạt/.test(b.systemInstruction.parts[0].text)); assert(/<tin_nhan>/.test(b.contents[0].parts[0].text)); assert.strictEqual(b.generationConfig.responseMimeType,'application/json'); });
  await t('Chuẩn hoá output: 3×3 câu, con dấu in hoa, hu 2 giọng',async()=>{ mockGemini(GOOD); const r=await call('POST',{text:'x'}); const it=r.json.item; assert.deepStrictEqual(it.replies,[['a','b','c'],['d','e','f'],['g','h','i']]); assert.strictEqual(it.stamp,'ĐÃ BỊ TỪ CHỐI KHÉO'); assert.strictEqual(it.hu.length,2); assert.strictEqual(it.note,null); });
  await t('Kẹp temp 0–100, nhóm lạ → vague',async()=>{ mockGemini(Object.assign({},GOOD,{temp:180,group:'hack'})); const it=(await call('POST',{text:'x'})).json.item; assert.strictEqual(it.temp,100); assert.strictEqual(it.group,'vague'); });
  await t('Gemini trả JSON bọc ```json vẫn đọc được',async()=>{ mockGemini('```json\n'+JSON.stringify(GOOD)+'\n```'); assert.strictEqual((await call('POST',{text:'x'})).status,200); });
  await t('Gemini trả thiếu trường → 502 để client dùng offline',async()=>{ mockGemini(Object.assign({},GOOD,{replies:{soft:[]}})); const r=await call('POST',{text:'x'}); assert.strictEqual(r.status,502); assert.strictEqual(r.json.ok,false); });
  await t('Gemini hết quota (429) → 429 quota',async()=>{ mockGemini(null,429); const r=await call('POST',{text:'x'}); assert.strictEqual(r.status,429); assert.strictEqual(r.json.error,'quota'); });
  await t('Gemini lỗi 500 → 502',async()=>{ mockGemini(null,500); assert.strictEqual((await call('POST',{text:'x'})).status,502); });
  await t('Timeout → lỗi timeout',async()=>{ global.fetch=(u,o)=>new Promise((_,rej)=>{ o.signal.addEventListener('abort',()=>{ const e=new Error('aborted'); e.name='AbortError'; rej(e); }); }); const st=Date.now(); const r=await call('POST',{text:'x'}); assert.strictEqual(r.json.error,'timeout'); assert(Date.now()-st<14000); });
  await t('Rate limit: quá 12 lượt/phút/IP → 429',async()=>{ mockGemini(GOOD); const h={'x-forwarded-for':'9.9.9.9'}; let last; for(let i=0;i<13;i++) last=await call('POST',{text:'x'},h); assert.strictEqual(last.status,429); assert.strictEqual(last.json.error,'rate_limited'); });
  await t('Không cache phản hồi',async()=>{ mockGemini(GOOD); const r=await call('POST',{text:'x'}); assert.strictEqual(r.headers['Cache-Control'],'no-store'); });
  console.log(`\n${pass} pass, ${fail} fail`); process.exitCode=fail?1:0;
})();
