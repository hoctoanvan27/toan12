// Tách môn: trang chọn môn, thanh đổi môn, menu riêng cho Toán và Văn. Trang dùng chung (tài khoản, VIP, góp ý) giữ môn vừa học.
const MON = (() => {
  const $ = s => document.querySelector(s), K = 'toan12-mon', CHUNG = ['tai-khoan', 'dang-ky', 'vip', 'duyet-vip', 'gop-y', 'lop-hoc', 'thay-co', 'quan-tri', 'vao-lop', 'cach-dung'];
  let nay = ''; try { nay = localStorage.getItem(K) || ''; } catch { }
  const lopNho = () => { try { const n = +localStorage.getItem('toan-lop'); return LOPS.includes(n) ? n : LOPT; } catch { return LOPT; } }; // lớp Toán mở gần nhất
  const dat = (a, b) => {
    const m = !a ? 'cong' : a === 'van' || (a === 'bai-viet' && !TK.quyen) ? 'van' : CHUNG.includes(a) || a === 'bai-viet' ? nay || 'toan' : 'toan'; document.body.dataset.mon = m;
    if (a === 'toan') { try { localStorage.setItem('toan-lop', LOPT); } catch { } } { const n = lopNho(), x = $('.thanh-mon [data-mon="toan"]'); x.textContent = `Toán ${m === 'toan' ? LOPT : n}`; x.href = m === 'toan' ? '#/toan' : urlLop(n); const y = $('.thanh-mon [data-mon="van"]'); y.href = LOPT === 12 ? '#/van' : './#/van'; }
    if (m !== 'cong' && m !== nay) { nay = m; try { localStorage.setItem(K, m); } catch { } }
    document.querySelectorAll('.thanh-mon [data-mon]').forEach(x => x.dataset.mon === m ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); $('#link-cd').toggleAttribute('hidden', a === 'cach-dung');
    if (m === 'van') { const n = { bai: 'van-bai', de: 'van-de', kho: 'van-de', video: 'van-video' }[b] || 'van'; document.querySelectorAll('.dau nav a').forEach(x => (a === 'van' ? x.dataset.n === n : a === 'bai-viet' && x.dataset.n === 'van-viet') ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); }
    return m;
  };
  const trangCong = () => {
    document.title = 'toanvan27: học Toán 9 đến 12 và Văn 6 đến 9'; const L = TOAN12.L, v = L.van, daHoc = Object.keys(L.lam || {}).length || Object.keys(v?.bt || {}).length;
    $('#app').innerHTML = `<div class="khoi cong"><h1>Hôm nay em học môn nào?</h1><div class="cong-hai">
    <div class="cong-mon toan">${TRANH[0]}<b>Toán</b><span>Bài giảng, ví dụ từng bước, công thức có hình vẽ, bài tập tự đổi số và đề thi.</span><div class="cong-lop">${LOPS.map(n => `<a href="${urlLop(n)}"${n === lopNho() ? ' class="gan"' : ''}>Toán ${n}</a>`).join('')}</div></div>
    <a class="cong-mon van" href="#/van"><svg class="tranh" viewBox="0 0 240 180" aria-hidden="true"><path d="M120 44C94 24 58 22 26 32v112c32-10 68-8 94 12 26-20 62-22 94-12V32c-32-10-68-8-94 12z" fill="#fff" opacity=".2"/><path d="M120 44C94 24 58 22 26 32v112c32-10 68-8 94 12 26-20 62-22 94-12V32c-32-10-68-8-94 12zM120 44v112" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M46 60c18-4 36-2 54 6M46 86c18-4 36-2 54 6M46 112c18-4 36-2 54 6M140 66c10-5 22-7 34-7" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M146 128l44-62 16 11-44 62-20 8z" fill="#ffd23f"/></svg><b>Văn lớp 6 đến lớp 9</b><span>Bài giảng, dàn ý, bài mẫu cho từng lớp. Riêng ôn vào 10 có ${VAN_VIDEO.length} video ngắn, ${VAN_DHBAI.length + VAN_BAI.length + VAN_VHBAI.length} bài kiến thức, ${VAN_DH.length + VAN_DE.length + VAN_VH.length} bài mẫu.</span><i>Vào học Văn</i></a></div>
    <div id="giao-the">${GIAO.the()}</div>${daHoc ? '' : `<section class="phan hopt cong-moi"><h2>Lần đầu vào web?</h2><ol><li>Chọn Toán hoặc Văn ở trên.</li><li>Toán: mở một bài, đọc rồi làm vài câu. Văn: xem video hoặc đọc bài mẫu.</li><li>Muốn giữ kết quả khi đổi máy thì <a href="#/dang-ky">tạo tài khoản</a>.</li></ol></section>`}
    <a class="cong-cd" href="#/cach-dung"><b>Chưa biết dùng web, hoặc đang bị kẹt?</b><span>Xem cách dùng từng phần và cách gỡ lỗi hay gặp</span></a>${VIP.the()}</div>`;
  };
  return { dat, trangCong };
})();
