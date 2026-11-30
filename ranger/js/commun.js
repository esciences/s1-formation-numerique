/* OCTET · socle commun aux deux volets (J’apprends / Je m’entraîne)
   Icônes dessinées, noms de fichiers à extension insécable, système de fichiers fictif, mini-explorateur. */
(function () {
  'use strict';
  var ECOLE = 'OneDrive - Mon école';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var a in attrs) { if (a === 'class') e.className = attrs[a]; else e.setAttribute(a, attrs[a]); } if (html !== undefined) e.innerHTML = html; return e; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function reduit() { return document.documentElement.dataset.anim === 'non' || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }

  /* Nom de fichier : coupures permises après _ et -, extension (.mp3, .pdf…) jamais coupée */
  function nom(n) {
    var m = String(n).match(/^(.+?)(\.[A-Za-z0-9]{1,5})$/);
    var base = m ? m[1] : String(n), ext = m ? m[2] : '';
    return '<span class="nf">' + esc(base).replace(/([_\-])/g, '$1<wbr>') + (ext ? '<span class="ext">' + esc(ext) + '</span>' : '') + '</span>';
  }

  var FICH = { pdf: ['#D93025', 'PDF'], jpg: ['#15803D', 'JPG'], docx: ['#1D6FD8', 'DOC'], mp3: ['#7C3AED', 'MP3'], pptx: ['#C2410C', 'PPT'], txt: ['#5E5670', 'TXT'] };
  var DOS = '<path d="M3 9a2 2 0 0 1 2-2h11l4 4h15a2 2 0 0 1 2 2v3H3z" fill="var(--dossier-fonce)"/><path d="M3 14h34v18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="var(--dossier)"/>';
  var PAGE = '<path d="M9 3h16l8 8v24a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#fff" stroke="#8A8199" stroke-width="1.6"/><path d="M25 3v8h8" fill="#E9E5F1" stroke="#8A8199" stroke-width="1.6" stroke-linejoin="round"/>';
  function ico(t) {
    var s = '<svg class="ico" viewBox="0 0 40 40" aria-hidden="true" focusable="false">';
    if (t === 'dossier') return s + DOS + '</svg>';
    if (t === 'zip') return s + DOS + '<rect x="17" y="14" width="6" height="20" fill="#5E5670"/><path d="M17 16h3M20 19h3M17 22h3M20 25h3M17 28h3" stroke="#fff" stroke-width="1.6"/></svg>';
    if (t === 'dossier-photo') return s + '<path d="M3 9a2 2 0 0 1 2-2h11l4 4h15a2 2 0 0 1 2 2v3H3z" fill="var(--dossier-fonce)"/><rect x="9" y="10" width="20" height="14" rx="1" fill="#fff" stroke="#8A8199"/><path d="M10 22l6-6 4 4 3-3 5 5z" fill="#15803D"/><path d="M3 18h34v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="var(--dossier)"/></svg>';
    if (t === 'page') return s + PAGE + '</svg>';
    if (t === 'docx-sans') return s + PAGE + '<rect x="4" y="18" width="16" height="14" rx="2" fill="#1D6FD8"/><text x="12" y="29" text-anchor="middle" font-size="11" font-weight="700" font-family="Arial" fill="#fff">W</text></svg>';
    if (FICH[t]) return s + PAGE + '<rect x="4" y="20" width="24" height="11" rx="2" fill="' + FICH[t][0] + '"/><text x="16" y="28.6" text-anchor="middle" font-size="8" font-weight="700" font-family="Arial" fill="#fff">' + FICH[t][1] + '</text></svg>';
    if (t === 'nuage') return s + '<path d="M11 31a8 8 0 0 1-1-16 11 11 0 0 1 21 2 7 7 0 0 1 0 14z" fill="var(--bleu)"/></svg>';
    if (t === 'nuage-gris') return s + '<path d="M11 31a8 8 0 0 1-1-16 11 11 0 0 1 21 2 7 7 0 0 1 0 14z" fill="#8A8199"/></svg>';
    if (t === 'bureau' || t === 'ordi' || t === 'pc') return s + '<rect x="5" y="7" width="30" height="20" rx="2" fill="var(--bleu-clair)" stroke="var(--encre)" stroke-width="2.4"/><path d="M14 33h12M20 27v6" stroke="var(--encre)" stroke-width="2.4"/></svg>';
    if (t === 'telech') return s + '<path d="M20 5v18M12 16l8 8 8-8" fill="none" stroke="var(--bon)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 26v6h26v-6" fill="none" stroke="var(--bon)" stroke-width="3.2" stroke-linecap="round"/></svg>';
    if (t === 'maison') return s + '<path d="M6 19L20 7l14 12v14H24v-9h-8v9H6z" fill="none" stroke="var(--encre)" stroke-width="2.6" stroke-linejoin="round"/></svg>';
    if (t === 'docs') return s + '<path d="M10 4h14l7 7v24H10z" fill="var(--surface)" stroke="var(--encre)" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 18h12M14 23h12M14 28h8" stroke="var(--encre)" stroke-width="2"/></svg>';
    if (t === 'cible') return s + '<circle cx="20" cy="17" r="7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 37s-12-10-12-20a12 12 0 0 1 24 0c0 10-12 20-12 20z" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
    if (t === 'serveur') return s + '<rect x="7" y="4" width="26" height="9" rx="2" fill="var(--violet-clair)" stroke="var(--encre)" stroke-width="2.2"/><rect x="7" y="15.5" width="26" height="9" rx="2" fill="var(--violet-clair)" stroke="var(--encre)" stroke-width="2.2"/><rect x="7" y="27" width="26" height="9" rx="2" fill="var(--violet-clair)" stroke="var(--encre)" stroke-width="2.2"/><circle cx="12" cy="8.5" r="1.6" fill="#15803D"/><circle cx="12" cy="20" r="1.6" fill="#15803D"/><circle cx="12" cy="31.5" r="1.6" fill="#15803D"/><path d="M18 8.5h11M18 20h11M18 31.5h11" stroke="var(--encre)" stroke-width="1.6"/></svg>';
    if (t === 'od-nuage') return s + '<path d="M11 30a8 8 0 0 1-1-16 11 11 0 0 1 21 2 7 7 0 0 1 0 14z" fill="none" stroke="var(--bleu)" stroke-width="3"/></svg>';
    if (t === 'od-coche') return s + '<circle cx="20" cy="20" r="15" fill="var(--surface)" stroke="#15803D" stroke-width="3"/><path d="M13 20l5 5 9-10" fill="none" stroke="#15803D" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (t === 'od-plein') return s + '<circle cx="20" cy="20" r="16" fill="#15803D"/><path d="M13 20l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (t === 'od-synchro') return s + '<path d="M31 15a12 12 0 0 0-21-3M9 25a12 12 0 0 0 21 3" fill="none" stroke="var(--bleu)" stroke-width="3.2" stroke-linecap="round"/><path d="M10 5v7h7M30 35v-7h-7" fill="none" stroke="var(--bleu)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (t === 'od-erreur') return s + '<circle cx="20" cy="20" r="16" fill="#B3261E"/><path d="M14 14l12 12M26 14L14 26" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>';
    if (t === 'od-suppr') return s + '<path d="M10 12h20l-2 22H12z" fill="none" stroke="var(--faux)" stroke-width="2.8" stroke-linejoin="round"/><path d="M7 12h26M16 12V7h8v5" fill="none" stroke="var(--faux)" stroke-width="2.8" stroke-linecap="round"/></svg>';
    return s + '</svg>';
  }
  function icoNom(n, type) { if (type === 'dossier') return ico('dossier'); var x = (String(n).split('.').pop() || '').toLowerCase(); return ico(FICH[x] && /\./.test(n) ? x : 'page'); }
  function icoNoeud(n) { return n.f ? icoNom(n.n) : ico(n.t || 'dossier'); }

  /* Système de fichiers fictif (petite partie de COURS S1) */
  function fsBase() {
    return [
      { n: ECOLE, t: 'nuage', e: [{ n: 'COURS S1', e: [
        { n: 'Sciences', e: [{ n: 'Chimie', e: [] }, { n: 'Biologie', e: [{ n: 'La_cellule.pdf', f: 1 }] }, { n: 'Physique', e: [{ n: 'Les_etats_de_la_matiere.pdf', f: 1 }] }] },
        { n: 'Français', e: [{ n: 'Conjugaison.pdf', f: 1 }] },
        { n: 'Math', e: [{ n: 'Les_fractions.pdf', f: 1 }] }] }] },
      { n: 'Téléchargements', t: 'telech', e: [{ n: 'photo_labo.jpg', f: 1 }, { n: 'horaire_S1.pdf', f: 1 }] },
      { n: 'Bureau', t: 'bureau', e: [] }
    ];
  }
  function trouver(racines, chemin) { var liste = racines, n = null; for (var i = 0; i < chemin.length; i++) { n = (liste || []).filter(function (x) { return x.n === chemin[i]; })[0]; if (!n) return null; liste = n.e; } return n; }

  /* Mini-explorateur (simulation : emplacements, chemin, ↑, ouvrir, recherche) */
  function MiniExplo(hote, cfg) { this.h = hote; this.cfg = cfg; this.fs = fsBase(); this.cur = cfg.depart.slice(); this.recherche = ''; this.vise = null; this.rendre(); }
  MiniExplo.prototype.signal = function (ev) { if (this.cfg.surEvenement) this.cfg.surEvenement(ev, this); };
  MiniExplo.prototype.aller = function (ch, comment) { var avant = this.cur.slice(); this.cur = ch.slice(); this.recherche = ''; this.rendre(); this.signal({ type: 'naviguer', de: avant, vers: this.cur.slice(), comment: comment }); var p = this.h.querySelector('.it') || this.h.querySelector('.mx-contenu'); if (p && comment !== 'adresse') p.focus(); };
  MiniExplo.prototype.rendre = function () {
    var self = this, h = this.h; h.innerHTML = '';
    var mx = el('div', { class: 'mx' });
    mx.appendChild(el('div', { class: 'sim-etiquette' }, '<span>SIMULATION · explorateur simplifié</span><span>Ce ne sont pas tes vrais fichiers</span>'));
    var barre = el('div', { class: 'mx-barre' });
    var up = el('button', { type: 'button', class: 'parent', title: 'Dossier parent', 'aria-label': 'Remonter au dossier parent' }, '↑'); up.disabled = this.cur.length <= 1;
    up.addEventListener('click', function () { self.aller(self.cur.slice(0, -1), 'parent'); });
    barre.appendChild(up);
    var adr = el('div', { class: 'mx-adr', role: 'navigation', 'aria-label': 'Chemin (barre d’adresse)' });
    this.cur.forEach(function (n, i) {
      if (i) adr.appendChild(el('span', { class: 'chev', 'aria-hidden': 'true' }, '›'));
      var b = el('button', { type: 'button' }, nom(n)); if (i === self.cur.length - 1) b.setAttribute('aria-current', 'location');
      b.addEventListener('click', function () { if (i < self.cur.length - 1) self.aller(self.cur.slice(0, i + 1), 'adresse'); });
      adr.appendChild(b);
    });
    barre.appendChild(adr);
    if (this.cfg.recherche) {
      var rz = el('label', { class: 'mx-rech' }); var inp = el('input', { type: 'search', placeholder: '🔍 Rechercher', 'aria-label': 'Rechercher dans ' + this.cur[this.cur.length - 1] });
      inp.value = this.recherche;
      inp.addEventListener('input', function () { self.recherche = inp.value; self.rendreContenu(); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); var p = self.h.querySelector('.mx-resultats button'); if (p) p.focus(); } });
      rz.appendChild(inp); barre.appendChild(rz);
    }
    mx.appendChild(barre);
    var corps = el('div', { class: 'mx-corps' }), nav = el('div', { class: 'mx-nav', role: 'group', 'aria-label': 'Emplacements' });
    this.fs.forEach(function (r) { var b = el('button', { type: 'button', class: self.cur[0] === r.n ? 'actif' : '' }, ico(r.t) + '<span>' + nom(r.n) + '</span>'); b.addEventListener('click', function () { self.aller([r.n], 'volet'); }); nav.appendChild(b); });
    corps.appendChild(nav);
    this.zc = el('div', { class: 'mx-contenu' }); corps.appendChild(this.zc);
    mx.appendChild(corps);
    this.pied = el('div', { class: 'mx-pied' }, '<span></span><span>Ouvrir : double-clic ou Entrée</span>'); mx.appendChild(this.pied);
    h.appendChild(mx);
    this.rendreContenu();
  };
  MiniExplo.prototype.rendreContenu = function () {
    var self = this, z = this.zc; z.innerHTML = '';
    var q = this.recherche.trim().toLowerCase();
    if (q) {
      var res = [];
      (function parcours(n, ch) { (n.e || []).forEach(function (x) { var c = ch.concat(x.n); if (x.n.toLowerCase().indexOf(q) >= 0) res.push({ n: x, ch: c }); if (x.e) parcours(x, c); }); })(trouver(this.fs, this.cur), this.cur);
      var box = el('div', { class: 'mx-resultats', role: 'list', 'aria-label': 'Résultats de recherche' });
      if (!res.length) box.appendChild(el('p', { class: 'discret' }, 'Aucun résultat dans « ' + esc(this.cur[this.cur.length - 1]) + ' » et ses sous-dossiers.'));
      res.forEach(function (r) {
        var b = el('button', { type: 'button', role: 'listitem' }, icoNoeud(r.n) + '<span>' + nom(r.n.n) + '<small>Dans : ' + r.ch.slice(0, -1).map(nom).join(' › ') + '</small></span>');
        b.addEventListener('click', function () { self.vise = r.n.n; self.signal({ type: 'resultat', nom: r.n.n }); self.aller(r.ch.slice(0, -1), 'recherche'); });
        box.appendChild(b);
      });
      z.appendChild(box); this.pied.firstChild.textContent = res.length + ' résultat(s)';
      this.signal({ type: 'recherche', q: q, n: res.length });
      return;
    }
    var n = trouver(this.fs, this.cur), items = n.e || [];
    var g = el('div', { class: 'grille-items', role: 'group', 'aria-label': 'Contenu de ' + n.n });
    if (!items.length) g.appendChild(el('p', { class: 'discret' }, 'Ce dossier est vide.'));
    items.forEach(function (x) {
      var b = el('button', { type: 'button', class: 'it' + (x.f ? ' fichier' : '') }, icoNoeud(x) + nom(x.n)); b.setAttribute('aria-label', x.n + (x.f ? ', fichier' : ', dossier'));
      function ouvrir() { if (x.f) { self.pied.firstChild.textContent = '« ' + x.n + ' » s’ouvre (simulation).'; self.signal({ type: 'ouvrir-fichier', nom: x.n, chemin: self.cur.slice() }); } else self.aller(self.cur.concat(x.n), 'ouvrir'); }
      b.addEventListener('dblclick', ouvrir);
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ouvrir(); } });
      b.addEventListener('click', function (e) { if (e.detail === 0) return; $$('.it', g).forEach(function (o) { o.classList.remove('choisi'); }); b.classList.add('choisi'); self.pied.firstChild.textContent = '« ' + x.n + ' » sélectionné. Double-clic pour ouvrir.'; });
      if (self.vise === x.n) { b.classList.add('suivant'); if (!reduit()) b.classList.add('flash'); }
      g.appendChild(b);
    });
    z.appendChild(g);
    this.pied.firstChild.textContent = items.length + ' élément(s)';
    this.vise = null;
  };

  /* Réglages de confort (taille du texte, thème, animations) */
  function reglages(R, sauver) {
    function appliquer() { var d = document.documentElement; if (R.texte && R.texte !== 'normal') d.dataset.texte = R.texte; else delete d.dataset.texte; if (R.theme && R.theme !== 'auto') d.dataset.theme = R.theme; else delete d.dataset.theme; if (R.anim === 'non') d.dataset.anim = 'non'; else delete d.dataset.anim; }
    var dlg = $('#dlg-reglages');
    [['texte', 'normal'], ['theme', 'auto'], ['anim', 'oui']].forEach(function (p) { $$('input[name="' + p[0] + '"]', dlg).forEach(function (r) { r.checked = (R[p[0]] || p[1]) === r.value; r.addEventListener('change', function () { R[p[0]] = r.value; sauver(); appliquer(); }); }); });
    $('#btn-reglages').addEventListener('click', function () { dlg.showModal(); });
    $$('dialog [data-fermer]').forEach(function (b) { b.addEventListener('click', function () { b.closest('dialog').close(); }); });
    appliquer();
  }

  window.OCTET = { ECOLE: ECOLE, $: $, $$: $$, el: el, esc: esc, nom: nom, ico: ico, icoNom: icoNom, icoNoeud: icoNoeud, fsBase: fsBase, trouver: trouver, MiniExplo: MiniExplo, reduit: reduit, reglages: reglages };
})();
