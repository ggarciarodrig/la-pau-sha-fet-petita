"use strict";

// Aquest fitxer coordina el pas de la portada a les quatre vistes. Els càlculs i
// les interaccions de cada gràfic queden al fitxer de la vista. Aquí només
// guardem quin capítol es mostra i quan cal traslladar-hi el focus.
const capitolsRelat = [...document.querySelectorAll(".capitol")];
const portadaRelat = document.querySelector("#portada");
const navegacioRelat = document.querySelector("#capitols-relat");
const enllacosRelat = navegacioRelat.querySelectorAll("a");
const peuRelat = document.querySelector("#peu-relat");
let capitolActiu;

/**
 * Resol el fragment de l'adreça al capítol que conté la destinació. Això
 * admet tant #processos com #titol-alluvial. Amb un fragment buit o
 * desconegut, retorna la portada.
 * @param {string} fragment Part de l'adreça a partir del coixinet.
 * @returns {HTMLElement} Secció del relat que s'ha de mostrar.
 */
function capitolDeFragment(fragment) {
  const destinacio = document.getElementById(fragment.slice(1));
  return destinacio?.closest(".capitol") ?? portadaRelat;
}

/**
 * Mostra un capítol i sincronitza el seu indicador a l'índex. Es reutilitza
 * tant en clicar un enllaç com en recuperar una entrada de l'historial.
 * @param {HTMLElement} capitol Secció que ha de quedar visible.
 * @param {boolean} mouFocus Indica si el focus ha d'anar al títol immediatament.
 */
function obreCapitol(capitol, mouFocus) {
  // Amaguem les altres vistes amb hidden. Així deixen de formar part de
  // la lectura i del recorregut de Tab, però es mantenen les seves seleccions.
  capitolActiu = capitol;
  for (const vista of capitolsRelat) vista.hidden = vista !== capitol;
  const aPortada = capitol === portadaRelat;
  navegacioRelat.hidden = aPortada;
  peuRelat.hidden = aPortada;
  // aria-current identifica el capítol actiu per a les tecnologies
  // d'assistència i també serveix de selector al CSS.
  for (const enllac of enllacosRelat) {
    if (enllac.hash === `#${capitol.id}`) enllac.setAttribute("aria-current", "step");
    else enllac.removeAttribute("aria-current");
  }

  if (mouFocus) enfocaCapitol(capitol);
}

/**
 * Dona el focus al títol i desplaça la pàgina de forma explícita. El títol
 * té tabindex -1 a l'HTML per poder rebre focus des del codi.
 * @param {HTMLElement} capitol Secció visible amb el títol de destinació.
 */
function enfocaCapitol(capitol) {
  // Col·loquem el títol sota l'índex fix. El lector de pantalla el pot
  // anunciar i el següent Tab comença pels controls del capítol nou.
  const titol = capitol.querySelector("h1, h2");
  titol.focus({ preventScroll: true });
  titol.scrollIntoView({ block: "start" });
}

// Un sol controlador cobreix els enllaços de l'índex i els que apareixen
// dins de les vistes. Els clics amb modificadors conserven el comportament
// natiu del navegador, com obrir la destinació en una pestanya nova.
document.addEventListener("click", (event) => {
  const enllac = event.target.closest("a[data-capitol]");
  if (!enllac || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();

  // Una entrada contextual pot assenyalar un document concret. L'índex
  // general, en canvi, recupera l'últim acord triat a la cronologia.
  if (enllac.dataset.acord) mostraAcord(Number(enllac.dataset.acord));
  // L'historial registra només els canvis de fragment. Tornar a clicar
  // el capítol que ja estem veient simplement porta al seu títol.
  if (location.hash !== enllac.hash) history.pushState(null, "", enllac.hash);
  obreCapitol(capitolDeFragment(enllac.hash), true);
});

/**
 * Sincronitza la vista amb l'adreça després d'Enrere, Endavant o un canvi
 * de fragment. Deixa que el navegador acabi el canvi abans de moure el
 * focus i comprova que el lector continuï al mateix capítol.
 */
function recuperaCapitol() {
  const capitol = capitolDeFragment(location.hash);
  if (capitol === capitolActiu) return;
  obreCapitol(capitol, false);
  const focusEnCanviar = document.activeElement;
  requestAnimationFrame(() => {
    // Si mentrestant el lector ha enfocat un altre control, el respectem.
    const focusDisponible = document.activeElement === focusEnCanviar || document.activeElement === document.body;
    if (capitol === capitolActiu && focusDisponible) enfocaCapitol(capitol);
  });
}

// popstate cobreix la navegació per l'historial. hashchange també permet
// reaccionar quan canvia directament el fragment de l'adreça.
window.addEventListener("popstate", recuperaCapitol);
window.addEventListener("hashchange", recuperaCapitol);
// Sense fragment, la pàgina comença amb la portada i l'ordre de Tab
// natural. Un enllaç directe situa el lector al seu capítol.
obreCapitol(capitolDeFragment(location.hash), Boolean(location.hash));
