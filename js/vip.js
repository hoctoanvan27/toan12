// VIP: học sinh gửi ảnh bill ở js/mua.js, quản trị duyệt; cũng mở tay được ở trang của từng tài khoản. Giá và số đề miễn phí nằm ở GOI (cau-hinh.js). Gói Văn: học sinh viết và gửi bài ở js/bai-van.js. ZALO (cau-hinh.js) để trống thì phần này tự ẩn.
const VIP = (() => {
  const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const so = String(ZALO).replace(/\D/g, ''), co = so.length >= 9, link = 'https://zalo.me/' + so, soDep = so.replace(/(\d{4})(\d{3})(\d+)/, '$1 $2 $3'), ma = u => String(u).slice(0, 6).toUpperCase();
  const con = v => !!v && (v.den === 0 || v.den > Date.now()), conVan = v => !!v && v.van > Date.now() && v.sl > 0, hanVan = v => (conVan(v) ? 'dùng đến hết ngày ' : 'đã hết hạn ngày ') + ngay(v.van), nhan = v => (con(v) ? ' <span class="nhan vip">VIP Toán</span>' : '') + (conVan(v) ? ' <span class="nhan vip">VIP Văn</span>' : ''), ngay = t => new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }), han = v => v.den === 0 ? 'không giới hạn' : (con(v) ? 'đến hết ngày ' : 'đã hết hạn ngày ') + ngay(v.den);
  const HAN = [['1', '1 tháng'], ['3', '3 tháng'], ['6', '6 tháng'], ['12', '1 năm'], ['0', 'Không giới hạn']];
  // Còn hạn thì cộng tiếp vào hạn cũ, hết hạn hoặc chưa có thì tính từ hôm nay
  const tinhHan = (cu, thang, nay = Date.now()) => { if (!+thang) return 0; const d = new Date(cu?.den > nay ? cu.den : nay), n = d.getDate(); d.setMonth(d.getMonth() + +thang); if (d.getDate() !== n) d.setDate(0); d.setHours(23, 59, 59, 0); return d.getTime(); };
  const tien = n => n % 1000 ? n.toLocaleString('vi-VN') + 'đ' : n / 1000 + 'k', khung = h => { $('#app').innerHTML = `<div class="khoi"><div class="hep">${h}</div></div>`; };

  // ---- Giới hạn đề thi thử. Đếm đề đã NỘP từ thứ Hai; làm lại đề cũ, bài được giao và phòng thi không tính.
  // Chỉ chặn ở giao diện (web tĩnh), nên khi chưa rõ tài khoản có VIP hay không vì lỗi mạng thì cho làm luôn.
  const khoa = co && GOI.de > 0, KT = () => 'toan12-tuan:' + TK.U.uid, TREO = 12000, mo = Date.now();
  const dauTuan = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
  const docTuan = () => { try { const x = JSON.parse(localStorage.getItem(KT()) || '[]'); return Array.isArray(x) ? x.filter(y => y[0] >= Math.max(dauTuan(), GOI.tu)) : []; } catch { return []; } };
  const daLam = () => { const tu = Math.max(dauTuan(), GOI.tu), T = TOAN12.L.thi, o = new Set(docTuan().map(x => x[1])); T.forEach(x => { if (x.t >= tu && x.tl && !x.ph && !GIAO.laGiao(x.k, x.s) && !T.some(y => y.k === x.k && y.s === x.s && y.t < tu)) o.add(`${LOPT}:${x.k}-${x.s}`); }); return o.size; };
  const mien = () => !khoa || !TK.co || TK.loi || (!TK.xong && Date.now() - mo > TREO) || (TK.xong && (TK.quyen || con(TK.vip)));
  // ok: làm được; ly: vì sao chưa được
  const quyenThi = (k, s) => {
    if (mien()) return { ok: true }; if (!TK.xong) return { ly: 'cho' }; if (!TK.U) return { ly: 'vao' };
    if (GIAO.laGiao(k, s)) return { ok: true, ly: 'giao' }; if (/^m\d/.test(k)) return { ly: 'muc' };
    if (TOAN12.L.thi.some(x => x.k === k && x.s === +s)) return { ok: true, ly: 'cu' }; const n = Math.max(0, GOI.de - daLam()); return { ok: n > 0, ly: n ? 'con' : 'het', n };
  };
  const ghiDe = (k, s, t) => { if (!TK.U || mien()) return; const q = quyenThi(k, s); if (q.ly === 'giao' || q.ly === 'cu') return; try { localStorage.setItem(KT(), JSON.stringify([...docTuan(), [t, `${LOPT}:${k}-${s}`]])); } catch { } };
  const VAO = '<a class="nut chinh" href="#/tai-khoan">Đăng nhập</a> <a class="nut" href="#/dang-ky">Đăng ký</a>', XEM = '<a class="nut chinh" href="#/vip">Xem gói VIP</a>';
  // Dòng báo số đề còn lại ở trang thi thử
  const dong = k => {
    if (!khoa || !TK.co || TK.loi || !TK.xong || TK.quyen) return ''; const o = (t, n) => `<div class="vip-dong"><span>${t}</span>${n}</div>`;
    if (con(TK.vip)) return o(`<b>VIP Toán</b>: làm đề không giới hạn, ${han(TK.vip)}.`, ''); if (!TK.U) return o(`Đăng nhập để làm đề thi thử, mỗi tuần ${GOI.de} đề miễn phí.`, VAO);
    if (/^m\d/.test(k || '')) return o('Đề theo mức điểm nằm trong <b>gói VIP Toán</b>.', XEM); const n = Math.max(0, GOI.de - daLam());
    return o(n ? `Tuần này em còn <b>${n}/${GOI.de} đề</b> miễn phí.` : `Em đã làm hết <b>${GOI.de} đề</b> miễn phí của tuần này. Thứ Hai có lại ${GOI.de} đề mới.`, n ? '<a href="#/vip">Xem gói VIP</a>' : XEM);
  };
  let cua = null; // nút bắt đầu đang hiện trên trang
  const veCong = () => {
    if (!cua || !cua.o.isConnected) return cua = null; const { o, k, s, kem, bat } = cua, q = quyenThi(k, s), het = `Em đã làm hết ${GOI.de} đề miễn phí của tuần này. Thứ Hai có lại ${GOI.de} đề mới. Trong lúc chờ, em vẫn làm lại đề cũ và bài tập từng bài được.`;
    o.innerHTML = q.ok ? `${q.ly === 'con' ? `<p class="ghi">Tuần này em còn ${q.n}/${GOI.de} đề miễn phí. Nộp bài mới tính là đã làm.</p>` : q.ly === 'cu' ? '<p class="ghi">Đề này em làm rồi, làm lại không tính vào số đề miễn phí.</p>' : ''}<div class="hang"><button class="nut chinh" id="bat">Bắt đầu làm bài</button>${kem}</div>`
      : q.ly === 'cho' ? '<p>Đang xem tài khoản…</p>' : `<div class="vip-chan-de"><p>${q.ly === 'vao' ? `Em đăng nhập để làm đề này. Mỗi tuần có ${GOI.de} đề miễn phí, điểm được lưu lại.` : q.ly === 'muc' ? 'Đề theo mức điểm nằm trong gói VIP Toán. Em vẫn làm miễn phí được đề theo kỳ, theo chương và theo bài.' : het}</p></div><div class="hang">${q.ly === 'vao' ? VAO : XEM}${kem}</div>`;
    const b = o.querySelector('#bat'); if (b) b.onclick = () => quyenThi(k, s).ok ? bat() : veCong();
  };
  const cong = (o, k, s, kem, bat) => { cua = { o, k, s, kem, bat }; veCong(); };
  const ve = () => { const n = $('#vip-dong'); if (n) n.innerHTML = dong(n.dataset.k); veCong(); };
  if (khoa) setTimeout(() => { if (!TK.xong) veCong(); }, TREO + 500);

  // ---- Trang giới thiệu gói
  const trang = () => {
    document.title = 'VIP và học thêm'; const U = TK.U, v = TK.vip;
    if (!co) return khung('<h1>VIP và học thêm</h1><p class="trong">Phần này đang được chuẩn bị.</p>');
    const ds = L => `<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>`, gia = n => `<p class="goi-gia"><b>${tien(n)}</b>/tháng</p>`;
    khung(`<h1>VIP và học thêm</h1>${con(v) ? `<p class="trong"><b>Tài khoản của em đang có VIP Toán</b>, ${han(v)}.</p>` : v?.den ? `<p class="trong">VIP Toán của em ${han(v)}. Gửi yêu cầu ở dưới để gia hạn.</p>` : ''}${conVan(v) ? `<p class="trong"><b>Em đang có VIP Văn</b>, ${hanVan(v)}. <a href="#/bai-viet">Mở trang viết bài</a></p>` : ''}
    <div class="goi-ds"><section class="goi"><h2>Miễn phí</h2><p class="goi-gia"><b>0đ</b></p>${ds(['Bài giảng, ví dụ, công thức và video', 'Bài tập từng bài, có lời giải', `${GOI.de} đề thi thử mỗi tuần, có lời giải`, 'Phòng thi đấu và bài thầy cô giao', 'Kiến thức, dàn ý, bài mẫu và video Văn'])}</section>
    <section class="goi toan"><h2>VIP Toán</h2>${gia(GOI.toan)}${ds(['Mọi phần miễn phí', 'Thi thử không giới hạn số đề', 'Luyện đề theo mức điểm, từ lấy lại gốc đến giữ chắc 8, 9', 'Dùng được cho Toán 9, 10, 11 và 12'])}</section>
    <section class="goi van"><h2>VIP Văn</h2>${gia(GOI.van)}${ds(['Mọi phần miễn phí', 'Viết bài ngay trên web rồi bấm gửi', `Thầy cô chấm và sửa ${GOI.baiVan} bài mỗi tháng`, 'Xem điểm, nhận xét và chỗ sửa từng đoạn'])}</section></div>
    <section class="phan hopt"><h2>Mua gói thế nào?</h2>${U ? TK.quyen ? `<p>Học sinh chuyển khoản rồi gửi ảnh bill ở đây.</p>${TK.admin ? '<a class="nut chinh" href="#/duyet-vip">Mở trang Duyệt VIP</a>' : ''}` : `<ol><li>Chuyển khoản theo thông tin bên dưới.</li><li>Gửi ảnh bill rồi bấm Gửi yêu cầu mở VIP.</li><li>Quản trị xem tiền đã về thì duyệt, em mở lại web là dùng được.</li></ol><div id="mua"></div>` : TK.xong || !TK.co || TK.loi ? `<p>Gói VIP gắn với tài khoản, nên em đăng nhập trước đã.</p><p class="hang">${VAO}</p>` : '<p>Đang xem tài khoản…</p>'}</section>
    <section class="phan hopt"><h2>Muốn học thêm?</h2><p>Có lớp online và offline. Em nhắn Zalo để hỏi lịch và học phí.</p><a class="nut" href="${link}" target="_blank" rel="noopener">Nhắn Zalo ${soDep}</a></section>`);
    MUA.gan(); if (U && !trang.ban) { trang.ban = true; const cu = JSON.stringify(v); TK.lamMoiVip().then(() => { if (location.hash === '#/vip' && JSON.stringify(TK.vip) !== cu) trang(); }).catch(() => { }).finally(() => { trang.ban = false; }); }
  };
  const the = () => co ? `<a class="vip-the" href="#/vip"><b>Gói VIP và học thêm</b><span>Thi thử Toán không giới hạn, được chấm bài Văn. Học online hay offline đều được.</span></a>` : '';
  // Khung mở VIP trong trang một tài khoản (chỉ quản trị thấy)
  const oQT = x => `<section class="phan hopt"><h2>VIP Toán</h2><p>${x.vip?.den !== undefined ? (con(x.vip) ? 'Đang có VIP Toán, ' : 'VIP Toán ') + han(x.vip) + '.' : 'Chưa có VIP.'} Mã tài khoản: <b>${ma(x.uid)}</b></p><div class="hang"><select id="qt-vh" aria-label="Thời hạn VIP">${HAN.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select><button class="nut chinh" id="qt-vm">${con(x.vip) ? 'Gia hạn' : 'Mở VIP Toán'}</button>${x.vip?.den !== undefined ? '<button class="nut" id="qt-vb">Bỏ VIP</button>' : ''}</div><p class="ghi" id="qt-vbao" role="status">${con(x.vip) && x.vip.den ? 'Gia hạn thì cộng tiếp vào hạn đang có.' : ''}</p></section><section class="phan hopt"><h2>VIP Văn</h2><p>${x.vip?.van ? `${conVan(x.vip) ? 'Đang có VIP Văn' : 'VIP Văn'}, ${hanVan(x.vip)}. Được gửi tổng cộng ${x.vip.sl} bài<span id="qt-dung"></span>.` : 'Chưa có VIP Văn.'}</p><div class="hang"><select id="qt-vvh" aria-label="Thời hạn VIP Văn">${HAN.filter(h => +h[0]).map(([v, t]) => `<option value="${v}">${t}, ${v * GOI.baiVan} bài</option>`).join('')}</select><button class="nut chinh" id="qt-vvm">${conVan(x.vip) ? 'Gia hạn' : 'Mở VIP Văn'}</button>${x.vip?.van ? '<button class="nut" id="qt-vvb">Bỏ VIP Văn</button>' : ''}</div><p class="ghi" id="qt-vvbao" role="status">Gia hạn khi còn hạn thì số bài chưa gửi được cộng dồn.</p></section>`;
  // Gói Văn: sl là tổng số bài được gửi từ trước tới nay. Hết hạn rồi mua lại thì tính tiếp từ số bài đã gửi
  const gon = v => Object.fromEntries(['ten', 'den', 't', 'van', 'sl'].filter(k => v?.[k] !== undefined).map(k => [k, v[k]]));
  // Cộng thêm th tháng của gói (toan, van, hai) vào VIP đang có, trả về bản mới để lưu
  const them = async (uid, ten, cu, goi, th) => {
    const v = { ...gon(cu || {}), ten: String(ten || '').slice(0, 40), t: Date.now() }; if (goi !== 'van' && v.den !== 0) v.den = tinhHan(cu, th);
    if (goi !== 'toan') { const goc = conVan(cu) ? cu.sl : await TK.may.bvSo(uid); v.van = tinhHan({ den: cu?.van }, th); v.sl = goc + th * GOI.baiVan; } return v;
  };
  const ganQT = (x, ve) => {
    const lam = (n, o, f) => async () => { n.disabled = true; try { await f(); await ve(); $(o).textContent = 'Đã lưu.'; } catch (e) { console.warn(e); n.disabled = false; $(o).textContent = 'Chưa lưu được, thử lại nhé.'; } }, luu = async v => { const c = v && (v.den !== undefined || v.van !== undefined) ? { ...gon(v), ten: String(x.ten || '').slice(0, 40), t: Date.now() } : null; await TK.may.datVip(x.uid, c); x.vip = c; };
    const hai = (id, o, chu, f) => { const n = $(id); if (n) n.onclick = () => { if (!n.dataset.ok) { n.dataset.ok = 1; return n.textContent = chu + ': bấm lần nữa'; } lam(n, o, f)(); }; }, bo = (...k) => { const v = { ...x.vip }; k.forEach(y => delete v[y]); return luu(v); };
    const m = $('#qt-vm'), vm = $('#qt-vvm'); if (m) m.onclick = lam(m, '#qt-vbao', () => luu({ ...x.vip, den: tinhHan(x.vip, $('#qt-vh').value) })); hai('#qt-vb', '#qt-vbao', 'Bỏ VIP', () => bo('den'));
    if (vm) vm.onclick = lam(vm, '#qt-vvbao', async () => luu(await them(x.uid, x.ten, x.vip, 'van', +$('#qt-vvh').value))); hai('#qt-vvb', '#qt-vvbao', 'Bỏ VIP Văn', () => bo('van', 'sl'));
    if ($('#qt-dung')) TK.may.bvSo(x.uid).then(n => { const o = $('#qt-dung'); if (o) o.textContent = `, đã gửi ${n}`; }).catch(() => { });
  };
  if (co) $('.chan')?.insertAdjacentHTML('afterbegin', '<a class="nut gy-chan vip-chan" href="#/vip">VIP và học thêm</a> ');
  return { trang, them, the, conVan, hanVan, nhan, coGi: v => con(v) || conVan(v), khoa, quyenThi, ghiDe, cong, ve, dauTuan, daLam, link, oQT, ganQT, con, han, ma, co, tinhHan };
})();
