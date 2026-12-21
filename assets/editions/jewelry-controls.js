// Shared controls for the full-size, embedded and offline jewelry viewers.
(() => {
  const footer = document.querySelector('footer');
  const bundled = footer?.querySelector('[data-angle]');
  if (!footer || (!bundled && !new URLSearchParams(location.search).has('jewel'))) return;
  document.body.classList.add('jewel');
  const controls = document.createElement('div');
  controls.className = 'jewel-views';
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label','观察角度');
  for (const [angle, name] of [[0,'正面'],[45,'斜侧'],[90,'侧面'],[180,'背面']]) {
    const attr = bundled ? 'data-angle' : 'data-view';
    const b = document.querySelector('['+attr+'="'+angle+'"]') || document.createElement('button');
    b.type = 'button';
    b.setAttribute(attr, angle);
    b.setAttribute('aria-pressed', angle === 0);
    b.textContent = name;
    b.title = name + ' ' + angle + '°';
    controls.append(b);
  }
  const spin = document.getElementById('spin');
  if (!spin.hasAttribute('aria-pressed')) spin.setAttribute('aria-pressed','false');
  controls.append(spin);
  const extras = document.createElement('div');
  extras.className = 'jewel-extras';
  for (const key of ['kit','open','map','legend']) {
    const node=document.getElementById(key);
    if (node) extras.append(node);
  }
  // The shared sculpture player still needs its hidden playback elements.
  if (!bundled) {
    document.querySelector('header').hidden = true;
    footer.querySelector('.tools').hidden = true;
    footer.querySelector('label').hidden = true;
  }
  footer.querySelectorAll('br').forEach(el=>el.remove());
  const hint = footer.querySelector('small');
  hint.textContent = '拖动旋转 · 滚轮或双指缩放';
  footer.insertBefore(controls,hint);
  if (extras.childElementCount) document.body.append(extras);
})();

