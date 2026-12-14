// 최신 설치 파일 주소를 배포 저장소에서 찾아 다운로드 버튼에 연결합니다.
// 실패하면 버튼은 배포 페이지(최신 버전)로 그대로 연결됩니다.
(async () => {
  try {
    const r = await fetch('https://api.github.com/repos/bakcodestudio/jplanner-releases/releases/latest', { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) return;
    const rel = await r.json();
    const exe = (rel.assets || []).find((a) => /\.exe$/i.test(a.name));
    if (!exe) return;
    const ver = String(rel.tag_name || '').replace(/^v/, '');
    const mb = (exe.size / 1048576).toFixed(0);
    const date = (rel.published_at || '').slice(0, 10).replace(/-/g, '.');
    document.getElementById('dlWin').href = exe.browser_download_url;
    document.getElementById('dlMeta').textContent = `버전 ${ver} · ${mb}MB · ${date} · Windows 10 · 11 (64비트)`;
    document.getElementById('verLine').textContent = `최신 버전 ${ver} · Windows 10 · 11 지원`;
  } catch {}
})();
