/* ===== Giải Mã — thư viện + giải mã cục bộ (thuần, không DOM, test được bằng Node) ===== */
var Lib = (function(){
  var CATS = [
    {id:'busy', t:'Bận & né'},
    {id:'soft', t:'Từ chối mềm'},
    {id:'vague', t:'Mập mờ'},
    {id:'dry', t:'Cụt lủn'},
    {id:'sulk', t:'Dỗi ngầm'},
    {id:'green', t:'Tín hiệu xanh'},
    {id:'probe', t:'Thử & dò'},
    {id:'red', t:'Cờ đỏ'}
  ];
  // q: câu ĐỐI PHƯƠNG nói ({I}=đối phương tự xưng, {U}=đối phương gọi bạn). Phần còn lại: {I}=bạn, {U}=đối phương, {P}=cô ấy/anh ấy.
  // temp: nhiệt độ 0 (lạnh) – 100 (nóng)
  var L = [
    // ---------- BẬN & NÉ ----------
    {id:'busy', cat:'busy', temp:30, q:'Dạo này {I} bận lắm', kw:['bận lắm','bận quá','dạo này bận','bận xíu','busy'],
      lit:'{Pc} đang có nhiều việc.', truth:'Bận thật thì người ta vẫn nói kèm thời điểm khác: "bận đến thứ 6, cuối tuần nhé". Bận mà không có mốc nào, lặp lại 2–3 lần, thường là ưu tiên của {P} đang ở chỗ khác.',
      check:'Lần tới chỉ hỏi một câu có 2 lựa chọn thời gian. Có đề xuất lại là bận thật.',
      r:['Ừ {U} cứ lo việc đi, khi nào thong thả thì báo {I} nhé.','Bận vậy thì {I} xin một slot 30 phút trong lịch, trả bằng trà sữa được không?','Ok {U}. Khi nào rảnh thì {U} hẹn {I} nha, {I} đợi tín hiệu từ {U}.']},
    {id:'seeyou', cat:'busy', temp:35, q:'Để xem cuối tuần sao đã', kw:['để xem','de xem','xem sao đã','tính sau','để tính'],
      lit:'Chưa chắc lịch.', truth:'Người muốn gặp thường chốt hoặc đưa giờ khác. "Để xem" không hạn là cách giữ lựa chọn mở, chờ xem có kế hoạch nào hơn không.',
      check:'Hỏi một mốc: "thứ 6 {U} báo {I} được không?". Không báo đúng hạn là câu trả lời.',
      r:['Ok, thứ 6 {U} báo {I} nhé để {I} xếp lịch.','Được, {I} giữ chỗ cho {U} tới tối thứ 6, sau đó vé được bán cho người khác nha.','{Ic} chốt lịch trước thứ 6. {Uc} đi được thì báo, không thì hẹn dịp khác.']},
    {id:'someday', cat:'busy', temp:45, q:'Hôm nào rảnh đi cà phê nhé', kw:['hôm nào rảnh','khi nào rảnh','bữa nào','hôm nào đi','dịp nào'],
      lit:'Một lời mời chung chung.', truth:'Lời mời không ngày giờ là phép lịch sự, chưa phải kế hoạch. Có thể {P} thật lòng nhưng ngại chốt.',
      check:'Biến nó thành lịch thật. {Pc} nhận là thật lòng.',
      r:['Chốt luôn đi, thứ 7 này 4h chiều được không {U}?','"Hôm nào" là thứ mấy để {I} đặt lịch?','{Ic} rảnh thứ 7 hoặc chủ nhật này, {U} chọn một ngày nhé.']},
    {id:'later', cat:'busy', temp:35, q:'Tuần sau {I} báo lại nha', kw:['báo lại','bao lai','tuần sau báo','để sau nha'],
      lit:'Hoãn quyết định.', truth:'Nếu {P} báo lại đúng hẹn: tốt. Nếu không, bạn đã có câu trả lời và không cần hỏi lại.',
      check:'Đợi đúng hạn. Không nhắc.',
      r:['Ok, {I} đợi tin {U}.','Ok, {I} đặt nhắc lịch rồi đó nha.','Ok. Không thấy {U} báo thì {I} hiểu là lần này không được nhé.']},
    {id:'tired', cat:'busy', temp:40, q:'Dạo này {I} mệt lắm, không muốn ra ngoài', kw:['mệt lắm','mệt quá','không muốn ra ngoài','lười ra ngoài','mệt mỏi'],
      lit:'{Pc} đang cạn năng lượng.', truth:'Có thể thật, nhất là khi {P} vẫn nhắn chuyện khác đều đặn. Nếu chỉ mệt khi bạn rủ, đó là lời từ chối nhẹ.',
      check:'Đề xuất một thứ nhẹ, gần nhà {P}, 30 phút. Vẫn từ chối thì lùi.',
      r:['Vậy {U} nghỉ ngơi đi, khoẻ rồi tính.','Mệt thì {I} ship trà sữa tới, không cần ra ngoài, chịu không?','Hiểu rồi. Khi nào {U} muốn ra ngoài thì rủ {I} nhé.']},
    {id:'textlater', cat:'busy', temp:40, q:'Đang có việc chút, nhắn sau nha', kw:['nhắn sau','có việc chút','tí nhắn','lát nhắn','nói sau nha'],
      lit:'Đang bận ngay lúc này.', truth:'Hoàn toàn bình thường. Chỉ đáng để ý nếu "nhắn sau" không bao giờ đến.',
      check:'Không nhắn thêm. Xem {P} có quay lại không.',
      r:['Ok {U}, cứ làm đi.','Ok, {I} lấy số thứ tự rồi nha.','Ok. (Rồi không nhắn gì thêm.)']},
    {id:'sleep', cat:'busy', temp:30, q:'{Ic} ngủ đây (lúc mới 9 giờ)', kw:['ngủ đây','đi ngủ','ngủ trước','ngu day','đi ngủ đây'],
      lit:'Kết thúc cuộc trò chuyện.', truth:'Nếu thường xuyên, sớm, ngay khi bạn mở chủ đề dài, {P} muốn dừng chat. Không hẳn là ghét, nhưng chat với bạn đang không phải ưu tiên.',
      check:'Hôm sau {P} có tự nhắn lại trước không.',
      r:['Ngủ ngon nhé {U}.','Ngủ sớm vậy là đang tích điểm sức khoẻ à. Ngủ ngon.','Ngủ ngon. Mai {I} bận, có gì {U} nhắn {I} nha.']},
    {id:'withfriends', cat:'busy', temp:35, q:'Hôm đó {I} hẹn bạn rồi', kw:['hẹn bạn rồi','có hẹn rồi','đi với bạn rồi','kẹt lịch','có lịch rồi'],
      lit:'Trùng lịch.', truth:'Một lần là chuyện thường. Điều quan trọng là câu tiếp theo: có "hay hôm khác nhé" hay không.',
      check:'Nếu {P} không đề xuất ngày khác, đừng mời lại trong tuần.',
      r:['Ok, vậy hẹn dịp khác nhé.','Tiếc ghê, vậy {I} xếp hàng chờ lượt sau.','Ok. Khi nào {U} rảnh thì {U} rủ {I} nha.']},
    // ---------- TỪ CHỐI MỀM ----------
    {id:'nice', cat:'soft', temp:25, q:'{Uc} tốt quá / {Uc} tốt lắm', kw:['tốt quá','tốt lắm','tốt bụng','quá tốt','tot qua','người tốt'],
      lit:'Lời khen.', truth:'Khen "tốt" mà không kèm hành động lại gần thường là "mình quý nhưng không rung động". Có thêm chữ "nhưng" phía sau thì gần như chắc.',
      check:'Nhìn câu tiếp theo có "nhưng" không, và {P} có nhận lời gặp riêng không.',
      r:['Cảm ơn {U}, {I} cũng thấy nói chuyện với {U} thoải mái.','Tốt thì được cộng điểm gì không, hay chỉ được phát thẻ người tốt?','Cảm ơn {U}. {Ic} hỏi thật: {U} quý {I} kiểu bạn bè, hay có thể hơn?']},
    {id:'deserve', cat:'soft', temp:10, q:'{Uc} xứng đáng với người tốt hơn', kw:['xứng đáng','người tốt hơn','xung dang'],
      lit:'Lời khen kèm từ chối.', truth:'Đây là từ chối. Phần "xứng đáng" chỉ để câu nói đỡ đau.',
      check:'Không cần kiểm chứng.',
      r:['Cảm ơn {U} đã nói thẳng. Chúc {U} mọi điều tốt.','Vậy {I} đi tìm người tốt hơn đây, cảm ơn lời giới thiệu.','{Ic} hiểu. Mình dừng ở đây nhé.']},
    {id:'friendzone', cat:'soft', temp:10, q:'Mình coi nhau như anh em / bạn thân nhé', kw:['anh em','bạn thân','anh trai','em gái','như bạn','hợp làm bạn'],
      lit:'Đề nghị làm bạn.', truth:'Đây là lời từ chối rõ, chỉ được nói mềm. Ở lại chờ thường kéo dài nỗi buồn.',
      check:'Không cần kiểm chứng.',
      r:['{Ic} hiểu rồi. Cảm ơn {U} đã nói rõ.','Được, nhưng bạn thân thì không đưa đón miễn phí nữa nha.','{Ic} cần chút thời gian và khoảng cách. Khi ổn {I} sẽ là bạn thật sự.']},
    {id:'notready', cat:'soft', temp:15, q:'{Ic} chưa sẵn sàng yêu', kw:['chưa sẵn sàng','chua san sang','chưa muốn yêu','không muốn yêu','chưa muốn quen ai'],
      lit:'Không muốn có quan hệ lúc này.', truth:'Tin lời này. Dù lý do là thật hay là cách từ chối nhẹ, kết quả với bạn như nhau: hiện tại không có cửa.',
      check:'Không cần kiểm chứng. Đây là câu trả lời.',
      r:['{Ic} hiểu, cảm ơn {U} đã nói thật.','Ok, {I} không ép. Bạn bè đi ăn thì vẫn được chứ?','{Ic} tôn trọng. {Ic} sẽ lùi lại để {U} thoải mái.']},
    {id:'career', cat:'soft', temp:20, q:'{Ic} đang tập trung cho sự nghiệp', kw:['sự nghiệp','su nghiep','tập trung công việc','tập trung học','lo học'],
      lit:'Ưu tiên công việc, học hành.', truth:'Người thích bạn vẫn dành ra thời gian dù bận. Câu này thường nghĩa là bạn chưa đủ ưu tiên để chen vào lịch.',
      check:'Hỏi một buổi rất ngắn, rất gần chỗ {P}. Vẫn từ chối thì đó là câu trả lời.',
      r:['{Ic} hiểu và ủng hộ {U}. Khi nào {U} có thời gian thì báo {I}.','Sự nghiệp có cho nghỉ giải lao 45 phút uống cà phê không?','Ok {U}. {Ic} sẽ không làm phiền nữa, khi nào {U} muốn thì nhắn {I}.']},
    {id:'nomatch', cat:'soft', temp:5, q:'Mình không hợp lắm', kw:['không hợp','khong hop','không hợp nhau'],
      lit:'Không phù hợp.', truth:'Từ chối rõ. Tranh luận xem có "hợp" hay không là vô ích.',
      check:'Không cần.',
      r:['Cảm ơn {U} đã thẳng thắn với {I}.','Ok, ít ra mình hợp ở chỗ đều thích sự thẳng thắn.','{Ic} hiểu. Chúc {U} tìm được người hợp hơn.']},
    {id:'spoil', cat:'soft', temp:25, q:'Mình sợ mất tình bạn này lắm', kw:['mất tình bạn','ảnh hưởng tình bạn','sợ mất bạn','giữ tình bạn'],
      lit:'Lo tình bạn đổ vỡ.', truth:'Thường là "không" nhưng {P} quý bạn đủ để không muốn mất bạn. Hiếm khi là "có nhưng sợ".',
      check:'Nếu là "có nhưng sợ", {P} sẽ vẫn chủ động gần bạn sau câu này. Nếu {P} giữ khoảng cách, đó là "không".',
      r:['{Ic} hiểu. Tình bạn này với {I} cũng quan trọng.','Yên tâm, {I} không bỏ bạn đâu, chỉ cần thêm vài hôm để quen lại thôi.','{Ic} tôn trọng. {Ic} sẽ cần chút khoảng cách trước khi làm bạn bình thường.']},
    {id:'nospend', cat:'soft', temp:30, q:'{Uc} đừng tốn tiền cho {I} nữa', kw:['đừng tốn tiền','tốn tiền cho','đừng mua','đừng tặng','không cần mua'],
      lit:'Không muốn nhận quà, không muốn bạn chi.', truth:'Thường là {P} thấy áp lực vì nhận nhiều hơn cho, hoặc không muốn mắc nợ một người {P} không có ý định đáp lại.',
      check:'Ngừng quà. Xem {P} có vẫn muốn gặp khi không có gì kèm theo.',
      r:['Ok {U}, {I} hiểu rồi.','Vậy lần sau {U} bao {I} cốc trà đá là hoà nha.','Được. Lần sau mình chia đôi cho thoải mái nhé.']},
    // ---------- MẬP MỜ ----------
    {id:'natural', cat:'vague', temp:45, q:'Mình cứ tự nhiên thôi', kw:['tự nhiên','tu nhien','từ từ','đừng vội','cứ để tự nhiên'],
      lit:'Không muốn áp lực.', truth:'Có thể là muốn đi chậm thật, cũng có thể là không muốn cam kết nhưng vẫn muốn giữ bạn. Phân biệt bằng hành động: đi chậm mà vẫn đầu tư, hay "tự nhiên" nghĩa là chỉ bạn chủ động.',
      check:'Hai tuần tới {P} có chủ động lần nào không.',
      r:['Ừ, {I} cũng không muốn vội. Nhưng {I} vẫn muốn gặp {U} thường hơn.','Tự nhiên thì {I} tự nhiên rủ {U} đi ăn tối thứ 7 nhé.','Tự nhiên thì được, nhưng {I} cũng cần biết mình đang đi về đâu. {Uc} nghĩ sao?']},
    {id:'whatarewe', cat:'vague', temp:35, q:'Mình là gì của nhau đâu mà…', kw:['là gì của nhau','gì của nhau đâu','có là gì đâu','mình đâu là gì'],
      lit:'Nhắc rằng hai người chưa có danh phận.', truth:'Nếu nói khi bạn hỏi han, ghen, lo lắng: {P} đang đặt ranh giới, nhắc bạn đừng đòi hỏi như người yêu. Thường là tín hiệu {P} chưa muốn đi xa hơn.',
      check:'Hỏi thẳng một lần {P} có muốn là gì của nhau không. Né thì bạn có câu trả lời.',
      r:['Ừ đúng, {I} không có quyền đòi hỏi. Xin lỗi nhé.','Thì vậy nên {I} mới đang ứng tuyển đó.','Đúng là chưa là gì. Nên {I} muốn hỏi: {U} có muốn mình là gì đó không?']},
    {id:'nothink', cat:'vague', temp:40, q:'{Uc} đừng nghĩ nhiều', kw:['đừng nghĩ nhiều','nghĩ nhiều quá','suy nghĩ nhiều','đừng overthink'],
      lit:'Mọi chuyện không nghiêm trọng như bạn nghĩ.', truth:'Có thể là trấn an thật. Nhưng nếu bạn vừa hỏi về mối quan hệ, đây là cách lảng câu hỏi mà không trả lời.',
      check:'Câu hỏi của bạn đã được trả lời chưa? Nếu chưa, {P} đang né.',
      r:['Ok, {I} không nghĩ nữa.','Không nghĩ thì {U} trả lời giúp {I} cho đỡ phải nghĩ nha.','{Ic} không nghĩ nhiều, {I} chỉ cần một câu trả lời rõ thôi.']},
    {id:'nolabel', cat:'vague', temp:40, q:'Mình vẫn vui mà, cần gì phải gọi tên', kw:['gọi tên','cần gì danh phận','danh phận làm gì','không cần danh phận','không thích ràng buộc','ràng buộc'],
      lit:'Không muốn định nghĩa mối quan hệ.', truth:'{Pc} thích những gì đang có nhưng không muốn cam kết. Ổn nếu bạn cũng vậy. Nếu bạn muốn nghiêm túc, đây là chỗ hai người lệch nhau.',
      check:'Tự hỏi: nếu 6 tháng nữa vẫn y như bây giờ, mình có ổn không?',
      r:['Ừ, {I} cũng thấy vui.','Không gọi tên thì {I} lưu danh bạ là "chưa đặt tên" vậy.','Vui thật, nhưng {I} là người cần rõ ràng. {Ic} muốn mình nghiêm túc. Còn {U}?']},
    {id:'time', cat:'vague', temp:45, q:'Cho {I} thêm thời gian nha', kw:['thêm thời gian','cần thời gian','cho em thời gian','cho anh thời gian','để thời gian trả lời'],
      lit:'Chưa sẵn sàng quyết.', truth:'Câu trả lời hợp lệ. Nhưng thời gian không hạn thì dễ thành chờ mãi. Thường {P} còn phân vân thật, hoặc chưa biết cách nói không.',
      check:'Đặt cho mình một mốc (2–3 tuần). Trong thời gian đó {P} có chủ động gần bạn không.',
      r:['Ừ, {U} cứ thoải mái suy nghĩ.','Ok, {I} kiên nhẫn. Nhưng đừng để {I} đợi tới mùa World Cup sau nha.','Được. {Ic} sẽ không hối, nhưng {I} mong có câu trả lời trong vài tuần tới.']},
    {id:'whatyouwant', cat:'vague', temp:55, q:'Rốt cuộc {U} muốn gì ở {I}?', kw:['muốn gì ở','rốt cuộc muốn gì','anh muốn gì','em muốn gì','muốn gì vậy'],
      lit:'Hỏi ý định của bạn.', truth:'{Pc} muốn bạn nói rõ. Có thể vì {P} cũng có cảm xúc và cần chắc chắn, hoặc vì {P} thấy bạn mập mờ khó chịu.',
      check:'Trả lời thật. Đây là cơ hội hiếm.',
      r:['{Ic} muốn tìm hiểu {U} nghiêm túc.','{Ic} muốn một suất đi ăn tối mỗi tuần và một chỗ trong danh bạ có tim.','{Ic} thích {U}. {Ic} muốn mình thử bên nhau. Còn {U} thì sao?']},
    // ---------- CỤT LỦN ----------
    {id:'haha', cat:'dry', temp:30, q:'Haha', kw:['haha','hihi','hehe','kkk','=))'],
      lit:'Đã đọc và thấy vui (hoặc không biết nói gì).', truth:'Một lần thì chẳng sao. Nếu đa số tin của {P} là vậy trong khi bạn viết dài, {P} đang không đầu tư vào cuộc trò chuyện.',
      check:'Dừng kéo chuyện. Xem {P} có tự mở chủ đề mới không.',
      r:['(Không cần trả lời. Để cuộc trò chuyện dừng ở đây.)','Một chữ "haha" chấm 7/10, lần sau {I} cần 3 chữ "ha" mới tính.','(Không nhắn thêm. Để {P} là người mở lời tiếp.)']},
    {id:'ok', cat:'dry', temp:25, q:'Ừ / Ok / Oke', kw:['ừ','ok','oke','okie','uh','ờ','ukm','um','ừm'],
      lit:'Đồng ý, đã nhận.', truth:'Nếu là trả lời cho một kế hoạch: bình thường. Nếu là trả lời cho một câu chuyện bạn kể dài: {P} không muốn tiếp chuyện.',
      check:'Đừng hỏi "sao trả lời cụt vậy". Để khoảng lặng.',
      r:['(Không cần trả lời.)','Ok của {U} nghe như ok một sao trên app vậy.','(Dừng ở đây. Lần sau nhắn khi có lý do cụ thể.)']},
    {id:'really', cat:'dry', temp:30, q:'Vậy à', kw:['vậy à','vậy hả','thế à','zậy à','vậy sao'],
      lit:'Ghi nhận.', truth:'"Vậy à" không kèm câu hỏi tiếp là không tò mò. Kèm câu hỏi tiếp thì là đang nghe thật.',
      check:'Có câu hỏi nào theo sau không.',
      r:['Ừ, vậy đó.','Ừ, kể tiếp thì dài lắm, để gặp kể nha.','(Không kể thêm. Đổi chủ đề hoặc dừng.)']},
    {id:'emoji', cat:'dry', temp:30, q:'(Chỉ thả một icon 👍 hoặc thả tim)', kw:['👍','icon','sticker','❤'],
      lit:'Đã thấy.', truth:'Thả cảm xúc thay vì trả lời là cách kết thúc nhẹ nhàng. Không xấu, nhưng cũng không mở thêm gì.',
      check:'Không nhắn bồi.',
      r:['(Không cần trả lời.)','(Thả lại một icon, rồi dừng.)','(Dừng. Lần sau mở lời bằng một lời mời cụ thể.)']},
    {id:'seen', cat:'dry', temp:15, q:'(Đã xem, không trả lời)', kw:['seen','đã xem','đã seen','không rep','không trả lời'],
      lit:'Đã đọc.', truth:'Một lần có thể là bận rồi quên. Lặp lại nhiều lần, nhất là với câu hỏi trực tiếp, là đang không ưu tiên bạn.',
      check:'Không nhắn thêm "?" hay "sao không rep". Đợi 2–3 ngày.',
      r:['(Không nhắn gì. Đợi.)','(Không nhắn gì. Thật đấy.)','(Nếu sau 3–4 ngày vẫn im, coi như câu trả lời.)']},
    {id:'hmm', cat:'dry', temp:35, q:'Hmm / Ờm', kw:['hmm','hm','ờm','uhm','ừm ừm'],
      lit:'Đang lưỡng lự.', truth:'Thường là {P} chưa đồng ý với điều bạn nói, hoặc không biết trả lời sao cho khỏi mất lòng.',
      check:'Hỏi nhẹ một lần: "{U} thấy sao?" rồi để {P} nói.',
      r:['{Uc} thấy sao, cứ nói thật nhé.','"Hmm" này là hmm suy nghĩ hay hmm hết muốn nói chuyện?','Nếu {U} không thích thì cứ nói, {I} ok mà.']},
    // ---------- DỖI NGẦM ----------
    {id:'nothing', cat:'sulk', temp:50, q:'Thôi, không có gì đâu', kw:['không có gì','thôi kệ','không sao đâu','kệ đi','thôi bỏ đi'],
      lit:'Không có vấn đề gì.', truth:'Thường là có. {Pc} đang buồn hoặc dỗi và muốn bạn hỏi tiếp, nhẹ nhàng.',
      check:'Hỏi một lần, nhẹ, không ép.',
      r:['Nếu có gì {U} muốn kể thì {I} nghe nhé, không cần ngay đâu.','"Không có gì" nghe nặng ký lắm đó. Cần {I} mua trà sữa chuộc lỗi không?','{Ic} cảm giác có chuyện. Khi nào {U} sẵn sàng thì nói với {I}.']},
    {id:'whatever', cat:'sulk', temp:40, q:'Tuỳ {U} / Sao cũng được', kw:['tuỳ anh','tùy anh','tuỳ em','tùy em','tuỳ bạn','sao cũng được','gì cũng được'],
      lit:'Bạn quyết đi.', truth:'Nếu là chọn quán ăn: thật sự sao cũng được. Nếu là sau một cuộc tranh luận: {P} đang không vui và không muốn nói tiếp.',
      check:'Xem ngữ cảnh: đang chọn món, hay đang cãi nhau.',
      r:['Vậy {I} chọn nhé, không thích thì {U} nói liền.','Tuỳ {I} thì {I} chọn món {U} thích nhất.','Nghe như {U} đang không vui. Mình nói chuyện chút được không?']},
    {id:'gohave', cat:'sulk', temp:45, q:'Ừ {U} cứ đi đi, vui vẻ', kw:['cứ đi đi','đi vui vẻ','anh vui là được','em vui là được','đi đi'],
      lit:'Cho phép bạn đi.', truth:'Thường kèm chút dỗi: {P} muốn được rủ hoặc muốn bạn để ý hơn. Có thể là tín hiệu {P} quan tâm.',
      check:'Rủ {P} một dịp khác, cụ thể.',
      r:['Ừ, {I} về sớm, mai kể {U} nghe.','Đi chơi mà thiếu {U} thì kém vui 30%, tuần sau mình đi riêng nhé.','Hôm nay {I} lỡ hẹn rồi. Thứ 7 này {I} dành cho {U}, ok không?']},
    {id:'dot', cat:'sulk', temp:30, q:'(Chỉ nhắn một dấu chấm, hoặc "Ừ." có dấu chấm)', kw:['dấu chấm','ừ.','ok.','.'],
      lit:'Câu trả lời ngắn có dấu chấm.', truth:'Với nhiều người trẻ, dấu chấm cuối câu ngắn đọc thành lạnh hoặc khó chịu. Có thể {P} đang không vui, cũng có thể chỉ là thói quen gõ.',
      check:'So với cách {P} nhắn thường ngày.',
      r:['Có chuyện gì không {U}?','Dấu chấm này nghe lạnh ghê, {I} có làm gì sai không?','Nếu {I} làm {U} khó chịu thì nói {I} biết nhé.']},
    // ---------- TÍN HIỆU XANH ----------
    {id:'late', cat:'green', temp:75, q:'Sao giờ mới nhắn?', kw:['giờ mới nhắn','sao lâu','sao giờ mới','đợi mãi','chờ mãi'],
      lit:'Hỏi vì bạn trả lời muộn.', truth:'Tín hiệu tốt: {P} để ý và chờ tin bạn. Có thể kèm hơi dỗi.',
      check:'Không cần. Đáp lại ấm áp.',
      r:['Xin lỗi nha, nãy {I} bận chút. Giờ thì rảnh rồi.','Đợi {I} à? Vậy là có người nhớ {I} rồi.','Bận chút thôi. Mai đi ăn trưa với {I} không, coi như bù cho {U}?']},
    {id:'care', cat:'green', temp:65, q:'Nhớ ăn uống đầy đủ nha', kw:['ăn uống','giữ sức khỏe','giữ sức khoẻ','ngủ sớm đi','mặc ấm','nhớ ăn'],
      lit:'Quan tâm.', truth:'Tín hiệu ấm. Nhưng quan tâm bằng chữ là rẻ. Kết hợp với việc {P} có nhận lời gặp không thì mới đủ.',
      check:'Mời gặp. Quan tâm thật thì {P} sẽ muốn gặp.',
      r:['Cảm ơn {U}, {U} cũng vậy nhé.','Vậy cuối tuần {U} giám sát {I} ăn uống trực tiếp được không?','Ăn một mình chán lắm, thứ 7 ăn cùng {I} nhé.']},
    {id:'anyone', cat:'green', temp:70, q:'Dạo này có ai để ý chưa?', kw:['có ai để ý','để ý ai','người yêu chưa','có bồ chưa','crush ai','có ai chưa'],
      lit:'Hỏi thăm chuyện tình cảm của bạn.', truth:'Thường là tín hiệu tốt: {P} đang dò xem bạn còn "trống" không.',
      check:'Trả lời thật và hỏi lại, xem phản ứng.',
      r:['Có, mà người đó hơi khó đoán. Còn {U}?','Đang có một người, mà người đó vừa hỏi câu này xong.','Có. Là {U} đó. {Uc} thấy sao?']},
    {id:'fun', cat:'green', temp:80, q:'Hôm nay vui ghê, lần sau đi tiếp nha', kw:['vui ghê','vui quá','lần sau đi tiếp','lần sau đi nữa','đi tiếp nha','hôm nay vui'],
      lit:'{Pc} thích buổi gặp.', truth:'Tín hiệu xanh rõ. {Pc} vừa tự đề xuất lần sau.',
      check:'Chốt "lần sau" trong 3–5 ngày tới.',
      r:['{Ic} cũng thấy vui lắm. Lần sau {U} chọn chỗ nhé.','Ok, {I} đặt lịch hẹn tái khám tuần sau luôn.','Vui thật. Thứ 7 tuần sau {I} rủ {U} đi [hoạt động] nhé?']},
    {id:'doing', cat:'green', temp:60, q:'{Uc} đang làm gì đó?', kw:['đang làm gì','làm gì đó','đang làm chi','dang lam gi'],
      lit:'Mở lời.', truth:'{Pc} chủ động nhắn trước, không vì việc gì cụ thể. Đó là dấu hiệu muốn nói chuyện với bạn.',
      check:'Nếu {P} mở lời kiểu này đều đặn, tín hiệu tốt.',
      r:['Đang [việc bạn làm], còn {U}?','Đang nghĩ xem ai sẽ nhắn {I} trước, và {U} thắng rồi.','Đang rảnh nè. Tối nay đi dạo không?']},
    {id:'home', cat:'green', temp:75, q:'Về đến nhà thì nhắn {I} nha', kw:['về nhà nhắn','về tới nhà','về đến nhà','về nhà thì nhắn'],
      lit:'Muốn biết bạn về an toàn.', truth:'Quan tâm thật, kiểu người thân. Tín hiệu ấm.',
      check:'Nhắn khi về, giữ ngắn và ấm.',
      r:['{Ic} về rồi nè. Cảm ơn {U} hôm nay nhé.','Báo cáo: đã về căn cứ an toàn.','Về rồi. Hôm nay vui lắm, lần sau gặp sớm nha.']},
    {id:'tellme', cat:'green', temp:70, q:'Kể {I} nghe đi', kw:['kể em nghe','kể anh nghe','kể nghe đi','kể đi','kể tiếp'],
      lit:'Muốn nghe thêm.', truth:'Tò mò về bạn là tín hiệu quan tâm thật.',
      check:'Kể, và hỏi lại {P}.',
      r:['Dài lắm, để {I} kể từ đầu nhé…','Kể qua tin nhắn mất hay, gặp {I} kể bản đầy đủ.','Chuyện này phải kể trực tiếp mới đã. Mai cà phê không?']},
    {id:'lookslike', cat:'green', temp:65, q:'(Gửi meme/ảnh) "Giống {U} ghê"', kw:['giống anh','giống em','giống bạn','nhìn giống','meme'],
      lit:'Chia sẻ thứ khiến {P} nhớ tới bạn.', truth:'{Pc} đang nghĩ về bạn cả khi không nói chuyện. Tín hiệu tốt.',
      check:'Đáp lại cùng năng lượng.',
      r:['Haha giống thật, sao {U} tìm hay vậy.','Phỉ báng, {I} đẹp hơn con này ít nhất 2%.','Giống thật. Mai gặp để {U} so sánh trực tiếp nhé.']},
    // ---------- THỬ & DÒ ----------
    {id:'many', cat:'probe', temp:55, q:'{Uc} nói chuyện với nhiều người lắm hả?', kw:['nhiều người lắm','nói chuyện với nhiều','nhắn với nhiều','thả thính nhiều'],
      lit:'Hỏi bạn có đang tìm hiểu nhiều người không.', truth:'{Pc} đang dò xem mình có đặc biệt không. Thường là tín hiệu có quan tâm.',
      check:'Trả lời thật, không khoe, không né.',
      r:['Không, {I} chỉ nhắn nhiều với {U} thôi.','Nhiều lắm, nhưng {U} là người duy nhất {I} chờ tin.','Không. {Ic} đang chỉ tìm hiểu {U}.']},
    {id:'whoami', cat:'probe', temp:60, q:'{Uc} nghĩ {I} là người thế nào?', kw:['nghĩ em là người','nghĩ anh là người','người thế nào','thấy em sao','thấy anh sao'],
      lit:'Muốn nghe bạn nhận xét.', truth:'{Pc} quan tâm bạn nghĩ gì về mình. Tín hiệu ấm nhẹ.',
      check:'Trả lời cụ thể, chân thành, không tâng bốc.',
      r:['{Ic} thấy {U} [chi tiết cụ thể bạn để ý], và {I} quý điều đó.','Nguy hiểm, vì nói chuyện với {U} làm {I} quên giờ.','{Ic} thấy {U} rất đặc biệt với {I}. Đó là lý do {I} hay rủ {U}.']},
    {id:'allsame', cat:'probe', temp:40, q:'Con trai / con gái ai cũng vậy', kw:['ai cũng vậy','ai cũng như nhau','đàn ông ai cũng','con trai ai cũng','con gái ai cũng'],
      lit:'Tổng quát hoá.', truth:'{Pc} có thể từng tổn thương và đang thủ thế. Hoặc đang thử xem bạn có khác không.',
      check:'Không cãi. Chứng minh bằng việc giữ lời.',
      r:['Có thể {U} từng gặp chuyện không vui. {Ic} không hứa gì, cứ nhìn {I} làm.','Vậy {I} xin làm ngoại lệ thử nghiệm.','{Ic} không tranh luận đâu. Cứ để thời gian trả lời nhé.']},
    {id:'ifaway', cat:'probe', temp:55, q:'Nếu {I} đi xa thì {U} có nhớ không?', kw:['đi xa','có nhớ không','có nhớ em','có nhớ anh','nếu em đi','nếu anh đi'],
      lit:'Câu hỏi giả định.', truth:'{Pc} muốn biết mình có quan trọng với bạn không. Tín hiệu ấm.',
      check:'Trả lời thật lòng.',
      r:['Có chứ.','Nhớ, và chắc {I} sẽ phải mua vé đi theo.','Có. {Ic} sẽ nhớ {U} nhiều.']},
    {id:'busyU', cat:'probe', temp:55, q:'Chắc {U} bận lắm ha', kw:['chắc bận lắm','chắc anh bận','chắc em bận','bận lắm ha','ít nhắn'],
      lit:'Nhận xét rằng bạn ít liên lạc.', truth:'Thường là lời trách nhẹ: {P} để ý bạn nhắn ít đi và muốn bạn chủ động hơn.',
      check:'Nhắn lại, và rủ gặp.',
      r:['Dạo này bận thật, nhưng vẫn nhớ nhắn {U} nè.','Bận nhưng có slot VIP cho {U}. Thứ 7 rảnh không?','Bận chút thôi. Tuần này mình gặp nhé.']},
    // ---------- CỜ ĐỎ ----------
    {id:'money', cat:'red', temp:20, q:'Cho {I} mượn ít tiền được không?', kw:['mượn tiền','vay tiền','chuyển khoản','cho mượn','ứng tiền','gửi tiền'],
      lit:'Hỏi vay.', truth:'Khi chưa có quan hệ rõ ràng, nhất là quen online chưa gặp, đây là cờ đỏ lớn nhất. Kịch bản lừa đảo tình cảm hay bắt đầu đúng như vậy.',
      check:'Từ chối nhẹ nhàng. Xem {P} có còn tìm bạn khi không có tiền không.',
      safety:'Không chuyển tiền cho người chưa gặp trực tiếp, dù lý do nghe gấp đến đâu.',
      r:['{Ic} không tiện hỗ trợ chuyện tiền bạc đâu {U}.','Ví {I} đang ở chế độ tiết kiệm khẩn cấp rồi.','{Ic} không cho vay tiền khi chưa quen thân. Mong {U} hiểu.']},
    {id:'nightonly', cat:'red', temp:30, q:'(Nhắn lúc khuya) Qua nhà {I} chơi không?', kw:['qua nhà','qua phòng','sang nhà','qua nhà em','qua nhà anh','tối nay qua'],
      lit:'Mời về nhà lúc khuya.', truth:'Nếu {P} chỉ xuất hiện lúc khuya và chỉ mời kiểu này, chưa từng hẹn ban ngày: đó là lời mời cho một thứ khác, không phải tìm hiểu.',
      check:'Đề nghị gặp ban ngày ở chỗ công cộng. Phản ứng của {P} là câu trả lời.',
      r:['Muộn rồi, để hôm khác ban ngày mình đi cà phê nhé.','Giờ này {I} chỉ hẹn với cái gối thôi.','{Ic} muốn tìm hiểu nghiêm túc. Nếu {U} cũng vậy, mình đi ăn tối thứ 7 nhé.']},
    {id:'control', cat:'red', temp:25, q:'{Uc} mà đi với ai là biết tay {I}', kw:['biết tay','chết với','cấm đi','không được đi','đi với ai là'],
      lit:'Đe doạ, cấm đoán.', truth:'Nói đùa một lần có thể là ghen vụng về. Lặp lại, hoặc kèm kiểm tra điện thoại, cấm gặp bạn bè: đó là kiểm soát, cờ đỏ thật.',
      check:'Nói rõ ranh giới một lần. Xem {P} tôn trọng hay leo thang.',
      safety:'Nếu bạn thấy sợ hoặc bị kiểm soát, nói với người bạn tin tưởng. Cần hỗ trợ khẩn cấp: gọi 113 hoặc tổng đài 111.',
      r:['{Ic} hiểu {U} lo, nhưng {I} vẫn cần gặp bạn bè.','Câu này nghe hơi đáng sợ đó nha, nói lại nhẹ nhàng hơn được không?','{Ic} không thoải mái với kiểu nói này. Mình cần tôn trọng nhau.']},
    {id:'taken', cat:'red', temp:15, q:'{Ic} có người yêu rồi, nhưng…', kw:['có người yêu rồi','có bồ rồi','đang quen người','có người rồi'],
      lit:'Đã có người yêu.', truth:'Mọi thứ sau chữ "nhưng" không thay đổi sự thật: {P} đang trong một mối quan hệ. Tiến thêm là chen vào chuyện của người khác.',
      check:'Không cần kiểm chứng.',
      r:['Vậy mình dừng ở mức bạn bè nhé.','Ok, {I} rút hồ sơ ứng tuyển.','{Ic} không muốn ở giữa chuyện của {U}. Mình dừng ở đây.']},
    {id:'secret', cat:'red', temp:30, q:'Đừng nói với ai chuyện mình nhé', kw:['đừng nói với ai','giữ bí mật','đừng kể ai','bí mật nha','đừng để ai biết'],
      lit:'Muốn giữ kín.', truth:'Giữ riêng tư lúc đầu là bình thường. Nhưng nếu {P} giấu bạn với mọi người kéo dài, kèm lý do mập mờ, có thể {P} đang có ràng buộc khác.',
      check:'Sau vài tuần, {P} có sẵn sàng gặp bạn bè bạn, hay giới thiệu bạn không.',
      r:['Ok, chuyện của hai đứa thôi.','Yên tâm, {I} kín như két sắt.','Lúc đầu thì ok. Nhưng sao {U} muốn giấu vậy, {I} hỏi thật?']},
    {id:'blame', cat:'red', temp:25, q:'Tại {U} mà {I} mới như vậy', kw:['tại anh','tại em','tại bạn','lỗi của anh','lỗi của em','tại vì anh'],
      lit:'Đổ lỗi.', truth:'Một lần trong lúc nóng giận thì có thể. Nếu lần nào {P} sai cũng thành lỗi của bạn, đó là cờ đỏ.',
      check:'Xem {P} có bao giờ nhận phần sai của mình không.',
      r:['{Ic} xin lỗi phần của {I}. Mình bình tĩnh rồi nói tiếp nhé.','Tạm dừng 10 phút, uống cốc nước rồi nói lại nha.','{Ic} nhận phần của {I}, nhưng không nhận hết. Mình cần nói chuyện công bằng.']}
    ,    // ---------- CÂU ĐẶC THÙ: NỮ GIẢI MÃ NAM ----------
    {id:'fm_movie', cat:'red', for:'fm', temp:25, q:'Tối nay qua nhà {I} xem phim không?', kw:['xem phim không','qua nhà anh xem phim','qua nhà xem phim','netflix','xem phim ở nhà'],
      lit:'Mời về nhà xem phim.', truth:'Nếu chưa từng hẹn ngoài, lời mời đầu tiên đã là về nhà buổi tối, thì "xem phim" thường không phải trọng tâm. {Pc} đang thử xem bạn có dễ dãi không, hơn là muốn tìm hiểu.',
      check:'Đề xuất xem phim ngoài rạp hoặc cà phê ban ngày. Trong 48h, {P} có nhiệt tình y như vậy không.',
      r:['Hôm nay {I} không qua được. Mình ra rạp xem cuối tuần nhé?','Phim hay thì rạp cũng chiếu, {I} bao bắp nước.','{Ic} muốn hẹn ở ngoài trước. Nếu {U} thật sự muốn gặp, thứ 7 cà phê nhé.']},
    {id:'fm_nostring', cat:'vague', for:'fm', temp:30, q:'{Ic} không muốn ràng buộc lúc này', kw:['không muốn ràng buộc','ràng buộc lúc này','chưa muốn ràng buộc','không muốn bị ràng buộc'],
      lit:'Không muốn cam kết.', truth:'Tin lời {P}. Câu này thường nghĩa là {P} muốn những gì đang có mà không phải chịu trách nhiệm của một mối quan hệ. Nếu bạn muốn nghiêm túc, hai người đang lệch nhau.',
      check:'Trong 48h, {P} có nói rõ "lúc này" là đến bao giờ không. Không có mốc là không có kế hoạch.',
      r:['Ừ, {I} hiểu.','Không ràng buộc thì {I} cũng không giặt đồ hộ đâu nha.','{Ic} thì muốn nghiêm túc. Nên có lẽ mình dừng ở đây cho cả hai thoải mái.']},
    {id:'fm_career', cat:'soft', for:'fm', temp:25, q:'Đợi {I} ổn định sự nghiệp đã', kw:['ổn định sự nghiệp','ổn định đã','đợi anh ổn định','lo sự nghiệp trước','chưa ổn định'],
      lit:'Hoãn chuyện tình cảm vì công việc.', truth:'Có người nói thật. Nhưng "đợi" mà không có mốc thời gian, không có hành động giữ kết nối, thường là cách từ chối không phải nói chữ "không".',
      check:'Hỏi thẳng mốc. Trong 48h, {P} có vẫn chủ động gặp bạn dù bận không.',
      r:['{Ic} hiểu, {U} cứ tập trung đi.','Vậy {U} báo {I} lịch ổn định dự kiến, quý mấy năm nào?','{Ic} không đợi một thứ không có ngày. Khi nào {U} sẵn sàng thì mình nói chuyện lại.']},
    {id:'fm_ex', cat:'soft', for:'fm', temp:20, q:'{Ic} chưa quên được người cũ', kw:['người cũ','chưa quên','người yêu cũ','ex'],
      lit:'Còn vướng mối quan hệ trước.', truth:'Đây là lời cảnh báo nên tin. Ở bên một người chưa quên người cũ là làm bản thay thế.',
      check:'Không cần kiểm chứng. Lùi lại.',
      r:['Cảm ơn {U} đã nói thật.','Vậy {I} xin phép không đăng ký vai thay thế nha.','{Ic} hiểu. Khi nào {U} thật sự xong chuyện cũ thì hẵng tính chuyện mới.']},
    {id:'fm_sister', cat:'soft', for:'fm', temp:10, q:'{Ic} coi {U} như em gái', kw:['như em gái','em gái mưa','coi em như em','như em ruột'],
      lit:'Đóng khung bạn trong vai em gái.', truth:'Lời từ chối rõ, nói mềm. Đừng cố chứng minh mình "hơn em gái" bằng cách chăm sóc nhiều hơn.',
      check:'Không cần kiểm chứng.',
      r:['{Ic} hiểu rồi.','Ok, vậy em gái xin nghỉ phép dài hạn.','{Ic} cần chút khoảng cách. Khi ổn {I} sẽ coi {U} là bạn bình thường.']},
    {id:'fm_cute', cat:'green', for:'fm', temp:65, q:'{Uc} dễ thương ghê', kw:['dễ thương','cute','đáng yêu','xinh ghê','xinh quá'],
      lit:'Lời khen.', truth:'Tín hiệu ấm. Nhưng lời khen rẻ, nhất là qua tin nhắn. Đo bằng việc {P} có rủ gặp không.',
      check:'Trong 48h, {P} có đề xuất gặp không.',
      r:['Cảm ơn {U} nha.','Biết rồi, nhưng nghe lại vẫn vui.','Khen qua tin nhắn chưa tính. Cà phê nói trực tiếp mới tính.']},
    // ---------- CÂU ĐẶC THÙ: NAM GIẢI MÃ NỮ ----------
    {id:'mf_brother', cat:'soft', for:'mf', temp:10, q:'{Ic} coi {U} như anh trai', kw:['như anh trai','anh trai','coi anh như anh','như anh ruột'],
      lit:'Đóng khung bạn trong vai anh trai.', truth:'Lời từ chối rõ, nói mềm. Tiếp tục đưa đón, quà cáp chỉ củng cố đúng cái vai đó.',
      check:'Không cần kiểm chứng.',
      r:['{Ic} hiểu rồi.','Anh trai xin nghỉ hưu sớm nha.','{Ic} cần chút khoảng cách. Khi ổn {I} sẽ coi {U} là bạn bình thường.']},
    {id:'mf_self', cat:'soft', for:'mf', temp:20, q:'{Ic} đang muốn tập trung cho bản thân', kw:['tập trung cho bản thân','yêu bản thân','lo cho bản thân','chữa lành'],
      lit:'Ưu tiên bản thân.', truth:'Có thể thật. Nhưng nói câu này khi bạn vừa tiến thêm một bước thường là từ chối nhẹ.',
      check:'Trong 48h, {P} có vẫn chủ động nhắn bạn như trước không.',
      r:['{Ic} hiểu và ủng hộ {U}.','Tập trung cho bản thân thì cần người xách đồ không?','Ok. {Ic} lùi lại để {U} thoải mái nhé.']},
    {id:'mf_mom', cat:'busy', for:'mf', temp:45, q:'Mẹ {I} không cho đi chơi tối', kw:['mẹ không cho','bố mẹ không cho','nhà không cho','mẹ em không cho'],
      lit:'Gia đình hạn chế.', truth:'Có thể hoàn toàn thật. Câu trả lời nằm ở việc {P} có tự đề xuất một khung giờ khác không.',
      check:'Đề xuất ban ngày. {Pc} nhận thì đúng là chuyện giờ giấc.',
      r:['Vậy mình đi ban ngày nhé, chủ nhật sáng được không?','Vậy {I} xin phép mẹ {U} luôn được không?','Ban ngày thì {U} rảnh lúc nào? Mình chốt luôn.']},
    // ---------- CHUNG ----------
    {id:'miss', cat:'green', temp:80, q:'Tự nhiên nhớ {U} ghê', kw:['nhớ anh','nhớ em','nhớ ghê','nhớ quá','tự nhiên nhớ','nhớ nhớ'],
      lit:'Nói nhớ bạn.', truth:'Tín hiệu thả thính rõ. Nếu đi kèm việc {P} sẵn sàng gặp, đây là đèn xanh thật. Nếu chỉ nói lúc khuya rồi biến mất, đó là thính rải.',
      check:'Trong 48h rủ gặp. Nhớ thật thì sẽ muốn gặp.',
      r:['{Ic} cũng nhớ {U}.','Nhớ thì gặp, gặp thì hết nhớ. Mai rảnh không?','Nhớ thì thứ 7 này gặp nhé, {I} chọn chỗ.']},
    {id:'dream', cat:'green', temp:75, q:'Tối qua {I} mơ thấy {U}', kw:['mơ thấy','nằm mơ','mơ về'],
      lit:'Kể giấc mơ có bạn.', truth:'Thả thính khá rõ: {P} muốn bạn biết bạn có mặt trong đầu {P}.',
      check:'Hỏi lại vui vẻ, rồi rủ gặp.',
      r:['Mơ thấy {I} làm gì vậy?','Trong mơ {I} có đẹp trai/xinh hơn ngoài đời không?','Mơ thì chưa tính. Gặp ngoài đời đi, thứ 7 nhé.']},
    {id:'whowith', cat:'probe', temp:65, q:'Hôm qua {U} đi với ai vậy?', kw:['đi với ai','đi cùng ai','ai vậy','ai trong ảnh','đi chơi với ai'],
      lit:'Hỏi bạn đi với ai.', truth:'Ghen nhẹ hoặc tò mò: {P} để ý đời sống của bạn. Thường là tín hiệu tốt, miễn là không thành tra hỏi.',
      check:'Trả lời thật, ngắn. Xem {P} có hỏi tiếp kiểu quan tâm hay kiểu kiểm soát.',
      r:['Với nhóm bạn đại học thôi.','Với một người rất quan trọng: mẹ {I}.','Với bạn bè. Lần sau {I} rủ {U} đi cùng nhé.']},
    {id:'tuyduyen', cat:'vague', temp:35, q:'Mọi thứ cứ để tuỳ duyên', kw:['tuỳ duyên','tùy duyên','có duyên','duyên số','để duyên'],
      lit:'Không muốn quyết.', truth:'"Tuỳ duyên" thường nghĩa là {P} không định chủ động. Duyên trong tình cảm thường là hai người cùng cố.',
      check:'Trong 48h, nếu bạn không nhắn, {P} có nhắn không.',
      r:['Ừ, tuỳ duyên.','Duyên thì {I} có rồi, giờ chỉ thiếu lịch hẹn.','{Ic} tin duyên, nhưng {I} cũng tin cả hai phải cố. Nếu {U} không định cố thì mình dừng nhé.']}
  ];

/* Dịch sang tiếng người: [điềm tĩnh, mỏ hỗn] — dưới 20 chữ. Mỏ hỗn phũ hành vi, không lăng mạ ai. */
var HU = {
  busy:['Bạn chưa nằm trong lịch ưu tiên của {P} lúc này.','Không bận đâu, chỉ bận né bạn thôi. Tỉnh lại đi bạn ơi!'],
  seeyou:['Đang giữ lịch trống cho phương án tốt hơn.','"Để xem" là chờ kèo xịn hơn. Bạn là kèo dự phòng.'],
  someday:['Câu xã giao, chưa phải lời hẹn.','"Hôm nào" là hôm không bao giờ tới đâu.'],
  later:['Hoãn mà không hẹn lại, khả năng cao là thôi.','"Báo lại" rồi lặn luôn, quen chưa?'],
  tired:['Năng lượng dành cho bạn đang thấp.','Mệt với bạn thôi, đi với hội kia vẫn khoẻ re.'],
  textlater:['Có thể bận thật. Đo bằng việc {P} có nhắn lại không.','"Nhắn sau" mà sau 2 ngày chưa thấy thì hiểu rồi đó.'],
  sleep:['Muốn kết thúc cuộc trò chuyện lịch sự.','9 giờ đi ngủ? Ngủ với điện thoại chứ không phải với bạn.'],
  withfriends:['Không đề xuất ngày khác nghĩa là không ưu tiên.','Bận hẹn bạn, mà không hẹn bạn hôm khác. Rõ rồi.'],
  nice:['Lời cảm ơn kèm lời từ chối nhẹ.','"Tốt quá" là huy chương an ủi. Không có giải nhất đâu.'],
  deserve:['Từ chối được bọc đường.','Dịch: không phải bạn. Người tốt hơn là cách nói cho êm.'],
  friendzone:['Cửa tình cảm đã đóng, cửa bạn bè mở.','Chúc mừng, bạn vừa được thăng chức lên bạn thân. Hết phim.'],
  notready:['Chưa sẵn sàng với bạn, ít nhất là lúc này.','Chưa sẵn sàng với bạn thôi. Gặp đúng người là sẵn liền.'],
  career:['Tình cảm đang xếp sau, có thể là xếp rất sau.','Sự nghiệp không cản ai yêu. Chỉ là chưa đủ thích thôi.'],
  nomatch:['Lời từ chối rõ ràng. Tôn trọng nó.','Không hợp là không hợp. Đừng chạy deadline thuyết phục.'],
  spoil:['Không muốn mất bạn, nhưng cũng không muốn yêu.','Giữ bạn làm bạn vì tiện. Tình yêu không có trong menu.'],
  nospend:['Ngại nhận vì không định đáp lại.','Đang cảnh báo: đầu tư này không có lãi đâu.'],
  natural:['Không muốn định nghĩa, không muốn cam kết.','"Tự nhiên" là kiểu không có trách nhiệm gì hết.'],
  whatarewe:['Từ chối danh phận ngay trong câu hỏi.','Bạn đang yêu một mình, kèm phụ đề.'],
  nothink:['Muốn bạn bớt kỳ vọng.','Đừng nghĩ nhiều = đừng mong gì nhiều. Nghe chưa?'],
  nolabel:['Muốn phần vui, không muốn phần cam kết.','Vui thì có, danh phận thì không. Gói "dùng thử" vĩnh viễn.'],
  time:['Có thể thật, nhưng cần mốc cụ thể.','Thêm thời gian mà không có hạn chót là đang câu giờ.'],
  whatyouwant:['Hỏi thật. Trả lời thẳng là được.','Họ hỏi thật đó, đừng vòng vo nữa. Nói đi.'],
  haha:['Đọc rồi, không có gì để nói tiếp.','"Haha" = đã nhận, hết pin trò chuyện.'],
  ok:['Câu trả lời tiết kiệm năng lượng.','Ok là ok, không phải "kể tiếp đi". Dừng gõ.'],
  really:['Lịch sự, chưa quan tâm.','"Vậy à" là cách tắt chủ đề nhanh nhất.'],
  emoji:['Ghi nhận, không định nói tiếp.','Một icon là một dấu chấm hết, có hoạ tiết.'],
  seen:['Chưa muốn trả lời, hoặc chưa biết trả lời.','Đã xem. Đã cân nhắc. Đã chọn không rep.'],
  hmm:['Đang lưỡng lự hoặc không thoải mái.','"Hmm" là đang tìm cách từ chối cho êm.'],
  nothing:['Có gì đó, nhưng muốn bạn tự nhận ra.','"Không có gì" = có rất nhiều thứ. Hỏi nhẹ 1 lần.'],
  whatever:['Không hài lòng nhưng không muốn nói.','"Tuỳ" là bài kiểm tra, không phải giấy phép.'],
  gohave:['Đang dỗi, muốn được để ý.','"Cứ đi đi" là đừng đi. Hoặc ít nhất là hỏi lại.'],
  dot:['Cảm xúc đang tụt.','Dấu chấm đó nặng hơn cả bài văn. Đang dỗi đó.'],
  late:['Đang chờ tin bạn. Tín hiệu tốt.','Họ canh tin nhắn của bạn đó. Đừng làm màu, rep đi.'],
  care:['Quan tâm thật, ở mức nhẹ.','Ấm rồi đó. Nhưng "nhớ ăn" chưa phải "nhớ bạn".'],
  anyone:['Đang dò xem bạn còn trống không.','Họ đang check xem slot của bạn còn không. Có hy vọng.'],
  fun:['Muốn gặp lại. Chốt lịch ngay.','Đèn xanh rõ rồi. Không chốt lịch là tự hại mình.'],
  doing:['Muốn nói chuyện với bạn.','Họ chủ động tìm bạn đó. Đừng rep "không có gì".'],
  home:['Lo cho bạn. Tín hiệu ấm.','Có người lo bạn về an toàn. Tốt đấy, đừng phá.'],
  tellme:['Muốn nghe bạn nói. Có hứng thú.','Họ muốn nghe bạn. Kể hay vào, đừng kể như báo cáo.'],
  lookslike:['Nghĩ tới bạn khi lướt mạng.','Thấy meme là nhớ bạn. Không tệ đâu.'],
  many:['Đang dò xem mình có đặc biệt không.','Đang ghen nhẹ đó. Trả lời thật, đừng đánh đố.'],
  whoami:['Muốn biết bạn nhìn họ thế nào.','Đề thi tự luận. Trả lời thật, đừng copy mẫu.'],
  allsame:['Đang phòng thủ, từng bị tổn thương.','Họ đang thả bài test. Chứng minh bằng hành động, không bằng lời.'],
  ifaway:['Muốn nghe bạn nói bạn để tâm.','Đang thả thính dạng câu hỏi. Rep cho tử tế.'],
  busyU:['Thấy bạn hời hợt, đang trách khéo.','Đang dỗi vì bạn lơ đó. Đừng chống chế.'],
  money:['Cờ đỏ tài chính. Đừng chuyển tiền.','Chưa gặp mà đòi mượn tiền? Cờ đỏ bay phấp phới.'],
  nightonly:['Không phải lời mời tìm hiểu.','Khuya + qua nhà = không phải để nói chuyện đâu.'],
  control:['Kiểm soát, không phải yêu.','Đây là đe doạ, không phải ghen dễ thương. Né xa.'],
  taken:['Có người rồi. Dừng lại.','Có chủ rồi mà còn "nhưng". Đừng làm vai phụ.'],
  secret:['Giấu chuyện của hai người là cờ đỏ.','Bí mật kiểu này là để không ai biết bạn tồn tại.'],
  blame:['Đổ lỗi cảm xúc, dấu hiệu thao túng.','Bạn không chịu trách nhiệm cho cảm xúc của người khác.'],
  fm_movie:['Chưa hẹn ngoài mà mời về nhà là không ổn.','"Xem phim" là bìa sách. Nội dung không phải phim.'],
  fm_nostring:['Muốn có bạn nhưng không muốn chịu trách nhiệm.','Muốn quyền lợi người yêu, không muốn nghĩa vụ. Thôi.'],
  fm_career:['Không mốc thời gian là từ chối mềm.','"Đợi ổn định" mà không có ngày là đợi tới kiếp sau.'],
  fm_ex:['Còn vướng người cũ. Lùi lại.','Bạn không cần đăng ký vai bản thay thế.'],
  fm_sister:['Đóng khung bạn trong vai em gái.','Em gái mưa là vai không bao giờ được thăng chức.'],
  fm_cute:['Lời khen ấm. Chờ lời mời gặp.','Khen thì hay rồi, rủ đi chơi mới tính điểm.'],
  mf_brother:['Đóng khung bạn trong vai anh trai.','Anh trai là danh hiệu đẹp nhất cho một lời từ chối.'],
  mf_self:['Đang từ chối nhẹ, ưu tiên bản thân.','Chữa lành kiểu không có bạn trong liệu trình.'],
  mf_mom:['Có thể thật. Thử khung giờ ban ngày.','Mẹ không cho đi tối, chứ đâu cấm đi trưa. Thử đi.'],
  miss:['Thả thính rõ. Rủ gặp để xác nhận.','Nhớ thì gặp. Không chịu gặp là thính rải.'],
  dream:['Bạn có mặt trong đầu họ.','Mơ thấy bạn mà kể bạn nghe? Thính cấp độ hai.'],
  whowith:['Đang để ý đời sống của bạn.','Ghen nhẹ đó. Đáng yêu nếu chưa thành tra hỏi.'],
  tuyduyen:['Không định chủ động.','Tuỳ duyên = tuỳ bạn cố, họ không cố đâu.']
};
var HU_G = {
  refuse:['Một lời từ chối khéo hoặc hoãn vô thời hạn.','Không phải không rảnh, là không ưu tiên bạn.'],
  friend:['Đặt bạn vào vai bạn bè.','Friendzone chính chủ. Đừng cố gỡ.'],
  vague:['Giữ cửa mở nhưng không bước vào.','Mập mờ là có lợi cho người ít thích hơn. Đoán xem ai?'],
  flirt:['Tín hiệu ấm. Xác nhận bằng một buổi gặp.','Thính đó. Nhưng thính rẻ, gặp mới đắt.'],
  test:['Đang thử xem bạn để tâm tới đâu.','Đề kiểm tra 15 phút đó. Bình tĩnh làm bài.'],
  disrespect:['Lời mời không phải để tìm hiểu.','Rủ kiểu này là đang thử độ dễ dãi.'],
  safety:['Có dấu hiệu rủi ro. Đặt an toàn lên trước.','Cờ đỏ chót. Chạy trước, tiếc sau.'],
  dry:['Ít năng lượng, không đầu tư.','Nhạt hơn nước ốc. Dừng gõ dài.'],
  social:['Hành vi trên mạng là tín hiệu rẻ.','Like, tim, xem story: miễn phí. Đừng định giá cao.']
};
var HU_GH = {
  seen:['Chưa phải ghost. Gửi tối đa 1 tin nhẹ.','Bị seen 1 ngày chưa chết ai. Đừng nhắn dồn.'],
  vanish:['Im lặng nhiều ngày là tín hiệu lạnh rõ.','Bận cỡ nào cũng gõ được 1 chữ. Hiểu chưa?'],
  cancel:['Huỷ mà không hẹn bù là thông tin quan trọng nhất.','Huỷ không hẹn bù = bạn không nằm trong lịch.'],
  fade:['Cần một buổi gặp, không cần tin nhắn hay hơn.','Chat tới mốc rồi đó. Gặp hoặc thôi.']
};
/* Con dấu theo nhóm + đèn */
var STAMPS = {
  refuse:{green:'CÒN CỬA, CHỐT LỊCH ĐI',amber:'TỪ CHỐI KHÉO CÓ HẠN',red:'ĐÃ BỊ TỪ CHỐI KHÉO'},
  friend:'CHỨNG NHẬN FRIENDZONE',
  vague:{green:'MẬP MỜ CÓ HẬU',amber:'CHỨNG NHẬN LỐP DỰ PHÒNG',red:'CHỨNG NHẬN LỐP DỰ PHÒNG'},
  flirt:{green:'BẬT ĐÈN XANH RỒI ĐẤY',amber:'THÍNH CÓ, CẦN KIỂM ĐỊNH',red:'THÍNH RẢI DIỆN RỘNG'},
  test:{green:'ĐANG GHEN ĐẤY NHÉ',amber:'BÀI KIỂM TRA 15 PHÚT',red:'DỖI MÀ KHÔNG NÓI'},
  disrespect:'CỜ ĐỎ BAY PHẤP PHỚI 🚩',
  safety:'CỜ ĐỎ CHÓT 🚩',
  dry:{green:'CÒN CHÚT VỊ',amber:'NHẠT NHƯ NƯỚC ỐC',red:'NHẠT HƠN NƯỚC ỐC'},
  social:{green:'BẬT ĐÈN XANH RỒI ĐẤY',amber:'TƯƠNG TÁC GIÁ RẺ',red:'CHỨNG NHẬN LỐP DỰ PHÒNG'},
  ghost:{green:'CÒN CỨU ĐƯỢC',amber:'ĐANG BỊ HẠ ƯU TIÊN',red:'ĐÃ BỊ GHOST'}
};
/* 6 tín hiệu MXH */
var SOCIAL = [
  {id:'react', cat:'social', temp:35, q:'Thả tim tin nhắn cuối để kết thúc cuộc trò chuyện', bub:'❤️ đã bày tỏ cảm xúc về tin nhắn của bạn', kw:['thả tim','react','bày tỏ cảm xúc','thả like','thả haha'],
    lit:'Đã đọc, đã ghi nhận, không định nói tiếp.', truth:'React là "seen cao cấp": lịch sự hơn seen, nhưng vẫn là dấu chấm hết. Một lần là bình thường. Lặp lại nhiều lần là {P} đang khép cuộc trò chuyện mà không muốn mang tiếng lạnh lùng.', check:'Đừng nhắn tiếp ngay. Trong 48h, {P} có tự mở chủ đề mới không.',
    r:['(Không nhắn thêm. Để cuộc trò chuyện kết ở đó.)','Được tim là {I} hiểu {U} đọc rồi nha 😄','(Dừng. Lần tới chỉ nhắn khi có lời mời cụ thể.)'], hu:['React là seen cao cấp. Cuộc trò chuyện đã kết.','Tim đó là "thôi nhé" bản lịch sự. Đừng gõ tiếp.']},
  {id:'storynorep', cat:'social', temp:20, q:'Không rep tin nhắn nhưng vẫn up story đi chơi', bub:'📸 vừa đăng tin mới · tin nhắn của bạn: Đã xem', kw:['up story','đăng story','story đi chơi','vẫn up','vẫn đăng'],
    lit:'Có thời gian lên mạng, chưa có thời gian cho bạn.', truth:'{Pc} không "bận" như bạn nghĩ. {Pc} có thời gian, chỉ là bạn chưa nằm trong danh sách ưu tiên lúc này. Đây là thông tin, không phải lời xúc phạm.', check:'Đừng rep story để nhắc khéo. Trong 48h, {P} có tự trả lời tin cũ không.',
    r:['(Không rep story. Để tin nhắn cũ ở đó.)','(Chỉ thả 1 reaction nếu story thật sự hài, không kèm chữ.)','(Ngừng nhắn. Up story mất 1 phút, trả lời bạn cũng mất 1 phút.)'], hu:['Bạn chưa phải ưu tiên của {P} lúc này.','Rảnh đi chơi, rảnh up story, chỉ không rảnh rep bạn. Tỉnh nha.']},
  {id:'streak', cat:'social', temp:45, q:'Chỉ gửi streak / Reel mỗi ngày, không nhắn gì thêm', bub:'🔥 Chuỗi 47 ngày · đã gửi một thước phim', kw:['streak','gửi reel','gửi video','share reel','gửi tiktok','gửi clip'],
    lit:'Giữ kết nối ở mức thấp nhất, không tốn công.', truth:'Reel mỗi ngày nghĩa là bạn có mặt trong đầu {P}, nhưng ở mức "tiện tay". Tín hiệu ấm nhưng rẻ: không mất gì để gửi, không cam kết gì.', check:'Rep 1 Reel bằng một lời mời cụ thể liên quan nội dung. Phản ứng trong 48h là thước đo thật.',
    r:['Reel này đúng ghê. Quán này {U} đi chưa? Đi thử không?','{Ic} nghi {U} đang điều hành một kênh tin tức riêng cho {I} 😂','Reel hay. Nhưng {I} thích nói chuyện thật hơn, thứ 7 cà phê nhé?'], hu:['Có nghĩ tới bạn, nhưng ở mức tiện tay.','Bạn là khán giả đài, chưa phải người yêu. Rủ gặp đi.']},
  {id:'closefriend', cat:'social', temp:62, q:'Thêm bạn vào Close Friends rồi đăng ảnh thả thính', bub:'💚 Bạn thân · vừa đăng tin mới', kw:['close friend','close friends','danh sách bạn thân','vòng tròn xanh','story xanh'],
    lit:'Cho bạn xem phiên bản riêng tư hơn.', truth:'Có chủ đích: {P} muốn bạn thấy. Nhưng Close Friends thường có cả chục người, nên đây là lời mời tương tác, chưa phải lời tỏ tình.', check:'Rep story bằng một câu đùa nhẹ rồi rủ gặp. Trong 48h, {P} có nhận lời không.',
    r:['Ảnh này đẹp ghê, chụp ở đâu vậy?','Được vào vòng tròn xanh là {I} thấy mình VIP rồi đó.','Đẹp vậy thì gặp ngoài đời cho {I} xem tận mắt, cuối tuần nhé?'], hu:['{Pc} muốn bạn thấy. Đây là lời mời tương tác.','Đăng cho bạn xem đó. Nhưng 1 story chưa phải 1 lời mời.']},
  {id:'viewer', cat:'social', temp:40, q:'Luôn xem story đầu tiên nhưng không bao giờ nhắn', bub:'👁 đã xem tin của bạn · 1 phút trước', kw:['xem story','xem tin','người xem đầu','xem đầu tiên','luôn xem'],
    lit:'Theo dõi bạn, nhưng không bước ra.', truth:'Có quan tâm, nhưng thụ động. Có thể ngại, có thể chỉ tò mò, có thể giữ bạn làm "phương án theo dõi". Xem story không tốn gì, nên đừng định giá nó cao.', check:'Nếu muốn, nhắn 1 câu nhẹ về thứ {P} quan tâm. 48h không đáp lại thì xem story chỉ là thói quen lướt.',
    r:['Hôm trước {I} thấy {U} đăng [chủ đề], {U} cũng mê cái này hả?','Fan cứng số 1 của story {I} đây rồi 😄','(Không nhắn. Ai muốn nói chuyện sẽ tự bước ra.)'], hu:['Quan tâm thụ động. Chưa đủ để kết luận.','Xem thì nhanh, nhắn thì không. Fan, chưa phải crush.']},
  {id:'unsend', cat:'social', temp:55, q:'Thu hồi tin nhắn ngay sau khi gửi', bub:'↩ đã thu hồi một tin nhắn', kw:['thu hồi','gỡ tin','unsend','xoá tin nhắn','xóa tin nhắn','đã gỡ'],
    lit:'Gửi gì đó rồi đổi ý.', truth:'Gửi nhầm người, hoặc lỡ nói thật rồi chột dạ. Không có cách biết chắc. Tò mò là bình thường, nhưng tra hỏi sẽ làm {P} khép lại.', check:'Hỏi một lần, nhẹ. {Pc} không nói thì cho qua. Xem 48h tới {P} có chủ động hơn không.',
    r:['Ơ vừa gửi gì vậy, {I} chưa kịp đọc.','Tin bị thu hồi luôn là tin quan trọng nhất, {I} biết mà 😏','Có gì muốn nói thì cứ nói thẳng, {I} nghe.'], hu:['Lỡ tay hoặc lỡ lời. Hỏi nhẹ 1 lần.','Lỡ lời rồi chột dạ. Hỏi 1 lần, đừng làm thám tử.']}
];
/* 20 quẻ hôm nay */
var FORTUNES = [
  'Tín hiệu vũ trụ: Đừng rep story người cũ hôm nay, nghiệp quật không trượt phát nào.',
  'Hôm nay nhắn ít, chất lượng nhiều. Một tin hay hơn mười tin "đang làm gì đó".',
  'Quẻ báo: người bạn đang chờ tin cũng đang chờ bạn. Hoặc không. Đi uống nước đi.',
  'Vũ trụ khuyên: đừng gõ đoạn văn 300 chữ lúc 1 giờ sáng. Sáng mai bạn sẽ cảm ơn quẻ này.',
  'Hôm nay là ngày đẹp để rủ đi cà phê thay vì hỏi "ăn cơm chưa".',
  'Sao Kim nhắc: seen không rep 1 ngày chưa phải tận thế. Bình tĩnh.',
  'Quẻ tốt: một lời khen cụ thể hôm nay sẽ được nhớ lâu hơn bạn nghĩ.',
  'Cảnh báo: soi danh sách người xem story không làm ai thích bạn hơn.',
  'Vũ trụ nói: người muốn gặp bạn sẽ tự tìm ra thời gian. Người không muốn sẽ tìm ra lý do.',
  'Hôm nay hợp để im lặng có chủ đích. Để người ta nhớ bạn một chút.',
  'Quẻ báo: đừng thả tim tin nhắn rồi đi ngủ, hãy trả lời cho đàng hoàng.',
  'Thuỷ nghịch hành trong khung chat: đọc kỹ trước khi bấm gửi, nhất là chữ "thôi".',
  'Lộc tình duyên đến từ ngoài đời thật. Tắt máy, ra đường, nhìn người.',
  'Vũ trụ dặn: không ai đáng để bạn tự hạ giá. Kể cả crush 5 năm.',
  'Quẻ hôm nay: hỏi thẳng một câu, đỡ đoán mò cả tuần.',
  'Ngày tốt để gửi một meme đúng gu. Ngày xấu để gửi 5 meme liên tiếp.',
  'Sao Hoả khuyên: đừng cãi nhau qua tin nhắn. Gọi điện hoặc để mai.',
  'Hôm nay ai rep nhanh là người quý bạn. Ai rep chậm thì cũng chưa chắc ghét bạn.',
  'Quẻ cát: bạn đẹp nhất lúc không đuổi theo ai. Giữ phong độ.',
  'Vũ trụ nhắc: thu hồi tin nhắn vẫn để lại thông báo. Nghĩ trước, gửi sau.'
];

  L = L.concat(SOCIAL);
  var GROUPS = {
    refuse:{t:'Từ chối khéo', tag:'Từ chối', d:'Bận, mệt, hoãn'},
    friend:{t:'Đóng khung bạn bè', tag:'Friendzone', d:'Anh trai, em gái, bạn thân'},
    vague:{t:'Mập mờ không cam kết', tag:'Mập mờ', d:'Tuỳ duyên, tự nhiên'},
    flirt:{t:'Thả thính, đẩy đưa', tag:'Thả thính', d:'Nhớ, mơ, quan tâm'},
    test:{t:'Thử lòng, ghen nhẹ', tag:'Thử lòng', d:'Đi với ai, dỗi ngầm'},
    disrespect:{t:'Rủ rê thiếu tôn trọng', tag:'Thiếu tôn trọng', d:'Qua nhà, nhắn khuya'},
    dry:{t:'Xã giao nhạt nhoà', tag:'Nhạt', d:'Haha, ừ, ok'},
    safety:{t:'Cờ đỏ an toàn', tag:'Cờ đỏ', d:'Tiền, kiểm soát, đã có người'},
    social:{t:'Tín hiệu MXH', tag:'MXH', d:'IG, TikTok, Messenger'}
  };
  var FRIEND_IDS=['friendzone','nice','spoil','deserve','fm_sister','mf_brother'];
  var SAFETY_IDS=['money','control','taken','secret','blame'];
  function groupOf(e){
    if(FRIEND_IDS.indexOf(e.id)>=0) return 'friend';
    if(SAFETY_IDS.indexOf(e.id)>=0) return 'safety';
    return {busy:'refuse',soft:'refuse',vague:'vague',green:'flirt',probe:'test',sulk:'test',red:'disrespect',dry:'dry',social:'social'}[e.cat]||'vague';
  }
  var TONES={warm:{t:'Đang vui vẻ'}, normal:{t:'Bình thường'}, cold:{t:'Đang lạnh nhạt'}};
  var ROLES = {mf:{P:'cô ấy', xh:'anh-em', label:'Nam giải mã tin nhắn Nữ'}, fm:{P:'anh ấy', xh:'em-anh', label:'Nữ giải mã tin nhắn Nam'}};
  var XH = {'anh-em':['anh','em'],'em-anh':['em','anh'],'to-cau':['tớ','cậu'],'minh-ban':['mình','bạn']};
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
  function fill(str,ctx){return String(str).replace(/\{(\w+)\}/g,function(m,k){return ctx[k]!==undefined?ctx[k]:m})}
  function ctxFor(o){
    var R=ROLES[o.role]||ROLES.mf, x=XH[o.xh]||XH[R.xh];
    return {P:R.P, Pc:cap(R.P), I:x[0], U:x[1], Ic:cap(x[0]), Uc:cap(x[1])};
  }
  function theirCtx(c){return {I:c.U, Ic:cap(c.U), U:c.I, Uc:cap(c.I), P:c.P, Pc:c.Pc}}
  function visible(e,o){return !e.for || e.for===(o.role||'mf')}

  function stampFor(g,temp){ var st=STAMPS[g]; return typeof st==='string'?st:st[light(temp).k]; }
  function light(temp){
    if(temp>=60) return {k:'green', t:'Đèn Xanh'};
    if(temp>=35) return {k:'amber', t:'Đèn Vàng'};
    return {k:'red', t:'Đèn Đỏ'};
  }
  function toneAdjust(g, tone, temp, c){
    var d=0, note=null;
    if(tone==='warm'){
      if(g==='flirt'||g==='test'){ d=8; note=fill('Trước đó đang vui, giờ thêm câu này: tín hiệu cộng dồn. Đây là lúc rủ gặp, đừng chỉ nhắn tiếp.',c); }
      else if(g==='refuse'||g==='dry'){ d=8; note=fill('Trước đó đang vui mà giờ hạ nhiệt: nhiều khả năng {P} bận thật hoặc mệt. Đáp nhẹ, đừng phản ứng thái quá.',c); }
      else if(g==='vague'){ d=4; note='Vui vẻ nhưng vẫn né cam kết: đừng để không khí vui che mất câu hỏi chính.'; }
      else if(g==='disrespect'||g==='safety'){ note='Không khí vui vẻ trước đó không làm câu này an toàn hơn. Giữ ranh giới.'; }
    } else if(tone==='cold'){
      if(g==='flirt'||g==='test'){ d=-18; note=fill('Đang lạnh mà bỗng ấm: có thể {P} chỉ đang hâm nóng để giữ bạn trong tầm tay. Tin hành động, không tin câu chữ.',c); }
      else if(g==='friend'||g==='disrespect'||g==='safety'){ d=-5; note='Lạnh nhạt cộng câu này: không còn gì để đoán. Bảo vệ thời gian của bạn.'; }
      else { d=-10; note=fill('Đã lạnh từ trước mà còn câu này: tín hiệu cộng dồn theo chiều xuống. Đừng đuổi theo, để {P} tự quay lại nếu muốn.',c); }
    }
    return {temp:Math.max(0,Math.min(100,temp+d)), note:note};
  }
  var POOL = {
    refuse:[['Ok {U}, cứ lo việc của {U} trước nhé.','Không sao, khi nào thoải mái thì mình tính.'],['Ok, {I} ghi nợ một buổi cà phê nhé.','Được, {I} cho {U} thêm một lượt "để sau", lượt cuối nha.'],['Ok. {Ic} không nhắc lại nữa, khi nào {U} muốn thì {U} hẹn {I}.','Hiểu rồi. {Ic} để quyền chủ động cho {U} nhé.']],
    friend:[['Cảm ơn {U} đã nói rõ, {I} quý điều đó.','Ok, {I} tôn trọng cảm nhận của {U}.'],['Vậy {I} nhận vai bạn, nhưng không nhận vai tài xế nhé.','Ok, hợp đồng bạn bè có hiệu lực, không kèm dịch vụ đưa đón.'],['{Ic} sẽ lùi lại một chút để cân bằng. Không giận đâu.','{Ic} hiểu. Thời gian tới {I} sẽ bớt nhắn, mong {U} hiểu.']],
    vague:[['Ừ, không vội. Nhưng {I} muốn mình thật lòng với nhau.','Được, mình cứ đi chậm, miễn là cùng hướng.'],['Mập mờ thế này {I} phải bật đèn pha mới thấy đường.','Ok, nhưng {I} không đăng ký gói mập mờ trọn đời đâu nha.'],['{Ic} muốn biết mình đang ở đâu. Nếu {U} chưa rõ thì {I} cũng không ép.','{Ic} không giỏi đoán. {Uc} nói thẳng thì {I} dễ quyết hơn.']],
    flirt:[['Nghe {U} nói vậy {I} vui ghê.','{Ic} cũng thấy nói chuyện với {U} rất vui.'],['Cẩn thận, nói nữa là {I} tin thật đó.','Câu này {I} chụp màn hình làm bằng chứng nha.'],['Vui thì mình gặp nhau nói tiếp. Tuần này {U} rảnh hôm nào?','Nói qua tin nhắn chưa đủ đâu. Cà phê cuối tuần nhé?']],
    test:[['{Ic} nói thật, {I} không giấu gì đâu.','Hỏi gì {I} cũng trả lời thật, {U} cứ yên tâm.'],['Đang phỏng vấn {I} hả? Lương bao nhiêu?','Câu hỏi khó, cho {I} gọi trợ giúp từ khán giả được không?'],['{Ic} trả lời rồi đó. Đến lượt {U} nói thật đi.','{Ic} không thích đoán ý. Có gì {U} cứ hỏi thẳng.']],
    disrespect:[['Hôm nay thì không được rồi. Mình hẹn buổi khác đàng hoàng nhé.','{Ic} thích gặp ở ngoài hơn, cho thoải mái.'],['Giờ này {I} chỉ có lịch hẹn với chăn ấm thôi.','Gói "qua nhà" chưa mở bán, chỉ có gói "cà phê ban ngày".'],['{Ic} không gặp kiểu này. Muốn tìm hiểu thì hẹn đàng hoàng.','Nếu {U} chỉ muốn vậy thì mình không hợp nhau rồi.']],
    safety:[['{Ic} chưa thoải mái, mình nói chuyện khác nhé.','Chuyện này {I} không làm được, mong {U} hiểu.'],['{Ic} xin phép không tham gia chuyện này.','Chuyện này {I} cần nghĩ lại, chưa trả lời được.'],['{Ic} dừng ở đây. Đừng nhắn kiểu này nữa nhé.','Mình nên dừng lại. {Ic} cần được tôn trọng.']],
    social:[['(Đáp lại ngang mức, không nhắn dài.)','(Tương tác nhẹ 1 lần rồi để đó.)'],['Tương tác kiểu này {I} chấm 7 điểm, muốn 10 điểm thì gặp nhau.','{Ic} nhận tín hiệu rồi nha, đang giải mã 📡'],['Có gì muốn nói thì nhắn thẳng {I} nhé.','(Không đáp. Tín hiệu rẻ thì không trả giá cao.)']],
    dry:[['(Thả một icon cười rồi để đó.)','(Đáp một câu ngắn ngang bằng, không hỏi thêm.)'],['(Gửi 1 meme liên quan rồi dừng.)','Câu trả lời này đạt giải tiết kiệm chữ của năm.'],['(Không trả lời. Để {P} mở lời lần sau.)','(Ngừng nhắn 2–3 ngày, xem {P} có tự tìm không.)']]
  };
  var GPOOL = {
    seen:[['Vừa nghe bài này hay ghê, gửi {U} nghe thử.','Hôm nay {I} thử món mới, ngon bất ngờ luôn.'],['Fact hôm nay: mèo ngủ 16 tiếng một ngày. {Ic} ghen tị ghê.','{Ic} vừa thua một ván cờ với con mèo, cần người an ủi.'],['{Ic} có 2 vé [sự kiện] thứ 7. {Uc} muốn đi thì báo {I} nhé, không đi được cũng không sao.','Cuối tuần {I} đi [địa điểm], {U} muốn đi cùng thì nhắn {I}.']],
    vanish:[['Chúc {U} một tuần nhẹ nhàng.','Thấy cái này nhớ tới {U}, gửi {U} xem cho vui.'],['Báo cáo định kỳ: {I} vẫn ổn, cây ở nhà vẫn sống. Hết.','{Ic} vừa phát hiện quán [tên] ngon nhất quận, chia sẻ cho {U} biết vậy thôi.'],['Mong {U} ổn. {Ic} để {U} không gian nhé.','{Ic} không nhắn thêm đâu. Khi nào {U} muốn nói chuyện thì {I} vẫn ở đây.']],
    cancel:[['Hiểu mà, việc quan trọng thì cứ lo trước.','Ok, không sao đâu. {Uc} ổn chứ?'],['Buổi hẹn được bảo lưu, hạn sử dụng 1 tuần nha.','Ok, {I} cất bộ đồ đẹp vào tủ chờ ngày khác.'],['Lần này {U} chọn ngày nhé, {I} theo lịch {U}.','Khi nào {U} sắp xếp được thì {U} chủ động hẹn {I} nhé.']],
    fade:[['Tự nhiên thèm [món], {U} đi ăn cùng không?','Dạo này chắc {U} bận nhiều. Rảnh thì mình đi đâu đó nhé.'],['Đề xuất nâng cấp: chuyển từ chat sang gặp mặt, độ phân giải cao hơn.','Nhắn tin hoài mỏi tay, gặp nhau nói cho lẹ.'],['Thứ 7 {I} rảnh. {Uc} muốn gặp thì báo nhé, không thì để dịp khác.','Nếu dạo này {U} bận thì cứ tự nhiên, {I} cũng sẽ bớt nhắn.']]
  };
  var STYLES=['Thảo mai thanh lịch 😇','Lầy lội phá băng 🤡','Ngầu đét giữ giá 🧊'];
  function buildReplies(own, pool, c){
    return STYLES.map(function(st,i){
      var v=[own[i]].concat(pool[i]).map(function(x){return fill(x,c)});
      v=v.filter(function(x,j){return v.indexOf(x)===j});
      return {style:st, variants:v, text:v[0]};
    });
  }

  function render(e, o){
    var c=ctxFor(o), t=theirCtx(c), g=groupOf(e), adj=toneAdjust(g,o.tone,e.temp,c);
    var hu=(e.hu||HU[e.id]||HU_G[g]).map(function(x){return fill(x,c)});
    return {id:e.id, group:g, groupT:GROUPS[g].t, temp:adj.temp, light:light(adj.temp), stageNote:adj.note, hu:hu, stamp:stampFor(g,adj.temp), bub:e.bub?fill(e.bub,c):null,
      q:fill(e.q,t), lit:fill(e.lit,c), truth:fill(e.truth,c), check:fill(e.check,c), safety:e.safety?fill(e.safety,c):null,
      replies:buildReplies(e.r,POOL[g],c)};
  }
  function list(o){return L.filter(function(e){return visible(e,o)}).map(function(e){return render(e,o)})}
  function norm(s){return String(s||'').toLowerCase().normalize('NFC').replace(/\s+/g,' ').trim()}

  var LINE_RE=/^\s*(?:\[[^\]]{0,25}\]\s*)?([^:：\n]{1,24}?)\s*[:：]\s*(.+)$/;
  var ME_RE=/^(tôi|toi|mình|minh|me|tao|t|tớ|to|you|bạn|ban)$/i;
  var TS_LEAD=/^\s*[\[(]?\s*(?:(?:\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?|thứ\s*\w+|chủ nhật|hôm nay|hôm qua|today|yesterday)[,\s]*)?\d{1,2}[:h]\d{2}(?::\d{2})?\s*(?:am|pm|sa|ch)?\s*[\])]?\s*[-–,·|]?\s*/i;
  var TS_TAIL=/\s*[\[(]?\d{1,2}:\d{2}\s*(?:am|pm|sa|ch)?[\])]?\s*$/i;
  var JUNK=/^(đã xem|seen|seen by .*|delivered|đã gửi|đã nhận|sent|sent by you|bạn đã gửi|you sent|hôm nay|hôm qua|today|yesterday|thứ \S+|chủ nhật|\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?|đã chỉnh sửa|edited|trả lời|reply|phản hồi|active now|đang hoạt động|vừa truy cập|nhập tin nhắn.*|aa|like|thích)$/i;
  function cleanChat(text){
    return String(text||'').replace(/\u200e|\u200f|\u00a0/g,' ').split(/\r?\n/).map(function(l){
      var x=l.trim(), p; do{ p=x; x=x.replace(TS_LEAD,'').replace(TS_TAIL,'').trim(); }while(x!==p);
      return x;
    }).filter(function(x){return x && !JUNK.test(x)}).join('\n');
  }
  function focusLine(text){
    text=cleanChat(text);
    var lines=String(text||'').split(/\r?\n/).map(function(s){return s.trim()}).filter(Boolean);
    if(lines.length<2){ var m1=(lines[0]||'').match(LINE_RE); if(m1 && m1[1].trim().split(/\s+/).length<=3 && !/\d/.test(m1[1]) && !ME_RE.test(m1[1].trim())) return {line:norm(m1[2]), multi:false, who:m1[1].trim()}; return {line:norm(text), multi:false}; }
    var named=lines.map(function(l){var m=l.match(LINE_RE); return m?{who:m[1].trim(),text:m[2].trim()}:null}).filter(Boolean);
    if(named.length<2) return {line:norm(lines[lines.length-1]), multi:true};
    for(var i=named.length-1;i>=0;i--) if(!ME_RE.test(named[i].who)) return {line:norm(named[i].text), multi:true, who:named[i].who};
    return {line:norm(named[named.length-1].text), multi:true};
  }

  /* Intent classifier: từ khoá theo câu mẫu (ưu tiên cụm dài) + từ khoá theo nhóm làm lưới đỡ. */
  var GROUP_KW = {
    disrespect:['qua nhà','qua phòng','khuya','đêm nay','ngủ lại','khách sạn','nhà nghỉ'],
    safety:['mượn','vay','chuyển khoản','biết tay','bí mật','người yêu rồi'],
    friend:['anh trai','em gái','bạn thân','tình bạn','như bạn','anh em'],
    vague:['tự nhiên','tuỳ duyên','tùy duyên','ràng buộc','danh phận','từ từ','thời gian','để xem'],
    refuse:['bận','mệt','sau nha','hôm khác','lần khác','không tiện','chưa sẵn sàng','tập trung'],
    test:['đi với ai','ai vậy','có ai','nhiều người','tuỳ anh','tùy anh','tuỳ em','tùy em','không có gì'],
    flirt:['nhớ','mơ','thương','dễ thương','đáng yêu','vui ghê','về nhà nhắn','ăn uống','ngủ ngon'],
    dry:['haha','hihi','ừ','ok','oke','ờ','ukm','hmm','vậy à']
  };
  function decode(text, o){
    var f=focusLine(text), t=f.line; if(!t) return null;
    var tokens=t.split(/[^\p{L}\p{N}=)❤👍.]+/u).filter(Boolean);
    function hit(k){var kk=norm(k); return (kk.length<=3 && kk.indexOf(' ')<0) ? (tokens.indexOf(kk)>=0 || t===kk) : t.indexOf(kk)>=0;}
    var best=null, bestScore=0;
    L.forEach(function(e){
      if(!visible(e,o)) return;
      var score=0;
      e.kw.forEach(function(k){ if(hit(k)){ var kk=norm(k); score=Math.max(score, kk.length+(kk.indexOf(' ')>=0?3:0)); } });
      if(score>bestScore){best=e;bestScore=score;}
    });
    if(best) return {match:'phrase', focus:f, item:render(best,o)};
    var order=['disrespect','safety','friend','vague','refuse','test','flirt','dry'];
    for(var i=0;i<order.length;i++){ if(GROUP_KW[order[i]].some(hit)) return {match:'group', focus:f, item:generic(order[i],o,text)}; }
    return {match:'none', focus:f, item:null};
  }

  var GENERIC = {
    refuse:{temp:30, lit:'Một lời từ chối hoặc hoãn.', truth:'Không có mốc thời gian, không có đề xuất khác thì đây là từ chối khéo. Có kèm "hay hôm khác nhé" thì còn cửa.', check:'Trong 48h, {P} có tự đề xuất thời gian khác không.',
      r:['Ok {U}, khi nào tiện thì báo {I} nhé.','Ok, {I} xếp {U} vào danh sách chờ VIP.','Ok. Khi nào {U} muốn gặp thì {U} hẹn {I} nhé.']},
    friend:{temp:10, lit:'Đặt bạn vào vai bạn bè.', truth:'Đây là "không", nói mềm. Đừng cố chứng minh bằng cách chăm sóc nhiều hơn.', check:'Không cần kiểm chứng.',
      r:['{Ic} hiểu rồi, cảm ơn {U}.','Ok, vai phụ xin nhận, nhưng cát-xê không đưa đón nữa nha.','{Ic} cần chút khoảng cách trước khi làm bạn bình thường.']},
    vague:{temp:40, lit:'Không muốn nói rõ.', truth:'{Pc} giữ cửa mở nhưng không bước vào. Mập mờ kéo dài thường có lợi cho người ít đầu tư hơn.', check:'Trong 48h, nếu bạn không nhắn trước, {P} có nhắn không.',
      r:['Ừ, {I} hiểu.','Mập mờ vậy {I} cần kính lúp mới đọc được.','{Ic} thích rõ ràng. {Uc} muốn mình là gì của nhau?']},
    flirt:{temp:70, lit:'Lời nói ấm, có ý gần gũi.', truth:'Tín hiệu tốt. Nhưng thính qua tin nhắn là rẻ. Chỉ tính khi đi kèm việc {P} chịu gặp.', check:'Trong 48h rủ gặp, xem phản hồi.',
      r:['Nghe vui ghê.','Thính này {I} cắn rồi đó, giờ tính sao?','Nói vậy thì thứ 7 này gặp nhé.']},
    test:{temp:55, lit:'Câu hỏi dò hoặc dỗi nhẹ.', truth:'{Pc} đang thử xem bạn để tâm tới đâu. Thường là có quan tâm.', check:'Trả lời thật, bình tĩnh. Xem {P} hỏi tiếp kiểu quan tâm hay kiểu kiểm soát.',
      r:['{Ic} trả lời thật nè: […]','Câu hỏi này có tính điểm không?','{Ic} nói thật hết rồi đó. Còn {U}, {U} nghĩ sao?']},
    disrespect:{temp:25, lit:'Lời mời đi quá nhanh hoặc lúc khuya.', truth:'Nếu chưa từng hẹn đàng hoàng mà lời mời đã là về nhà hay lúc khuya, {P} đang tìm thứ khác ngoài tìm hiểu.', check:'Đề nghị gặp ban ngày ở nơi công cộng. Phản ứng trong 48h là câu trả lời.',
      r:['Muộn rồi, để hôm khác ban ngày nhé.','Giờ này {I} chỉ hẹn với cái gối.','{Ic} muốn hẹn đàng hoàng. Nếu {U} cũng vậy thì cà phê thứ 7 nhé.']},
    safety:{temp:20, lit:'Có dấu hiệu rủi ro.', truth:'Liên quan tiền bạc, kiểm soát, hoặc {P} đang có ràng buộc khác. Đặt an toàn của bạn lên trước cảm xúc.', check:'Nói rõ ranh giới một lần và xem {P} tôn trọng hay leo thang.',
      safety:'Không chuyển tiền cho người chưa gặp trực tiếp. Nếu thấy sợ, nói với người bạn tin tưởng; khẩn cấp gọi 113 hoặc 111.',
      r:['{Ic} không thoải mái với chuyện này.','Chủ đề này {I} xin phép bỏ qua.','{Ic} cần mình tôn trọng nhau. Không thì mình dừng.']},
    dry:{temp:30, lit:'Câu trả lời ngắn, ít năng lượng.', truth:'Một lần không sao. Nếu đa số là vậy trong khi bạn viết dài, {P} đang không đầu tư vào cuộc trò chuyện.', check:'Ngừng kéo chuyện. Trong 48h, {P} có tự mở chủ đề không.',
      r:['(Không cần trả lời.)','(Thả một icon rồi dừng.)','(Dừng. Lần sau nhắn khi có lời mời cụ thể.)']}
  };
  function generic(g, o, text){
    var c=ctxFor(o), G=GENERIC[g], adj=toneAdjust(g,o.tone,G.temp,c);
    return {id:null, group:g, groupT:GROUPS[g].t, temp:adj.temp, light:light(adj.temp), stageNote:adj.note, hu:HU_G[g].map(function(x){return fill(x,c)}), stamp:stampFor(g,adj.temp), bub:null,
      q:String(text||'').trim().slice(0,160), lit:fill(G.lit,c), truth:fill(G.truth,c), check:fill(G.check,c), safety:G.safety?fill(G.safety,c):null,
      replies:buildReplies(G.r,POOL[g],c)};
  }

  /* ---------- Chế độ 2: khi đối phương im lặng ---------- */
  var GHOST = [
    {id:'seen', t:'Seen không rep 1–2 ngày', temp:45,
      causes:[['Bận rồi quên, định trả lời sau',40],['Không biết trả lời gì cho tin của bạn',25],['Bạn đang tụt hạng ưu tiên',35]],
      truth:'1–2 ngày chưa phải là ghost. Tin bạn gửi có thể là câu khó trả lời, hoặc không có gì để trả lời. Đừng biến khoảng lặng nhỏ thành drama.',
      check:'Gửi tối đa 1 tin mới, chủ đề mới, dễ trả lời. Trong 48h không có phản hồi thì dừng hẳn 1 tuần.',
      stop:'Nếu tin phá băng cũng bị seen: không nhắn thêm. Bóng đã ở phía {P}.',
      r:['Hôm nay {I} đi ngang quán [tên quán] {U} từng nhắc, nhìn ngon thật.','{Ic} vừa thấy cái meme này và nghĩ ngay tới {U} 😂','Cuối tuần này {I} định đi [hoạt động]. {Uc} muốn đi thì báo {I} trước thứ 6 nhé.']},
    {id:'vanish', t:'Im lặng biến mất 3–7 ngày', temp:25,
      causes:[['Đang giảm hoặc dừng quan tâm',50],['Có chuyện riêng lớn (gia đình, công việc, sức khoẻ)',25],['Đang tìm hiểu người khác',25]],
      truth:'Biến mất nhiều ngày mà không một lời là tín hiệu lạnh rõ. Người quan tâm, dù bận, vẫn gửi được một dòng.',
      check:'Gửi đúng 1 tin nhẹ, không hỏi lý do. Trong 48h không có gì thì coi như câu trả lời.',
      stop:'Sau tin này, không nhắn thêm cho đến khi {P} tự liên lạc. Mọi tin tiếp theo chỉ làm bạn mất giá.',
      r:['Lâu rồi không nghe tin {U}, mong là mọi thứ vẫn ổn.','Báo cáo: {I} vẫn sống và vừa khám phá ra món [món ăn] ngon ngất. {Uc} vẫn khoẻ chứ?','Hy vọng {U} ổn. Khi nào {U} muốn nói chuyện thì {I} ở đây.']},
    {id:'cancel', t:'Huỷ hẹn chưa hẹn bù', temp:30,
      causes:[['Có việc thật nhưng ngại chủ động hẹn lại',30],['Không đủ hứng thú để ưu tiên buổi gặp',45],['Đang có lựa chọn khác',25]],
      truth:'Người muốn gặp sẽ tự đề xuất ngày bù ngay khi huỷ. Huỷ mà không bù, đó là thông tin quan trọng nhất của câu chuyện này.',
      check:'Đừng mời lại ngay. Để {P} có 48h để tự đề xuất. Không có thì bạn đã có câu trả lời.',
      stop:'Không mời lần 2. Nếu {P} muốn gặp, {P} biết cách hẹn bạn.',
      r:['Không sao đâu, {U} lo việc đi.','Buổi hẹn bị hoãn vô thời hạn, {I} đang chờ {U} công bố lịch chiếu mới.','Ok {U}. Khi nào rảnh thì {U} hẹn lại {I} nhé.']},
    {id:'fade', t:'Nhắn tin bỗng dưng nhạt dần', temp:35,
      causes:[['Hết chủ đề, cuộc trò chuyện bị mắc kẹt trong tin nhắn',40],['Hứng thú đang giảm',40],['Giai đoạn bận, năng lượng thấp',20]],
      truth:'Nhắn tin lâu mà không gặp thì nhạt là chuyện tự nhiên. Thứ cứu được mối quan hệ không phải tin nhắn hay hơn, mà là một buổi gặp.',
      check:'Ngừng nhắn chuyện vụn. Gửi 1 lời mời cụ thể. Trong 48h, phản hồi với lời mời là dữ liệu thật.',
      stop:'Nếu lời mời bị né và không có đề xuất khác: lùi về mức bạn bè, ngừng chủ động 2 tuần.',
      r:['Dạo này nhắn tin hơi nhạt ha, chắc tại thiếu cà phê. Cuối tuần đi không?','Tin nhắn của mình đang thiếu muối. Gặp nhau nêm nếm lại nhé?','{Ic} thích nói chuyện trực tiếp hơn. Thứ 7 này {U} rảnh không? Không thì cũng không sao.']}
  ];
  function ghost(id, o){
    var g=GHOST.filter(function(x){return x.id===id})[0]; if(!g) return null;
    var c=ctxFor(o), temp=g.temp, note=null;
    if(o.tone==='cold'){ temp=Math.max(0,temp-15); note='Đã lạnh từ trước, giờ im lặng: gần như chắc là câu trả lời. Một tin phá băng là tối đa, sau đó dừng.'; }
    else if(o.tone==='warm'){ temp=Math.min(100,temp+12); note=fill('Trước đó đang vui mà đột ngột im: thường do bận hoặc lỡ quên. Cơ hội phá băng cao, nhưng chỉ cần 1 tin nhẹ.',c); }
    else { note='Không có dấu hiệu bất thường trước đó: đọc khoảng lặng theo đúng số ngày, đừng tự thêm drama.'; }
    return {id:g.id, ghost:true, group:null, groupT:'Khi đối phương im lặng', temp:temp, light:light(temp), stageNote:note, hu:HU_GH[g.id].map(function(x){return fill(x,c)}), stamp:stampFor('ghost',temp), bub:null,
      q:g.t, lit:null, causes:g.causes.map(function(x){return {t:fill(x[0],c), p:x[1]}}), truth:fill(g.truth,c), check:fill(g.check,c), stop:fill(g.stop,c), safety:null,
      replies:buildReplies(g.r,GPOOL[g.id],c)};
  }

  return {cleanChat:cleanChat, focusLine:focusLine, FORTUNES:FORTUNES, CATS:CATS, GROUPS:GROUPS, TONES:TONES, STYLES:STYLES, ROLES:ROLES, L:L, GHOST:GHOST, list:list, decode:decode, generic:generic, ghost:ghost, ctxFor:ctxFor, fill:fill, light:light, groupOf:groupOf};
})();
if(typeof module!=='undefined') module.exports=Lib;
