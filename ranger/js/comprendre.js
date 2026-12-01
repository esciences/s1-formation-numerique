/* OCTET · J’apprends — Comment mes fichiers sont rangés
   Je manipule → j’observe → je comprends. Les exercices et défis sont dans « Je m’entraîne » (index.html).
   Toutes les vues sont des simulations. Progression gardée dans le navigateur. */
(function () {
  'use strict';
  var O = window.OCTET, $ = O.$, $$ = O.$$, el = O.el, esc = O.esc, nom = O.nom, ico = O.ico, icoNom = O.icoNom, icoNoeud = O.icoNoeud, ECOLE = O.ECOLE;
  var CLE = 'octet-comprendre-v1';
  var etat = { pos: 'accueil', niv: {}, fait: {}, d: {}, reglages: {} };
  try { var lu = JSON.parse(localStorage.getItem(CLE) || 'null'); if (lu) for (var k in etat) if (lu[k] !== undefined) etat[k] = lu[k]; } catch (e) {}
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) {} }

  /* Venu des exercices ? Bandeau de retour (la progression des exercices est gardée à part). */
  try {
    if (/[?&]depuis=exercices/.test(location.search)) sessionStorage.setItem('octet-depuis-exos', '1');
    if (sessionStorage.getItem('octet-depuis-exos') === '1') $('#bandeau-retour').hidden = false;
  } catch (e) {}
  $$('#bandeau-retour a, #btn-exos').forEach(function (a) { a.addEventListener('click', function () { try { sessionStorage.removeItem('octet-depuis-exos'); } catch (e) {} }); });

  var ECRANS = $$('section.ecran'), IDS = ECRANS.map(function (s) { return s.dataset.id; });
  var MODULES = ECRANS.filter(function (s) { return s.dataset.lettre; });
  function ecran(id) { return ECRANS[IDS.indexOf(id)]; }
  function moduleFait(id) { return (etat.niv[id] || 0) >= 3; }

  var DEM = ['Je manipule', 'J’observe', 'Je comprends'];
  function niveau(mod, n) {
    if (n > (etat.niv[mod] || 0)) { etat.niv[mod] = Math.min(n, 3); sauver(); }
    var ol = $('[data-demarche="' + mod + '"]'), v = Math.min(etat.niv[mod] || 0, 3);
    if (ol) { ol.setAttribute('aria-label', 'Démarche'); ol.innerHTML = DEM.map(function (t, i) { return '<li class="' + (i < v ? 'on' : '') + '"><b><span>' + (i + 1) + '</span></b>' + t + (i < v ? '<span class="sr"> (fait)</span>' : '') + '</li>'; }).join(''); }
    if (v >= 3) { $$('[data-idee="' + mod + '"], [data-apres="' + mod + '"]').forEach(function (x) { x.hidden = false; }); }
    majProgression();
  }

  function aller(id, focus) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    ECRANS.forEach(function (s) { s.hidden = s.dataset.id !== id; });
    etat.pos = id; sauver();
    try { history.replaceState(null, '', location.pathname + location.search + (id === 'accueil' ? '' : '#' + id)); } catch (e) {}
    var s = ecran(id), i = IDS.indexOf(id);
    $('#prec').disabled = i === 0;
    var suiv = $('#suiv'); suiv.hidden = i === IDS.length - 1;
    if (!suiv.hidden) { var nx = ecran(IDS[i + 1]); suiv.textContent = id === 'accueil' ? 'Commencer →' : (nx.dataset.lettre ? 'Notion ' + nx.dataset.lettre + ' →' : 'Terminer →'); }
    $('#num').innerHTML = s.dataset.lettre ? '<b>Notion ' + s.dataset.lettre + '</b> · ' + esc(s.dataset.titre) : esc(s.dataset.titre);
    if (id === 'accueil') rendreListe($('#liste-modules'));
    if (id === 'fin') { rendreListe($('#fin-modules')); rendreMot(); }
    majProgression();
    window.scrollTo(0, 0);
    if (focus !== false) { var h = s.querySelector('h1, h2'); if (h) h.focus({ preventScroll: true }); }
  }
  $('#prec').addEventListener('click', function () { var i = IDS.indexOf(etat.pos); if (i > 0) aller(IDS[i - 1]); });
  $('#suiv').addEventListener('click', function () { var i = IDS.indexOf(etat.pos); if (i < IDS.length - 1) aller(IDS[i + 1]); });
  $$('[data-aller]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); aller(a.dataset.aller); }); });
  $('#btn-commencer').addEventListener('click', function () { var p = MODULES.filter(function (m) { return !moduleFait(m.dataset.id); })[0]; aller(p ? p.dataset.id : 'fin'); });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h && h !== etat.pos && IDS.indexOf(h) >= 0) aller(h); });

  function majProgression() {
    var nav = $('#progression'); nav.innerHTML = '';
    MODULES.forEach(function (m) {
      var id = m.dataset.id, b = el('button', { type: 'button', class: 'lettre ' + (moduleFait(id) ? 'on ' : '') + (etat.pos === id ? 'ici' : '') });
      b.textContent = m.dataset.lettre; b.title = m.dataset.titre;
      b.setAttribute('aria-label', 'Notion ' + m.dataset.lettre + ' : ' + m.dataset.titre + (moduleFait(id) ? ' (vue)' : ''));
      if (etat.pos === id) b.setAttribute('aria-current', 'step');
      b.addEventListener('click', function () { aller(id); });
      nav.appendChild(b);
    });
    var f = el('button', { type: 'button', class: 'finale' + (etat.pos === 'fin' ? ' ici' : ''), title: 'Fin : passer aux exercices', 'aria-label': 'Fin de la découverte' }, '🏁');
    f.addEventListener('click', function () { aller('fin'); }); nav.appendChild(f);
  }
  /* Mot de passe de « Je m’entraîne » : il n’apparaît que si les 8 notions ont été vues. */
  function rendreMot() {
    var manque = MODULES.filter(function (m) { return !moduleFait(m.dataset.id); }), z = $('#fin-mot');
    if (!manque.length) {
      var mot = String.fromCharCode.apply(null, [65, 82, 66, 79, 82, 69, 83, 67, 69, 78, 67, 69]);
      z.innerHTML = '<div class="mot-passe"><span class="mot-lbl">Ton mot de passe pour « Je m’entraîne »</span><span class="mot">' + mot + '</span><span class="discret">Note-le : tu devras l’écrire pour lancer les exercices.</span></div>';
    } else {
      z.innerHTML = '<div class="mot-passe verrouille"><span class="mot-lbl">🔒 Mot de passe pour « Je m’entraîne »</span><p style="margin:.3rem 0">Il apparaîtra quand tu auras vu <b>les 8 notions</b>. Il te manque :</p><div class="rangee" style="justify-content:center"></div></div>';
      var r = z.querySelector('.rangee');
      manque.forEach(function (m) { var b = el('button', { type: 'button', class: 'revoir' }, esc(m.dataset.lettre) + ' · ' + esc(m.dataset.titre)); b.addEventListener('click', function () { aller(m.dataset.id); }); r.appendChild(b); });
    }
  }
  function rendreListe(ul) {
    ul.innerHTML = '';
    MODULES.forEach(function (m) {
      var b = el('button', { type: 'button' }, '<i class="' + (moduleFait(m.dataset.id) ? 'on' : '') + '">' + esc(m.dataset.lettre) + '</i>' + esc(m.dataset.titre) + (moduleFait(m.dataset.id) ? '<span class="sr"> (vue)</span>' : ''));
      b.addEventListener('click', function () { aller(m.dataset.id); });
      var li = el('li'); li.appendChild(b); ul.appendChild(li);
    });
    var tous = MODULES.every(function (m) { return moduleFait(m.dataset.id); }), un = MODULES.some(function (m) { return (etat.niv[m.dataset.id] || 0) > 0; });
    $('#btn-commencer').textContent = tous ? 'Passer à la fin →' : (un ? 'Continuer →' : 'Commencer par la notion A →');
  }

  /* ================= A · Fichier ou dossier ================= */
  (function () {
    var EL = [
      { id: 'photo', n: 'photo_volcan.jpg', i: 'jpg', t: 'Une image', x: 'Ce fichier contient une photo : des milliers de pixels de couleur.' },
      { id: 'pdf', n: 'Les_etats_de_la_matiere.pdf', i: 'pdf', t: 'Un document', x: 'Ce fichier contient un texte et un schéma à lire.' },
      { id: 'son', n: 'dictee_audio.mp3', i: 'mp3', t: 'Un son', x: 'Ce fichier contient un enregistrement. (Ici, aucun son n’est joué.)' },
      { id: 'dos', n: 'Sciences', i: 'dossier', t: 'Un dossier', x: 'Pas de texte, pas d’image : il range 3 éléments.' }
    ];
    var vus = etat.d.aVus || [], zone = $('#a-elements'), ap = $('#a-apercu');
    function visuel(e) {
      if (e.id === 'photo') return '<svg class="visuel" viewBox="0 0 240 150" role="img" aria-label="Photo d’un volcan"><rect width="240" height="150" fill="#9BD1F5"/><circle cx="196" cy="34" r="16" fill="#FFD23F"/><path d="M20 150L104 50h32l84 100z" fill="#7A4E2D"/><path d="M104 50h32l-8 14h-16z" fill="#E4572E"/><path d="M110 46c-6-14 8-20 4-34M126 44c8-10-2-22 6-32" stroke="#ADA6BD" stroke-width="7" fill="none" stroke-linecap="round"/><rect y="132" width="240" height="18" fill="#4D9A3A"/></svg>';
      if (e.id === 'pdf') return '<div class="page" aria-label="Page de document"><b>Les états de la matière</b><i></i><i style="width:80%"></i><i></i><i style="width:60%"></i><i style="height:2rem;background:#EAE1FA"></i><i></i><i style="width:70%"></i></div>';
      if (e.id === 'son') { var h = [18, 34, 52, 30, 60, 44, 22, 58, 36, 64, 28, 48, 20, 40, 56, 26, 38, 18]; return '<div class="onde" aria-label="Forme d’onde d’un son">' + h.map(function (v) { return '<i style="height:' + v + 'px"></i>'; }).join('') + '</div>'; }
      return '<div class="dedans-dossier"><span>' + ico('pdf') + nom('Les_etats_de_la_matiere.pdf') + '</span><span>' + ico('jpg') + nom('photo_labo.jpg') + '</span><span>' + ico('dossier') + 'Chimie</span></div>';
    }
    function ouvrir(e, b) {
      $$('.element', zone).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      ap.innerHTML = '<div>' + visuel(e) + '<p class="titre-ap">' + esc(e.t) + ' : ' + (e.i === 'dossier' ? 'c’est un dossier' : 'c’est un fichier') + '</p><p style="margin:0 auto">' + esc(e.x) + '</p></div>';
      if (vus.indexOf(e.id) < 0) { vus.push(e.id); etat.d.aVus = vus; sauver(); b.querySelector('.vu').textContent = '✓ ouvert'; }
      niveau('fichier', vus.length >= EL.length ? 3 : (vus.length >= 2 ? 2 : 1));
    }
    EL.forEach(function (e) {
      var b = el('button', { type: 'button', class: 'element', 'aria-pressed': 'false' }, ico(e.i) + nom(e.n) + '<span class="vu">' + (vus.indexOf(e.id) >= 0 ? '✓ ouvert' : 'Ouvrir') + '</span>');
      b.addEventListener('click', function () { ouvrir(e, b); });
      zone.appendChild(b);
    });
  })();

  /* ================= B · Sous-dossier ================= */
  (function () {
    var ARB = { n: 'COURS S1', e: [{ n: 'Sciences', e: [{ n: 'Chimie' }, { n: 'Biologie' }, { n: 'Physique' }] }, { n: 'Français' }, { n: 'Math' }] };
    var ouv = etat.d.bOuv || {}, choisi = null;
    function parentDe(nm, n, p) { n = n || ARB; if (n.n === nm) return p || null; var r = null; (n.e || []).forEach(function (x) { var t = parentDe(nm, x, n); if (t !== null && r === null) r = t; }); return r; }
    function noeud(nm, n) { n = n || ARB; if (n.n === nm) return n; var r = null; (n.e || []).forEach(function (x) { r = r || noeud(nm, x); }); return r; }
    function boite(n) {
      var d = el('div', { class: 'boite-d' }), t = el('div', { class: 'tete' });
      var nb = el('button', { type: 'button', class: 'nom' + (choisi === n.n ? ' choisi' : ''), 'aria-label': 'Rôle de ' + n.n }, ico('dossier') + esc(n.n));
      nb.addEventListener('click', function () { choisi = n.n; montrerRole(); rendre(); });
      t.appendChild(nb);
      if (n.e) {
        var o = el('button', { type: 'button', class: 'ouvre', 'aria-expanded': ouv[n.n] ? 'true' : 'false', 'aria-label': (ouv[n.n] ? 'Fermer ' : 'Ouvrir ') + n.n }, ouv[n.n] ? 'Fermer' : 'Ouvrir');
        o.addEventListener('click', function () { ouv[n.n] = !ouv[n.n]; etat.d.bOuv = ouv; sauver(); niveau('sous-dossier', 1); rendre(); avancer(); var nb2 = $$('#b-boites .ouvre').filter(function (x) { return x.getAttribute('aria-label').indexOf(n.n) > 0; })[0]; if (nb2) nb2.focus(); });
        t.appendChild(o);
      }
      d.appendChild(t);
      if (n.e && ouv[n.n]) { var i = el('div', { class: 'interieur' }); n.e.forEach(function (x) { i.appendChild(boite(x)); }); d.appendChild(i); }
      else if (!n.e) d.appendChild(el('p', { class: 'vide-b' }, 'vide pour l’instant'));
      return d;
    }
    function liste(n) { var h = '<li><span class="n' + (choisi === n.n ? ' cible' : '') + '">' + ico('dossier') + esc(n.n) + '</span>'; if (n.e && ouv[n.n]) h += '<ul>' + n.e.map(liste).join('') + '</ul>'; return h + '</li>'; }
    function rendre() { var b = $('#b-boites'); b.innerHTML = ''; b.appendChild(boite(ARB)); $('#b-liste').innerHTML = '<ul class="arbre">' + liste(ARB) + '</ul>'; }
    function montrerRole() {
      var n = noeud(choisi), p = parentDe(choisi), r = [];
      r.push(p ? '<b>' + esc(n.n) + '</b> est un <b>sous-dossier</b> de <b>' + esc(p.n) + '</b>.' : '<b>' + esc(n.n) + '</b> n’a pas de parent dans cet exemple.');
      if (n.e) r.push('Il est le <b>dossier parent</b> de ' + n.e.map(function (x) { return '<b>' + esc(x.n) + '</b>'; }).join(', ') + '.');
      if (p) { var fr = p.e.filter(function (x) { return x !== n; }); if (fr.length) r.push('Il est <b>au même niveau</b> que ' + fr.map(function (x) { return '<b>' + esc(x.n) + '</b>'; }).join(', ') + '.'); }
      $('#b-role').innerHTML = r.join(' ');
      if (p && n.e) niveau('sous-dossier', 3);
    }
    function avancer() {
      if (ouv['COURS S1'] && ouv['Sciences']) { niveau('sous-dossier', 2); $('#b-consigne').innerHTML = 'Clique maintenant sur le <b>nom</b> « Sciences » : quel est son rôle ?'; }
      else $('#b-consigne').textContent = 'Ouvre COURS S1, puis Sciences.';
    }
    rendre(); avancer();
  })();

  /* ================= C · Arborescence ================= */
  (function () {
    var DOCS = [['La_cellule.pdf', 'Biologie', 'La cellule, c’est de la biologie.'], ['Conjugaison.pdf', 'Français', 'La conjugaison, c’est du français.'], ['Les_fractions.pdf', 'Math', 'Les fractions, ce sont des maths.']];
    var cur = ['COURS S1'], doc = null, D = etat.d.c || (etat.d.c = { places: {}, t: {} });
    function arbre() {
      var r = { n: 'COURS S1', e: [{ n: 'Sciences', e: [{ n: 'Biologie', e: [] }, { n: 'Physique', e: [{ n: 'Les_etats_de_la_matiere.pdf', f: 1 }] }] }, { n: 'Français', e: [] }, { n: 'Math', e: [] }] };
      DOCS.forEach(function (d) { var dest = D.places[d[0]]; if (dest) { var n = O.trouver([r], dest.split('/')); if (n) n.e.push({ n: d[0], f: 1 }); } });
      return r;
    }
    function etape() { return !D.t.bio ? 1 : (!D.t.parent ? 2 : 3); }
    function rendre() {
      var R = arbre(), courant = O.trouver([R], cur), parent = cur.length > 1 ? cur[cur.length - 2] : null;
      var freres = cur.length > 1 ? O.trouver([R], cur.slice(0, -1)).e.filter(function (x) { return !x.f && x.n !== courant.n; }).map(function (x) { return x.n; }) : [];
      function li(n, ch) {
        var c = ch.concat(n.n), tags = '', dansCur = ch.join('/') === cur.join('/');
        if (n.f) return '<li><span class="fich">' + icoNom(n.n) + nom(n.n) + (dansCur ? '<span class="tg contenu">contenu</span>' : '') + '</span></li>';
        if (c.join('/') === cur.join('/')) tags = '<span class="tg ici">tu es ici</span>';
        else if (n.n === parent && c.join('/') === cur.slice(0, -1).join('/')) tags = '<span class="tg parent">parent</span>';
        else if (freres.indexOf(n.n) >= 0 && ch.join('/') === cur.slice(0, -1).join('/')) tags = '<span class="tg frere">même niveau</span>';
        else if (dansCur) tags = '<span class="tg contenu">contenu</span>';
        var h = '<li><button type="button" class="nd' + (c.join('/') === cur.join('/') ? ' ici' : '') + '" data-ch="' + esc(c.join('/')) + '">' + ico('dossier') + esc(n.n) + '</button>' + tags;
        if (n.e && n.e.length) h += '<ul>' + n.e.map(function (x) { return li(x, c); }).join('') + '</ul>';
        return h + '</li>';
      }
      $('#c-arbre').innerHTML = li(R, []);
      $$('#c-arbre button.nd').forEach(function (b) { b.addEventListener('click', function () { ouvrir(b.dataset.ch.split('/')); }); });
      $('#c-chemin').textContent = cur.join(' › ');
      $('#c-titre-contenu').textContent = 'Contenu de : ' + cur[cur.length - 1];
      var g = $('#c-contenu'); g.innerHTML = '';
      if (!courant.e.length) g.appendChild(el('p', { class: 'discret' }, 'Ce dossier est vide.'));
      courant.e.forEach(function (x) {
        if (x.f) { g.appendChild(el('span', { class: 'it fichier' }, icoNom(x.n) + nom(x.n))); return; }
        var b = el('button', { type: 'button', class: 'it', 'aria-label': 'Ouvrir ' + x.n }, ico('dossier') + esc(x.n));
        b.addEventListener('click', function () { ouvrir(cur.concat(x.n)); }); g.appendChild(b);
      });
      $('#c-parent').disabled = cur.length <= 1;
      var e = etape(), fini = Object.keys(D.places).length === DOCS.length;
      var T = { 1: 'Ouvre <b>Biologie</b>, dans l’arborescence ou dans le contenu. Regarde les deux vues changer.', 2: 'Remonte au <b>dossier parent</b> avec ↑.', 3: fini ? '✓ Les trois fiches sont rangées. Regarde l’arborescence.' : 'Range les fiches : choisis une fiche, ouvre son dossier, puis <b>Ranger ici</b>.' };
      $('#c-tache').innerHTML = '<span class="cpt">' + Math.min(e, 3) + '/3</span><span>' + T[e] + '</span>';
      $('#c-ranger').hidden = e < 3 || fini; $('#c-ranger').disabled = !doc;
      var plat = $('#c-plateau'); plat.hidden = e < 3; plat.innerHTML = '';
      DOCS.forEach(function (d) {
        var p = D.places[d[0]], b = el('button', { type: 'button', class: 'doc' + (p ? ' range' : ''), 'aria-pressed': doc === d[0] ? 'true' : 'false' }, icoNom(d[0]) + nom(d[0]) + (p ? ' <small>✓ ' + esc(p.split('/').pop()) + '</small>' : ''));
        if (p) b.setAttribute('aria-disabled', 'true');
        b.addEventListener('click', function () { if (p) return; doc = doc === d[0] ? null : d[0]; rendre(); var nb = $$('#c-plateau .doc')[DOCS.indexOf(d)]; if (nb) nb.focus(); });
        plat.appendChild(b);
      });
    }
    function ouvrir(ch) {
      var avant = cur.slice(); cur = ch; niveau('arborescence', 1);
      if (cur[cur.length - 1] === 'Biologie') D.t.bio = 1;
      if (D.t.bio && cur.length === avant.length - 1) { D.t.parent = 1; niveau('arborescence', 2); }
      sauver(); rendre();
    }
    $('#c-parent').addEventListener('click', function () { if (cur.length > 1) ouvrir(cur.slice(0, -1)); });
    $('#c-ranger').addEventListener('click', function () {
      if (!doc) return;
      var d = DOCS.filter(function (x) { return x[0] === doc; })[0], ici = cur[cur.length - 1], ret = $('#c-retour');
      if (ici === d[1]) {
        D.places[doc] = cur.join('/'); sauver(); ret.className = 'retour ok'; ret.innerHTML = 'Rangée !<span class="pourquoi">Elle apparaît maintenant sous ' + esc(ici) + ' dans l’arborescence.</span>'; doc = null; rendre();
        if (Object.keys(D.places).length === DOCS.length) niveau('arborescence', 3);
      } else { ret.className = 'retour ko'; ret.innerHTML = 'Pas ici.<span class="pourquoi">Tu es dans ' + esc(ici) + '. ' + esc(d[2]) + ' Ouvre le bon dossier.</span>'; }
    });
    rendre();
  })();

  /* ================= D · Chemin ================= */
  (function () {
    var FS = O.fsBase(), CH = [ECOLE, 'COURS S1', 'Sciences', 'Physique', 'Les_etats_de_la_matiere.pdf'];
    var vus = etat.d.dVus || [], mode = moduleFait('chemin') ? 'fini' : (vus.length >= CH.length ? 'question' : 'explorer'), actif = -1;
    var fil = $('#d-fil'), niv = $('#d-niveau'), ret = $('#d-retour'), cons = $('#d-consigne');
    function rendreFil() {
      fil.innerHTML = '';
      CH.forEach(function (n, i) {
        if (i) fil.appendChild(el('span', { class: 'chev', 'aria-hidden': 'true' }, '›'));
        var fichier = i === CH.length - 1;
        var b = el('button', { type: 'button', class: 'seg' + (i === actif ? ' actif' : '') + (fichier ? ' arrivee' : '') }, (i === 0 ? ico('nuage') : (fichier ? icoNom(n) : ico('dossier'))) + nom(n) + '<span class="gl">' + (fichier ? 'fichier' : (i === 0 ? 'départ' : 'dossier')) + '</span>');
        b.setAttribute('aria-label', n + (fichier ? ', fichier d’arrivée' : ', étape ' + (i + 1)));
        if (i === actif) b.setAttribute('aria-current', 'location');
        b.addEventListener('click', function () { clic(i); });
        fil.appendChild(b);
      });
    }
    function montrer(i) {
      if (i === CH.length - 1) { niv.innerHTML = '<p class="illus">Arrivée</p><div class="rangee">' + ico('pdf') + '<p style="margin:0">C’est un <b>fichier</b>, rangé dans <b>Physique</b>, le dernier dossier du chemin.</p></div>'; return; }
      var n = O.trouver(FS, CH.slice(0, i + 1)), suivant = CH[i + 1];
      niv.innerHTML = '<p class="illus">Dans ' + esc(n.n) + '</p><div class="grille-items">' + n.e.map(function (x) { return '<span class="it' + (x.n === suivant ? ' suivant' : '') + (x.f ? ' fichier' : '') + '">' + icoNoeud(x) + nom(x.n) + (x.n === suivant ? '<b style="font:700 .65rem var(--f-titre)">→ on entre ici</b>' : '') + '</span>'; }).join('') + '</div>';
    }
    function clic(i) {
      actif = i; rendreFil(); montrer(i); niveau('chemin', 1);
      if (mode === 'explorer') {
        if (vus.indexOf(i) < 0) { vus.push(i); etat.d.dVus = vus; sauver(); }
        if (vus.length >= CH.length) { mode = 'question'; niveau('chemin', 2); cons.innerHTML = 'Quel dossier contient <b>directement</b> la fiche ? Clique-le dans le chemin.'; ret.className = 'retour'; ret.innerHTML = ''; }
        else { ret.className = 'retour info'; ret.textContent = 'Encore ' + (CH.length - vus.length) + ' étape(s) à ouvrir.'; }
      } else if (mode === 'question') {
        if (i === 3) { mode = 'fini'; ret.className = 'retour ok'; ret.innerHTML = 'Exact !<span class="pourquoi">Physique est le dernier dossier avant le fichier.</span>'; cons.textContent = 'Tu peux encore cliquer sur le chemin.'; niveau('chemin', 3); }
        else if (i === 4) { ret.className = 'retour ko'; ret.innerHTML = 'C’est la fiche elle-même.<span class="pourquoi">Cherche le dossier juste avant.</span>'; }
        else { ret.className = 'retour ko'; ret.innerHTML = 'Pas directement.<span class="pourquoi">' + esc(CH[i]) + ' la contient, mais à travers d’autres dossiers.</span>'; }
      }
    }
    rendreFil();
    niv.innerHTML = '<p class="discret" style="margin:0">Commence par « ' + esc(ECOLE) + ' ».</p>';
    if (mode === 'question') cons.innerHTML = 'Quel dossier contient <b>directement</b> la fiche ? Clique-le dans le chemin.';
    if (mode === 'fini') cons.textContent = 'Tu peux encore cliquer sur le chemin.';
  })();

  /* ================= E · Explorateur ================= */
  (function () {
    var T = etat.d.e || (etat.d.e = {}), ret = $('#e-retour');
    var TACHES = [
      ['volet', 'Clique sur <b>Téléchargements</b> dans les emplacements, à gauche.', 'Les emplacements mènent aux grands endroits de l’ordinateur.'],
      ['ouvrir', 'Retourne dans ton OneDrive, <b>Prénom - Mon école</b> (le nuage bleu), et ouvre <b>COURS S1</b> (double-clic ou Entrée).', 'Le chemin s’allonge : tu es entré dans un dossier.'],
      ['parent', 'Ouvre <b>Sciences</b>, puis remonte avec <b>↑</b>.', '↑ remonte d’un seul niveau : vers le dossier parent.'],
      ['adresse', 'Va dans <b>Physique</b>, puis clique sur <b>COURS S1</b> dans le chemin.', 'Un clic dans le chemin remonte de plusieurs niveaux d’un coup.'],
      ['recherche', 'Depuis ton OneDrive (<b>Prénom - Mon école</b>), tape <b>fractions</b> dans la recherche et ouvre le résultat.', 'La recherche fouille le dossier ouvert et ses sous-dossiers.']
    ];
    function maj() {
      var n = TACHES.filter(function (t) { return T[t[0]]; }).length, t = TACHES.filter(function (x) { return !T[x[0]]; })[0];
      $('#e-tache').innerHTML = t ? '<span class="cpt">' + (n + 1) + '/' + TACHES.length + '</span><span>' + t[1] + '</span>' : '<span>✓ Tu as testé les 5 parties de l’explorateur.</span>';
      if (n) niveau('explorateur', n >= 3 ? 2 : 1);
      if (n === TACHES.length) niveau('explorateur', 3);
    }
    function ok(k) { if (T[k]) return; T[k] = 1; sauver(); var t = TACHES.filter(function (x) { return x[0] === k; })[0]; ret.className = 'retour ok'; ret.innerHTML = 'Observé !<span class="pourquoi">' + esc(t[2]) + '</span>'; maj(); }
    new O.MiniExplo($('#e-explo'), { depart: [ECOLE], recherche: true, surEvenement: function (ev) {
      if (ev.type === 'naviguer') {
        if (ev.comment === 'volet' && ev.vers[0] === 'Téléchargements') ok('volet');
        if (ev.comment === 'ouvrir' && ev.vers.join('/') === ECOLE + '/COURS S1') ok('ouvrir');
        if (ev.comment === 'parent' && ev.de[ev.de.length - 1] === 'Sciences') ok('parent');
        if (ev.comment === 'adresse' && ev.vers[ev.vers.length - 1] === 'COURS S1' && ev.de.indexOf('Physique') >= 0) ok('adresse');
      }
      if (ev.type === 'resultat' && /fractions/i.test(ev.nom)) ok('recherche');
      if (ev.type === 'recherche' && ev.n === 0 && /fraction/.test(ev.q)) { ret.className = 'retour info'; ret.textContent = 'Aucun résultat ? La recherche ne regarde que le dossier ouvert et ses sous-dossiers. Va d’abord dans ton OneDrive (Prénom - Mon école).'; }
    } });
    maj();
  })();

  /* ================= F · Local ou en ligne ================= */
  (function () {
    var EX = [
      { n: 'photo_vacances.jpg', lieu: 'Bureau', pc: 1, srv: 0, st: 'local', txt: 'Sur le Bureau : un emplacement local, pas relié à OneDrive.' },
      { n: 'Exposé_volcans.pptx', lieu: ECOLE, pc: 0, srv: 1, st: 'nuage', txt: 'Dans OneDrive, mais le contenu est resté sur le serveur.' },
      { n: 'Les_etats_de_la_matiere.pdf', lieu: ECOLE, pc: 1, srv: 1, st: 'coche', txt: 'Dans OneDrive et synchronisée : le contenu est des deux côtés.' }
    ];
    var vus = etat.d.fVus || [], sel = -1;
    var ST = { local: ['', 'Sur cet ordinateur seulement'], nuage: ['od-nuage', 'Disponible en ligne'], coche: ['od-coche', 'Disponible sur cet appareil'] };
    function oui(v) { return '<span class="' + (v ? 'oui' : 'non') + '">' + (v ? 'OUI' : 'NON') + '</span>'; }
    function rendre() {
      var ex = $('#f-exemples'); ex.innerHTML = '';
      EX.forEach(function (e, i) {
        var b = el('button', { type: 'button', 'aria-pressed': sel === i ? 'true' : 'false' }, icoNom(e.n) + '<span>' + nom(e.n) + '<small>' + (vus.indexOf(i) >= 0 ? '✓ observé' : 'à observer') + '</small></span>');
        b.addEventListener('click', function () { sel = i; if (vus.indexOf(i) < 0) { vus.push(i); etat.d.fVus = vus; sauver(); } niveau('local', vus.length >= EX.length ? 3 : (vus.length === 2 ? 2 : 1)); rendre(); $$('#f-exemples button')[i].focus(); });
        ex.appendChild(b);
      });
      function puces(cote) { return EX.filter(function (e) { return e[cote]; }).map(function (e) { return '<span class="contenu-f' + (sel >= 0 && EX[sel] === e ? ' vise' : '') + '">' + icoNom(e.n) + nom(e.n) + '</span>'; }).join('') || '<span class="discret">—</span>'; }
      $('#f-reseau').innerHTML =
        '<div class="poste"><h4>' + ico('ordi').replace('class="ico"', '') + 'Cet ordinateur</h4><p class="sous-t">son disque</p><div class="disque">' + puces('pc') + '</div></div>' +
        '<div class="lien"><span class="cable" aria-hidden="true"></span><span>Internet</span></div>' +
        '<div class="poste"><h4>' + ico('serveur').replace('class="ico"', '') + 'Serveur OneDrive</h4><p class="sous-t">un ordinateur distant de Microsoft</p><div class="disque">' + puces('srv') + '</div></div>';
      var c = $('#f-constat');
      if (sel < 0) c.innerHTML = '';
      else { var e = EX[sel]; c.innerHTML = '<div>' + esc(e.txt) + '</div><div>Sur cet ordinateur : ' + oui(e.pc) + ' · Sur le serveur : ' + oui(e.srv) + '</div><div>Je peux l’ouvrir sans Internet : ' + oui(e.pc) + '</div>'; }
      $('#f-explo-bloc').hidden = vus.length < EX.length;
      $('#f-explo tbody').innerHTML = EX.map(function (e) { var s = ST[e.st]; return '<tr><td>' + icoNom(e.n) + nom(e.n) + '</td><td>' + nom(e.lieu) + '</td><td><span class="statut">' + (s[0] ? ico(s[0]).replace('class="ico"', '') : '') + esc(s[1]) + '</span></td></tr>'; }).join('');
    }
    rendre();
  })();

  /* ================= G · Synchronisation : guidée, puis libre ================= */
  (function () {
    var S, sel, minuterie = null, journal = [], pas = 0, fait = false, libre = !!etat.d.gLibre || !!(etat.d.gObj && Object.keys(etat.d.gObj).length >= 6);
    function init() { S = { online: true, f: [{ nom: 'Les_etats_de_la_matiere.pdf', local: 1, srv: 1, vL: 1, vS: 1, att: null }, { nom: 'Horaire_S1.pdf', local: 0, srv: 1, vL: 0, vS: 1, att: null }], corbeille: [], ajoute: 0 }; sel = 0; journal = []; log('Départ : une fiche synchronisée, un horaire seulement en ligne.'); }
    function log(t) { journal.unshift(t); $('#g-journal').innerHTML = journal.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); }
    function idx(n) { for (var i = 0; i < S.f.length; i++) if (S.f[i].nom === n) return i; return -1; }
    function f(n) { return S.f[idx(n)]; }
    var PAS = [
      { txt: 'Ajoute un fichier dans le dossier OneDrive de l’ordinateur.', btn: '＋ Ajouter Exposé_volcans.docx', act: function () { ajouter(); }, ok: function () { var x = f('Exposé_volcans.docx'); return x && x.srv; }, obs: 'Il apparaît d’abord sur l’ordinateur, puis sur le serveur : c’est la synchronisation.' },
      { txt: 'Modifie la fiche sur l’ordinateur.', btn: '✏ Modifier la fiche', act: function () { sel = idx('Les_etats_de_la_matiere.pdf'); modifier(); }, ok: function () { var x = f('Les_etats_de_la_matiere.pdf'); return x.vL === 2 && x.vS === 2; }, obs: 'La version 2 est partie : les deux côtés ont la même version.' },
      { txt: 'Coupe Internet.', btn: '✕ Couper Internet', act: function () { basculer(); }, ok: function () { return !S.online; }, obs: 'Le lien est coupé : plus rien ne peut partir vers le serveur.' },
      { txt: 'Modifie encore la fiche, sans Internet.', btn: '✏ Modifier la fiche', act: function () { sel = idx('Les_etats_de_la_matiere.pdf'); modifier(); }, ok: function () { var x = f('Les_etats_de_la_matiere.pdf'); return x.vL === 3 && x.vS === 2; }, obs: 'Version 3 sur l’ordinateur, version 2 sur le serveur : le changement attend.' },
      { txt: 'Essaie d’ouvrir Horaire_S1.pdf, qui a un petit nuage.', btn: '📂 Ouvrir Horaire_S1.pdf', act: function () { sel = idx('Horaire_S1.pdf'); ouvrir(); }, ok: function () { return true; }, obs: 'Impossible : son contenu est seulement sur le serveur, et Internet est coupé.' },
      { txt: 'Rétablis Internet.', btn: '↺ Rétablir Internet', act: function () { basculer(); }, ok: function () { var x = f('Les_etats_de_la_matiere.pdf'); return S.online && x.vS === 3; }, obs: 'Le changement en attente est parti : le serveur a reçu la version 3.' },
      { txt: 'Supprime Exposé_volcans.docx sur l’ordinateur.', btn: '🗑 Supprimer Exposé_volcans.docx', act: function () { sel = idx('Exposé_volcans.docx'); supprimer(); }, ok: function () { return S.corbeille.length > 0; }, obs: 'Il a disparu aussi du serveur : il est dans la corbeille en ligne. Ce n’était pas une copie de secours.' }
    ];
    function statut(x) {
      if (x.att === 'suppr') return '<span class="statut attente">' + ico('od-suppr').replace('class="ico"', '') + 'Suppression en attente' + (S.online ? '…' : ' (pas d’Internet)') + '</span>';
      if (x.att) return '<span class="statut attente">' + ico('od-synchro').replace('class="ico"', S.online && !O.reduit() ? 'class="tourne"' : '') + (S.online ? 'Envoi en cours…' : 'En attente d’envoi') + '</span>';
      if (!x.local) return '<span class="statut">' + ico('od-nuage').replace('class="ico"', '') + 'Seulement en ligne</span>';
      return '<span class="statut">' + ico('od-coche').replace('class="ico"', '') + 'Sur l’ordinateur et en ligne</span>';
    }
    function rendreGuide() {
      var g = $('#g-guide');
      if (libre) { g.innerHTML = '<span class="etape-g">Mode libre</span><p>Teste ce que tu veux : choisis un fichier, puis une action.</p><button type="button" class="rejouer" id="g-reguide">Refaire l’expérience guidée</button>'; $('#g-reguide').addEventListener('click', function () { libre = false; pas = 0; fait = false; clearTimeout(minuterie); minuterie = null; init(); $('#g-test').innerHTML = ''; rendre(); }); return; }
      var P = PAS[pas], pret = fait && P.ok();
      g.innerHTML = '<span class="etape-g">Expérience · étape ' + (pas + 1) + '/' + PAS.length + '</span><p>' + esc(P.txt) + '</p>' +
        (fait ? '' : '<button type="button" class="bouton neon" id="g-act">' + esc(P.btn) + '</button>') +
        '<div class="obs">' + (fait ? (pret ? esc(P.obs) : 'Observe… la synchronisation travaille.') : '') + '</div>' +
        (pret ? '<div class="rangee" style="margin-top:.5rem"><button type="button" class="bouton" id="g-suiv">' + (pas === PAS.length - 1 ? 'Terminer l’expérience' : 'Étape suivante →') + '</button></div>' : '');
      var a = $('#g-act'); if (a) a.addEventListener('click', function () { fait = true; P.act(); rendre(); var s = $('#g-suiv'); if (s) s.focus(); });
      var s = $('#g-suiv'); if (s) s.addEventListener('click', function () {
        if (pas === PAS.length - 1) { libre = true; etat.d.gLibre = 1; sauver(); niveau('synchro', 3); }
        else { pas++; fait = false; if (pas >= 2) niveau('synchro', 2); }
        $('#g-test').innerHTML = ''; rendre(); var b = $('#g-act') || $('#g-guide'); if (b) b.focus();
      });
    }
    function rendre() {
      var pc = S.f.map(function (x, i) {
        return '<button type="button" class="ligne-f' + (x.att === 'suppr' ? ' supprime' : '') + '" data-i="' + i + '" aria-pressed="' + (libre && sel === i ? 'true' : 'false') + '"><span class="n">' + icoNom(x.nom) + nom(x.nom) + '</span>' + (x.local ? '<span class="pastille-v">v' + x.vL + ' ici</span>' : '<span class="pastille-v" style="opacity:.6">pas ici</span>') + '<span class="st">' + statut(x) + '</span></button>';
      }).join('') || '<p class="discret">Dossier vide.</p>';
      var srv = S.f.filter(function (x) { return x.srv; }).map(function (x) { return '<div class="ligne-f" style="cursor:default"><span class="n">' + icoNom(x.nom) + nom(x.nom) + '</span><span class="pastille-v">v' + x.vS + '</span></div>'; }).join('') || '<p class="discret">Rien sur le serveur.</p>';
      var corb = S.corbeille.length ? '<p class="discret" style="margin:.5rem 0 0">Corbeille en ligne : ' + S.corbeille.map(nom).join(', ') + '</p>' : '';
      $('#g-sync').innerHTML =
        '<div class="poste"><h4>' + ico('ordi').replace('class="ico"', '') + 'Dossier OneDrive</h4><p class="sous-t">sur cet ordinateur</p><div class="lignes-f" role="group" aria-label="Fichiers du dossier OneDrive">' + pc + '</div></div>' +
        '<div class="lien' + (S.online ? '' : ' coupe') + '"><span class="cable" aria-hidden="true"></span><span><b>Internet</b><br>' + (S.online ? 'connecté' : '✕ coupé') + '</span></div>' +
        '<div class="poste"><h4>' + ico('serveur').replace('class="ico"', '') + 'Serveur OneDrive</h4><p class="sous-t">ton espace en ligne</p><div class="lignes-f">' + srv + '</div>' + corb + '</div>';
      $$('#g-sync .ligne-f[data-i]').forEach(function (b) { b.addEventListener('click', function () { if (!libre) return; sel = +b.dataset.i; rendre(); $('#g-sync .ligne-f[data-i="' + sel + '"]').focus(); }); });
      var A = $('#g-actions'); A.innerHTML = ''; A.hidden = !libre;
      if (libre) {
        var x = S.f[sel];
        var bt = function (txt, fn, off) { var b = el('button', { type: 'button', class: 'bouton second' }, txt); b.disabled = !!off; b.addEventListener('click', fn); A.appendChild(b); };
        bt(S.online ? '✕ Couper Internet' : '↺ Rétablir Internet', basculer);
        bt('＋ Ajouter un fichier', ajouter, S.ajoute);
        bt('✏ Modifier', modifier, !x || x.att === 'suppr');
        bt('📂 Ouvrir', ouvrir, !x || x.att === 'suppr');
        bt('☁ Libérer de l’espace', liberer, !x || !x.local || !x.srv || !!x.att);
        bt('🗑 Supprimer', supprimer, !x || x.att === 'suppr');
        bt('↺ Recommencer', function () { clearTimeout(minuterie); minuterie = null; init(); $('#g-test').innerHTML = ''; rendre(); });
      }
      rendreGuide();
      planifier();
    }
    function test(h) { $('#g-test').innerHTML = libre ? h : ''; }
    function basculer() { S.online = !S.online; log(S.online ? 'Internet rétabli.' : 'Internet coupé.'); rendre(); }
    function ajouter() { S.f.push({ nom: 'Exposé_volcans.docx', local: 1, srv: 0, vL: 1, vS: 0, att: 'ajout' }); S.ajoute = 1; sel = S.f.length - 1; log('Exposé_volcans.docx ajouté sur l’ordinateur.'); rendre(); }
    function modifier() {
      var x = S.f[sel]; if (!x) return;
      if (!x.local) { if (!S.online) { test('<b>Impossible :</b> son contenu est seulement sur le serveur et Internet est coupé.'); return; } x.local = 1; x.vL = x.vS; log(x.nom + ' téléchargé pour être modifié.'); }
      x.vL++; x.att = x.att === 'ajout' ? 'ajout' : 'modif'; log(x.nom + ' modifié : version ' + x.vL + '.');
      if (!S.online) test('Version ' + x.vL + ' sur l’ordinateur. Le serveur garde la version ' + (x.vS || '—') + ' : le changement <b>attend</b> Internet.');
      rendre();
    }
    function ouvrir() {
      var x = S.f[sel]; if (!x) return;
      if (x.local) test('<b>Il s’ouvre</b>' + (S.online ? '' : ', même sans Internet') + ' : son contenu est sur l’ordinateur.');
      else if (S.online) { x.local = 1; x.vL = x.vS; log(x.nom + ' téléchargé à l’ouverture.'); test('<b>Il s’ouvre</b>, après un téléchargement depuis le serveur.'); rendre(); }
      else test('<b>Impossible de l’ouvrir :</b> l’explorateur montre son nom, mais son contenu est seulement sur le serveur.');
    }
    function liberer() { var x = S.f[sel]; x.local = 0; log(x.nom + ' : contenu retiré de l’ordinateur, gardé sur le serveur.'); test('Place libérée : il reste visible et en ligne, mais il faudra Internet pour l’ouvrir.'); rendre(); }
    function supprimer() {
      var x = S.f[sel]; if (!x) return;
      if (!x.srv) { S.f.splice(sel, 1); sel = 0; log(x.nom + ' supprimé avant d’avoir été envoyé.'); rendre(); return; }
      x.att = 'suppr'; x.local = 0; log(x.nom + ' supprimé sur l’ordinateur.'); rendre();
    }
    function planifier() {
      if (!S.online || minuterie || !S.f.some(function (x) { return x.att; })) return;
      minuterie = setTimeout(function () {
        minuterie = null; if (!S.online) return;
        S.f.slice().forEach(function (x) {
          if (x.att === 'ajout') { x.srv = 1; x.vS = x.vL; log(x.nom + ' envoyé sur le serveur (v' + x.vS + ').'); }
          else if (x.att === 'modif') { x.vS = x.vL; log(x.nom + ' : version ' + x.vS + ' envoyée.'); }
          else if (x.att === 'suppr') { S.corbeille.push(x.nom); S.f.splice(S.f.indexOf(x), 1); log(x.nom + ' supprimé aussi sur le serveur (corbeille en ligne).'); }
          x.att = null;
        });
        if (sel >= S.f.length) sel = 0;
        rendre();
      }, O.reduit() ? 500 : 1600);
    }
    init(); rendre();
  })();

  /* ================= H · Copier / déplacer ================= */
  (function () {
    var Hd = etat.d.hObj || (etat.d.hObj = {}), F, sel, uid;
    var OBJ = [['copie', 'Choisis la fiche et <b>copie</b>-la vers Physique. Compte les exemplaires.'], ['deplace', 'Choisis la photo et <b>déplace</b>-la vers Physique. Regarde Téléchargements.'], ['independant', 'Choisis une des deux fiches et <b>écris dedans</b>. L’autre change-t-elle ?']];
    var DOS = ['Téléchargements', 'Physique'];
    function init() { uid = 0; F = [{ id: uid++, n: 'Les_etats_de_la_matiere.pdf', d: 'Téléchargements', v: 1 }, { id: uid++, n: 'photo_labo.jpg', d: 'Téléchargements', v: 1 }]; sel = null; }
    function obj(k) { if (!Hd[k]) { Hd[k] = 1; sauver(); } majObj(); }
    function majObj() {
      var n = OBJ.filter(function (o) { return Hd[o[0]]; }).length, t = OBJ.filter(function (o) { return !Hd[o[0]]; })[0];
      $('#h-tache').innerHTML = t ? '<span class="cpt">' + (n + 1) + '/3</span><span>' + t[1] + '</span>' : '<span>✓ Tu as observé la copie et le déplacement. Tu peux continuer à tester.</span>';
      if (n) niveau('copier', n >= 2 ? 2 : 1); if (n === OBJ.length) niveau('copier', 3);
    }
    function base(n) { return n.replace(' - Copie', ''); }
    function dire(c, t) { var r = $('#h-retour'); r.className = 'retour ' + c; r.innerHTML = t; }
    function rendre(nouveau) {
      var z = $('#h-dossiers'); z.innerHTML = '';
      DOS.forEach(function (d) {
        var box = el('div', { class: 'dossier-cd', 'data-d': d }, '<h4>' + (d === 'Téléchargements' ? ico('telech') : ico('dossier')) + esc(d) + '</h4>');
        var ici = F.filter(function (x) { return x.d === d; });
        if (!ici.length) box.appendChild(el('p', { class: 'vide-cd' }, 'Dossier vide.'));
        ici.forEach(function (x) {
          var b = el('button', { type: 'button', class: 'fcd' + (x.id === nouveau ? ' nouveau' : ''), draggable: 'true', 'aria-pressed': sel === x.id ? 'true' : 'false', 'aria-label': x.n + ', version ' + x.v + ', dans ' + d }, icoNom(x.n) + nom(x.n) + '<span class="pastille-v" style="margin-left:auto">v' + x.v + '</span>');
          b.addEventListener('click', function () { sel = x.id; rendre(); focusSel(); dire('info', 'Copier ou déplacer ?'); });
          b.addEventListener('dragstart', function (e) { sel = x.id; e.dataTransfer.setData('text/plain', x.id); });
          box.appendChild(b);
        });
        box.addEventListener('dragover', function (e) { e.preventDefault(); box.classList.add('survol'); });
        box.addEventListener('dragleave', function () { box.classList.remove('survol'); });
        box.addEventListener('drop', function (e) { e.preventDefault(); box.classList.remove('survol'); var x = F.filter(function (y) { return y.id === sel; })[0]; if (x && x.d !== d) action('deplacer'); });
        z.appendChild(box);
      });
      var x = F.filter(function (y) { return y.id === sel; })[0], A = $('#h-actions'); A.innerHTML = '';
      var autre = x ? DOS[1 - DOS.indexOf(x.d)] : 'l’autre dossier';
      function bt(t, fn, off, cls) { var b = el('button', { type: 'button', class: 'bouton ' + (cls || '') }, t); b.disabled = off; b.addEventListener('click', fn); A.appendChild(b); }
      bt('⧉ Copier vers ' + autre, function () { action('copier'); }, !x);
      bt('➜ Déplacer vers ' + autre, function () { action('deplacer'); }, !x);
      if (Hd.copie && Hd.deplace) bt('✏ Écrire dans ce fichier', function () { action('ecrire'); }, !x, 'second');
      bt('↺ Recommencer', function () { init(); rendre(); dire('info', 'C’est reparti.'); }, false, 'second');
      var noms = {}; F.forEach(function (y) { var b0 = base(y.n); noms[b0] = (noms[b0] || 0) + 1; });
      $('#h-compteur').innerHTML = Object.keys(noms).map(function (n) { return '<span>' + nom(n) + ' : ' + noms[n] + ' exemplaire' + (noms[n] > 1 ? 's' : '') + '</span>'; }).join('');
    }
    function focusSel() { var b = $('#h-dossiers .fcd[aria-pressed="true"]'); if (b) b.focus(); }
    function action(t) {
      var x = F.filter(function (y) { return y.id === sel; })[0]; if (!x) return;
      var dest = DOS[1 - DOS.indexOf(x.d)], deja = F.filter(function (y) { return y.d === dest && y.n === x.n; })[0];
      if (t === 'copier') {
        var c = { id: uid++, n: deja ? x.n.replace(/(\.[a-z]+)$/, ' - Copie$1') : x.n, d: dest, v: x.v }; F.push(c);
        dire('ok', 'Copié !<span class="pourquoi">Un exemplaire dans ' + esc(x.d) + ' <b>et</b> un dans ' + esc(dest) + '.</span>'); obj('copie'); sel = c.id; rendre(c.id);
      } else if (t === 'deplacer') {
        if (deja) { dire('ko', 'Ce nom existe déjà dans ' + esc(dest) + '.<span class="pourquoi">Windows te demanderait lequel garder.</span>'); return; }
        var de = x.d; x.d = dest; dire('ok', 'Déplacé !<span class="pourquoi">Il a quitté ' + esc(de) + ' : il n’existe plus que dans ' + esc(dest) + '.</span>'); obj('deplace'); rendre(x.id);
      } else {
        x.v++; var autres = F.filter(function (y) { return y !== x && base(y.n) === base(x.n); });
        if (autres.length) { dire('ok', 'Écrit dans l’exemplaire de ' + esc(x.d) + ' (v' + x.v + ').<span class="pourquoi">Celui de ' + esc(autres[0].d) + ' est resté en v' + autres[0].v + ' : les copies sont indépendantes.</span>'); obj('independant'); }
        else dire('info', 'Écrit (v' + x.v + '). Choisis plutôt une fiche qui a une copie, pour comparer.');
        rendre();
      }
      focusSel();
    }
    init(); majObj(); rendre();
  })();

  /* ================= Réglages, remise à zéro, démarrage ================= */
  O.reglages(etat.reglages, sauver);
  $('#btn-raz').addEventListener('click', function () { $('#dlg-reglages').close(); $('#dlg-raz').showModal(); });
  $('#raz-oui').addEventListener('click', function () { try { localStorage.setItem(CLE, JSON.stringify({ reglages: etat.reglages })); } catch (e) {} location.href = location.pathname; });
  MODULES.forEach(function (m) { niveau(m.dataset.id, 0); });
  var h = location.hash.slice(1);
  aller(h && IDS.indexOf(h) >= 0 ? h : (etat.pos === 'defis' || etat.pos === 'bilan' ? 'fin' : (etat.pos || 'accueil')), !!h);
})();
