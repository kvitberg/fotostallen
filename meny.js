/* Meny-knappen (på mobil og i mellomstore vinduer): åpner en nedtrekksmeny med lenkene som ikke får
   plass i toppen, i stedet for å sende deg ned til bunnteksten. Brukes av både menyen øverst i første
   oppslag (.menu .more) og den faste topplinjen (.tb-nav .tb-more). Lukkes med Esc, klikk utenfor,
   valg av lenke, rulling og ny størrelse på vinduet. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const panel = document.createElement('div');
  panel.className = 'meny-panel'; panel.id = 'meny-panel'; panel.hidden = true;
  panel.innerHTML = '<nav aria-label="Meny"><ul class="mp-liste"></ul></nav>';
  const liste = panel.querySelector('.mp-liste');
  let aapen = null, y0 = 0, skjul = 0;

  function lukk(tilKnappen) {
    if (!aapen) return;
    const b = aapen; aapen = null;
    b.setAttribute('aria-expanded', 'false'); b.textContent = 'Meny';
    panel.classList.remove('vis');
    clearTimeout(skjul); skjul = setTimeout(() => { if (!aapen) panel.hidden = true; }, reduce ? 0 : 220);
    if (tilKnappen) b.focus();
  }

  function aapne(b, medTastatur) {
    const nav = b.closest('nav');
    // Samme lenker som i toppen (også de som er skjult), uten selve knappen og «Book fotograf»
    liste.replaceChildren(...[...nav.querySelectorAll('a:not(.pill)')].map(orig => {
      const a = document.createElement('a');
      a.textContent = orig.textContent;
      a.href = orig.getAttribute('href') || '#';
      if (orig.getAttribute('aria-current')) a.setAttribute('aria-current', orig.getAttribute('aria-current'));
      a.addEventListener('click', e => {
        // Lenker som ruller til et sted på siden (data-go) bruker sidens egen rulling
        if (orig.dataset.go !== undefined) { e.preventDefault(); lukk(); orig.click(); }
        else lukk();
      });
      const li = document.createElement('li'); li.appendChild(a); return li;
    }));
    // Rett under raden med knappen; på smale skjermer hele bredden, ellers under knappen
    const r = b.getBoundingClientRect(), rad = nav.getBoundingClientRect();
    panel.style.top = Math.round(Math.max(r.bottom, rad.bottom) + 6) + 'px';
    if (innerWidth <= 900) { panel.style.left = '10px'; panel.style.right = '10px'; panel.style.width = ''; }
    else { panel.style.left = 'auto'; panel.style.right = Math.round(innerWidth - r.right) + 'px'; panel.style.width = '300px'; }
    clearTimeout(skjul); panel.hidden = false; void panel.offsetWidth; panel.classList.add('vis');
    aapen = b; y0 = scrollY;
    b.setAttribute('aria-expanded', 'true'); b.textContent = 'Lukk';
    if (medTastatur) liste.querySelector('a').focus();
  }

  // Panelet ligger sist i siden. Med tastatur går Tab derfor inn i lenkene og ut igjen der man kom fra:
  // forbi første lenke bakover = tilbake til knappen, forbi siste lenke = videre til det som står etter knappen.
  panel.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !aapen) return;
    const lenker = [...liste.querySelectorAll('a')], i = lenker.indexOf(document.activeElement);
    if (e.shiftKey && i === 0) { e.preventDefault(); lukk(true); }
    else if (!e.shiftKey && i === lenker.length - 1) {
      e.preventDefault(); const b = aapen; lukk();
      const neste = b.nextElementSibling; (neste || b).focus();
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(panel);
    document.querySelectorAll('.menu .more, .tb-nav .tb-more').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      if (aapen === b) lukk(); else { lukk(); aapne(b, e.detail === 0); }   // detail 0 = åpnet med Enter/mellomrom
    }));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && aapen) lukk(true); });
  document.addEventListener('pointerdown', e => { if (aapen && !panel.contains(e.target) && e.target !== aapen) lukk(); });
  addEventListener('scroll', () => { if (aapen && Math.abs(scrollY - y0) > 40) lukk(); }, { passive: true });
  addEventListener('resize', () => lukk());
})();
