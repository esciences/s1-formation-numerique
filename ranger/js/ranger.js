/* OCTET · Je m’entraîne — Mes cours bien rangés
   7 niveaux à débloquer (exercices vérifiés par l’application), puis la mission finale réelle
   dans OneDrive (auto-vérification déclarée), puis un bonus réel. Aucune donnée envoyée. */
(function () {
  'use strict';
  var O = window.OCTET, $ = O.$, $$ = O.$$, el = O.el, esc = O.esc, NOMF = O.nom, ico = O.ico, icoNom = O.icoNom, ECOLE = O.ECOLE;
  var CLE = 'octet-entrainement-v2', CLE_V1 = 'octet-cours-ranges-v1', CLE_PROF = 'octet-entrainement-prof';
  var etat = { pos: 'accueil', ok: {}, reussi: {}, finale: { indices: 0, compare: 0, coches: {}, fait: 0 }, bonus: { fait: 0 }, reglages: {}, migre: 0, motOk: 0 };
  try { var lu = JSON.parse(localStorage.getItem(CLE) || 'null'); if (lu) for (var k in etat) if (lu[k] !== undefined) etat[k] = lu[k]; } catch (e) {}
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) {} }
  var prof = false; try { prof = localStorage.getItem(CLE_PROF) === '1'; } catch (e) {}

  /* ---------- Exercices ---------- */
  var NIVEAUX = [null,
    { t: 'Fichier ou dossier ?', r: 'fichier' },
    { t: 'Dossiers et sous-dossiers', r: 'sous-dossier' },
    { t: 'L’arborescence', r: 'arborescence' },
    { t: 'Le chemin', r: 'chemin' },
    { t: 'L’explorateur', r: 'explorateur' },
    { t: 'Copier ou déplacer', r: 'copier' },
    { t: 'Local, en ligne, synchro', r: 'synchro' }];
  var NOTIONS = { fichier: 'Fichier ou dossier', 'sous-dossier': 'Le sous-dossier', arborescence: 'L’arborescence', chemin: 'Le chemin', explorateur: 'L’explorateur', local: 'Local ou en ligne', synchro: 'La synchronisation', copier: 'Copier ou déplacer' };
  var EXOS = []; // rempli plus bas : { id, niv, titre, consigne, r, rendre(box, api) }
  function exo(id) { return EXOS.filter(function (x) { return x.id === id; })[0]; }
  function exosDu(n) { return EXOS.filter(function (x) { return x.niv === n; }); }
  function niveauReussi(n) { return !!etat.reussi[n]; }
  function niveauOuvert(n) { return ouvert() && (prof || n === 1 || niveauReussi(n - 1)); }
  function ouvert() { return prof || !!etat.motOk; }
  function accessible(id) {
    if (!ouvert()) return false;
    if (prof || id === 'accueil' || id === 'bilan') return true;
    if (id === 'finale') return niveauReussi(7);
    if (id === 'bonus') return !!etat.finale.fait;
    var x = exo(id); if (!x) return false;
    if (!niveauOuvert(x.niv)) return false;
    if (niveauReussi(x.niv)) return true;
    var l = exosDu(x.niv); return l.slice(0, l.indexOf(x)).every(function (y) { return etat.ok[y.id]; });
  }
  function ordre() { return ['accueil'].concat(EXOS.map(function (x) { return x.id; })).concat(['finale', 'bonus', 'bilan']); }
  function premierAFaire() { var o = ordre(); for (var i = 1; i < o.length; i++) { var id = o[i]; if (!accessible(id)) return o[i - 1]; if (exo(id) && !etat.ok[id]) return id; if (id === 'finale' && !etat.finale.fait) return id; } return 'bilan'; }
  function raisonVerrou(id) {
    if (id === 'finale') return 'Réussis d’abord le niveau 7.';
    if (id === 'bonus') return 'Termine d’abord la mission finale.';
    var x = exo(id); if (!x) return '';
    if (!niveauOuvert(x.niv)) return 'Réussis d’abord le niveau ' + (x.niv - 1) + ' « ' + NIVEAUX[x.niv - 1].t + ' ».';
    return 'Réussis d’abord l’exercice précédent de ce niveau.';
  }

  /* ---------- Navigation ---------- */
  var scene = $('#scene');
  function aller(id, focus) {
    var o = ordre(); if (o.indexOf(id) < 0) id = 'accueil';
    if (!ouvert()) { rendreAcces(id); return; }
    if (!accessible(id)) { rendreVerrou(id); return; }
    etat.pos = id; sauver();
    try { history.replaceState(null, '', location.pathname + (id === 'accueil' ? '' : '#' + id)); } catch (e) {}
    scene.innerHTML = '';
    var sec = el('section', { class: 'ecran', 'data-id': id }); scene.appendChild(sec);
    if (id === 'accueil') rendreAccueil(sec); else if (id === 'finale') rendreFinale(sec); else if (id === 'bonus') rendreBonus(sec); else if (id === 'bilan') rendreBilan(sec); else rendreExo(sec, exo(id));
    majNav(); majProgression();
    window.scrollTo(0, 0);
    if (focus !== false) { var h = sec.querySelector('h1, h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  }
  /* Porte d’entrée : le mot de passe affiché à la fin de « J’apprends » */
  function rendreAcces(voulu) {
    scene.innerHTML = '';
    var sec = el('section', { class: 'ecran verrou-ecran' }, '<p class="gros" aria-hidden="true">🔑</p><h2 tabindex="-1">Mot de passe</h2>' +
      '<p class="grand">Pour lancer les exercices, écris le mot de passe affiché à la fin de <b>J’apprends</b>.</p>' +
      '<p class="discret">Il apparaît quand tu as vu les 8 notions.</p>' +
      '<div class="rangee" style="justify-content:center"><label for="mot-acces" class="sr">Mot de passe</label><input id="mot-acces" class="saisie" autocomplete="off" autocapitalize="characters" spellcheck="false" style="width:15rem;text-transform:uppercase"><button type="button" class="bouton neon" id="ok-acces">Valider</button></div>' +
      '<div class="retour" aria-live="polite" style="margin:.8rem auto"></div>' +
      '<p style="margin-top:1rem"><a class="revoir" href="comprendre.html?depuis=exercices#fin">📘 Aller à J’apprends</a></p>');
    scene.appendChild(sec);
    var inp = sec.querySelector('#mot-acces'), ret = sec.querySelector('.retour');
    function valider() {
      var v = inp.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/gi, '').toUpperCase();
      if (v === String.fromCharCode.apply(null, [65, 82, 66, 79, 82, 69, 83, 67, 69, 78, 67, 69])) { etat.motOk = 1; sauver(); aller(voulu && voulu !== 'acces' ? voulu : 'accueil'); }
      else { inp.classList.add('faux'); ret.className = 'retour ko'; ret.innerHTML = v ? 'Ce n’est pas le bon mot.<span class="pourquoi">Vérifie l’orthographe, ou retourne à la fin de J’apprends.</span>' : 'Écris d’abord le mot de passe.'; }
    }
    sec.querySelector('#ok-acces').addEventListener('click', valider);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') valider(); });
    $('#prec').disabled = true; $('#suiv').hidden = true; $('#num').textContent = 'Mot de passe';
    majProgression(); inp.focus();
  }
  function rendreVerrou(id) {
    scene.innerHTML = '';
    var cible = premierAFaire();
    var sec = el('section', { class: 'ecran verrou-ecran' }, '<p class="gros" aria-hidden="true">🔒</p><h2 tabindex="-1">Ce défi est encore verrouillé</h2><p class="grand">' + esc(raisonVerrou(id)) + '</p>');
    var b = el('button', { type: 'button', class: 'bouton neon' }, 'Aller au défi à réussir →'); b.addEventListener('click', function () { aller(cible); });
    var r = el('div', { class: 'rangee', style: 'justify-content:center' }); r.appendChild(b); sec.appendChild(r);
    scene.appendChild(sec); etat.pos = cible; sauver();
    $('#prec').disabled = true; $('#suiv').hidden = true; $('#num').textContent = 'Verrouillé';
    majProgression(); sec.querySelector('h2').focus();
  }
  function majNav() {
    var o = ordre(), i = o.indexOf(etat.pos), id = etat.pos, x = exo(id);
    $('#prec').disabled = i <= 0;
    var s = $('#suiv'); s.hidden = i >= o.length - 1;
    if (!s.hidden) {
      var nx = o[i + 1], ok = accessible(nx);
      s.disabled = !ok;
      s.textContent = ok ? (id === 'accueil' ? 'Commencer →' : (nx === 'finale' ? 'Mission finale →' : (nx === 'bonus' ? 'Bonus ★ →' : (nx === 'bilan' ? 'Bilan →' : 'Suivant →')))) : '🔒 ' + (x ? 'Réussis l’exercice' : (id === 'finale' ? 'Termine la mission' : 'Verrouillé'));
    }
    if (x) { var l = exosDu(x.niv); $('#num').innerHTML = '<b>Niveau ' + x.niv + '</b> · exercice ' + (l.indexOf(x) + 1) + '/' + l.length; }
    else $('#num').textContent = { accueil: 'Accueil', finale: 'Mission finale', bonus: 'Bonus', bilan: 'Bilan' }[id] || '';
  }
  $('#prec').addEventListener('click', function () { var o = ordre(), i = o.indexOf(etat.pos); if (i > 0) aller(o[i - 1]); });
  $('#suiv').addEventListener('click', function () { var o = ordre(), i = o.indexOf(etat.pos); if (i < o.length - 1 && accessible(o[i + 1])) aller(o[i + 1]); });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (h && h !== etat.pos) aller(h); });

  function majProgression() {
    var nav = $('#progression'); nav.innerHTML = '';
    var cur = exo(etat.pos) ? exo(etat.pos).niv : etat.pos;
    function bouton(lbl, titre, ok, ouvert, ici, cls, cible) {
      var b = el('button', { type: 'button', class: (cls || '') + (ok ? ' on' : '') + (ouvert ? '' : ' verrou') + (ici ? ' ici' : '') });
      b.textContent = ouvert ? lbl : '🔒'; b.title = titre + (ouvert ? '' : ' (verrouillé)');
      b.setAttribute('aria-label', titre + (ok ? ' (réussi)' : '') + (ouvert ? '' : ' (verrouillé)'));
      if (ici) b.setAttribute('aria-current', 'step');
      b.addEventListener('click', function () { aller(cible); });
      nav.appendChild(b);
    }
    for (var n = 1; n <= 7; n++) { var l = exosDu(n); bouton(String(n), 'Niveau ' + n + ' : ' + NIVEAUX[n].t, niveauReussi(n), niveauOuvert(n), cur === n, '', (function (nn) { var lst = exosDu(nn); return lst.filter(function (y) { return !etat.ok[y.id]; })[0] ? lst.filter(function (y) { return !etat.ok[y.id]; })[0].id : lst[0].id; })(n)); }
    bouton('🏁', 'Mission finale', !!etat.finale.fait, accessible('finale'), cur === 'finale', 'finale', 'finale');
    bouton('★', 'Bonus', !!etat.bonus.fait, accessible('bonus'), cur === 'bonus', 'bonus', 'bonus');
  }

  /* ---------- Écran d’exercice ---------- */
  function lienNotion(r) { return '<a class="revoir" href="comprendre.html?depuis=exercices#' + r + '">↩ Revoir la notion : ' + esc(NOTIONS[r] || r) + '</a>'; }
  function rendreExo(sec, x) {
    var l = exosDu(x.niv), deja = !!etat.ok[x.id];
    sec.innerHTML = '<div class="exo-tete"><span class="pill entraine">Niveau ' + x.niv + ' · ' + esc(NIVEAUX[x.niv].t) + '</span><span class="exo-pas" aria-hidden="true">' + l.map(function (y) { return '<i class="' + (y === x ? 'ici' : (etat.ok[y.id] ? 'ok' : '')) + '"></i>'; }).join('') + '</span></div>' +
      '<h2>' + esc(x.titre) + '</h2>' + (x.consigne ? '<p class="objectif">' + x.consigne + '</p>' : '') +
      '<div class="zone-exo"></div><div class="retour" aria-live="polite"></div>' +
      (deja ? '<p class="discret">✓ Déjà réussi. Tu peux le refaire, ou passer à la suite.</p>' : '');
    var ret = sec.querySelector('.retour'), essais = 0;
    var api = {
      reussi: function (txt) {
        etat.ok[x.id] = 1;
        if (exosDu(x.niv).every(function (y) { return etat.ok[y.id]; })) etat.reussi[x.niv] = 1;
        sauver();
        var finNiv = l.indexOf(x) === l.length - 1;
        ret.className = 'retour ok'; ret.innerHTML = (finNiv ? '🎉 Niveau ' + x.niv + ' réussi !' : 'Réussi !') + '<span class="pourquoi">' + txt + '</span>';
        majNav(); majProgression(); var s = $('#suiv'); if (!s.hidden && !s.disabled) s.focus();
      },
      erreur: function (aide) {
        essais++;
        ret.className = 'retour ko';
        ret.innerHTML = 'Pas encore.<span class="pourquoi">' + aide + '</span><span class="aide-ciblee">' + (essais >= 2 ? '<span>Besoin d’un rappel ?</span>' : '') + lienNotion(x.r) + '</span>';
      },
      info: function (t) { ret.className = 'retour info'; ret.innerHTML = t; },
      efface: function () { ret.className = 'retour'; ret.innerHTML = ''; }
    };
    x.rendre(sec.querySelector('.zone-exo'), api);
  }

  /* ---------- Composants ---------- */
  function qcm(box, d, api) {
    box.insertAdjacentHTML('beforeend', '<div class="qcm"><p class="q">' + esc(d.q) + '</p><div class="choix" role="group"></div></div>');
    var q = box.lastChild, choix = q.querySelector('.choix'); choix.setAttribute('aria-label', d.q);
    d.c.forEach(function (c, i) {
      var b = el('button', { type: 'button' }, '<span class="l" aria-hidden="true">' + 'ABCD'[i] + '</span><span>' + esc(c[0]) + '</span>');
      b.addEventListener('click', function () {
        if (q.classList.contains('resolu')) return;
        $$('button', choix).forEach(function (y) { y.classList.remove('faux'); });
        if (c[1]) { b.classList.add('bon'); q.classList.add('resolu'); (d.ok || api.reussi)(c[2]); }
        else { b.classList.add('faux'); api.erreur(esc(c[2])); }
      });
      choix.appendChild(b);
    });
  }
  function multi(box, d, api) {
    box.insertAdjacentHTML('beforeend', '<p class="q" style="font-weight:700">' + esc(d.q) + '</p><div class="multi"></div><button type="button" class="bouton">Vérifier ma réponse</button>');
    var m = box.querySelector('.multi');
    d.c.forEach(function (c, i) { m.appendChild(el('label', null, '<input type="checkbox" value="' + i + '">' + (c[2] || '') + '<span>' + c[0] + '</span>')); });
    box.querySelector('.bouton').addEventListener('click', function () {
      var nErr = 0; $$('label', m).forEach(function (l, i) { if (l.querySelector('input').checked !== !!d.c[i][1]) nErr++; });
      if (!nErr) { $$('input', m).forEach(function (i) { i.disabled = true; }); api.reussi(d.ok); }
      else api.erreur(nErr === 1 ? 'Une case n’est pas juste (une coche en trop ou un oubli). ' + d.aide : nErr + ' cases ne sont pas justes. ' + d.aide);
    });
  }
  function cheminJeu(box, d, api) {
    box.insertAdjacentHTML('beforeend', '<div class="chemin-jeu"><div class="chemin-cible" aria-live="polite"></div><div class="pastilles"></div><div class="rangee"><button type="button" class="bouton" data-act="verifier">Vérifier ma réponse</button><button type="button" class="bouton second" data-act="effacer">Effacer</button></div></div>');
    var pris = [], cible = box.querySelector('.chemin-cible'), past = box.querySelector('.pastilles');
    function icone(n) { return n === ECOLE ? ico('nuage') : (n === 'Téléchargements' ? ico('telech') : (/\.[a-z]+$/.test(n) ? icoNom(n) : ico('dossier'))); }
    function rendre() {
      cible.innerHTML = pris.length ? '' : '<span class="vide">Clique sur les éléments, du plus grand au plus petit.</span>';
      pris.forEach(function (n, i) { if (i) cible.appendChild(el('span', { class: 'sep', 'aria-hidden': 'true' }, '›')); var b = el('button', { type: 'button', class: 'pastille', 'aria-label': 'Retirer ' + n }, icone(n) + NOMF(n)); b.addEventListener('click', function () { pris = pris.slice(0, i); rendre(); }); cible.appendChild(b); });
      past.innerHTML = '';
      d.choix.forEach(function (n) { var b = el('button', { type: 'button', class: 'pastille' }, icone(n) + NOMF(n)); b.disabled = pris.indexOf(n) >= 0; b.addEventListener('click', function () { pris.push(n); rendre(); api.efface(); var p = past.querySelector('.pastille:not(:disabled)'); if (p) p.focus(); }); past.appendChild(b); });
    }
    box.querySelector('[data-act="effacer"]').addEventListener('click', function () { pris = []; rendre(); api.efface(); });
    box.querySelector('[data-act="verifier"]').addEventListener('click', function () {
      if (pris.join('/') === d.bon.join('/')) { api.reussi(d.ok); return; }
      api.erreur(!pris.length ? 'Clique d’abord sur des éléments.' : (pris[0] !== d.bon[0] ? 'Par quoi commence un chemin ? Par le plus grand emplacement.' : (pris.length < d.bon.length ? 'Il manque au moins un élément. Où se termine le chemin d’un fichier ?' : 'Un élément n’est pas le bon, ou pas à sa place.')));
    });
    rendre();
  }
  function miniArbre(a) { var h = function (n) { return '<li><span class="n">' + (n.f ? icoNom(n.n) : ico('dossier')) + NOMF(n.n) + '</span>' + (n.e ? '<ul>' + n.e.map(h).join('') + '</ul>' : '') + '</li>'; }; return '<ul class="arbre">' + h(a) + '</ul>'; }

  /* ---------- Explorateur simulé ---------- */
  function Sim(hote, cfg) {
    this.hote = hote; this.cfg = cfg; this.reset();
  }
  Sim.prototype.reset = function () {
    this.racine = { nom: 'Ce PC', type: 'dossier', e: JSON.parse(JSON.stringify(this.cfg.fs)) };
    this.cur = this.cfg.depart.slice(); this.presse = null; this.choisi = null; this.edition = null;
    this.rendre();
  };
  Sim.prototype.noeud = function (chemin) { var n = this.racine; for (var i = 0; i < chemin.length; i++) { n = (n.e || []).filter(function (x) { return x.nom === chemin[i]; })[0]; if (!n) return null; } return n; };
  Sim.prototype.signal = function (ev) { if (this.cfg.surEvenement) this.cfg.surEvenement(ev, this); };
  Sim.prototype.toast = function (t) {
    var h = this.hote, ancien = h.querySelector('.sim-toast'); if (ancien) ancien.remove();
    var d = el('div', { class: 'sim-toast', role: 'status' }); d.textContent = t; h.querySelector('.sim').appendChild(d);
    clearTimeout(this._tt); this._tt = setTimeout(function () { d.remove(); }, 3200);
  };
  Sim.prototype.naviguer = function (chemin, comment) {
    var avant = this.cur.slice(); this.cur = chemin.slice(); this.choisi = null; this.fermerMenu(); this.rendre();
    this.signal({ type: 'naviguer', de: avant, vers: this.cur.slice(), comment: comment });
    var c = this.hote.querySelector('.sim-item') || this.hote.querySelector('.sim-contenu'); if (c) c.focus();
  };
  Sim.prototype.rendre = function () {
    var self = this, h = this.hote;
    h.innerHTML = '';
    var sel = function () { var d = self.noeud(self.cur); return self.choisi ? (d.e || []).filter(function (x) { return x.nom === self.choisi; })[0] : null; };
    var c = O.cadreW11({ p: 'sim', etiquette: ['ENTRAÎNEMENT · explorateur simplifié', 'Rien ne change sur ton ordinateur'], cur: this.cur,
      racines: this.racine.e.map(function (r) { return { nom: r.nom, icone: r.icone }; }),
      surAdresse: function (i) { self.naviguer(self.cur.slice(0, i + 1), 'adresse'); }, surParent: function () { self.naviguer(self.cur.slice(0, -1), 'parent'); },
      surVolet: function (n) { self.naviguer([n], 'volet'); }, recherche: null,
      commandes: [
        { id: 'nouveau', lbl: 'Nouveau', ic: 'nouveau', titre: 'Nouveau', fn: function (b) { self.menu([{ t: 'Dossier', ic: ico('dossier').replace('class="ico"', 'class="ico" style="width:1.2rem;height:1.2rem"'), f: function () { self.fermerMenu(); self.nouveau(); } }], b); } }, '|',
        { id: 'couper', ic: 'couper', titre: 'Couper (Ctrl+X)', fn: function () { var it = sel(); if (it) self.couper(it, 'couper'); } },
        { id: 'copier', ic: 'copier', titre: 'Copier (Ctrl+C)', fn: function () { var it = sel(); if (it) self.couper(it, 'copier'); } },
        { id: 'coller', ic: 'coller', titre: 'Coller (Ctrl+V)', fn: function () { self.coller(); } },
        { id: 'renommer', ic: 'renommer', titre: 'Renommer (F2)', fn: function () { var it = sel(); if (it) self.renommer(it.nom); } }
      ] });
    var sim = c.racine; sim.classList.add('sim');
    var cont = c.contenu; cont.setAttribute('tabindex', '0'); cont.setAttribute('role', 'group'); cont.setAttribute('aria-label', 'Contenu de ' + this.cur[this.cur.length - 1] + '. Clic droit ou Maj+F10 pour le menu.');
    var dossier = this.noeud(this.cur), items = (dossier.e || []).slice();
    items.sort(function (a, b) { return (a.type === b.type ? 0 : (a.type === 'dossier' ? -1 : 1)) || a.nom.localeCompare(b.nom, 'fr'); });
    if (!items.length) cont.appendChild(el('p', { class: 'sim-vide w11-vide' }, 'Ce dossier est vide. Clic droit ici pour créer un dossier.'));
    items.forEach(function (it) {
      var b = O.ligneW11(it.nom, it.type === 'dossier', 'sim-item' + (self.choisi === it.nom ? ' choisi' : '') + (self.presse && self.presse.op === 'couper' && self.presse.de.join('/') === self.cur.join('/') && self.presse.nom === it.nom ? ' coupe' : ''));
      b.addEventListener('click', function (e) { e.stopPropagation(); self.choisir(it.nom); });
      b.addEventListener('dblclick', function (e) { e.stopPropagation(); self.ouvrir(it); });
      b.addEventListener('keydown', function (e) {
        if (self.edition) return;
        if (e.key === 'Enter') { e.preventDefault(); self.ouvrir(it); }
        else if (e.key === 'F2') { e.preventDefault(); self.renommer(it.nom); }
        else if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) { e.preventDefault(); e.stopPropagation(); self.choisir(it.nom, true); self.menuItem(it, b); }
        else if (e.ctrlKey && (e.key === 'x' || e.key === 'X')) { e.preventDefault(); self.couper(it, 'couper'); }
        else if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) { e.preventDefault(); self.couper(it, 'copier'); }
        else if (e.ctrlKey && (e.key === 'v' || e.key === 'V')) { e.preventDefault(); self.coller(); }
      });
      b.addEventListener('focus', function () { if (!self.edition) { self.choisi = it.nom; $$('.sim-item', h).forEach(function (x) { x.classList.toggle('choisi', x === b); }); self.majCmd(); } });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); e.stopPropagation(); self.choisir(it.nom, true); self.menuItem(it, b, e); });
      b.dataset.nom = it.nom;
      cont.appendChild(b);
    });
    cont.addEventListener('click', function () { self.choisi = null; $$('.sim-item', h).forEach(function (x) { x.classList.remove('choisi'); }); self.fermerMenu(); self.majCmd(); });
    cont.addEventListener('contextmenu', function (e) { e.preventDefault(); self.menuFond(cont, e); });
    cont.addEventListener('keydown', function (e) {
      if (e.target !== cont) return;
      if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) { e.preventDefault(); self.menuFond(cont); }
      if (e.ctrlKey && e.shiftKey && (e.key === 'N' || e.key === 'n')) { e.preventDefault(); self.nouveau(); }
      if (e.ctrlKey && (e.key === 'v' || e.key === 'V')) { e.preventDefault(); self.coller(); }
    });
    c.pied.firstChild.textContent = items.length + ' élément' + (items.length > 1 ? 's' : '');
    var rz = el('button', { type: 'button', class: 'cle-prof', style: 'opacity:.8;font-size:.8rem' }, '↺ Recommencer l’entraînement');
    rz.addEventListener('click', function () { self.reset(); self.signal({ type: 'reset' }); });
    c.pied.appendChild(rz);
    h.appendChild(sim);
    this.majCmd();
  };
  Sim.prototype.majCmd = function () {
    var h = this.hote, aSel = !!this.choisi && !this.edition;
    $$('.w11-cmd-btn', h).forEach(function (b) { var id = b.dataset.cmd; if (id === 'couper' || id === 'copier' || id === 'renommer') b.disabled = !aSel; });
    var col = h.querySelector('[data-cmd="coller"]'); if (col) col.disabled = !this.presse;
  };
  Sim.prototype.choisir = function (nom, garde) { this.choisi = nom; $$('.sim-item', this.hote).forEach(function (x) { x.classList.toggle('choisi', x.dataset.nom === nom); }); if (!garde) this.fermerMenu(); this.majCmd(); };
  Sim.prototype.ouvrir = function (it) {
    this.fermerMenu();
    if (it.type === 'dossier') this.naviguer(this.cur.concat(it.nom), 'ouvrir');
    else { this.toast('« ' + it.nom + ' » s’ouvre. (Sur ton ordinateur, ton lecteur PDF s’ouvrirait.)'); this.signal({ type: 'ouvrir-fichier', nom: it.nom, chemin: this.cur.slice() }); }
  };
  Sim.prototype.fermerMenu = function () { var m = this.hote.querySelector('.sim-menu'); if (m) m.remove(); };
  Sim.prototype.menu = function (entrees, ancre, ev) {
    var self = this; this.fermerMenu();
    var simEl = this.hote.querySelector('.sim'), r = simEl.getBoundingClientRect();
    var m = el('div', { class: 'sim-menu', role: 'menu' });
    entrees.forEach(function (en) {
      if (en === '-') { m.appendChild(el('hr')); return; }
      if (en.rangee) {
        var rg = el('div', { class: 'sim-menu-rangee' });
        en.rangee.forEach(function (x) { var bb = el('button', { type: 'button', role: 'menuitem', title: x.t + (x.k ? ' (' + x.k + ')' : '') }, O.svgW11(x.ic) + '<span>' + esc(x.t) + '</span>'); if (x.off) bb.disabled = true; bb.addEventListener('click', function (e) { e.stopPropagation(); x.f(); }); rg.appendChild(bb); });
        m.appendChild(rg); return;
      }
      var b = el('button', { type: 'button', role: 'menuitem', class: en.sous ? 'sous' : '' }, (en.ic || '') + '<span>' + esc(en.t) + '</span>' + (en.k ? '<span class="k">' + esc(en.k) + '</span>' : ''));
      if (en.off) { b.disabled = true; b.style.opacity = .45; }
      b.addEventListener('click', function (e) { e.stopPropagation(); en.f(); });
      m.appendChild(b);
    });
    m.addEventListener('keydown', function (e) {
      var bs = $$('button:not(:disabled)', m), i = bs.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
      else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); self.fermerMenu(); (ancre || simEl).focus(); }
    });
    simEl.appendChild(m);
    var x, y;
    if (ev && ev.clientX) { x = ev.clientX - r.left; y = ev.clientY - r.top; }
    else { var a = (ancre || simEl).getBoundingClientRect(); x = a.left - r.left + 20; y = a.top - r.top + 30; }
    x = Math.max(4, Math.min(x, r.width - m.offsetWidth - 4)); y = Math.max(4, Math.min(y, r.height - m.offsetHeight - 4));
    m.style.left = x + 'px'; m.style.top = y + 'px';
    var p = m.querySelector('button:not(:disabled)'); if (p) p.focus();
    setTimeout(function () {
      document.addEventListener('mousedown', function f(e) { if (!m.isConnected) { document.removeEventListener('mousedown', f); return; } if (!m.contains(e.target)) { m.remove(); document.removeEventListener('mousedown', f); } });
    }, 0);
  };
  Sim.prototype.menuItem = function (it, ancre, ev) {
    var self = this;
    this.menu([
      { rangee: [
        { t: 'Couper', ic: 'couper', k: 'Ctrl+X', f: function () { self.fermerMenu(); self.couper(it, 'couper'); } },
        { t: 'Copier', ic: 'copier', k: 'Ctrl+C', f: function () { self.fermerMenu(); self.couper(it, 'copier'); } },
        { t: 'Renommer', ic: 'renommer', k: 'F2', f: function () { self.fermerMenu(); self.renommer(it.nom); } }] }, '-',
      { t: 'Ouvrir', k: 'Entrée', f: function () { self.ouvrir(it); } }
    ], ancre, ev);
  };
  Sim.prototype.menuFond = function (ancre, ev) {
    var self = this;
    this.menu([
      { rangee: [{ t: 'Coller', ic: 'coller', k: 'Ctrl+V', off: !this.presse, f: function () { self.fermerMenu(); self.coller(); } }] }, '-',
      { t: 'Nouveau', k: '›', f: function () {
        self.menu([{ t: 'Dossier', ic: ico('dossier').replace('class="ico"', 'class="ico" style="width:1.2rem;height:1.2rem"'), f: function () { self.fermerMenu(); self.nouveau(); } },
          { t: 'Document texte', off: true, f: function () {} }], ancre, ev);
      } }
    ], ancre, ev);
  };
  Sim.prototype.nomLibre = function (dossier, base) { var n = base, i = 2, noms = (dossier.e || []).map(function (x) { return x.nom; }); while (noms.indexOf(n) >= 0) { n = base + ' (' + i + ')'; i++; } return n; };
  Sim.prototype.nouveau = function () {
    var d = this.noeud(this.cur); d.e = d.e || [];
    var nom = this.nomLibre(d, 'Nouveau dossier');
    d.e.push({ nom: nom, type: 'dossier', e: [] });
    this.signal({ type: 'creer', nom: nom, chemin: this.cur.slice() });
    this.rendre(); this.renommer(nom, true);
  };
  Sim.prototype.renommer = function (nom, nouveau) {
    var self = this, d = this.noeud(this.cur), it = d.e.filter(function (x) { return x.nom === nom; })[0];
    var b = $$('.sim-item', this.hote).filter(function (x) { return x.dataset.nom === nom; })[0]; if (!b || !it) return;
    this.edition = nom;
    var span = b.querySelector('.nm'), inp = el('input', { type: 'text', 'aria-label': 'Nom du dossier' }); inp.value = nom;
    span.replaceWith(inp); inp.focus();
    var base = it.type === 'fichier' ? nom.lastIndexOf('.') : nom.length; inp.setSelectionRange(0, base > 0 ? base : nom.length);
    var fini = false;
    function valider(garder) {
      if (fini) return;
      var v = inp.value.trim();
      if (!garder && v && v !== nom) {
        if (/[\\\/:*?"<>|]/.test(v)) { self.toast('Un nom ne peut pas contenir \\ / : * ? " < > |'); inp.focus(); return; }
        if (d.e.some(function (x) { return x !== it && x.nom.toLowerCase() === v.toLowerCase(); })) { self.toast('« ' + v + ' » existe déjà ici. Ouvre-le plutôt que d’en créer un deuxième.'); inp.focus(); inp.select(); return; }
        it.nom = v;
      }
      fini = true; self.edition = null;
      self.signal({ type: 'renommer', ancien: nom, nom: it.nom, chemin: self.cur.slice(), nouveau: !!nouveau });
      self.choisi = it.nom; self.rendre();
      var nb = $$('.sim-item', self.hote).filter(function (x) { return x.dataset.nom === it.nom; })[0]; if (nb) nb.focus();
    }
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); valider(false); } if (e.key === 'Escape') { e.preventDefault(); valider(true); } });
    inp.addEventListener('blur', function () { setTimeout(function () { if (!fini && document.activeElement !== inp) valider(false); }, 0); });
    inp.addEventListener('click', function (e) { e.stopPropagation(); });
    inp.addEventListener('dblclick', function (e) { e.stopPropagation(); });
  };
  Sim.prototype.couper = function (it, op) {
    this.presse = { op: op, de: this.cur.slice(), nom: it.nom };
    this.rendre();
    var b = $$('.sim-item', this.hote).filter(function (x) { return x.dataset.nom === it.nom; })[0]; if (b) b.focus();
    this.toast(op === 'couper' ? '✂ « ' + it.nom + ' » est coupé. Va dans le bon dossier, puis Coller.' : '⧉ « ' + it.nom + ' » est copié.');
    this.signal({ type: op, nom: it.nom, chemin: this.cur.slice() });
  };
  Sim.prototype.coller = function () {
    var p = this.presse; if (!p) { this.toast('Rien à coller : coupe d’abord un élément.'); return; }
    var src = this.noeud(p.de), it = src && (src.e || []).filter(function (x) { return x.nom === p.nom; })[0];
    if (!it) { this.toast('Cet élément n’existe plus.'); this.presse = null; return; }
    var dest = this.noeud(this.cur); dest.e = dest.e || [];
    if (p.op === 'couper' && p.de.join('/') === this.cur.join('/')) { this.toast('Tu es dans le même dossier : rien ne bouge.'); return; }
    if (it.type === 'dossier' && this.cur.join('/').indexOf(p.de.concat(p.nom).join('/')) === 0) { this.toast('Impossible : un dossier ne peut pas aller dans lui-même.'); return; }
    var nom = it.nom;
    if (dest.e.some(function (x) { return x.nom === nom; })) {
      if (p.op === 'couper') { this.toast('« ' + nom + ' » existe déjà ici.'); return; }
      var pt = nom.lastIndexOf('.'); nom = pt > 0 ? nom.slice(0, pt) + ' - Copie' + nom.slice(pt) : nom + ' - Copie';
    }
    var copie = JSON.parse(JSON.stringify(it)); copie.nom = nom; dest.e.push(copie);
    if (p.op === 'couper') { src.e = src.e.filter(function (x) { return x !== it; }); this.presse = null; }
    this.choisi = nom; this.rendre();
    this.signal({ type: 'coller', op: p.op, nom: nom, de: p.de, vers: this.cur.slice() });
  };

  function fsSim(avecCours, telech) {
    var od = { nom: ECOLE, type: 'dossier', icone: 'nuage', e: [] };
    if (avecCours) od.e.push({ nom: 'COURS S1', type: 'dossier', e: ['Sciences', 'Français', 'Math', 'FHGES', 'Langues', 'FMTT', 'Numérique', 'Religion', 'ECA'].map(function (m) { return { nom: m, type: 'dossier', e: m === 'Sciences' ? ['Chimie', 'Biologie', 'Physique'].map(function (s) { return { nom: s, type: 'dossier', e: [] }; }) : [] }; }) });
    else od.e.push({ nom: 'Images', type: 'dossier', e: [{ nom: 'photo_volcan.jpg', type: 'fichier' }] }, { nom: 'Travaux', type: 'dossier', e: [] });
    return [od, { nom: 'Bureau', type: 'dossier', icone: 'bureau', e: [] }, { nom: 'Téléchargements', type: 'dossier', icone: 'telech', e: telech || [] }, { nom: 'Documents', type: 'dossier', icone: 'docs', e: [] }];
  }
  function Taches(ul, liste) { this.ul = ul; this.liste = liste; this.ok = liste.map(function () { return false; }); this.rendre(); }
  Taches.prototype.rendre = function () { var s = this; this.ul.innerHTML = ''; this.liste.forEach(function (t, i) { s.ul.appendChild(el('li', { class: s.ok[i] ? 'fait' : '' }, '<span>' + t + '</span>' + (s.ok[i] ? '<span class="etat-t">fait</span>' : ''))); }); };
  Taches.prototype.valider = function (i) { this.ok[i] = true; this.rendre(); return this.ok.every(Boolean); };
  Taches.prototype.raz = function () { this.ok = this.liste.map(function () { return false; }); this.rendre(); };

  /* ================= Les exercices ================= */
  // Niveau 1
  EXOS.push({ id: 'n1-tri', niv: 1, r: 'fichier', titre: 'Range chaque élément', consigne: 'Clique sur un élément, puis sur <b>Fichier</b> ou <b>Dossier</b>. Tu peux aussi le glisser.', rendre: function (box, api) {
    var IT = [['Les_etats_de_la_matiere.pdf', 'fichier', 'pdf'], ['Sciences', 'dossier', 'dossier'], ['photo_volcan.jpg', 'fichier', 'jpg'], ['Chapitre 2', 'dossier', 'dossier'], ['chapitre_2.docx', 'fichier', 'docx'], ['Math', 'dossier', 'dossier'], ['dictee_audio.mp3', 'fichier', 'mp3']];
    box.innerHTML = '<div class="tri"><div class="panneau"><h3>À ranger</h3><div class="cartes" aria-label="Éléments à ranger"></div></div><div class="bacs">' +
      '<div class="bac" data-bac="fichier"><button type="button" class="cible" data-bac="fichier">' + ico('pdf') + '<span>Fichier<small>un contenu : texte, image, son…</small></span></button><div class="cartes"></div></div>' +
      '<div class="bac" data-bac="dossier"><button type="button" class="cible" data-bac="dossier">' + ico('dossier') + '<span>Dossier<small>une boîte qui range</small></span></button><div class="cartes"></div></div></div></div>' +
      '<details class="aide"><summary>Je préfère le clavier <span class="etat"></span></summary><div class="dedans"><p><kbd>Tab</kbd> jusqu’à un élément, <kbd>Entrée</kbd>, puis <kbd>Tab</kbd> jusqu’à « Fichier » ou « Dossier » et <kbd>Entrée</kbd>.</p></div></details>';
    var pioche = box.querySelector('.cartes'), choisi = null, place = 0;
    var cartes = IT.map(function (it, i) {
      var c = el('button', { type: 'button', class: 'carte', draggable: 'true', 'aria-pressed': 'false', 'aria-label': it[0] + (it[1] === 'dossier' ? ', icône jaune' : '') }, ico(it[2]) + NOMF(it[0]));
      c.addEventListener('click', function () { if (c.classList.contains('place')) return; choisir(choisi === c ? null : c); });
      c.addEventListener('dragstart', function (e) { if (c.classList.contains('place')) { e.preventDefault(); return; } choisir(c); e.dataTransfer.setData('text/plain', i); });
      c.dataset.i = i; pioche.appendChild(c); return c;
    });
    function choisir(c) { cartes.forEach(function (y) { y.setAttribute('aria-pressed', y === c ? 'true' : 'false'); }); choisi = c; if (c) api.info('« ' + esc(IT[+c.dataset.i][0]) + ' » : fichier ou dossier ?'); }
    function poser(bac) {
      if (!choisi) { api.info('Choisis d’abord un élément dans « À ranger ».'); return; }
      var it = IT[+choisi.dataset.i], c = choisi;
      if (it[1] === bac) {
        c.classList.add('place'); c.draggable = false; c.setAttribute('aria-pressed', 'false'); c.setAttribute('aria-disabled', 'true');
        box.querySelector('.bac[data-bac="' + bac + '"] .cartes').appendChild(c); choisi = null; place++;
        if (place === IT.length) api.reussi('Un fichier contient quelque chose (texte, image, son). Un dossier range des fichiers et d’autres dossiers.');
        else { api.info('Bien rangé ! Au suivant.'); var s = cartes.filter(function (y) { return !y.classList.contains('place'); })[0]; if (s) s.focus(); }
      } else {
        c.classList.remove('secoue'); void c.offsetWidth; c.classList.add('secoue');
        api.erreur(it[0] === 'Chapitre 2' ? 'Ne te fie pas seulement au nom. Regarde bien son icône.' : 'Regarde la fin du nom et l’icône. Y a-t-il une extension, comme .pdf ou .jpg ?');
      }
    }
    $$('.bac', box).forEach(function (bac) {
      var n = bac.dataset.bac;
      bac.querySelector('button.cible').addEventListener('click', function () { poser(n); });
      bac.addEventListener('dragover', function (e) { e.preventDefault(); bac.classList.add('survol'); });
      bac.addEventListener('dragleave', function () { bac.classList.remove('survol'); });
      bac.addEventListener('drop', function (e) { e.preventDefault(); bac.classList.remove('survol'); poser(n); });
    });
  } });
  EXOS.push({ id: 'n1-piege', niv: 1, r: 'fichier', titre: 'L’icône peut tromper', consigne: 'Fichier ou dossier ? En cas de doute, <b>ouvre</b> l’élément et observe.', rendre: function (box, api) {
    var P = [
      { n: 'Archives', i: 'zip', t: 'fichier', ouvre: 'Type : « Dossier compressé (.zip) ». On le télécharge en un seul morceau.', ok: 'C’est un fichier .zip : un paquet qui emballe d’autres fichiers.' },
      { n: 'Chapitre 2', i: 'docx-sans', t: 'fichier', ouvre: 'Il s’ouvre dans Word et montre un texte.', ok: 'C’est un texte Word : Windows a caché « .docx ».' },
      { n: 'Photos', i: 'dossier-photo', t: 'dossier', ouvre: 'On voit 12 photos à l’intérieur.', ok: 'Un dossier qui range des photos : l’image sur l’icône n’est qu’un aperçu.' },
      { n: 'devoir', i: 'page', t: 'fichier', ouvre: 'Windows demande avec quelle application l’ouvrir.', ok: 'Un fichier d’un type inconnu reste un fichier.' }
    ];
    var res = {};
    box.innerHTML = '<div class="piege"></div>';
    P.forEach(function (p, i) {
      var l = el('div', { class: 'piege-ligne' }, '<span class="nom">' + ico(p.i) + esc(p.n) + '</span>'), fb = el('div', { class: 'retour fb', 'aria-live': 'polite' });
      [['Fichier', 'fichier'], ['Dossier', 'dossier']].forEach(function (c) {
        var b = el('button', { type: 'button', class: 'bouton second', 'aria-label': p.n + ' : ' + c[0] }, c[0]);
        b.addEventListener('click', function () {
          if (res[i]) return;
          if (c[1] === p.t) { res[i] = 1; l.classList.add('ok'); fb.className = 'retour ok fb'; fb.textContent = '✓ ' + p.ok; if (Object.keys(res).length === P.length) api.reussi('L’icône et le nom donnent des indices. En cas de doute, on ouvre l’élément ou on regarde la colonne « Type ».'); else api.efface(); }
          else { fb.className = 'retour ko fb'; fb.innerHTML = 'Pas encore. Clique sur « Ouvrir pour voir » et observe ce qu’il contient.'; api.erreur('L’icône seule ne suffit pas toujours.'); }
        });
        l.appendChild(b);
      });
      var o = el('button', { type: 'button', class: 'bouton', 'aria-label': 'Ouvrir ' + p.n + ' pour voir' }, 'Ouvrir pour voir');
      o.addEventListener('click', function () { if (!res[i]) { fb.className = 'retour info fb'; fb.textContent = p.ouvre; } });
      l.appendChild(o); l.appendChild(fb); box.firstChild.appendChild(l);
    });
  } });
  // Niveau 2
  EXOS.push({ id: 'n2-role', niv: 2, r: 'sous-dossier', titre: 'Le rôle de Sciences', consigne: 'Observe l’arborescence. Coche tout ce qui est vrai.', rendre: function (box, api) {
    box.innerHTML = '<div class="panneau" style="margin-bottom:.8rem;max-width:30rem">' + miniArbre({ n: 'COURS S1', e: [{ n: 'Sciences', e: [{ n: 'Chimie' }, { n: 'Biologie' }, { n: 'Physique' }] }, { n: 'Français' }, { n: 'Math' }] }) + '</div>';
    multi(box, { q: 'Sciences est…', ok: 'Sciences est à la fois sous-dossier de COURS S1, parent de ses 3 dossiers, et au même niveau que Français et Math.', aide: 'Pour chaque phrase : qui contient qui ?',
      c: [['un sous-dossier de COURS S1', 1], ['le dossier parent de Physique', 1], ['un sous-dossier de Chimie', 0], ['au même niveau que Français', 1]] }, api);
  } });
  EXOS.push({ id: 'n2-schema', niv: 2, r: 'arborescence', titre: 'Même niveau ou sous-dossier ?', consigne: 'Dans quel schéma <b>Biologie</b> est-il un <b>sous-dossier</b> de <b>Chimie</b> ?', rendre: function (box, api) {
    box.innerHTML = '<div class="arbres-ab"><button type="button" data-v="a"><b class="lt">Schéma A</b>' + miniArbre({ n: 'Sciences', e: [{ n: 'Chimie' }, { n: 'Biologie' }] }) + '</button><button type="button" data-v="b"><b class="lt">Schéma B</b>' + miniArbre({ n: 'Sciences', e: [{ n: 'Chimie', e: [{ n: 'Biologie' }] }] }) + '</button></div>';
    var fini = false;
    $$('.arbres-ab button', box).forEach(function (b) { b.addEventListener('click', function () {
      if (fini) return; $$('.arbres-ab button', box).forEach(function (y) { y.classList.remove('faux'); });
      if (b.dataset.v === 'b') { fini = true; b.classList.add('bon'); api.reussi('Dans B, Biologie est décalé sous Chimie : il est dedans. Dans A, ils sont alignés : même niveau, même parent.'); }
      else { b.classList.add('faux'); api.erreur('Regarde le décalage : un dossier placé <b>dans</b> un autre est décalé vers la droite, sous lui.'); }
    }); });
  } });
  // Niveau 3
  EXOS.push({ id: 'n3-compte', niv: 3, r: 'arborescence', titre: 'L’arborescence de Léa', consigne: 'Combien de dossiers sont <b>directement</b> dans COURS S1 ?', rendre: function (box, api) {
    box.innerHTML = '<div class="panneau" style="max-width:30rem;margin-bottom:.8rem">' + miniArbre({ n: 'COURS S1', e: [{ n: 'Sciences', e: [{ n: 'Chimie' }, { n: 'Physique' }] }, { n: 'Français' }, { n: 'Math' }, { n: 'Langues' }] }) + '</div><div class="rangee"><label for="cpt" class="sr">Nombre de dossiers</label><input id="cpt" class="saisie" inputmode="numeric" autocomplete="off" style="width:6rem"><button type="button" class="bouton">Vérifier ma réponse</button></div>';
    var inp = box.querySelector('input');
    function v() { var n = parseInt(inp.value, 10); if (n === 4) { inp.classList.add('bon'); api.reussi('4 dossiers : Sciences, Français, Math et Langues. Chimie et Physique sont un niveau plus bas, dans Sciences.'); } else { inp.classList.add('faux'); api.erreur(isNaN(n) ? 'Écris un nombre.' : 'Ne compte que les dossiers alignés juste sous COURS S1, pas ceux rangés plus bas.'); } }
    box.querySelector('.bouton').addEventListener('click', v); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') v(); });
  } });
  EXOS.push({ id: 'n3-ou', niv: 3, r: 'arborescence', titre: 'Où est passée ma fiche ?', consigne: 'Tu as rangé <code>Conjugaison.pdf</code> dans <b>Français</b>. Tu ouvres <b>Sciences</b> : elle n’y est pas.', rendre: function (box, api) {
    box.innerHTML = '<div class="panneau" style="margin-bottom:.6rem"><p class="illus">Contenu de : Sciences</p><div class="grille-items"><span class="it">' + ico('dossier') + 'Chimie</span><span class="it">' + ico('dossier') + 'Biologie</span><span class="it">' + ico('dossier') + 'Physique</span></div></div>';
    qcm(box, { q: 'Pourquoi ?', c: [['Elle a été supprimée', 0, 'Rien ne dit qu’elle a disparu. Pense à ce qu’un dossier montre quand on l’ouvre.'], ['Un dossier ne montre que ce qu’il contient : elle est rangée dans Français', 1, 'Chaque dossier a son propre contenu. Pour la voir, il faut ouvrir Français.'], ['Sciences cache les fichiers des autres matières', 0, 'Un dossier ne cache rien. Que montre-t-il exactement ?']] }, api);
  } });
  EXOS.push({ id: 'n3-niveau', niv: 3, r: 'arborescence', titre: 'Côte à côte', consigne: 'Dans COURS S1, il y a Sciences, Français, Math…', rendre: function (box, api) {
    qcm(box, { q: 'Français et Sciences sont…', c: [['Français est le parent de Sciences', 0, 'Pour être parent, Français devrait contenir Sciences. Est-ce le cas ?'], ['au même niveau : ils ont le même parent', 1, 'Tous les deux sont directement dans COURS S1.'], ['Sciences est rangé dans Français', 0, 'Ouvre Français dans ta tête : que contient-il ?']] }, api);
  } });
  // Niveau 4
  EXOS.push({ id: 'n4-dernier', niv: 4, r: 'chemin', titre: 'Lire un chemin', consigne: 'La barre d’adresse montre :<br><code>Prénom - Mon école › COURS S1 › Math</code>', rendre: function (box, api) {
    qcm(box, { q: 'Dans quel dossier es-tu ?', c: [['Prénom - Mon école', 0, 'C’est le début du chemin. Où le chemin s’arrête-t-il ?'], ['COURS S1', 0, 'Tu es passé par là. Où le chemin s’arrête-t-il ?'], ['Math', 1, 'Le dernier nom du chemin est le dossier ouvert.']] }, api);
  } });
  EXOS.push({ id: 'n4-ecrire', niv: 4, r: 'chemin', titre: 'Écris un chemin', consigne: '<code>Conjugaison.pdf</code> est rangée dans le dossier Français de COURS S1. Reconstruis son chemin.', rendre: function (box, api) {
    cheminJeu(box, { bon: [ECOLE, 'COURS S1', 'Français', 'Conjugaison.pdf'], choix: ['Sciences', 'Conjugaison.pdf', ECOLE, 'Français', 'Téléchargements', 'COURS S1', 'Physique'], ok: 'Trois dossiers traversés, puis le fichier à l’arrivée.' }, api);
  } });
  EXOS.push({ id: 'n4-suivre', niv: 4, r: 'chemin', titre: 'Suis le chemin', consigne: 'Ouvre ce fichier dans l’explorateur simulé :<br><code>Prénom - Mon école › COURS S1 › Math › Les_fractions.pdf</code>', rendre: function (box, api) {
    var d = el('div'); box.appendChild(d); var fini = false;
    new O.MiniExplo(d, { depart: ['Téléchargements'], recherche: false, surEvenement: function (ev) {
      if (ev.type !== 'ouvrir-fichier' || fini) return;
      if (ev.nom === 'Les_fractions.pdf') { fini = true; api.reussi('Tu as suivi le chemin dossier par dossier jusqu’au fichier.'); }
      else api.erreur('Tu as ouvert « ' + esc(ev.nom) + ' ». Relis le chemin : par quel emplacement commence-t-il ?');
    } });
  } });
  // Niveau 5
  EXOS.push({ id: 'n5-sim', niv: 5, r: 'explorateur', titre: 'Crée, ouvre, remonte', consigne: 'Pour créer un dossier : clic droit dans une zone vide → <b>Nouveau</b> → <b>Dossier</b>, tape le nom, puis <kbd>Entrée</kbd>.', rendre: function (box, api) {
    box.innerHTML = '<ul class="taches"></ul><div class="sim-h"></div><details class="aide" style="margin-top:.6rem"><summary>Au clavier et raccourcis <span class="etat"></span></summary><div class="dedans"><p>Clique dans la zone blanche, puis <kbd>Maj</kbd> + <kbd>F10</kbd> ouvre le menu. <kbd>Ctrl</kbd> + <kbd>Maj</kbd> + <kbd>N</kbd> crée un dossier. <kbd>F2</kbd> renomme. Le bouton <b>⊕ Nouveau</b> en haut marche aussi.</p></div></details>';
    var t = new Taches(box.querySelector('.taches'), ['Dans ton OneDrive <b>Prénom - Mon école</b> (à gauche), crée un nouveau dossier et nomme-le <span class="neon">Essai</span>.', 'Ouvre le dossier <span class="neon">Essai</span> (double-clic).', 'Remonte au dossier parent avec <kbd>↑</kbd>.']);
    var estEssai = function (n) { return String(n).trim().toLowerCase() === 'essai'; };
    new Sim(box.querySelector('.sim-h'), { fs: fsSim(false), depart: ['Bureau'], surEvenement: function (ev) {
      if (ev.type === 'reset') { t.raz(); api.efface(); return; }
      if (ev.type === 'renommer') {
        if (estEssai(ev.nom)) { if (ev.chemin.join('/') === ECOLE) { t.valider(0); api.info('Dossier créé au bon endroit ! Ouvre-le maintenant.'); } else api.erreur('Ton dossier est dans « ' + esc(ev.chemin[ev.chemin.length - 1]) + ' ». Il doit être <b>directement dans ton OneDrive</b> : clique d’abord sur <b>Prénom - Mon école</b>, à gauche, puis crée-le là.'); }
        else api.erreur('Ton dossier s’appelle « ' + esc(ev.nom) + ' ». Comment changer le nom d’un dossier ? (clic droit…)');
      }
      if (ev.type === 'naviguer') {
        if (t.ok[0] && estEssai(ev.vers[ev.vers.length - 1]) && ev.vers.join('/').toLowerCase() === (ECOLE + '/essai').toLowerCase()) { t.valider(1); api.info('Tu es dans Essai : regarde la barre d’adresse. Remonte maintenant.'); }
        else if (t.ok[1] && estEssai(ev.de[ev.de.length - 1]) && ev.vers.join('/') === ECOLE) {
          if (ev.comment === 'parent') { if (t.valider(2)) api.reussi('Tu sais créer un dossier, l’ouvrir et remonter au dossier parent.'); }
          else api.info('Ça marche aussi ! Mais essaie avec la flèche ↑ : retourne dans Essai, puis ↑.');
        }
      }
    } });
  } });
  EXOS.push({ id: 'n5-parent', niv: 5, r: 'explorateur', titre: 'Remonter sans tout fermer', consigne: 'Tu es dans <b>Physique</b>. Tu veux aller dans <b>Sciences</b>.', rendre: function (box, api) {
    qcm(box, { q: 'Tu cliques sur…', c: [['le ✕ en haut à droite', 0, 'Le ✕ ferme toute la fenêtre. Quel bouton remonte d’un niveau ?'], ['la flèche ↑', 1, '↑ remonte au dossier parent de Physique : Sciences.'], ['Téléchargements, à gauche', 0, 'C’est un autre emplacement. Quel est le parent de Physique ?']] }, api);
  } });
  EXOS.push({ id: 'n5-drive', niv: 5, r: 'local', titre: 'Un mot piège', consigne: 'Ton ami dit : « Range ça dans le drive ».', rendre: function (box, api) {
    qcm(box, { q: '« Drive », c’est…', c: [['un autre nom de l’explorateur', 0, 'L’explorateur est l’outil de Windows. Un « drive » garde les fichiers où ?'], ['le disque dur de l’ordinateur', 0, 'OneDrive et Google Drive gardent les fichiers ailleurs que sur ton disque. Où ?'], ['un service de stockage en ligne, comme OneDrive', 1, 'OneDrive et Google Drive gardent tes fichiers sur des serveurs. À l’école : OneDrive.']] }, api);
  } });
  // Niveau 6
  EXOS.push({ id: 'n6-sim', niv: 6, r: 'copier', titre: 'Range la fiche', consigne: 'Déplace la fiche de Téléchargements vers <b>Physique</b>. Clic droit → <b>Couper</b>, puis clic droit dans le bon dossier → <b>Coller</b>.', rendre: function (box, api) {
    var FICHE = 'Les_etats_de_la_matiere.pdf', PHY = [ECOLE, 'COURS S1', 'Sciences', 'Physique'];
    box.innerHTML = '<div class="sim-h"></div><details class="aide" style="margin-top:.6rem"><summary>Où sont Couper et Coller dans Windows 11 ? <span class="etat"></span></summary><div class="dedans"><p>Ce sont des <b>icônes</b> : en haut du menu du clic droit, et dans la barre sous le chemin. <b>Couper</b> = les ciseaux, <b>Coller</b> = le presse-papiers. Au clavier : <kbd>Ctrl</kbd> + <kbd>X</kbd>, puis <kbd>Ctrl</kbd> + <kbd>V</kbd>.</p></div></details>';
    new Sim(box.querySelector('.sim-h'), { fs: fsSim(true, [{ nom: FICHE, type: 'fichier' }, { nom: 'photo_vacances.jpg', type: 'fichier' }]), depart: ['Téléchargements'], surEvenement: function (ev) {
      if (ev.type === 'reset') { api.efface(); return; }
      if (ev.type === 'couper' && ev.nom === FICHE) api.info('Coupée ! Va maintenant dans le bon dossier.');
      if (ev.type === 'copier' && ev.nom === FICHE) api.erreur('Tu as choisi <b>Copier</b>. Que resterait-il dans Téléchargements ?');
      if (ev.type === 'coller' && ev.nom.indexOf('Les_etats') === 0) {
        if (ev.vers.join('/') === PHY.join('/')) { if (ev.op === 'couper') api.reussi('La fiche est dans Physique et n’est plus dans Téléchargements.'); else api.erreur('Elle est dans Physique… mais aussi encore dans Téléchargements. Recommence (↺ en bas) avec l’autre commande.'); }
        else api.erreur('La fiche est dans « ' + esc(ev.vers[ev.vers.length - 1]) + ' ». Est-ce le dossier demandé ? Coupe-la à nouveau.');
      }
    } });
  } });
  EXOS.push({ id: 'n6-situations', niv: 6, r: 'copier', titre: 'Copier ou déplacer ?', consigne: 'Choisis selon ce que tu veux obtenir.', rendre: function (box, api) {
    var ok = 0;
    function un() { ok++; if (ok === 2) api.reussi('Copier : on garde l’original ET un double. Déplacer : on change d’endroit.'); else api.info('Bien ! Et la deuxième situation ?'); }
    qcm(box, { q: '1. Tu veux donner ton exposé à un ami sur une clé USB, et garder le tien.', ok: un, c: [['Je le déplace', 0, 'Après ça, te resterait-il un exposé sur ton ordinateur ?'], ['Je le copie', 1, '']] }, api);
    qcm(box, { q: '2. Ta fiche traîne dans Téléchargements. Tu veux qu’elle soit seulement dans Physique.', ok: un, c: [['Je la copie', 0, 'Combien de fiches aurais-tu ensuite ? Et où ?'], ['Je la déplace', 1, '']] }, api);
  } });
  EXOS.push({ id: 'n6-telech', niv: 6, r: 'copier', titre: 'Télécharger, est-ce ranger ?', consigne: 'Tu cliques sur « Télécharger » pour récupérer une fiche.', rendre: function (box, api) {
    qcm(box, { q: 'Ta fiche est-elle rangée dans le bon dossier ?', c: [['Oui, c’est automatique', 0, 'Où le navigateur enregistre-t-il souvent les fichiers ?'], ['Pas encore : je dois la déplacer au bon endroit', 1, 'Elle attend dans Téléchargements : il faut ensuite la déplacer.']] }, api);
  } });
  // Niveau 7
  EXOS.push({ id: 'n7-nuage', niv: 7, r: 'local', titre: 'Le petit nuage', consigne: 'Dans l’explorateur, tu vois <code>Exposé_volcans.pptx</code> avec un petit nuage ' + ico('od-nuage').replace('class="ico"', 'style="width:1.3em;height:1.3em;vertical-align:middle"') + '.', rendre: function (box, api) {
    qcm(box, { q: 'Son contenu est…', c: [['sur le disque de l’ordinateur', 0, 'Que signifie le nuage dans OneDrive ?'], ['seulement sur le serveur de OneDrive', 1, 'Le nuage veut dire « disponible en ligne » : l’explorateur montre le nom, le contenu est sur le serveur.'], ['dans le ciel, quelque part', 0, 'Le cloud n’est pas dans le ciel. Où sont vraiment les fichiers en ligne ?']] }, api);
  } });
  EXOS.push({ id: 'n7-horsligne', niv: 7, r: 'synchro', titre: 'Sans Internet', consigne: 'Internet est coupé. Coche les fichiers que tu peux ouvrir.', rendre: function (box, api) {
    multi(box, { q: 'Je peux ouvrir…', ok: 'Seul le fichier avec le nuage est uniquement sur le serveur. Les autres ont leur contenu sur l’ordinateur.', aide: 'Pour chaque fichier : son contenu est-il sur l’ordinateur ?',
      c: [[NOMF('Horaire_S1.pdf') + ' · nuage', 0, ico('od-nuage')], [NOMF('Les_etats_de_la_matiere.pdf') + ' · coche verte', 1, ico('od-coche')], [NOMF('Exposé_volcans.docx') + ' · pastille verte pleine', 1, ico('od-plein')], [NOMF('photo_vacances.jpg') + ' · sur le Bureau', 1, ico('bureau')]] }, api);
  } });
  EXOS.push({ id: 'n7-attente', niv: 7, r: 'synchro', titre: 'Modifier sans Internet', consigne: 'Ta fiche est dans OneDrive. Tu la modifies, mais Internet est coupé.', rendre: function (box, api) {
    qcm(box, { q: 'Que se passe-t-il ?', c: [['La modification est perdue', 0, 'Elle est bien enregistrée quelque part. Où ?'], ['Le serveur a déjà la nouvelle version', 0, 'Sans Internet, quelque chose peut-il partir vers le serveur ?'], ['Elle attend sur l’ordinateur, puis part quand Internet revient', 1, 'Les changements restent en attente, puis la synchronisation les envoie.']] }, api);
  } });
  EXOS.push({ id: 'n7-suppr', niv: 7, r: 'synchro', titre: 'Supprimer pour faire de la place ?', consigne: 'Ton exposé est dans OneDrive. Tu le supprimes de l’ordinateur. Le soir, tu ouvres OneDrive en ligne chez toi.', rendre: function (box, api) {
    qcm(box, { q: 'Ton exposé…', c: [['est toujours là, en ligne', 0, 'La synchronisation envoie les changements. Une suppression est-elle un changement ?'], ['a disparu aussi en ligne', 1, 'La suppression est synchronisée : il est dans la corbeille en ligne. Pour gagner de la place sans le perdre : « Libérer de l’espace ».'], ['est revenu sur l’ordinateur', 0, 'Pourquoi reviendrait-il ? Pense à ce que fait la synchronisation.']] }, api);
  } });
  EXOS.push({ id: 'n7-reparation', niv: 7, r: 'local', titre: 'L’ordinateur en réparation', consigne: 'Ta fiche est dans <b>Téléchargements</b>. Ton ordinateur part en réparation. Tu en empruntes un autre et tu te connectes.', rendre: function (box, api) {
    qcm(box, { q: 'Ta fiche…', c: [['est dans Téléchargements de l’autre ordinateur', 0, 'Chaque ordinateur a-t-il le même dossier Téléchargements ?'], ['est passée toute seule dans OneDrive', 0, 'Un fichier va-t-il dans OneDrive sans que tu l’y ranges ?'], ['est restée sur l’ordinateur en réparation', 1, 'Téléchargements est local. Rangée dans OneDrive, tu l’aurais retrouvée avec ton compte.']] }, api);
  } });

  /* ================= Accueil ================= */
  function rendreAccueil(sec) {
    sec.innerHTML = '<p class="eyebrow">Formation numérique · 1re secondaire</p><h1>Mes cours <span class="neon">bien rangés</span></h1>' +
      '<p class="grand">Je réussis chaque niveau pour débloquer le suivant. À la fin, <b>je crée mes vrais dossiers de cours</b>.</p>' +
      '<ul class="niveaux-liste"></ul><div class="rangee"><button type="button" class="bouton neon" id="btn-go"></button></div>' +
      '<p style="margin-top:1rem"><a class="revoir" href="comprendre.html?depuis=exercices">📘 Pas encore vu la théorie ? J’apprends d’abord</a></p>' +
      '<p class="discret">Pas de chrono, pas de points. Ta progression reste sur cet ordinateur.</p>';
    var ul = sec.querySelector('.niveaux-liste');
    function carte(num, titre, sous, ok, ouvert, cls, cible, rejouer) {
      var li = el('li'), b = el('button', { type: 'button', class: 'carte-niv ' + (cls || '') + (ok ? ' ok' : '') + (ouvert ? '' : ' verrou') });
      b.innerHTML = '<span class="num-niv" aria-hidden="true">' + (ouvert ? num : '🔒') + '</span><b>' + esc(titre) + '</b><small>' + (ok ? '✓ Réussi' : (ouvert ? sous : '🔒 ' + sous)) + '</small>';
      b.setAttribute('aria-label', titre + ' : ' + (ok ? 'réussi' : (ouvert ? sous : 'verrouillé. ' + sous)));
      if (!ouvert) b.setAttribute('aria-disabled', 'true');
      b.addEventListener('click', function () { aller(cible); });
      li.appendChild(b);
      if (ok && rejouer) { var r = el('button', { type: 'button', class: 'rejouer' }, 'Rejouer le niveau'); r.addEventListener('click', function () { aller(rejouer); }); li.appendChild(r); }
      ul.appendChild(li);
    }
    for (var n = 1; n <= 7; n++) {
      var l = exosDu(n), faits = l.filter(function (y) { return etat.ok[y.id]; }).length, suiv = l.filter(function (y) { return !etat.ok[y.id]; })[0];
      carte(n, NIVEAUX[n].t, niveauOuvert(n) ? (faits ? faits + '/' + l.length + ' exercices' : l.length + ' exercices') : 'Réussis le niveau ' + (n - 1), niveauReussi(n), niveauOuvert(n), '', suiv ? suiv.id : l[0].id, l[0].id);
    }
    carte('🏁', 'Mission finale', accessible('finale') ? 'Crée tes vrais dossiers' : 'Réussis le niveau 7', !!etat.finale.fait, accessible('finale'), 'finale', 'finale');
    carte('★', 'Bonus : deux vraies fiches', accessible('bonus') ? 'Facultatif' : 'Termine la mission finale', !!etat.bonus.fait, accessible('bonus'), 'bonus', 'bonus');
    var p = premierAFaire(), go = sec.querySelector('#btn-go');
    go.textContent = Object.keys(etat.ok).length ? 'Continuer →' : 'Commencer le niveau 1 →';
    go.addEventListener('click', function () { aller(p === 'accueil' ? EXOS[0].id : p); });
  }

  /* ================= Mission finale (dans le vrai explorateur) ================= */
  var MATIERES = ['Sciences', 'Français', 'Math', 'FHGES', 'Langues', 'FMTT', 'Numérique', 'Religion', 'ECA'];
  var INDICES = [
    'Ouvre l’explorateur (le dossier jaune en bas de l’écran), puis clique à gauche sur ton OneDrive : le nuage bleu avec <b>ton prénom - Mon école</b>.',
    'Pour créer un dossier : clic droit dans une zone vide → <b>Nouveau</b> → <b>Dossier</b>. Tape le nom, puis <kbd>Entrée</kbd>.',
    'Crée d’abord <code>COURS S1</code>. <b>Double-clique</b> dessus pour entrer dedans <b>avant</b> de créer les matières.',
    'Avant chaque création, regarde la <b>barre d’adresse</b> : dans quel dossier es-tu ?',
    'Pour remonter d’un niveau sans fermer la fenêtre : la flèche <kbd>↑</kbd>. Clavier belge : <kbd>é</kbd> sur la touche 2, <kbd>ç</kbd> sur la touche 9.'
  ];
  var CONTROLE = ['COURS S1 est dans ton OneDrive <b>Prénom - Mon école</b> (pas sur le Bureau, ni dans Téléchargements).', 'Les <b>9 matières</b> sont directement dans COURS S1.', '<b>Chimie, Biologie, Physique</b> sont dans Sciences.', 'Les noms sont <b>exactement</b> ceux de la solution, accents compris.', 'Aucun « Nouveau dossier » ni doublon comme « Math (2) ».'];
  function rendreFinale(sec) {
    var F = etat.finale;
    sec.innerHTML = '<span class="lieu reel">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>Sur ton ordinateur : à toi de jouer</span>' +
      '<h2>Mission finale : crée tes dossiers de cours</h2>' +
      '<div class="consigne-finale"><p>Dans ton OneDrive <b>Prénom - Mon école</b> (avec ton prénom), crée un dossier <code>COURS S1</code>.</p><p>Dedans, un dossier par matière : <span class="matieres-txt">' + MATIERES.join(', ') + '</span>.</p><p style="margin:0">Dans Sciences : <span class="matieres-txt">Chimie, Biologie, Physique</span>.</p></div>' +
      '<p class="discret" style="margin-top:.6rem">Ce n’est plus une simulation : tu travailles dans ton vrai explorateur. L’application ne peut pas voir tes dossiers.</p>' +
      '<details class="aide"><summary>Avant de commencer <span class="etat"></span></summary><div class="dedans"><ul>' +
      '<li>Pour revenir ici : clique sur ton navigateur dans la barre des tâches. Côte à côte : <kbd>⊞ Windows</kbd> + <kbd>←</kbd>.</li>' +
      '<li><b>Pas de dossier « ton prénom - Mon école »</b> avec un nuage bleu, ou un message « Se connecter » ? Appelle ton professeur. Ne crée rien ailleurs en attendant.</li>' +
      '<li><b>Des dossiers existent déjà ?</b> Réutilise-les et complète-les. Ne crée pas de doublon, ne supprime rien.</li></ul></div></details>' +
      '<div class="indices-liste" aria-live="polite"></div>' +
      '<div class="rangee"><button type="button" class="bouton second" id="btn-indice">💡 J’ai besoin d’un indice</button><button type="button" class="bouton neon" id="btn-comparer">J’ai terminé : comparer avec la solution</button></div>' +
      '<div class="solution" hidden></div>';
    var li = sec.querySelector('.indices-liste'), bi = sec.querySelector('#btn-indice');
    function indices() { li.innerHTML = INDICES.slice(0, F.indices).map(function (t, i) { return '<p><b>Indice ' + (i + 1) + ' :</b> ' + t + '</p>'; }).join(''); bi.disabled = F.indices >= INDICES.length; bi.textContent = F.indices >= INDICES.length ? 'Plus d’indice : lève la main' : (F.indices ? '💡 Encore un indice' : '💡 J’ai besoin d’un indice'); }
    bi.addEventListener('click', function () { F.indices = Math.min(INDICES.length, F.indices + 1); sauver(); indices(); });
    indices();
    var sol = sec.querySelector('.solution');
    function solution() {
      sol.hidden = false; sec.querySelector('#btn-comparer').hidden = true;
      sol.innerHTML = '<h3>La solution</h3><div class="panneau" style="max-width:32rem">' + miniArbre({ n: ECOLE, e: [{ n: 'COURS S1', e: MATIERES.map(function (m) { return m === 'Sciences' ? { n: m, e: [{ n: 'Chimie' }, { n: 'Biologie' }, { n: 'Physique' }] } : { n: m }; }) }] }).replace(ico('dossier') + NOMF(ECOLE), ico('nuage') + NOMF(ECOLE)) + '</div>' +
        '<div class="verif"><h3>Compare et corrige</h3><ul>' + CONTROLE.map(function (c, i) { return '<li><label><input type="checkbox" data-i="' + i + '"' + (F.coches[i] ? ' checked' : '') + '><span>' + c + '</span></label></li>'; }).join('') + '</ul>' +
        '<button type="button" class="bouton valider">J’ai comparé et corrigé mes dossiers</button><p class="note">C’est toi qui déclares : l’application ne voit pas tes dossiers.</p></div>' +
        '<div class="aides" data-oups></div><div class="fin-finale" aria-live="polite"></div>';
      sol.querySelector('[data-oups]').appendChild($('#tpl-oups').content.cloneNode(true));
      var v = sol.querySelector('.valider');
      function maj() { var tous = $$('input[type=checkbox]', sol).every(function (c) { return c.checked; }); v.disabled = !tous; v.classList.toggle('fait', !!F.fait); v.textContent = F.fait ? '✓ Déclaré' : 'J’ai comparé et corrigé mes dossiers'; finTexte(); }
      function finTexte() { sol.querySelector('.fin-finale').innerHTML = F.fait ? '<div class="idee" style="background:var(--surface);color:var(--encre)"><span class="ampoule">Dernière étape</span><div><p><b>Montre ton OneDrive à ton professeur.</b> C’est lui qui valide ton organisation.</p><p><span class="etiquette-declare">Déclaré par toi</span> Ensuite, tu peux faire le bonus : ranger deux vraies fiches.</p></div></div>' : ''; }
      $$('input[type=checkbox]', sol).forEach(function (c) { c.addEventListener('change', function () { F.coches[c.dataset.i] = c.checked ? 1 : 0; if (!c.checked) F.fait = 0; sauver(); maj(); majNav(); majProgression(); }); });
      v.addEventListener('click', function () { F.fait = 1; sauver(); maj(); majNav(); majProgression(); var s = $('#suiv'); if (!s.disabled) s.focus(); });
      maj();
    }
    sec.querySelector('#btn-comparer').addEventListener('click', function () { F.compare = 1; sauver(); solution(); sol.querySelector('h3').setAttribute('tabindex', '-1'); sol.querySelector('h3').focus(); });
    if (F.compare) solution();
  }

  /* ================= Bonus réel ================= */
  function rendreBonus(sec) {
    var B = etat.bonus;
    var CHOIX = ['Téléchargements', 'COURS S1 › Sciences › Chimie', 'COURS S1 › Sciences › Biologie', 'COURS S1 › Sciences › Physique', 'COURS S1 › Français', 'COURS S1 › Math', 'COURS S1 › FMTT'];
    function sel(id) { return '<select class="selecteur-dossier" id="' + id + '"><option value="">— choisis —</option>' + CHOIX.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select>'; }
    function dl(f, taille) { return '<div class="dl" style="margin-bottom:.5rem">' + ico('pdf') + '<span style="flex:1;min-width:10rem"><b>' + NOMF(f) + '</b><span class="discret">1 page · ' + taille + '</span></span><a class="bouton neon" href="fichiers/' + f + '" download="' + f + '">Télécharger</a></div>'; }
    sec.innerHTML = '<span class="lieu reel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>Sur ton ordinateur : à toi de jouer</span>' +
      '<h2>Bonus : range deux vraies fiches</h2><p class="objectif">Télécharge-les, ouvre-les, puis range chacune dans le bon dossier de COURS S1, avec Couper / Coller.</p>' +
      dl('Les_etats_de_la_matiere.pdf', '56 Ko') + dl('Mesurer_un_angle.pdf', '57 Ko') +
      '<details class="aide"><summary>Où est arrivé mon fichier ? <span class="etat"></span></summary><div class="dedans"><ul><li>Souvent dans <b>Téléchargements</b>.</li><li>Une fenêtre demande où l’enregistrer ? Choisis Téléchargements, puis range-le après.</li><li>La fiche s’ouvre dans le navigateur ? Clique sur la flèche ↓ en haut de la fiche.</li></ul></div></details>' +
      '<div class="panneau" style="margin-top:.8rem"><h3>Je vérifie mes réponses</h3><p class="discret">L’application vérifie tes réponses, pas tes dossiers.</p>' +
      '<p><label for="b1">Où as-tu rangé <b>' + NOMF('Les_etats_de_la_matiere.pdf') + '</b> ?</label><br>' + sel('b1') + '</p>' +
      '<p><label for="b2">Où as-tu rangé <b>' + NOMF('Mesurer_un_angle.pdf') + '</b> ?</label><br>' + sel('b2') + '</p>' +
      '<p><label for="b3">Dans la fiche de physique : comment s’appelle le passage de l’état solide à l’état liquide ?</label><br><input id="b3" class="saisie" autocomplete="off" style="width:14rem"></p>' +
      '<button type="button" class="bouton" id="b-ok">Vérifier mes réponses</button><div class="retour" aria-live="polite"></div></div>';
    var ret = sec.querySelector('.retour');
    function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, ''); }
    sec.querySelector('#b-ok').addEventListener('click', function () {
      var a = $('#b1').value, b = $('#b2').value, c = norm($('#b3').value), pb = [];
      if (a !== 'COURS S1 › Sciences › Physique') pb.push(a === '' ? 'Choisis un dossier pour la fiche de physique.' : 'La fiche sur la matière : de quelle science parle-t-elle ? Relis son titre en haut.');
      if (b !== 'COURS S1 › Math') pb.push(b === '' ? 'Choisis un dossier pour la fiche sur les angles.' : 'Les angles et le rapporteur : quelle matière ?');
      if (c !== 'fusion' && c !== 'lafusion') pb.push('Ouvre la fiche de physique et regarde le schéma des changements d’état.');
      if (!pb.length) { B.fait = 1; sauver(); ret.className = 'retour ok'; ret.innerHTML = '★ Bonus réussi !<span class="pourquoi">Tu as su décider seul où ranger chaque fiche. Vérifie qu’elles ne sont plus dans Téléchargements.</span>'; majProgression(); majNav(); }
      else { ret.className = 'retour ko'; ret.innerHTML = 'Pas encore.<span class="pourquoi">' + esc(pb[0]) + '</span><span class="aide-ciblee">' + lienNotion('copier') + '</span>'; }
    });
    if (B.fait) { ret.className = 'retour ok'; ret.textContent = '★ Bonus déjà réussi.'; }
  }

  /* ================= Bilan ================= */
  function rendreBilan(sec) {
    var h = '<p class="eyebrow">Je m’entraîne · Bilan</p><h2>Où j’en suis</h2><ul class="bilan">';
    for (var n = 1; n <= 7; n++) h += '<li>' + (niveauReussi(n) ? '<span class="pastille-etat verifie">Vérifié</span>' : '<span class="pastille-etat afaire">À faire</span>') + '<span class="txt">Niveau ' + n + ' · ' + esc(NIVEAUX[n].t) + '</span></li>';
    h += '<li>' + (etat.finale.fait ? '<span class="pastille-etat declare">Déclaré par toi</span>' : '<span class="pastille-etat afaire">À faire</span>') + '<span class="txt">Mission finale : mes vrais dossiers de cours</span></li>';
    h += '<li>' + (etat.bonus.fait ? '<span class="pastille-etat verifie">Vérifié</span>' : '<span class="pastille-etat afaire">Facultatif</span>') + '<span class="txt">Bonus : deux vraies fiches rangées</span></li></ul>';
    h += '<p class="discret"><b>Vérifié</b> = l’application a contrôlé tes réponses. <b>Déclaré par toi</b> = fait sur ton ordinateur : ton professeur vérifie.</p>';
    h += '<div class="verif" style="border-color:var(--violet-texte)"><h3>Montre ton OneDrive à ton professeur</h3><ul class="plan-mini"><li><i>1</i>COURS S1 est dans mon OneDrive (Prénom - Mon école).</li><li><i>2</i>Les 9 matières sont dedans, au même niveau.</li><li><i>3</i>Chimie, Biologie, Physique sont dans Sciences.</li><li><i>4</i>Je sais expliquer le chemin d’un fichier.</li></ul></div>';
    h += '<div class="rangee" style="margin-top:1rem"><a class="bouton second" href="comprendre.html?depuis=exercices">📘 Revoir les notions</a><a class="bouton second" href="../index.html#informations-donnees">Retour aux ressources OCTET</a></div>';
    sec.innerHTML = h;
  }

  /* ================= Migration de l’ancienne version (v1) ================= */
  if (!etat.migre) {
    try {
      var v1 = JSON.parse(localStorage.getItem(CLE_V1) || 'null');
      if (v1 && v1.fait) {
        var M = { tri: 'n1-tri', 'sim:creer': 'n5-sim', 'sim:deplacer': 'n6-sim', 'qcm:parent': 'n5-parent', 'qcm:q3': 'n4-dernier', 'qcm:q4': 'n5-drive', 'qcm:q5': 'n6-telech', 'qcm:cas1': 'n7-reparation', 'qcm:cas4': 'n7-suppr' };
        for (var c in M) if (v1.fait[c]) etat.ok[M[c]] = 1;
        if (v1.fait['v:arbo'] && v1.fait['v:cours']) { etat.finale.compare = 1; etat.finale.fait = 1; CONTROLE.forEach(function (x, i) { etat.finale.coches[i] = 1; }); }
        if (v1.reglages && !Object.keys(etat.reglages).length) etat.reglages = v1.reglages;
      }
    } catch (e) {}
    etat.migre = 1;
  }
  for (var nv = 1; nv <= 7; nv++) if (exosDu(nv).every(function (y) { return etat.ok[y.id]; })) etat.reussi[nv] = 1;
  sauver();

  /* ================= Réglages, mode prof, démarrage ================= */
  O.reglages(etat.reglages, sauver);
  $('#btn-raz').addEventListener('click', function () { $('#dlg-reglages').close(); $('#dlg-raz').showModal(); });
  $('#raz-oui').addEventListener('click', function () { try { localStorage.setItem(CLE, JSON.stringify({ reglages: etat.reglages, migre: 1 })); } catch (e) {} location.href = location.pathname; });
  var clics = 0, tClic;
  $('#cle-prof').addEventListener('click', function () { clics++; clearTimeout(tClic); tClic = setTimeout(function () { clics = 0; }, 2000); if (clics >= 5) { clics = 0; $('#msg-prof').textContent = prof ? 'Mode prof actif. Le code le désactive.' : ''; $('#dlg-prof').showModal(); $('#code-prof').focus(); } });
  function okProf() {
    var code = String.fromCharCode.apply(null, [80, 82, 79, 70, 50, 53, 53]);
    if ($('#code-prof').value.trim().toUpperCase() === code) { prof = !prof; try { localStorage.setItem(CLE_PROF, prof ? '1' : '0'); } catch (e) {} $('#badge-prof').hidden = !prof; $('#dlg-prof').close(); $('#code-prof').value = ''; aller(etat.pos); }
    else { $('#msg-prof').className = 'retour ko'; $('#msg-prof').textContent = 'Code incorrect.'; }
  }
  $('#ok-prof').addEventListener('click', okProf);
  $('#code-prof').addEventListener('keydown', function (e) { if (e.key === 'Enter') okProf(); });
  $('#badge-prof').hidden = !prof;
  var h0 = location.hash.slice(1);
  aller(h0 || etat.pos || 'accueil', !!h0);
})();
