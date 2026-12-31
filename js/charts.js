// Chart builders (plain HTML and SVG). Every value is printed, and hovering shows a tooltip.
const tip = text => `data-tip="${text}" tabindex="0"`;
const card = (title, body) => `<figure class="card chart"><h3>${title}</h3>${body}</figure>`;

export function bars(title, items, unit = '', top = 0) {
  const max = top || Math.max(1, ...items.map(i => i.value));
  return card(title, `<div class="bars">${items.map(i => `<div class="col" ${tip(`${i.label}: ${i.value}${unit}`)}>
    <div class="plot"><span>${i.value}${unit}</span><i style="height:${i.value / max * 85}%;background:${i.color}"></i></div><small>${i.label}</small></div>`).join('')}</div>`);
}

export function rows(title, items) {
  const max = Math.max(1, ...items.map(i => i.value));
  return card(title, items.map(i => `<div class="hbar" ${tip(`${i.label}: ${i.value}`)}><span>${i.label}</span>
    <div><i style="width:${i.value / max * 100}%;background:${i.color}"></i></div><b>${i.value}</b></div>`).join(''));
}

export function donut(title, items, hole = true) {
  const total = items.reduce((sum, i) => sum + i.value, 0);
  const radius = hole ? 40 : 25, width = hole ? 18 : 50, around = 2 * Math.PI * radius;
  const gap = items.filter(i => i.value).length > 1 ? 1.5 : 0;
  let used = 0;
  const slices = items.filter(i => i.value).map(i => {
    const length = i.value / total * around;
    const slice = `<circle r="${radius}" cx="50" cy="50" stroke="${i.color}" stroke-width="${width}" stroke-dasharray="${Math.max(length - gap, .5)} ${around}" stroke-dashoffset="${-used}" ${tip(`${i.label}: ${i.value}`)}/>`;
    used += length;
    return slice;
  }).join('');
  return card(title, `<div class="pie"><svg viewBox="0 0 100 100" role="img" aria-label="${title}"><g transform="rotate(-90 50 50)" fill="none">
    ${slices || `<circle class="none" r="${radius}" cx="50" cy="50" stroke-width="${width}"/>`}</g>
    ${hole ? `<text x="50" y="55" text-anchor="middle">${total}</text>` : ''}</svg>
    <ul>${items.map(i => `<li><i style="background:${i.color}"></i>${i.label}<b>${i.value}</b></li>`).join('')}</ul></div>`);
}

export function line(title, points) {
  const max = Math.max(4, ...points.map(p => p.value));
  const x = i => i / (points.length - 1) * 100, y = v => 100 - v / max * 100;
  const path = points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ');
  return card(title, `<div class="line"><span>${max}</span><span>0</span><div class="area">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,100 ${path} 100,100"/><polyline points="${path}"/></svg>
    ${points.map((p, i) => `<i style="left:${x(i)}%;top:${y(p.value)}%" ${tip(`${p.label}: ${p.value}`)}></i>`).join('')}</div>
    <div class="ends"><small>${points[0].label}</small><small>${points.at(-1).label}</small></div></div>`);
}

// One bar per mode, split into won, lost and quit.
export function stacked(title, groups, keys) {
  const max = Math.max(1, ...groups.map(g => g.parts.reduce((a, b) => a + b, 0)));
  return card(title, groups.map((g, i) => `<div class="hbar"><span>${g.label}</span><div class="stack-bar">${g.parts.map((n, k) => n
    ? `<i style="width:${n / max * 100}%;background:${keys[k].color}" ${tip(`${g.label}, ${keys[k].label}: ${n}`)}></i>` : '').join('')}</div><b>${g.parts.reduce((a, b) => a + b, 0)}</b></div>`).join('')
    + `<ul class="legend">${keys.map(k => `<li><i style="background:${k.color}"></i>${k.label}</li>`).join('')}</ul>`);
}
