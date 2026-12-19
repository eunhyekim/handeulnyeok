{
  const $ = id => document.getElementById(id);

  // 프로젝트 필터
  const filters = $('filters');
  if (filters) {
    filters.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      filters.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      document.querySelectorAll('#plist .proj').forEach(p => {
        p.hidden = !!b.dataset.g && p.dataset.g !== b.dataset.g;
      });
    });
  }

  // 농사 기록 막대그래프 (_data/crops.csv)
  const data = (window.CROPS || []).map(r => ({
    year: +r.year, crop: r.crop, area_m2: +r.area_m2, harvest_kg: +r.harvest_kg
  }));
  if (data.length && $('rows')) {
    const years = [...new Set(data.map(r => r.year))];
    const unit = { harvest_kg: 'kg', area_m2: '㎡' };
    let yr = Math.max(...years), m = 'harvest_kg';
    const draw = () => {
      $('years').innerHTML = years.map(y => `<button data-y="${y}" aria-pressed="${y === yr}">${y}</button>`).join('');
      document.querySelectorAll('#metric button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
      const rows = data.filter(r => r.year === yr).sort((a, b) => b[m] - a[m]);
      const max = Math.max(...data.map(r => r[m]));
      $('rows').innerHTML = rows.map((r, i) => {
        const prev = data.find(p => p.year === yr - 1 && p.crop === r.crop);
        const d = prev ? Math.round((r[m] - prev[m]) / prev[m] * 100) : null;
        const ds = d === null ? '' : `<span class="d">${d > 0 ? '+' : ''}${d}%</span>`;
        const name = r.crop.replace('(토종 혼합)', '');
        return `<div class="row${i === 0 ? ' top' : ''}"><span>${name}</span><div class="t"><div class="f" style="width:${r[m] / max * 100}%"></div></div><span class="v">${r[m].toLocaleString()}${unit[m]}${ds}</span></div>`;
      }).join('');
    };
    $('years').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { yr = +b.dataset.y; draw(); } });
    $('metric').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { m = b.dataset.m; draw(); } });
    draw();
  }
}
