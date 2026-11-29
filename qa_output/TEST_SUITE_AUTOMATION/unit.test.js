// Unit test thư viện giải mã. Chạy: node qa_output/TEST_SUITE_AUTOMATION/unit.test.js
const assert=require('assert'); const path=require('path');
const L=require(process.env.SOS_LIB||path.join(__dirname,'..','..','src','lib.js'));
let pass=0, fail=0; function t(name,fn){ try{fn();pass++;console.log('  ✓',name)}catch(e){fail++;console.log('  ✗',name,'\n    ',e.message)} }
console.log('UNIT · lib.js');
const roles=['mf','fm'], xhs=['anh-em','em-anh','to-cau','minh-ban'], tones=['warm','normal','cold'];
t('Kho câu ≥ 35 cho mỗi chiều, có câu riêng Nam/Nữ',()=>{ const a=L.list({role:'mf'}), b=L.list({role:'fm'}); assert(a.length>=35&&b.length>=35); assert(b.some(x=>x.id==='fm_movie')&&!a.some(x=>x.id==='fm_movie')); assert(a.some(x=>x.id==='mf_brother')&&!b.some(x=>x.id==='mf_brother')); });
t('Đủ 7 nhóm tâm lý + MXH + cờ đỏ',()=>{ const g=new Set(L.list({role:'mf'}).map(x=>x.group)); ['refuse','friend','vague','flirt','test','disrespect','dry','social','safety'].forEach(k=>assert(g.has(k),k)); });
t('6 tín hiệu MXH',()=>assert.strictEqual(L.list({role:'mf'}).filter(x=>x.group==='social').length,6));
t('Không còn placeholder {X} ở mọi tổ hợp vai/xưng hô/thái độ',()=>{ for(const role of roles)for(const xh of xhs)for(const tone of tones){ const o={role,xh,tone}; const all=L.list(o).concat(['refuse','friend','vague','flirt','test','disrespect','safety','dry'].map(g=>L.generic(g,o,'x'))).concat(L.GHOST.map(g=>L.ghost(g.id,o))); all.forEach(it=>{ assert(!/\{\w+\}/.test(JSON.stringify(it)),it.id+' '+role+xh+tone); }); } });
t('Mỗi sắc thái có 3 biến thể khác nhau',()=>{ for(const role of roles){ const o={role}; L.list(o).concat(L.GHOST.map(g=>L.ghost(g.id,o))).forEach(it=>it.replies.forEach(r=>assert(r.variants.length>=3,it.id))); } });
t('Dịch sang tiếng người < 20 chữ (cả 2 giọng), có con dấu',()=>{ for(const role of roles) L.list({role}).forEach(it=>{ assert(it.stamp); it.hu.forEach(h=>assert(h.split(/\s+/).length<20,it.id+': '+h)); }); });
t('Đèn tín hiệu theo ngưỡng 60/35',()=>{ assert.strictEqual(L.light(60).k,'green'); assert.strictEqual(L.light(59).k,'amber'); assert.strictEqual(L.light(35).k,'amber'); assert.strictEqual(L.light(34).k,'red'); });
t('Thái độ dạo này đẩy % lên/xuống',()=>{ const w=L.decode('tự nhiên nhớ em ghê',{role:'mf',tone:'warm'}).item.temp, n=L.decode('tự nhiên nhớ em ghê',{role:'mf',tone:'normal'}).item.temp, c=L.decode('tự nhiên nhớ em ghê',{role:'mf',tone:'cold'}).item.temp; assert(w>n&&n>c,[w,n,c]); });
t('% luôn trong 0–100',()=>{ for(const role of roles)for(const tone of tones) L.list({role,tone}).forEach(it=>assert(it.temp>=0&&it.temp<=100)); });
t('Đảo xưng hô theo vai: câu của họ dùng ngôi của họ',()=>{ const it=L.list({role:'fm',xh:'em-anh'}).find(x=>x.id==='fm_career'); assert.strictEqual(it.q,'Đợi anh ổn định sự nghiệp đã'); assert(/^Em /.test(it.replies[2].variants[0])); const t2=L.list({role:'fm',xh:'to-cau'}).find(x=>x.id==='fm_career'); assert.strictEqual(t2.q,'Đợi cậu ổn định sự nghiệp đã'); });
const cases=[['dạo này em bận lắm','mf','busy'],['Tối nay qua nhà anh xem phim không?','fm','fm_movie'],['Anh không muốn ràng buộc lúc này','fm','fm_nostring'],['Đợi anh ổn định sự nghiệp đã','fm','fm_career'],['em coi anh như anh trai thôi','mf','mf_brother'],['haha','mf','haha'],['ok','mf','ok'],['cho em mượn 5 triệu','mf',null,'safety'],['khuya rồi qua phòng anh đi','fm','nightonly'],['Lan đã thu hồi một tin nhắn','mf','unsend'],['không rep mà vẫn up story đi chơi','mf','storynorep'],['gửi reel mỗi ngày','fm','streak'],['mọi thứ cứ tuỳ duyên đi','fm','tuyduyen'],['hôm qua đi với ai vậy','mf','whowith']];
cases.forEach(([q,role,id,grp])=>t('Phân loại: '+q,()=>{ const d=L.decode(q,{role}); assert(d.item,'không khớp'); if(id) assert.strictEqual(d.item.id,id); if(grp) assert.strictEqual(d.item.group,grp); }));
t('"từ" không bị bắt nhầm là "ừ"',()=>{ const d=L.decode('từ hôm qua tới giờ',{role:'mf'}); assert(!d.item||d.item.id!=='ok'); });
t('Câu lạ trả về match none để hiện 3 nút sắc thái',()=>assert.strictEqual(L.decode('trời hôm nay đẹp quá',{role:'mf'}).match,'none'));
t('Chuỗi rỗng trả null',()=>{ assert.strictEqual(L.decode('',{role:'mf'}),null); assert.strictEqual(L.decode('   \n ',{role:'mf'}),null); });
const clean=[['21:45 Minh Anh: Thôi để hôm khác nhé','thôi để hôm khác nhé'],['[21:45] Minh Anh: Thôi để hôm khác nhé','thôi để hôm khác nhé'],['Hôm nay 21:45\nTôi: đi cà phê không\nMinh Anh: Thôi để hôm khác nhé\nĐã xem','thôi để hôm khác nhé'],['29/11/2026, 21:45 - Lan: dạo này em bận lắm','dạo này em bận lắm'],['Lan: ok\n10:02 PM','ok'],['dạo này em bận lắm 22:10','dạo này em bận lắm']];
clean.forEach(([i,o])=>t('Lọc rác: '+JSON.stringify(i),()=>assert.strictEqual(L.focusLine(i).line,o)));
t('20 quẻ hôm nay',()=>assert.strictEqual(L.FORTUNES.length,20));
t('Cờ đỏ an toàn có hướng dẫn 113/111',()=>{ const it=L.list({role:'mf'}).find(x=>x.id==='control'); assert(/113/.test(it.safety)); });
t('Giọng mỏ hỗn không dùng từ lăng mạ',()=>{ const bad=/(ngu|đồ khốn|con điên|thằng|con đó|béo|xấu như|óc chó)/i; for(const role of roles) L.list({role}).forEach(it=>assert(!bad.test(it.hu[1]),it.id+': '+it.hu[1])); });
console.log(`\n${pass} pass, ${fail} fail`); process.exitCode=fail?1:0;
