/* 보험 계산 도구 · 모든 계산은 브라우저 안에서만 합니다 (저장 · 전송 없음) */
(() => {
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const kor = (d) => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
  const parse = (s) => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const addMonths = (d, n) => { const r = new Date(d.getFullYear(), d.getMonth() + n, 1); const last = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate(); r.setDate(Math.min(d.getDate(), last)); return r; };
  const days = (a, b) => Math.round((b - a) / 86400000);
  const won = (n) => Math.round(n).toLocaleString('ko-KR') + '원';
  const big = (n) => { n = Math.round(n); const e = Math.floor(n / 1e8), m = Math.floor((n % 1e8) / 1e4); return (e ? e + '억 ' : '') + (m ? m.toLocaleString('ko-KR') + '만' : '') + (e || m ? '원' : won(n)); };

  // 보험나이 · 상령일
  $('ageBase').value = ymd(today());
  const age = () => {
    const b = parse($('ageBirth').value), base = parse($('ageBase').value) || today(), out = $('ageOut');
    if (!b) { out.textContent = '생년월일을 넣으면 계산합니다.'; return; }
    if (b > base) { out.textContent = '생년월일이 기준일보다 늦습니다.'; return; }
    let man = base.getFullYear() - b.getFullYear();
    let lastBd = addMonths(b, man * 12);
    if (lastBd > base) { man--; lastBd = addMonths(b, man * 12); }
    const half = addMonths(lastBd, 6);
    const ins = base >= half ? man + 1 : man;
    const next = base >= half ? addMonths(lastBd, 18) : half;
    const left = days(base, next);
    out.innerHTML = `<div class="big">보험나이 <b>${ins}세</b> <span>(만 ${man}세)</span></div>
      <div>다음 상령일: <b>${kor(next)}</b> · ${left === 0 ? '오늘' : `${left}일 남음`}</div>
      <div class="tl-hint">${kor(new Date(next.getTime() - 86400000))}까지 가입하면 보험나이 ${ins}세로, 그 뒤에는 ${ins + 1}세로 보험료가 계산됩니다.</div>`;
  };
  ['ageBirth', 'ageBase'].forEach((id) => $(id).addEventListener('input', age));

  // 실손 세대
  const GEN = [
    ['2009-10-01', '1세대', '2009년 9월 이전 판매 상품입니다. 보험회사마다 보장 내용이 달라 자기부담금이 없거나 적은 경우가 많습니다.'],
    ['2017-04-01', '2세대', '표준화된 실손입니다. 자기부담금은 가입 시기에 따라 10% 또는 20%입니다.'],
    ['2021-07-01', '3세대', '기본형에 도수치료 · 비급여 주사 · 비급여 MRI가 특약으로 분리된 상품입니다. 자기부담금은 급여 10~20%, 비급여 20%, 특약 30% 수준입니다.'],
    ['9999-12-31', '4세대', '급여와 비급여를 나누어 보장하고, 비급여 보험금을 많이 받으면 다음 해 비급여 보험료가 오를 수 있습니다. 자기부담금은 급여 20%, 비급여 30% 수준입니다.'],
  ];
  $('silDate').addEventListener('input', () => {
    const v = $('silDate').value, out = $('silOut');
    if (!v) { out.textContent = '가입일을 넣으면 확인합니다.'; return; }
    const g = GEN.find(([until]) => v < until);
    out.innerHTML = `<div class="big"><b>${g[1]}</b> 실손보험</div><div>${g[2]}</div>`;
  });

  // 총 납입 보험료
  const tot = () => {
    const m = Number(($('totM').value || '').replace(/[^0-9]/g, '')), y = Number($('totY').value), out = $('totOut');
    if (!m) { out.textContent = '월 보험료를 넣으면 계산합니다.'; return; }
    const all = m * 12 * y;
    let html = `<div class="big">총 납입 <b>${big(all)}</b></div><div>월 ${won(m)} × ${y * 12}개월 (${y}년)</div>`;
    const s = parse($('totStart').value);
    if (s) {
      const t = today(), end = addMonths(s, y * 12);
      let paid = 0;
      if (t >= s) { paid = (t.getFullYear() - s.getFullYear()) * 12 + t.getMonth() - s.getMonth() + (t.getDate() >= s.getDate() ? 1 : 0); }
      paid = Math.max(0, Math.min(paid, y * 12));
      html += `<div class="tl-split"><span>지금까지 <b>${paid}회 · ${big(paid * m)}</b></span><span>남은 납입 <b>${y * 12 - paid}회 · ${big((y * 12 - paid) * m)}</b></span></div>
        <div class="tl-hint">납입 완료 예정: ${kor(new Date(end - 86400000))} 무렵 (월납 기준, 실제 납입 이력과 다를 수 있습니다)</div>`;
    }
    out.innerHTML = html;
  };
  $('totM').addEventListener('input', () => { const n = $('totM').value.replace(/[^0-9]/g, ''); $('totM').value = n ? Number(n).toLocaleString('ko-KR') : ''; tot(); });
  ['totY', 'totStart'].forEach((id) => $(id).addEventListener('input', tot));

  // 청구 기한
  $('clDate').addEventListener('input', () => {
    const d = parse($('clDate').value), out = $('clOut');
    if (!d) { out.textContent = '날짜를 넣으면 계산합니다.'; return; }
    const lim = addMonths(d, 36), left = days(today(), lim);
    out.innerHTML = left >= 0
      ? `<div class="big">청구 기한 <b>${kor(lim)}</b></div><div>${left === 0 ? '오늘이 기한입니다. 바로 청구하세요.' : `${left.toLocaleString('ko-KR')}일 남았습니다.`}${left <= 90 ? ' <b class="warn">기한이 얼마 남지 않았습니다.</b>' : ''}</div>`
      : `<div class="big warn">3년이 지났습니다 (${kor(lim)})</div><div>사정에 따라 청구가 가능한 경우도 있으니 보험회사에 먼저 문의해 보세요.</div>`;
  });
})();
