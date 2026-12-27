"use strict";

// La vista anual es construeix una vegada. El filtre actualitza les
// marques visibles, les etiquetes dels botons i les xifres del panell.
// L'elecció d'unitat només canvia la comparació dels alto el foc.

// La graella té una columna per any entre 1990 i 2025, tots dos inclosos.
// L'ordre de les files surt de dades.js. Amb això, el parell [fila, columna]
// assenyala la mateixa cel·la a les dades, al gràfic i a la navegació amb teclat.
const primerAny = 1990;
const anys = Array.from({ length: 36 }, (_, index) => primerAny + index);
const fases = Object.keys(recomptes);
const faseAltoElFoc = fases.indexOf("Alto el foc");
// Mateixos períodes que a la PR1. Els extrems compten en la durada.
const periodesComparacio = [[1990, 2000], [2001, 2015], [2016, 2025]];
// L'entrada al cas és la cel·la dels alto el foc de 2003. Dins d'aquell grup,
// el cas documentat és l'acord de Burundi del 16 de novembre.
const posicioBurundi = [faseAltoElFoc, anys.indexOf(2003)];

// Els recomptes són enters. Les dues mesures del panell mostren sempre
// un decimal, també quan acaba en zero, amb el format numèric català.
const enters = new Intl.NumberFormat("ca");
const decimals = new Intl.NumberFormat("ca", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const graella = document.querySelector(".graella");
const filtreLocals = document.querySelector("#locals");
const dreceraBurundi = document.querySelector("#troba-burundi");
const botoBurundi = document.querySelector("#cas-burundi");
const detallSeleccio = document.querySelector("#detall-seleccio");

// El botó que té el torn de Tab i la selecció es guarden per separat.
// Això permet recórrer la graella abans de triar què es vol consultar.
let seleccio;
let botoFocus;
let botoSeleccionat;

// Capçalera de la graella. La primera columna queda per als noms de fase.
// El CSS només mostra alguns anys per deixar espai entre etiquetes. Les 36
// capçaleres es conserven al document i cada cel·la porta l'any al seu nom accessible.
const cap = graella.tHead.insertRow();
cap.append(document.createElement("th"));
for (const any of anys) {
  const etiqueta = document.createElement("th");
  etiqueta.scope = "col";
  etiqueta.classList.toggle("any-burundi", any === anys[posicioBurundi[1]]);
  const textAny = document.createElement("span");
  textAny.textContent = any;
  etiqueta.append(textAny);
  if (![1990, 1995, 2000, 2003, 2010, 2015, 2020, 2025].includes(any)) {
    etiqueta.classList.add("any-sense-etiqueta");
  }
  cap.append(etiqueta);
}

// Cada fase ocupa una fila i cada parell [total, locals] dona una cel·la.
// El botó cobreix la cel·la sencera, així és possible consultar fins i tot
// una cel·la amb zero acords o amb punts massa petits per clicar separadament.
const botons = fases.map((fase, fila) => {
  const tr = graella.tBodies[0].insertRow();
  tr.classList.toggle("fase-destacada", fila === faseAltoElFoc);

  const etiqueta = document.createElement("th");
  etiqueta.scope = "row";
  etiqueta.textContent = fase;
  tr.append(etiqueta);

  return recomptes[fase].map(([total, locals], columna) => {
    const td = tr.insertCell();
    // La línia cada cinc anys ajuda a trobar una columna. La fila dels
    // alto el foc porta el color de la fase que es compara al panell lateral.
    td.classList.toggle("inici-periode", anys[columna] % 5 === 0);
    const boto = document.createElement("button");
    boto.type = "button";
    boto.className = "cella";
    // Marquem el grup que conté l'acord. La cel·la representa els onze
    // alto el foc del 2003. El punt concret de Burundi es veu a la cronologia.
    boto.classList.toggle("cella-burundi", fila === posicioBurundi[0] && columna === posicioBurundi[1]);
    boto.tabIndex = -1;
    boto.setAttribute("aria-pressed", "false");
    boto.addEventListener("click", () => selecciona(fila, columna));
    boto.addEventListener("keydown", (event) => mouFocus(event, fila, columna));

    // Cada punt representa un acord en el recompte. D'una cel·la [25, 16],
    // en dibuixem 25 i marquem els últims 16 com a locals. Quan els amaguem,
    // en queden 9 dins la mateixa cel·la. El botó ja comunica el recompte
    // en text, per això els punts estan ocults als lectors de pantalla.
    for (let index = 0; index < total; index++) {
      const punt = document.createElement("span");
      punt.className = "punt";
      punt.classList.toggle("local", index >= total - locals);
      punt.setAttribute("aria-hidden", "true");
      boto.append(punt);
    }

    td.append(boto);
    return boto;
  });
});

/**
 * Recupera els acords d'una cel·la amb el filtre local que estigui actiu.
 * La graella i el panell fan servir aquesta mateixa base de càlcul.
 * @param {string} fase Clau de la fase a l'objecte recomptes.
 * @param {number} columna Índex de l'any comptat a partir de 1990.
 * @returns {number} Acords visibles d'aquella fase i any.
 */
function compta(fase, columna) {
  const [total, locals] = recomptes[fase][columna];
  return filtreLocals.checked ? total : total - locals;
}

/**
 * Mou el punt d'entrada amb Tab cap a un altre botó de la graella. El
 * desplaçament del focus real el decideix la funció que el crida.
 * @param {HTMLButtonElement} boto Cel·la que ha de quedar al recorregut de Tab.
 */
function donaFocus(boto) {
  if (botoFocus) botoFocus.tabIndex = -1;
  botoFocus = boto;
  botoFocus.tabIndex = 0;
}

/**
 * Calcula la cel·la veïna segons la fletxa premuda. Als extrems conserva
 * el focus. Retorn segueix activant el botó com un clic.
 * @param {KeyboardEvent} event Esdeveniment del teclat.
 * @param {number} fila Índex de la fase on hi ha el focus.
 * @param {number} columna Índex de l'any on hi ha el focus.
 */
function mouFocus(event, fila, columna) {
  const passos = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
  const pas = passos[event.key];
  if (!pas) return;

  // Consumim només les fletxes. Si hi ha una cel·la veïna, la fem visible
  // al contenidor de la graella amb el desplaçament mínim necessari.
  event.preventDefault();
  const seguent = botons[fila + pas[0]]?.[columna + pas[1]];
  if (seguent) {
    donaFocus(seguent);
    seguent.focus({ preventScroll: true });
    seguent.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

/**
 * Confirma una cel·la quan es prem amb el ratolí o amb Retorn. Canvia el
 * ressalt amb aria-pressed i actualitza el recompte de sota la graella.
 * @param {number} fila Índex de la fase seleccionada.
 * @param {number} columna Índex de l'any seleccionat.
 */
function selecciona(fila, columna) {
  seleccio = [fila, columna];
  if (botoSeleccionat) botoSeleccionat.setAttribute("aria-pressed", "false");
  botoSeleccionat = botons[fila][columna];
  botoSeleccionat.setAttribute("aria-pressed", "true");
  donaFocus(botoSeleccionat);
  mostraSeleccio();
}

/**
 * Comprova si la selecció és la cel·la d'alto el foc del 2003. És el grup
 * que conté l'acord de Burundi usat a la comparació documental.
 * @returns {boolean} Si s'ha de mostrar l'enllaç al cas de Burundi.
 */
function esBurundi() {
  return seleccio[0] === posicioBurundi[0] && seleccio[1] === posicioBurundi[1];
}

/**
 * Reescriu el detall de sota la graella a partir de la selecció i del
 * filtre actuals. Mostra l'accés documental quan correspon a Burundi.
 * Es crida tant en seleccionar una cel·la com en canviar el filtre.
 */
function mostraSeleccio() {
  if (!seleccio) return;
  const [fila, columna] = seleccio;
  const fase = fases[fila];
  const total = compta(fase, columna);
  const unitat = total === 1 ? "acord" : "acords";
  document.querySelector("#seleccio-titol").textContent = `${anys[columna]} · ${fase}`;
  document.querySelector("#seleccio-recompte").textContent = `${enters.format(total)} ${unitat} ${filtreLocals.checked ? "amb" : "sense"} els locals.`;
  const mostraCas = esBurundi();
  document.querySelector("#seleccio-cas").hidden = !mostraCas;
  botoBurundi.hidden = !mostraCas;
  detallSeleccio.hidden = false;
}

/**
 * Dibuixa tres barres amb la mateixa escala i etiqueta els valors.
 * La barra és decorativa per al lector de pantalla, que llegeix el període
 * i la xifra de la llista.
 */
function mostraBarres(id, valors, maxim, sufix = "") {
  const grafic = document.getElementById(id);
  const files = valors.map((valor, index) => {
    const [inici, final] = periodesComparacio[index];
    const fila = document.createElement("div");
    const etiqueta = document.createElement("dt");
    etiqueta.textContent = `${inici}–${final}`;
    const dada = document.createElement("dd");
    const barra = document.createElement("span");
    barra.className = "barra-periode";
    barra.style.setProperty("--proporcio", valor / maxim);
    barra.setAttribute("aria-hidden", "true");
    const xifra = document.createElement("span");
    xifra.className = "valor-periode";
    xifra.textContent = decimals.format(valor) + sufix;
    dada.append(barra, xifra);
    fila.append(etiqueta, dada);
    return fila;
  });
  grafic.querySelector(".barres-periodes").replaceChildren(...files);
  grafic.querySelector(".escala-periodes span:last-child").textContent = enters.format(maxim) + sufix;
}

/**
 * Compara els ritmes dels acords globals i del total entre períodes.
 * Per als alto el foc, calcula el ritme o el percentatge. El mateix
 * filtre local s'aplica al numerador i al total.
 * @param {boolean} actualitzaResum Inclou el resum afectat pel filtre local.
 */
function mostraComparacio(actualitzaResum = false) {
  const unitat = document.querySelector('input[name="unitat"]:checked').value;
  const resums = periodesComparacio.map(([inici, final]) => {
    let altoElFoc = 0;
    let globals = 0;
    let total = 0;
    // Sumem per període. L'índex és el desplaçament des del 1990, que
    // permet recuperar el mateix any en totes les files del recompte.
    for (let any = inici; any <= final; any++) {
      const index = any - primerAny;
      altoElFoc += compta("Alto el foc", index);
      globals += compta("Global", index);
      for (const fase of fases) total += compta(fase, index);
    }
    // El ritme divideix pels anys del període. El +1 inclou els dos extrems.
    // El percentatge divideix els alto el foc per la suma de totes les fases.
    const durada = final - inici + 1;
    return {
      ritmeGlobals: globals / durada,
      ritmeTotal: total / durada,
      comparacioAltoElFoc: unitat === "ritme" ? altoElFoc / durada : 100 * altoElFoc / total,
    };
  });

  if (actualitzaResum) {
    document.querySelector("#abast-periodes").textContent = filtreLocals.checked ? "Amb acords locals" : "Sense acords locals";
    // Els màxims cobreixen els valors amb i sense locals, cosa que evita
    // que el filtre canviï l'escala mentre el lector compara les barres.
    mostraBarres("ritme-globals", resums.map(resum => resum.ritmeGlobals), 5);
    mostraBarres("ritme-total", resums.map(resum => resum.ritmeTotal), 80);
  }
  const valors = resums.map(resum => resum.comparacioAltoElFoc);
  const perAny = unitat === "ritme";
  mostraBarres("comparacio-alto-el-foc", valors, perAny ? 20 : 30, perAny ? "" : " %");
  const mesura = perAny ? "El ritme" : "El percentatge";
  document.querySelector("#lectura").textContent = valors[1] < valors[0]
    ? `${mesura} baixa al període del mig i puja al més recent.`
    : `${mesura} puja del primer període al segon i torna a pujar al més recent.`;
}

/**
 * Aplica el filtre local a tota la vista anual i refresca les xifres
 * associades. El CSS mostra o amaga punts existents. Les cel·les i els
 * seus botons es conserven juntament amb la selecció.
 */
function actualitzaFiltre() {
  graella.classList.toggle("sense-locals", !filtreLocals.checked);
  // Sumem els mateixos valors que comuniquem a cada botó. Així el total
  // general concorda amb les marques que es veuen després de filtrar.
  let totalVista = 0;
  for (const [fila, fase] of fases.entries()) {
    for (const [columna, any] of anys.entries()) {
      const total = compta(fase, columna);
      totalVista += total;
      const unitat = total === 1 ? "acord" : "acords";
      // El recompte es pot consultar passant el ratolí o amb un lector
      // de pantalla. Totes dues etiquetes fan servir el filtre actual.
      const boto = botons[fila][columna];
      const etiqueta = `${any}, ${fase}, ${enters.format(total)} ${unitat}`;
      const cas = boto.classList.contains("cella-burundi") ? ". Entrada al cas de Burundi." : "";
      boto.setAttribute("aria-label", etiqueta + cas);
      boto.title = etiqueta + cas;
    }
  }
  document.querySelector("#total-vista").textContent = `${enters.format(totalVista)} acords a la vista.`;
  mostraSeleccio();
  mostraComparacio(true);
}

// Canviar d'unitat només recalcula el panell. Canviar el filtre local
// també afecta la graella i el detall de la cel·la.
filtreLocals.addEventListener("change", actualitzaFiltre);
for (const radio of document.querySelectorAll('input[name="unitat"]')) {
  radio.addEventListener("change", () => mostraComparacio());
}

// La drecera situa el lector a la cel·la, amb els anys veïns a la vista.
// A partir d'aquí, el pas cap a la cronologia és el mateix que amb un clic.
dreceraBurundi.addEventListener("click", () => {
  selecciona(...posicioBurundi);
  botoSeleccionat.focus({ preventScroll: true });
  botoSeleccionat.scrollIntoView({ block: "nearest", inline: "center" });
});

// La graella comença sense cap cel·la seleccionada. El primer any dels
// alto el foc és el punt d'entrada amb Tab, també en pantalles estretes.
donaFocus(botons[faseAltoElFoc][0]);
actualitzaFiltre();
