/*
 * U14-Turnier der TS Hohenems vom 28.11.2026 – fertiges Archiv (nur Anzeige, kein Server):
 *
 *   <div id="tsh-turnier"></div>
 *   <script src="https://royalprobe.github.io/tsh-volleyball/u14-turnier/tsh-turnier.js" defer></script>
 *
 * Endstand, Tabelle und Spielplan mit allen Ergebnissen aus ergebnisse.json (letzter Stand des Turnierservers).
 * Abgespeckt aus turnier/public/tsh-turnier.js: ohne Anmeldung, Eintragen, Drucken und Live-Aktualisierung.
 */
(function () {
  'use strict';
  var skript = document.currentScript;
  var BASIS = skript ? skript.src.replace(/[^/]*(\?.*)?$/, '') : './';
  var TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var MONATE = ['Jänner', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  var CSS = [
    ':host{all:initial;display:block;font-family:inherit;color:#1e293b;--blau:#002266;--blau-2:#0b3f8f;--akzent:#6592a7;--hell:#eef3f9;--flaeche:#f1f5f9;--rand:#e1e7ef;--grau:#64748b;--grau-2:#94a3b8;--gruen:#16803c;--rot:#c81e1e;--gold:#d4a017;--r:14px}',
    '*{box-sizing:border-box}',
    '.w{container-type:inline-size;display:flex;flex-direction:column;gap:22px;font-size:15px;line-height:1.5}',
    'button,input{font:inherit;color:inherit}button{background:none;border:0;padding:0;cursor:pointer}',
    'a{color:inherit}',
    '.schatten{box-shadow:0 1px 2px rgba(0,34,102,.06),0 6px 16px rgba(0,34,102,.06)}',
    // Kopf
    '.hero{position:relative;overflow:hidden;display:grid;grid-template-columns:1fr;gap:24px;align-items:center;padding:32px 34px;border-radius:calc(var(--r) + 6px);color:#fff;background:radial-gradient(120% 140% at 0% 0%,#123f8c 0%,var(--blau) 55%,#00133d 100%)}',
    // altes Vereinslogo (Ball mit Flammen) in Blautönen, schimmert rechts durch
    '.zeichen{position:absolute;right:-10px;top:50%;width:330px;aspect-ratio:1;transform:translateY(-50%);background:var(--zeichen) center/contain no-repeat;opacity:.16;pointer-events:none}',
    '.h-links{position:relative;display:flex;flex-direction:column;gap:12px;min-width:0}',
    '.heim{align-self:flex-start;display:inline-flex;align-items:center;gap:4px;margin:-8px 0 2px -4px;padding:4px 10px 4px 6px;border-radius:999px;font-size:.8em;font-weight:700;color:rgba(255,255,255,.8);text-decoration:none}',
    '.heim:hover{background:rgba(255,255,255,.1);color:#fff}.heim svg{width:16px;height:16px}',
    '.logo{display:block;width:min(100%,360px);aspect-ratio:640/115;background:#fff;-webkit-mask:var(--logo) left center/contain no-repeat;mask:var(--logo) left center/contain no-repeat}',
    '.h-titel{font-size:2.2em;font-weight:800;line-height:1.05;letter-spacing:-.01em}',
    '.h-info{display:flex;flex-wrap:wrap;gap:6px}',
    '.chip{padding:3px 11px;border-radius:999px;background:rgba(255,255,255,.13);font-size:.8em;font-weight:700}',
    '.jetzt{position:relative;z-index:1;display:flex;flex-direction:column;gap:8px;padding:16px 18px;border-radius:var(--r);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)}',
    '.jetzt .t{font-size:.72em;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.7)}',
    '.jetzt .z{font-size:1.4em;font-weight:800;line-height:1.1}',
    '.jetzt ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px;font-size:.86em}',
    '.jetzt li{display:grid;grid-template-columns:3.6em 1fr auto;gap:8px;align-items:baseline}',
    '.jetzt li small{color:rgba(255,255,255,.6);font-weight:700}',
    '.jetzt li b{font-weight:800}',
    // Abschnitte
    '.abschnitt{display:flex;flex-direction:column;gap:14px;padding:26px 28px 28px;border-radius:calc(var(--r) + 6px);background:var(--flaeche);scroll-margin-top:90px}',
    '.a-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px}',
    '.a-kopf .t{font-size:1.75em;font-weight:800;line-height:1.1;color:var(--blau)}',
    // Mein Team: eigene Auswahlliste statt <select>
    '.wahl{position:relative}',
    '.wahl-knopf{display:inline-flex;align-items:center;gap:8px;padding:8px 14px 8px 12px;border-radius:999px;border:1px solid var(--rand);background:#fff;color:var(--blau);font-weight:700;font-size:.92em;box-shadow:0 1px 2px rgba(0,34,102,.06)}',
    '.wahl-knopf:hover{border-color:#b9c7da}.wahl-knopf svg{width:16px;height:16px;flex:none}',
    '.wahl-knopf.gewaehlt{background:var(--blau);border-color:var(--blau);color:#fff}',
    '.wahl-knopf .pfeil{width:14px;height:14px;opacity:.7;transition:transform .15s}.wahl.offen .pfeil{transform:rotate(180deg)}',
    '.wahl-liste{display:none;position:absolute;right:0;top:calc(100% + 6px);z-index:20;width:250px;max-height:min(430px,70vh);overflow:auto;padding:6px;border-radius:14px;background:#fff;border:1px solid var(--rand);box-shadow:0 14px 36px rgba(0,34,102,.2)}',
    '.wahl.offen .wahl-liste{display:block}',
    '.wahl-gruppe{padding:10px 10px 4px;font-size:.68em;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--grau-2)}',
    '.wahl-liste button{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:9px 10px;border-radius:9px;font-size:.92em;font-weight:600;color:#1e293b;text-align:left}',
    '.wahl-liste button:hover{background:var(--hell)}',
    '.wahl-liste button.an{background:#e3ecfa;color:var(--blau);font-weight:800}.wahl-liste button.an::after{content:"\\2713";font-weight:800}',
    '.wahl-liste .alle{color:var(--grau)}',
    // Spielplan
    '.runden{display:flex;flex-direction:column;gap:10px}',
    '.runde{display:grid;grid-template-columns:5.2em 1fr;gap:10px;align-items:stretch}',
    '.r-zeit{display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:12px;background:#fff;color:var(--blau);font-weight:800;line-height:1.15}',
    '.r-zeit small{font-size:.7em;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--grau-2)}',
    '.runde.aktiv .r-zeit{background:var(--blau);color:#fff}.runde.aktiv .r-zeit small{color:rgba(255,255,255,.7)}',
    '.felder{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-flow:row dense;gap:10px}.felder .f1{grid-column:1}.felder .f2{grid-column:2}.felder .f3{grid-column:3}',
    '.spiel{position:relative;display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;background:#fff;text-align:left;border:2px solid transparent;min-width:0}',
    // „Mein Team“: eigene Spiele blau gefüllt, Schiri-Einsätze nur blau umrandet, alles andere tritt zurück
    '.spiel.spielt{background:#dbe7f8;border-color:var(--blau)}',
    '.spiel.pfeift{background:#fff;border-color:var(--blau)}',
    '.spiel.pfeift .s-schiri{color:var(--blau);font-weight:800}',
    '.spiel.anders{opacity:.45}',
    '.s-team .ich{color:var(--blau);font-weight:800}',
    '.marke{align-self:flex-start;margin-top:2px;padding:1px 8px;border-radius:999px;font-size:.66em;font-weight:800;letter-spacing:.06em;text-transform:uppercase}',
    '.spielt .marke{background:var(--blau);color:#fff}.pfeift .marke{background:#fff;color:var(--blau);box-shadow:inset 0 0 0 1.5px var(--blau)}',
    '.legende{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.8em;color:var(--grau)}.legende i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}',
    '.s-kopf{display:flex;justify-content:space-between;gap:6px;font-size:.68em;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--grau-2)}',
    '.s-kopf .ph{color:var(--akzent)}',
    '.s-team{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:600;line-height:1.25}',
    '.s-team span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.s-team b{font-size:1.1em;font-variant-numeric:tabular-nums}',
    '.s-team.sieger,.s-team.verlierer{margin:0 -6px;padding:2px 6px;border-radius:7px;align-items:center}',
    '.s-team.sieger{color:var(--blau);font-weight:800;background:#e3ecfa}',
    '.s-team.sieger b{background:var(--blau);color:#fff;border-radius:6px;padding:1px 8px;min-width:1.9em;text-align:center}',
    '.s-team.verlierer{color:#8a94a6;font-weight:500}.s-team.verlierer b{padding:1px 8px;min-width:1.9em;text-align:center;font-weight:600}',
    '.s-team .offen{color:var(--grau-2);font-weight:500;font-style:italic;padding-right:.25em}',
    '.s-schiri{margin-top:2px;font-size:.72em;color:var(--grau)}',
    // Tabellen
    '.gruppen{display:grid;grid-template-columns:1fr 1fr;gap:12px}.gruppen.eine{grid-template-columns:minmax(0,640px)}',
    '.runde.pause.voll .p-text{grid-column:1/-1;justify-content:center;text-align:center}.runde.pause .r-zeit{background:transparent;color:var(--grau)}.runde.pause .r-zeit small{color:var(--grau-2)}',
    '.p-text{display:flex;align-items:center;padding:12px 16px;border-radius:12px;border:2px dashed #cfd8e3;color:var(--grau);font-weight:700}',
    '.kachel{min-width:0;padding:16px 18px;background:#fff;border-radius:var(--r)}',
    '.k-kopf{display:flex;justify-content:space-between;gap:10px;margin:0 0 8px;padding-bottom:8px;border-bottom:1px solid var(--rand);font-size:.74em;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--blau)}',
    '.k-kopf span{color:var(--grau-2);letter-spacing:.04em}',
    'table{width:100%;border-collapse:collapse;font-size:.9em;font-variant-numeric:tabular-nums}',
    'th{padding:4px 6px;text-align:right;font-size:.72em;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--grau-2)}',
    'td{padding:7px 6px;text-align:right;border-top:1px solid var(--rand)}',
    '.tm{text-align:left;width:100%;font-weight:600}td.pl{color:var(--grau-2)}td.pk{font-weight:800}',
    'tr.mein td{background:var(--hell)}tr.mein .tm{color:var(--blau);font-weight:800}',
    'tbody tr[data-team],.end li[data-team]{cursor:pointer}tbody tr[data-team]:hover .tm{color:var(--blau);text-decoration:underline;text-underline-offset:3px}.end li.mein{box-shadow:inset 0 0 0 2px var(--blau)}',
    // Endstand
    '.end{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}',
    '.end li{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;background:#fff;font-weight:700}',
    '.end li b{flex:none;width:2.2em;height:2.2em;display:grid;place-items:center;border-radius:50%;background:var(--hell);color:var(--blau);font-weight:800}',
    '.end li.p1 b{background:var(--gold);color:#fff}.end li.p2 b{background:#9ca3af;color:#fff}.end li.p3 b{background:#b0703a;color:#fff}',
    '.s-saetze{font-size:.74em;color:var(--grau);font-variant-numeric:tabular-nums}',
    '@container (max-width:860px){.hero{grid-template-columns:1fr;padding:26px 22px}.felder{grid-template-columns:1fr}.felder .spiel,.felder .laeuft{grid-column:auto}.runde{grid-template-columns:4.4em 1fr}.end{grid-template-columns:1fr 1fr}}',
    '@container (max-width:640px){.gruppen{grid-template-columns:1fr}}',
    '@container (max-width:540px){.wahl-liste{left:0;right:auto}.seg{display:grid;grid-template-columns:1fr 1fr;align-self:stretch}.seg button{padding:7px 10px}.w{font-size:14px;gap:16px}.abschnitt{padding:20px 14px}.h-titel{font-size:1.8em}.zeichen{width:220px;right:-60px}.end{grid-template-columns:1fr}.runde{grid-template-columns:1fr}.r-zeit{flex-direction:row;gap:8px;justify-content:flex-start;padding:6px 12px;background:transparent}.runde.aktiv .r-zeit{background:var(--blau)}}'
  ].join('\n');

  var host, wurzel, daten = null, mein = '', wahlOffen = false;
  try { mein = localStorage.getItem('tsh-turnier-team') || ''; } catch (e) {}

  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function name(id) { return id ? (daten.teams[id] || id) : ''; }
  function runden() { var r = []; daten.spiele.forEach(function (s) { if (r.indexOf(s.runde) < 0) r.push(s.runde); }); return r.sort(function (a, b) { return a - b; }); }
  function zeichnen() {
    if (!daten) return;
    var d = new Date(daten.datum + 'T12:00:00');
    var datum = TAGE[d.getDay()] + ', ' + d.getDate() + '. ' + MONATE[d.getMonth()] + ' ' + d.getFullYear();
    var ids = Object.keys(daten.teams), gruppen = Object.keys(daten.tabellen).sort();
    var eintrag = function (id) { return '<button type="button" role="option" data-team="' + h(id) + '"' + (id === mein ? ' class="an" aria-selected="true"' : '') + '>' + h(name(id)) + '</button>'; };
    var sortiert = function (l) { return l.sort(function (a, b) { return name(a).localeCompare(name(b), 'de'); }); };
    var teamWahl = '<div class="wahl' + (wahlOffen ? ' offen' : '') + '"><button type="button" class="wahl-knopf' + (mein ? ' gewaehlt' : '') + '" data-wahl aria-haspopup="listbox" aria-expanded="' + wahlOffen + '">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>'
      + h(mein ? name(mein) : 'Mein Team')
      + '<svg class="pfeil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>'
      + '<div class="wahl-liste" role="listbox" aria-label="Mein Team hervorheben"><button type="button" role="option" class="alle' + (mein ? '' : ' an') + '" data-team="">Alle Teams</button>'
      + (gruppen.length > 1
        ? gruppen.map(function (g) { return '<div class="wahl-gruppe">Gruppe ' + h(g) + '</div>' + sortiert(ids.filter(function (id) { return id.charAt(0) === g; })).map(eintrag).join(''); }).join('')
        : sortiert(ids).map(eintrag).join(''))
      + '</div></div>';
    var html = '<div class="w">'
      + '<header class="hero"><span class="zeichen" aria-hidden="true"></span><div class="h-links">'
      + (daten.zurueck ? '<a class="heim" href="' + h(daten.zurueck.link) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>' + h(daten.zurueck.text) + '</a>' : '')
      + '<span class="logo" role="img" aria-label="Turnerschaft Hohenems Volleyball"></span>'
      + '<div class="h-titel">' + h(daten.name) + '</div>'
      + '<div class="h-info"><span class="chip">' + h(datum) + '</span><span class="chip">' + h(daten.zeitraum || daten.beginn.replace(/^0/, '') + '–' + daten.ende + ' Uhr') + '</span>'
      + (daten.ort ? '<span class="chip">' + h(daten.ort) + '</span>' : '') + '<span class="chip">' + h(daten.modus) + '</span></div></div>'
      + '</header>'
      + (daten.endstand.length ? endstandHtml() : '')
      + '<section class="abschnitt"><div class="a-kopf"><div class="t">' + (Object.keys(daten.tabellen).length > 1 ? 'Gruppen' : 'Tabelle') + '</div></div>'
      + '<div class="gruppen' + (Object.keys(daten.tabellen).length > 1 ? '' : ' eine') + '">' + Object.keys(daten.tabellen).sort().map(tabelleHtml).join('') + '</div>'
      + '<p style="margin:0;font-size:.78em;color:var(--grau)">' + h(daten.erklaerung || 'Reihung: Siege, direkter Vergleich, Ballpunkt-Differenz. Danach Überkreuz: 5. gegen 6., 3. gegen 4., 1. gegen 2. der anderen Gruppe.') + '</p></section>'
      + '<section class="abschnitt"><div class="a-kopf"><div class="t">Spielplan</div>' + teamWahl + '</div>'
      + '<div class="runden">'
      + runden().map(function (r) {
        return rundeHtml(r) + (daten.pause && r === daten.pause.nach
          ? (daten.pause.text   // eigener Text (z. B. „Vorrunde beendet“): ohne Uhrzeit
            ? '<div class="runde pause voll"><div class="p-text">' + h(daten.pause.text) + '</div></div>'
            : '<div class="runde pause"><div class="r-zeit">' + h(daten.pause.von) + '<small>Uhr</small></div><div class="p-text">Mittagspause bis ' + h(daten.pause.bis) + ' Uhr</div></div>') : '');
      }).join('') + '</div></section>'
      + '</div>';
    wurzel.querySelector('.inhalt').innerHTML = html;
  }

  function rundeHtml(r) {
    var sp = daten.spiele.filter(function (s) { return s.runde === r; });
    return '<div class="runde"><div class="r-zeit">' + h(sp[0].zeit) + '<small>Uhr</small></div><div class="felder">'
      + sp.map(function (s) {
        var spielt = mein && (s.heim === mein || s.gast === mein), pfeift = mein && s.schiri === mein;
        var art = !mein ? '' : spielt ? ' spielt' : pfeift ? ' pfeift' : ' anders';
        var team = function (id, text, i) {
          var cls = s.ergebnis ? ((s.ergebnis[i] > s.ergebnis[1 - i]) ? ' sieger' : ' verlierer') : '';
          return '<div class="s-team' + cls + '"><span' + (id ? (id === mein ? ' class="ich"' : '') : ' class="offen"') + '>' + h(id ? name(id) : text) + '</span>' + (s.ergebnis ? '<b>' + s.ergebnis[i] + '</b>' : '') + '</div>';
        };
        return '<div class="spiel schatten' + (s.feld ? ' f' + s.feld : '') + art + '">'
          + '<div class="s-kopf"><span>' + (s.feld ? 'Feld ' + s.feld + ' · ' : '') + 'Spiel ' + s.nr + '</span><span class="ph">' + h(s.phase === 'gruppe' ? '' : s.titel) + '</span></div>'
          + team(s.heim, s.heimText, 0) + team(s.gast, s.gastText, 1)
          + (s.saetze ? '<div class="s-saetze">' + s.saetze.map(function (x) { return x[0] + ':' + x[1]; }).join(' · ') + '</div>' : '')
          + '<div class="s-schiri">Schiedsgericht: ' + h(s.schiri ? name(s.schiri) : s.schiriText) + '</div>'
          + '</div>';
      }).join('') + '</div></div>';
  }

  function tabelleHtml(g) {
    var t = daten.tabellen[g];
    return '<div class="kachel schatten"><div class="k-kopf">' + (Object.keys(daten.tabellen).length > 1 ? 'Gruppe ' + g : 'Gruppenphase') + '<span>' + (t.komplett ? 'abgeschlossen' : t.zeilen.some(function (z) { return z.sp > 0; }) ? 'läuft' : '') + '</span></div><table><thead><tr><th></th><th class="tm">Team</th><th>Sp</th><th>S</th><th>N</th><th>Bälle</th></tr></thead><tbody>'
      + t.zeilen.map(function (z) {
        return '<tr data-team="' + h(z.id) + '" data-umschalten title="Spiele von ' + h(name(z.id)) + ' hervorheben"' + (z.id === mein ? ' class="mein"' : '') + '><td class="pl">' + z.platz + '</td><td class="tm">' + h(name(z.id)) + '</td><td>' + z.sp + '</td><td class="pk">' + z.s + '</td><td>' + z.n + '</td><td>' + z.bp + ':' + z.bm + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function endstandHtml() {
    return '<section class="abschnitt"><div class="a-kopf"><div class="t">Endstand</div></div><ol class="end">'
      + daten.endstand.map(function (e) { return '<li data-team="' + h(e.team) + '" data-umschalten class="p' + e.platz + (e.team === mein ? ' mein' : '') + '"><b>' + e.platz + '.</b>' + h(name(e.team)) + '</li>'; }).join('') + '</ol></section>';
  }

  function laden() {
    return fetch(BASIS + 'ergebnisse.json').then(function (a) { if (!a.ok) throw new Error(a.status); return a.json(); }).then(function (j) { daten = j; jimdoKopf(j); zeichnen(); })
      .catch(function () { wurzel.querySelector('.inhalt').innerHTML = '<p>Die Ergebnisse konnten gerade nicht geladen werden. Bitte später nochmal versuchen.</p>'; });
  }

  // Kopfbild und Menü von Jimdo auf dieser Seite ausblenden (turnier.json: jimdoKopfAusblenden); Fuß mit Impressum bleibt
  // Im Jimdo-Bearbeitungsmodus (läuft auf …jimdo.com, angemeldet ist cstok gefüllt) nichts ausblenden, sonst fehlt „Navigation bearbeiten“
  function jimdoBearbeiten() { return /(^|\.)jimdo\.com$/.test(location.hostname) || !!(window.jimdoData && window.jimdoData.cstok); }
  function jimdoKopf(d) {
    var id = 'tsh-turnier-jimdo-kopf', alt = document.getElementById(id);
    if (!d.jimdoKopfAusblenden || jimdoBearbeiten()) { if (alt) alt.remove(); return; }
    if (alt) return;
    var st = document.createElement('style');
    st.id = id;
    st.textContent = '.jtpl-header,.jtpl-navigation,.jtpl-mobile-topbar,.jtpl-mobile-navigation{display:none!important}'
      + '.jtpl-content{padding-top:24px!important}.jtpl-content__inner{padding-top:0!important}';
    document.head.appendChild(st);
  }

  function start() {
    host = document.getElementById('tsh-turnier');
    if (!host) { host = document.createElement('div'); host.id = 'tsh-turnier'; skript.parentNode.insertBefore(host, skript); }
    wurzel = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    wurzel.innerHTML = '<style>' + CSS + '\n.logo{--logo:url("' + BASIS + 'logo.png")}.zeichen{--zeichen:url("' + BASIS + 'ball-zeichen.png")}</style><div class="inhalt"><p>Ergebnisse werden geladen …</p></div>';
    wurzel.addEventListener('click', function (e) {
      var w = e.target.closest('[data-wahl],[data-team]');
      if (w && w.hasAttribute('data-wahl')) { wahlOffen = !wahlOffen; zeichnen(); return; }
      if (w && w.hasAttribute('data-team')) { mein = w.hasAttribute('data-umschalten') && w.getAttribute('data-team') === mein ? '' : w.getAttribute('data-team'); wahlOffen = false; try { localStorage.setItem('tsh-turnier-team', mein); } catch (x) {} zeichnen(); return; }
      if (wahlOffen) { wahlOffen = false; zeichnen(); }
    });
    // Liste schließen bei Klick außerhalb oder Escape
    document.addEventListener('click', function (e) { if (wahlOffen && e.composedPath && e.composedPath().indexOf(host) < 0) { wahlOffen = false; zeichnen(); } });
    document.addEventListener('keydown', function (e) { if (wahlOffen && e.key === 'Escape') { wahlOffen = false; zeichnen(); } });
    laden();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
