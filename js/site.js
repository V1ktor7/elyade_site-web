/* Elyade Impact : menus, carrousel, onglets, etapes, listes a cocher, formulaires et animations au defilement.
   Aucune dependance. Chaque comportement se declare dans le HTML avec un attribut data-*. */
(() => {
  'use strict';

  const tous = (sel, racine = document) => [...racine.querySelectorAll(sel)];
  const un = (sel, racine = document) => racine.querySelector(sel);
  const calme = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Etat des composants (onglets, etapes, seances, carrousel) ---------- */

  const actif = {};   // composant -> position choisie
  const nombre = {};  // composant -> nombre de positions
  const auto = {};    // carrousel -> defilement automatique permis
  const survol = {};
  const dernierGeste = {};
  let pret = false;

  tous('[data-clic]').forEach((n) => {
    const [id, action] = n.dataset.clic.split(' ');
    const m = /^p(\d+)$/.exec(action);
    if (m) nombre[id] = Math.max(nombre[id] || 0, +m[1] + 1);
  });

  // data-lie="attribut composant on|fait|cur position"
  function choisir(id, i) {
    actif[id] = i;
    tous('[data-lie]').forEach((n) => {
      const [attribut, cible, regle, position] = n.dataset.lie.split(' ');
      if (cible !== id) return;
      n.setAttribute(attribut, regle === 'cur' ? i : regle === 'fait' ? +position <= i : +position === i);
    });
    const rang = un(`[data-rang="${id}"]`), carte = rang && rang.children[i];
    if (carte && pret && rang.scrollWidth > rang.clientWidth + 4) {
      rang.scrollTo({ left: carte.offsetLeft - (rang.clientWidth - carte.offsetWidth) / 2, behavior: calme.matches ? 'auto' : 'smooth' });
    }
  }

  function aller(id, i) {
    dernierGeste[id] = Date.now();
    if (un(`[data-piste="${id}"]`)) glisser(id, i); else choisir(id, i);
  }

  /* ---------- Carrousel ---------- */

  let glissement = 0, finDefilement = 0;

  function glisser(id, i) {
    const piste = un(`[data-piste="${id}"]`);
    if (!piste.children[i]) return;
    const depart = piste.scrollLeft;
    const arrivee = Math.min(piste.children[i].offsetLeft, piste.scrollWidth - piste.clientWidth);
    const t0 = performance.now(), duree = calme.matches ? 1 : 750;
    cancelAnimationFrame(glissement);
    piste.style.scrollSnapType = 'none';
    const pas = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / duree));
      const q = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
      piste.scrollLeft = depart + (arrivee - depart) * q;
      if (p < 1) glissement = requestAnimationFrame(pas);
      else { glissement = 0; piste.style.scrollSnapType = ''; }
    };
    glissement = requestAnimationFrame(pas);
    choisir(id, i);
  }

  // Apres un glissement au doigt, retrouver la diapo qui est devant.
  function reperer(id, piste) {
    if (glissement) return;
    const c = [...piste.children];
    let i = 0;
    if (piste.scrollLeft + piste.clientWidth >= piste.scrollWidth - 4 && piste.scrollLeft > 4) i = c.length - 1;
    else c.forEach((s, j) => { if (Math.abs(s.offsetLeft - piste.scrollLeft) < Math.abs(c[i].offsetLeft - piste.scrollLeft)) i = j; });
    if (i !== (actif[id] || 0)) choisir(id, i);
  }

  tous('[data-piste]').forEach((piste) => {
    const id = piste.dataset.piste;
    nombre[id] = piste.children.length;
    auto[id] = true;
    piste.addEventListener('scroll', () => {
      clearTimeout(finDefilement);
      finDefilement = setTimeout(() => reperer(id, piste), 140);
    }, { passive: true });
    setInterval(() => {
      const r = piste.getBoundingClientRect();
      const visible = r.top < innerHeight * 0.7 && r.bottom > innerHeight * 0.3;
      const repos = Date.now() - (dernierGeste[id] || 0) > 14000;
      if (visible && repos && auto[id] && !survol[id] && !calme.matches && !document.hidden) glisser(id, ((actif[id] || 0) + 1) % nombre[id]);
    }, 6500);
  });

  tous('[data-survol]').forEach((n) => {
    const id = n.dataset.survol;
    ['mouseenter', 'focusin'].forEach((e) => n.addEventListener(e, () => { survol[id] = true; }));
    ['mouseleave', 'focusout'].forEach((e) => n.addEventListener(e, () => { survol[id] = false; }));
  });

  /* ---------- Clics, balayage au doigt, listes a cocher ---------- */

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-tete] details')) tous('[data-tete] details[open]').forEach((d) => { d.open = false; });
    const bouton = e.target.closest('[data-clic]');
    if (!bouton) return;
    const [id, action] = bouton.dataset.clic.split(' ');
    const i = actif[id] || 0, n = nombre[id];
    if (action === 'pause') {
      auto[id] = !auto[id];
      bouton.setAttribute('aria-label', auto[id] ? 'Mettre le défilement en pause' : 'Reprendre le défilement');
      tous(`[data-si^="${id} "]`).forEach((s) => { s.hidden = s.dataset.si.endsWith('lit') !== auto[id]; });
    } else if (action === 'prec') aller(id, (i + n - 1) % n);
    else if (action === 'suiv') aller(id, (i + 1) % n);
    else aller(id, +action.slice(1));
  });

  tous('[data-glisser]').forEach((n) => {
    const id = n.dataset.glisser;
    let x = 0, y = 0;
    n.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    n.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y, i = actif[id] || 0;
      if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) aller(id, dx < 0 ? Math.min(i + 1, nombre[id] - 1) : Math.max(i - 1, 0));
    });
  });

  function compter(id) {
    const cases = tous(`[data-coche="${id}"]`), n = cases.filter((c) => c.checked).length;
    tous(`[data-jauge="${id}"]`).forEach((a) => a.setAttribute('stroke-dashoffset', 100 - Math.round((100 * n) / cases.length)));
    tous(`[data-compte="${id}"]`).forEach((t) => { t.textContent = `${n}/${cases.length}`; });
  }
  document.addEventListener('change', (e) => { if (e.target.dataset.coche) compter(e.target.dataset.coche); });
  new Set(tous('[data-coche]').map((c) => c.dataset.coche)).forEach(compter);

  /* ---------- Formulaires ----------
     Le site n'a pas de serveur : l'envoi ouvre l'application de courriel du visiteur, message deja rempli.
     Pour recevoir les reponses autrement (Formspree, Netlify Forms...), remplacer la fonction envoyer. */

  const COURRIEL = 'melany.boucher@elyadeimpact.com';
  const propre = (n) => n.textContent.replace(/\(obligatoire\)/i, '').replace(/\s+/g, ' ').trim().replace(/\s*:$/, '');

  function envoyer(form) {
    const lignes = [];
    tous('label, fieldset', form).forEach((n) => {
      if (n.matches('fieldset')) {
        const choix = tous('input:checked', n).map((c) => propre(c.closest('label')));
        if (choix.length) lignes.push(`${propre(un('legend', n))} : ${choix.join(', ')}`);
      } else if (!n.closest('fieldset')) {
        const champ = un('input, textarea', n);
        if (champ && champ.value.trim()) lignes.push(`${propre(un('span', n) || n.firstChild)} : ${champ.value.trim()}`);
      }
    });
    location.href = `mailto:${COURRIEL}?subject=${encodeURIComponent(un('h1').textContent.trim())}&body=${encodeURIComponent(lignes.join('\n'))}`;
    un('.form_note', form).textContent = 'Votre application de courriel s’ouvre avec votre message. Il ne reste qu’à l’envoyer.';
  }

  tous('form[data-form]').forEach((form) => {
    const groupes = tous('fieldset', form).filter((f) => /obligatoire/i.test(un('legend', f).textContent));
    const verifier = () => groupes.forEach((g) => {
      un('input', g).setCustomValidity(un('input:checked', g) ? '' : 'Veuillez choisir au moins une réponse.');
    });
    form.addEventListener('change', verifier);
    form.addEventListener('submit', (e) => { e.preventDefault(); envoyer(form); });
    verifier();
  });

  /* ---------- Animations au defilement (Web Animations API) ---------- */

  const DOUX = 'cubic-bezier(.2,.7,.2,1)', REBOND = 'cubic-bezier(.3,1.45,.5,1)';

  function preparer(n, de, a, duree, delai = 0, easing = DOUX) {
    const anim = n.animate([de, a], { duration: duree, delay: delai, easing, fill: 'backwards' });
    anim.pause();
    anim.currentTime = 0;
    return { anim, delai };
  }
  const bouger = (n, transform, duree, delai, easing, fondu) => preparer(n,
    fondu ? { transform, opacity: 0 } : { transform },
    fondu ? { transform: 'none', opacity: 1 } : { transform: 'none' }, duree, delai, easing);

  // data-a="effet delai distance" sur les formes des dessins SVG
  function forme(n) {
    const [effet, d, v] = n.dataset.a.split(' '), delai = +d || 0, dist = +v || 0;
    const pivot = (o) => { n.style.transformBox = 'fill-box'; n.style.transformOrigin = o; };
    switch (effet) {
      case 'up': return bouger(n, `translateY(${dist}px)`, 1300, delai);
      case 'left': return bouger(n, `translateX(${-dist}px)`, 1200, delai);
      case 'right': return bouger(n, `translateX(${dist}px)`, 1200, delai);
      case 'drop': return bouger(n, `translateY(${-dist}px)`, 900, delai, 'cubic-bezier(.3,1.25,.5,1)');
      case 'bloom': return bouger(n, 'scale(.02)', 1100, delai, REBOND);
      case 'pop': pivot('50% 50%'); return bouger(n, 'scale(0)', 900, delai, REBOND);
      case 'leaf': pivot(n.dataset.c); return bouger(n, 'scale(0)', 1000, delai, REBOND);
      case 'grow': pivot('50% 100%'); return bouger(n, 'scaleY(0)', 1000, delai);
      case 'wide': pivot('50% 50%'); return bouger(n, 'scaleX(0)', 900, delai);
      case 'draw': return preparer(n, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }, 1100, delai, 'ease-in-out');
      case 'wipe': return preparer(n, { clipPath: 'inset(-10% 100% -10% 0)' }, { clipPath: 'inset(-10% -10% -10% 0)' }, 1400, delai, 'ease-in-out');
      default: return preparer(n, { opacity: 0 }, { opacity: 1 }, 700, delai);
    }
  }

  const EFFETS = {
    titre: (n) => [preparer(n, { clipPath: 'inset(0 -5% 100% -5%)', transform: 'translateY(46%)' }, { clipPath: 'inset(-12% -5% -24% -5%)', transform: 'none' }, 950)],
    texte: (n) => [bouger(n, 'translateY(26px)', 850, 0, DOUX, true)],
    ligne: (n) => [bouger(n, 'translateX(-22px)', 750, 160, DOUX, true)],
    zoom: (n) => [bouger(n, 'scale(1.16)', 1500)],
    bloc: (n) => [bouger(n, 'translateY(64px) scale(.97)', 1000, 0, DOUX, true)],
    dessin: (n) => tous('[data-a]', n).map(forme),
  };

  const BLOCS = 'article, [data-anime], figure, form, [data-bloc]';
  const pieces = [], vues = new Set();
  const ajouter = (n, type) => { if (!vues.has(n)) { vues.add(n); pieces.push({ n, type, etat: 'attente' }); } };

  const dansMain = BLOCS.split(', ').map((s) => `main ${s}`).join(', ');
  tous(dansMain).forEach((n) => { if (!n.parentElement.closest(BLOCS)) ajouter(n, 'bloc'); });
  tous('main h1, main h2, main h3, main p, main li, main summary, main .bouton').forEach((n) => {
    if (!n.closest(BLOCS) && !n.parentElement.closest('li, summary')) ajouter(n, n.matches('h1, h2') ? 'titre' : 'texte');
  });
  tous('main [data-anime] li').forEach((n) => { if (!n.closest('[data-bloc]')) ajouter(n, 'ligne'); });
  tous('main img').forEach((n) => { if (getComputedStyle(n).objectFit === 'cover' && !n.closest('[data-panneau]')) ajouter(n, 'zoom'); });
  tous('main svg').forEach((n) => { if (un('[data-a]', n)) ajouter(n, 'dessin'); });
  pieces.sort((a, b) => (a.n.compareDocumentPosition(b.n) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

  // Prepare une piece juste avant qu'elle arrive a l'ecran, la joue des qu'on la voit assez.
  function animer() {
    if (calme.matches) return;
    let k = 0;
    for (const p of pieces) {
      if (p.etat === 'jouee') continue;
      const r = p.n.getBoundingClientRect();
      if (r.top > innerHeight + 260) continue;
      if (p.etat === 'attente') {
        if (r.bottom < 0) { p.etat = 'jouee'; continue; }
        p.anims = EFFETS[p.type](p.n);
        p.etat = 'prete';
      }
      const seuil = p.type === 'dessin' ? Math.min(210, r.height * 0.5) : pret ? Math.min(100, r.height * 0.6 + 24) : 0;
      if (innerHeight - r.top < seuil) continue;
      const decalage = pret ? 85 * Math.min(k++, 7) : 120 + 90 * Math.min(k++, 9);
      p.etat = 'jouee';
      p.anims.forEach(({ anim, delai }) => { anim.effect.updateTiming({ delay: delai + decalage }); anim.play(); });
    }
  }

  function toutMontrer() {
    pieces.forEach((p) => { (p.anims || []).forEach(({ anim }) => anim.finish()); p.etat = 'jouee'; });
  }
  calme.addEventListener('change', () => { if (calme.matches) toutMontrer(); });
  addEventListener('beforeprint', toutMontrer);

  /* ---------- Defilement : barre de progression, en-tete, profondeur des dessins ---------- */

  const tete = un('[data-tete]'), barre = un('[data-barre]');
  let yPrecedent = 0, image = 0;

  function suivre() {
    image = 0;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (barre) barre.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    if (tete && Math.abs(y - yPrecedent) > 6) {
      const cacher = !calme.matches && y > yPrecedent && y > 180 && !un('details[open], :focus-visible', tete);
      tete.style.transform = cacher ? 'translateY(-101%)' : 'none';
      yPrecedent = y;
    }
    animer();
    if (calme.matches) return;
    // data-s="y distance" ou "r angle"
    tous('[data-s]').forEach((n) => {
      const r = n.ownerSVGElement.getBoundingClientRect();
      if (r.bottom < -80 || r.top > innerHeight + 80) return;
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2) / innerHeight - 0.5)), [type, force] = n.dataset.s.split(' ');
      if (n.dataset.c) n.style.transformOrigin = n.dataset.c;
      n.style.transform = type === 'r' ? `rotate(${(p * force).toFixed(2)}deg)` : `translateY(${(p * force).toFixed(1)}px)`;
    });
  }
  const demander = () => { if (!image) image = requestAnimationFrame(suivre); };
  addEventListener('scroll', demander, { passive: true });
  addEventListener('resize', demander);
  addEventListener('load', demander);

  tous('[data-annee]').forEach((n) => { n.textContent = new Date().getFullYear(); });
  suivre();
  pret = true;
})();
