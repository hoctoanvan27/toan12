// Trang cách dùng web: việc muốn làm, trục trặc hay gặp, và chỗ hỏi khi vẫn kẹt
const CACHDUNG = (() => {
  const $ = s => document.querySelector(s);
  // Video hướng dẫn: [tên tệp trong video/huong-dan, tên, dành cho ai, số giây, [[giây, phần], …]]
  const PHIM = [
    ['hoc-sinh', 'Video cho học sinh', 'Từ lúc tạo tài khoản đến lúc nộp bài.', 225, [[0, 'Mở web'], [19.9, 'Tạo tài khoản'], [55.2, 'Học một bài Toán'], [90.7, 'Thi thử'], [132.4, 'Mỗi ngày ôn gì'], [143.4, 'Bài thầy cô giao'], [153.8, 'Học Văn'], [190.6, 'VIP và hỏi bài']]],
    ['thay-co', 'Video cho thầy cô', 'Tạo lớp, giao bài, xem kết quả và chấm bài văn.', 143, [[0, 'Đăng ký tài khoản thầy cô'], [33.4, 'Tạo lớp'], [45.2, 'Xem học sinh'], [65.8, 'Giao bài'], [101.4, 'Chấm bài văn'], [126.7, 'Thi đấu và trợ giúp']]]
  ];
  const phim = ([f, t, ai, d, C]) => `<section class="phan hopt cd-phim ${f}"><div class="cd-khung"><video controls playsinline preload="none" poster="video/huong-dan/${f}.jpg" src="video/huong-dan/${f}.mp4?v=2"></video></div><div><h2>${t}</h2><p>${ai} Dài ${phut(d)}, có phụ đề sẵn. Bấm một phần để xem ngay chỗ đó.</p><ol>${C.map(([s, n]) => `<li><button type="button" data-s="${s}">${n}</button></li>`).join('')}</ol><p class="kq s" role="alert"></p></div></section>`, phut = d => `${Math.floor(d / 60)} phút${Math.round(d % 60) ? ` ${Math.round(d % 60)} giây` : ''}`;
  const ganPhim = () => document.querySelectorAll('.cd-phim').forEach(o => { const v = o.querySelector('video'); v.onplay = () => document.querySelectorAll('.cd-phim video').forEach(x => x !== v && x.pause()); v.onerror = () => { o.querySelector('.kq').textContent = 'Chưa mở được video. Kiểm tra mạng rồi tải lại trang nhé.'; }; o.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; const di = () => { v.currentTime = +b.dataset.s; }; v.readyState ? di() : v.addEventListener('loadedmetadata', di, { once: true }); v.play().catch(() => { }); v.scrollIntoView({ block: 'nearest' }); }; });
  const VIEC = [
    ['Học một bài Toán', 'Bấm <a href="#/toan">Toán</a>, chọn lớp của em, rồi chọn bài. Trong bài, đi từ trái sang phải: Lý thuyết, Ví dụ, Dạng bài, Bài tập. Toán 12 có thêm phần Video, các lớp khác thì chưa.'],
    ['Học môn Văn', 'Bấm <a href="#/van">Văn</a> rồi chọn lớp 6, 7, 8 hoặc 9. Lớp 6, 7, 8 có bài giảng, bài mẫu và đọc hiểu nằm chung một trang. Với lớp 9, muốn xem thì vào <a href="#/van/video">Video</a>, muốn đọc thì vào <a href="#/van/bai">Kiến thức</a> hoặc <a href="#/van/de">Bài mẫu</a>. Bí mở bài thì mở <a href="#/van/kho/mk">kho mở bài</a>, thiếu dẫn chứng thì mở <a href="#/van/kho/dc">kho dẫn chứng</a>. Không cần đăng nhập.'],
    ['Xem video', 'Toán 12: mở bài rồi bấm phần Video. Văn: vào <a href="#/van/video">Video</a>, chọn chủ đề như mở bài, dẫn chứng, sửa lỗi câu.'],
    ['Làm đề thi thử Toán', `Vào <a href="#/thi">Thi thử</a>, chọn kỳ, chương hoặc bài. Đăng nhập rồi bấm Bắt đầu là đồng hồ chạy. ${VIP.khoa ? `Mỗi tuần làm miễn phí ${GOI.de} đề, làm lại đề cũ và bài thầy cô giao thì không tính.` : ''} Nộp xong sẽ thấy điểm và lời giải, có công thức ghi trước.`],
    ['Thi đấu với bạn', 'Vào <a href="#/phong">Thi đấu</a>, tạo phòng rồi gửi mã 6 ký tự cho bạn. Bạn nhập mã là vào chung.'],
    ['Không biết hôm nay học gì', 'Mở <a href="#/hom-nay">Hôm nay ôn gì</a>. Web chọn sẵn 10 câu Toán từ những chỗ em hay sai.'],
    ['Xem lại câu làm sai', 'Vào <a href="#/cua-em">Của em</a> để xem dạng hay sai và sổ câu sai. Bài thi cũ nằm trong <a href="#/lich-su">Lịch sử làm bài</a>.'],
    ['Nhận bài thầy cô giao', '<a href="#/tai-khoan">Đăng nhập</a>, nhập mã lớp 6 ký tự thầy cô cho. Bài được giao hiện ở <a href="#/bai-giao">Bài được giao</a> và ở trang đầu.'],
    ['Viết bài văn nhờ thầy cô chấm', 'Cần có VIP Văn. Vào <a href="#/bai-viet">Viết bài</a>, chép đề, viết rồi bấm gửi. Thầy cô chấm xong thì điểm, nhận xét và chỗ sửa từng đoạn hiện ở chính trang đó.'],
    ['Mua VIP hoặc học thêm', 'Vào <a href="#/vip">VIP và học thêm</a> để xem từng gói có gì. Chuyển khoản theo thông tin ở đó, gửi ảnh bill rồi bấm Gửi yêu cầu mở VIP. Duyệt xong là dùng được. Hỏi học thêm thì nhắn Zalo.'],
  ];
  const KET = [
    ['Quên mật khẩu', 'Nếu em đăng nhập bằng Google thì bấm lại nút Google là vào được. Tài khoản tự đặt tên thì không lấy lại được mật khẩu, em tạo tài khoản mới nhé. Lần sau dùng Google cho đỡ quên.'],
    ['Bấm đăng nhập Google mà không được', 'Thường do em mở web từ trong Zalo, Facebook hoặc TikTok. Bấm dấu ba chấm ở góc màn hình, chọn mở bằng trình duyệt, rồi đăng nhập lại.'],
    ['Mất kết quả đã làm', 'Chưa đăng nhập thì kết quả chỉ nằm trên đúng máy và trình duyệt đó. Hãy mở lại máy cũ, đăng nhập, rồi vào <a href="#/tai-khoan">Tài khoản</a> bấm “Đưa vào tài khoản của em”. Kết quả này là của môn Toán, môn Văn chỉ để xem và đọc nên không cần lưu.'],
    ['Video không chạy hoặc giật', 'Kiểm tra mạng, tải lại trang, rồi bấm phát lần nữa. Không có tiếng thì xem điện thoại có đang để im lặng không. Vẫn không được thì thử mở bằng Chrome.'],
    ['Công thức hiện ra chữ lạ, có dấu gạch chéo', 'Phần vẽ công thức chưa tải xong vì mạng yếu. Tải lại trang là hết.'],
    ['Nhập đáp số đúng mà bị chấm sai', 'Số thập phân viết 2,5 hoặc 2.5. Số âm viết −3. Phân số viết 3/4. Không ghi thêm đơn vị như cm hay kg, và nhớ làm tròn đúng như đề yêu cầu. Vẫn thấy sai thì bấm “Báo lỗi câu này” ở câu đó.'],
    ['Đang thi mà lỡ đóng trang', 'Mở lại web, vào <a href="#/thi">Thi thử</a> và bấm Làm tiếp. Đồng hồ vẫn chạy trong lúc em ra ngoài, nên quay lại sớm nhé.'],
    ['Không bấm được Bắt đầu ở đề thi thử', 'Trang đó ghi rõ lý do: chưa đăng nhập, đã hết đề miễn phí của tuần, hoặc đề theo mức điểm chỉ dành cho VIP. Sang thứ Hai là có lại đề miễn phí. Em vừa được mở VIP thì tải lại trang.'],
    ['Không thấy bài thầy cô giao', 'Xem đã đăng nhập chưa, đã nhập mã lớp chưa. Có rồi mà vẫn không thấy thì hỏi lại thầy cô xem bài giao cho lớp nào.'],
    ['Chữ nhỏ quá hoặc bị tràn', 'Trên máy tính giữ Ctrl rồi bấm dấu +. Trên điện thoại thì chụm hai ngón để phóng to. Bảng hoặc công thức dài thì vuốt ngang ngay trên nó.'],
    ['Đã chuyển khoản mà chưa có VIP', 'Mở trang <a href="#/vip">VIP</a> xem yêu cầu đang chờ hay bị từ chối, nếu bị từ chối thì có ghi lý do. Quản trị phải thấy tiền về mới duyệt, nên đôi khi phải chờ một lúc.'],
    ['Muốn mở web nhanh như một ứng dụng', 'Android: mở bằng Chrome, bấm dấu ba chấm, chọn Thêm vào màn hình chính. iPhone: mở bằng Safari, bấm nút chia sẻ, chọn Thêm vào MH chính.'],
  ];
  const muc = L => L.map(([t, n]) => `<details class="cd-o"><summary>${t}</summary><p>${n}</p></details>`).join('');
  const trang = () => {
    document.title = 'Cách dùng web'; $('#app').innerHTML = `<div class="khoi"><div class="hep"><h1>Cách dùng web</h1><p>Bấm vào việc em cần. Đang ở trang nào mà chưa hiểu, bấm nút dấu hỏi trên đầu trang để web chỉ từng chỗ của trang đó.</p>
    ${(TK.quyen ? [...PHIM].reverse() : PHIM).map(phim).join('')}<section class="phan hopt"><h2>Bắt đầu trong ba bước</h2><ol><li>Chọn môn ở thanh trên cùng: Toán hoặc Văn.</li><li>Toán: mở bài đầu tiên, đọc rồi làm vài câu ngay. Văn: xem một video rồi đọc một bài mẫu cùng chủ đề.</li><li>Mỗi ngày quay lại khoảng 20 phút. Học đều thì nhớ lâu hơn học dồn.</li></ol><p>Không cần đăng nhập vẫn xem bài giảng, công thức, video và làm bài tập được. Chỉ thi thử là cần tài khoản.</p></section>
    <h2>Em muốn…</h2><div class="cd-ds">${muc(VIEC)}</div><h2>Gặp trục trặc</h2><div class="cd-ds">${muc(KET)}</div>
    <section class="phan hopt"><h2>Vẫn chưa làm được?</h2><p>Nói rõ em đang ở trang nào, bấm gì và thấy gì thì sẽ được giúp nhanh hơn.</p><p class="hang">${VIP.co ? `<a class="nut chinh" href="${VIP.link}" target="_blank" rel="noopener">Nhắn Zalo</a>` : ''}<button class="nut" data-gy="">Gửi góp ý</button></p></section></div></div>`; ganPhim();
  };
  return { trang };
})();
