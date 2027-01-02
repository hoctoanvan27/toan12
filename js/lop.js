// Lớp học và thầy cô. Thầy cô tạo lớp, học sinh nhập mã lớp để vào; thầy cô chỉ thấy học sinh lớp mình, quản trị thấy tất cả.
// Firestore: lop/{mã lớp}, gv/{uid} (thầy cô đã duyệt), users/{uid}.gv và .ma (học sinh thuộc thầy cô nào, lớp nào). Quyền do firestore.rules giữ.
const LOP = (() => {
  const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), CHU = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const khung = h => { $('#app').innerHTML = `<div class="khoi"><div>${h}</div></div>`; }, sach = m => String(m || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6), taoMa = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => CHU[x % CHU.length]).join('');
  const xep = l => l.sort((a, b) => String(a.ten).localeCompare(String(b.ten), 'vi', { numeric: true })), link = m => `${location.href.split('#')[0].split('?')[0]}#/vao-lop/${m}`;
  const cho = { get ma() { try { return sessionStorage.getItem('toan12-ma') || ''; } catch { return ''; } }, set ma(v) { try { v ? sessionStorage.setItem('toan12-ma', v) : sessionStorage.removeItem('toan12-ma'); } catch { } } };
  // Thanh chuyển mục dùng chung cho các trang quản lý
  const thanh = on => `<nav class="ql" aria-label="Quản lý">${[['quan-tri', TK.admin ? 'Tài khoản' : 'Học sinh', 'em'], ['lop-hoc', 'Lớp học', 'hoc'], ['giao-bai', 'Giao bài', 'but'], ...(BAIVAN.co() ? [['bai-viet', 'Bài văn', 'but']] : []), ...(TK.admin ? [...(VIP.co ? [['duyet-vip', 'Duyệt VIP', 'ct']] : []), ['thay-co', 'Thầy cô', 'ct'], ['gop-y', 'Góp ý', 'tim']] : [])].map(([a, t], i) => `<a class="k${i + 1}" href="#/${a}"${a === on ? ' aria-current="page"' : ''}>${t}<b data-so="${a}"></b></a>`).join('')}</nav>`;
  const demCho = () => { const dat = (a, n) => { const o = $(`.ql [data-so="${a}"]`); if (o) o.textContent = n || ''; }; TK.may.bvDem?.(TK.admin ? '' : TK.U.uid).then(n => dat('bai-viet', n)).catch(() => { }); if (!TK.admin) return; TK.may.ycDem?.().then(n => dat('duyet-vip', n)).catch(() => { }); TK.may.gyDem?.().then(n => dat('gop-y', n)).catch(() => { }); Promise.all([TK.may.dsXin(), TK.may.dsGV()]).then(([x, g]) => { const c = new Set(g.map(y => y.uid)); dat('thay-co', x.filter(y => !c.has(y.uid)).length); }).catch(() => { }); };
  // Trả về true nếu chưa được vào trang quản lý
  const chan = (ten, chiAdmin) => {
    document.title = ten; if (!TK.xong) return khung(`<h1>${ten}</h1><p>Đang kết nối…</p>`), true; if (chiAdmin ? TK.admin : TK.quyen) return false;
    return khung(`<h1>${ten}</h1><p class="trong">${!TK.U ? 'Đăng nhập bằng tài khoản thầy cô hoặc quản trị để xem.' : chiAdmin ? 'Trang này dành cho quản trị.' : TK.ho?.vai === 'gv' ? 'Tài khoản đang chờ quản trị duyệt quyền thầy cô.' : 'Trang này dành cho thầy cô và quản trị.'}</p><a class="nut chinh" href="#/tai-khoan">Tài khoản</a>`), true;
  };
  const hai = (n, f, chu = 'Bấm lần nữa') => { if (n) n.onclick = async () => { if (!n.dataset.ok) { n.dataset.ok = 1; n.textContent = chu; return; } n.disabled = true; try { await f(); } catch (e) { console.warn(e); n.disabled = false; n.textContent = 'Chưa làm được, thử lại'; } }; };
  // Học sinh vào lớp. Trả về câu báo lỗi, rỗng là được
  const vao = async m => {
    m = sach(m); if (m.length !== 6) return 'Mã lớp gồm 6 chữ hoặc số.'; const l = await TK.may.lop(m); if (!l) return 'Không có lớp nào mang mã này. Hỏi lại thầy cô nhé.'; if (l.gv === TK.U.uid) return 'Đây là lớp của chính bạn.'; if (l.khoa) return 'Lớp này đang ngừng nhận học sinh. Nhắn thầy cô mở lại nhé.';
    const o = { gv: l.gv, ma: m, lop: String(l.ten).slice(0, 20) }; await TK.may.ghiHoSo(TK.U.uid, o); Object.assign(TK.ho, o); cho.ma = ''; GIAO.tai(); return '';
  };
  const roi = async () => { await TK.may.ghiHoSo(TK.U.uid, { gv: '', ma: '' }); Object.assign(TK.ho, { gv: '', ma: '' }); GIAO.tai(); };
  // Phần lớp trong trang Tài khoản của học sinh
  const oHS = () => TK.quyen || TK.ho?.vai === 'gv' ? '' : `<section class="phan hopt lop-em k5"><h2>Lớp của em</h2>${TK.ho?.ma ? `<p><b class="lop-ten">${esc(TK.ho.lop)}</b> <span id="lop-gv"></span></p><button class="nut" id="lop-roi">Rời lớp</button>` : `<form id="f-lop"><label for="lop-ma">Nhập mã lớp thầy cô cho</label><div class="hang"><input id="lop-ma" class="o-ma" maxlength="6" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="6 ký tự" value="${esc(cho.ma)}"><button class="nut chinh">Vào lớp</button></div><p class="ghi">Vào lớp thì thầy cô của lớp xem được tên, các bài thi và dạng hay sai của em.</p></form>`}<p id="lop-bao" class="kq s" role="alert"></p></section>`;
  const ganHS = ve => {
    const bao = t => { if ($('#lop-bao')) $('#lop-bao').textContent = t; };
    if ($('#lop-gv')) TK.may.lop(TK.ho.ma).then(l => { if ($('#lop-gv')) $('#lop-gv').textContent = l ? `· ${l.tenGv} phụ trách` : '(lớp này đã bị xóa)'; }).catch(() => { });
    hai($('#lop-roi'), async () => { await roi(); ve(); }, 'Bấm lần nữa để rời lớp');
    if ($('#f-lop')) $('#f-lop').onsubmit = async e => { e.preventDefault(); const n = $('#f-lop .nut'); n.disabled = true; bao(''); let l; try { l = await vao($('#lop-ma').value); } catch (x) { console.warn(x); l = 'Chưa vào được. Kiểm tra mạng rồi thử lại.'; } if (l) { n.disabled = false; bao(l); } else ve(); };
  };
  const trangVao = m => { m = sach(m); if (m) cho.ma = m; if (!TK.xong) { document.title = 'Vào lớp'; return khung('<h1>Vào lớp</h1><p>Đang kết nối…</p>'); } location.replace(TK.U ? '#/tai-khoan' : '#/dang-ky'); };

  // ---- Trang lớp học
  const trang = async () => {
    if (chan('Lớp học')) return; const h0 = location.hash, dau = `${thanh('lop-hoc')}<h1>Lớp học</h1>`; khung(`${dau}<p>Đang tải…</p>`); let L, DS; try { [L, DS] = await Promise.all([TK.may.lopCua(TK.admin ? '' : TK.U.uid), TK.dsHS()]); } catch (e) { console.warn(e); return khung(`${dau}<p class="kq s">Không tải được. Kiểm tra mạng rồi mở lại.</p>`); } if (location.hash !== h0) return;
    const cuaToi = xep(L.filter(l => l.gv === TK.U.uid)), khac = xep(L.filter(l => l.gv !== TK.U.uid)).sort((a, b) => String(a.tenGv).localeCompare(String(b.tenGv), 'vi')), dem = m => DS.filter(x => x.ma === m).length;
    const the = (l, i) => `<article class="lop-the k${i % 6 + 1}" data-m="${esc(l.ma)}"><div class="lop-dau"><h3>${esc(l.ten)}</h3><span>${l.gv === TK.U.uid ? '' : `${esc(l.tenGv)} · `}${dem(l.ma)} học sinh</span></div><p class="lop-ma"><small>${l.khoa ? 'Đang ngừng nhận học sinh' : 'Mã lớp'}</small><b>${esc(l.ma)}</b></p><div class="hang"><button class="nut chinh" data-v="chep">Chép lời mời</button><button class="nut" data-v="xem">Xem học sinh</button><button class="nut" data-v="giao">Giao bài</button></div>
      <details><summary>Sửa lớp</summary><div class="hang"><input maxlength="20" aria-label="Tên lớp" value="${esc(l.ten)}"><button class="nut" data-v="ten">Lưu tên</button></div><div class="hang"><button class="nut" data-v="khoa">${l.khoa ? 'Nhận học sinh lại' : 'Ngừng nhận học sinh'}</button><button class="nut" data-v="xoa">Xóa lớp</button></div><p class="ghi">Xóa lớp thì học sinh rời lớp, còn tài khoản và bài làm của các em vẫn giữ nguyên.</p></details></article>`;
    khung(`${dau}<form class="phan hopt lop-moi" id="f-moi"><label for="lm-ten"><b>Tạo lớp mới</b></label><div class="hang"><input id="lm-ten" maxlength="20" placeholder="tên lớp, ví dụ 12A1"><button class="nut chinh">Tạo lớp</button></div><p class="ghi">Tạo xong có mã lớp. Gửi mã hoặc lời mời cho học sinh, các em vào lớp là hiện trong danh sách của ${TK.admin ? 'bạn' : 'thầy cô'}.</p><p id="lm-bao" class="kq s" role="alert"></p></form>
    ${TK.admin && khac.length ? '<h2>Lớp của tôi</h2>' : ''}<div class="lop-luoi">${cuaToi.map(the).join('') || '<p class="trong">Chưa có lớp nào.</p>'}</div>${khac.length ? `<h2>Lớp của thầy cô (${khac.length})</h2><div class="lop-luoi">${khac.map(the).join('')}</div>` : ''}`); demCho();
    $('#f-moi').onsubmit = async e => {
      e.preventDefault(); const t = $('#lm-ten').value.trim().replace(/\s+/g, ' ').slice(0, 20), bao = x => { $('#lm-bao').textContent = x; }; if (!t) return bao('Nhập tên lớp đã nhé.'); if (cuaToi.some(l => l.ten.toLowerCase() === t.toLowerCase())) return bao('Bạn đã có lớp tên này rồi.'); const n = $('#f-moi .nut'); n.disabled = true;
      try { let m = taoMa(); while (await TK.may.lop(m)) m = taoMa(); await TK.may.lopTao(m, { ten: t, gv: TK.U.uid, tenGv: String(TK.ho?.ten || '').slice(0, 40), tao: Date.now(), khoa: false }); trang(); } catch (x) { console.warn(x); n.disabled = false; bao('Chưa tạo được, thử lại nhé.'); }
    };
    document.querySelectorAll('.lop-the').forEach(o => {
      const l = L.find(x => x.ma === o.dataset.m), nut = v => o.querySelector(`[data-v="${v}"]`), hs = () => DS.filter(x => x.ma === l.ma).map(x => x.uid), lam = f => async e => { e.target.disabled = true; try { await f(); trang(); } catch (x) { console.warn(x); e.target.disabled = false; e.target.textContent = 'Chưa làm được, thử lại'; } };
      nut('chep').onclick = async e => { const t = `Mời em vào lớp ${l.ten} trên web toanvan27.\nBấm link này: ${link(l.ma)}\nHoặc vào web, mục Tài khoản, nhập mã lớp: ${l.ma}`; try { await navigator.clipboard.writeText(t); e.target.textContent = 'Đã chép'; } catch { prompt('Chép lời mời này', t); } };
      nut('xem').onclick = () => { TK.locMa(l.ma); location.hash = '#/quan-tri'; }; nut('giao').onclick = () => { GIAO.chonLop(l.ma); location.hash = '#/giao-bai'; };
      nut('ten').onclick = lam(async () => { const t = o.querySelector('input').value.trim().slice(0, 20); if (!t || t === l.ten) return; await TK.may.lopSua(l.ma, { ten: t }); await TK.may.xepLop(hs(), { lop: t }); }); nut('khoa').onclick = lam(() => TK.may.lopSua(l.ma, { khoa: !l.khoa }));
      hai(nut('xoa'), async () => { await TK.may.xepLop(hs(), { gv: '', ma: '' }); await TK.may.lopXoa(l.ma); trang(); }, 'Bấm lần nữa để xóa lớp');
    });
  };

  // ---- Trang thầy cô (chỉ quản trị)
  const trangGV = async () => {
    if (chan('Thầy cô', true)) return; const h0 = location.hash, dau = `${thanh('thay-co')}<h1>Thầy cô</h1>`; khung(`${dau}<p>Đang tải…</p>`); let G, X, L, DS; try { [G, X, L, DS] = await Promise.all([TK.may.dsGV(), TK.may.dsXin(), TK.may.lopCua(''), TK.dsHS()]); } catch (e) { console.warn(e); return khung(`${dau}<p class="kq s">Không tải được. Kiểm tra mạng rồi mở lại.</p>`); } if (location.hash !== h0) return;
    const co = new Set(G.map(g => g.uid)), C = X.filter(x => !co.has(x.uid)), ngay = t => t ? new Date(t).toLocaleDateString('vi-VN') : '', ten = g => DS.find(x => x.uid === g.uid)?.ten || g.ten;
    khung(`${dau}<p>Người đăng ký là thầy cô phải được bạn duyệt mới tạo được lớp. Chỉ duyệt người bạn biết.</p><h2>Chờ duyệt (${C.length})</h2>${C.map(x => `<article class="bg" data-u="${esc(x.uid)}"><div><h3>${esc(x.ten || 'Chưa đặt tên')}</h3><p>Đăng ký ${ngay(x.tao)}</p></div><button class="nut chinh" data-v="duyet">Duyệt</button><button class="nut" data-v="thoi">Từ chối</button></article>`).join('') || '<p class="trong">Không có ai đang chờ.</p>'}
    <h2>Đã duyệt (${G.length})</h2>${G.map(g => { const l = xep(L.filter(y => y.gv === g.uid)); return `<article class="bg xong" data-u="${esc(g.uid)}"><div><h3>${esc(ten(g))}</h3><p>${l.length ? `Lớp ${l.map(y => esc(y.ten)).join(', ')}` : 'Chưa có lớp'} · ${DS.filter(y => y.gv === g.uid).length} học sinh</p></div><button class="nut" data-v="bo">Bỏ quyền</button></article>`; }).join('') || '<p class="trong">Chưa có thầy cô nào. Muốn cho ai làm thầy cô, mở tài khoản của người đó ở mục Tài khoản.</p>'}<p class="ghi">Bỏ quyền thì người đó không xem được học sinh nữa. Lớp vẫn còn, bạn xóa hoặc chuyển học sinh sang lớp khác được.</p>`); demCho();
    document.querySelectorAll('.bg[data-u]').forEach(o => { const u = o.dataset.u, n = v => o.querySelector(`[data-v="${v}"]`); hai(n('duyet'), async () => { await TK.may.datGV(u, X.find(x => x.uid === u).ten || ''); trangGV(); }, 'Bấm lần nữa để duyệt'); hai(n('thoi'), async () => { await TK.may.xepLop([u], { vai: 'hs' }); trangGV(); }); hai(n('bo'), async () => { await TK.may.datGV(u, null); trangGV(); }); });
  };
  return { thanh, demCho, chan, hai, vao, oHS, ganHS, trangVao, trang, trangGV, sach, cho };
})();
