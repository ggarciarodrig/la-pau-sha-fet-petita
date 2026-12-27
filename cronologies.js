"use strict";

// Les dues cronologies comparteixen escala i panell de detall. Cada
// vista conserva les seves dates i les seves marques, i al registre
// comú les podem recuperar a partir de l'identificador de PA-X.
const idAltoElFocBurundi = 568;
const acordsPerId = new Map();

const filesCronologia = [
  { proces: "Burundi", idPrimerGlobal: 306, contenidor: "#marques-burundi" },
  { proces: "Irlanda del Nord", idPrimerGlobal: 556, contenidor: "#marques-irlanda" },
];
// Llegim les dates en UTC perquè el dia que apareix a la fitxa
// coincideixi amb el de la font en qualsevol fus horari.
const formatDataAcord = new Intl.DateTimeFormat("ca", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});

const primerAnyRelatiu = -7;
const darrerAnyRelatiu = 28;
const duradaAny = 365.25 * 24 * 60 * 60 * 1000;
const anysEix = [-5, 0, 5, 10, 15, 20, 25];

/**
 * Converteix els anys respecte del primer acord global en una posició
 * horitzontal. Les marques, les guies verticals i les etiquetes
 * comparteixen aquesta funció per mantenir la mateixa escala.
 * @param {number} anyRelatiu Temps des del primer acord global, en anys.
 * @returns {string} Posició CSS expressada en percentatge.
 */
function posicioTemporal(anyRelatiu) {
  return `${100 * (anyRelatiu - primerAnyRelatiu) / (darrerAnyRelatiu - primerAnyRelatiu)}%`;
}

const etiquetesAnys = document.querySelector("#etiquetes-anys");
for (const any of anysEix) {
  const etiqueta = document.createElement("span");
  etiqueta.className = any === 0 ? "any-relatiu any-zero" : "any-relatiu";
  etiqueta.style.setProperty("--posicio", posicioTemporal(any));
  etiqueta.textContent = any > 0 ? `+${any}` : String(any).replace("-", "−");
  etiquetesAnys.append(etiqueta);
}

for (const { proces, idPrimerGlobal, contenidor } of filesCronologia) {
  const acords = acordsCronologies[proces];
  const fila = document.querySelector(contenidor);
  // Restem la data del primer global de cada fila a la data de cada
  // acord. Així Arusha i Belfast coincideixen al zero tot i tenir dates
  // diferents, i la distància entre marques preserva el temps transcorregut.
  const dataZero = Date.parse(acords.find(([id]) => id === idPrimerGlobal)[1]);

  for (const any of anysEix) {
    const linia = document.createElement("span");
    linia.className = any === 0 ? "guia-temps guia-zero" : "guia-temps";
    linia.style.setProperty("--posicio", posicioTemporal(any));
    linia.setAttribute("aria-hidden", "true");
    fila.append(linia);
  }

  // Els acords apareixen per data al CSV. El nivell només separa les
  // marques properes. Per llegir la fase exacta serveix el detall del botó.
  const marques = acords.map(([id, data, fase, nom, nivell]) => {
    const anyRelatiu = (Date.parse(data) - dataZero) / duradaAny;
    // Un rombe buit marca el primer global i un de ple, els altres globals.
    const esPrimerGlobal = id === idPrimerGlobal;
    const classeFase = {
      "Alto el foc": "alto-el-foc",
      "Implementació": "implementacio",
      "Global": "global-posterior",
    }[fase];
    const boto = document.createElement("button");
    boto.type = "button";
    boto.className = `marca-cronologia ${esPrimerGlobal ? "primer-global" : classeFase ?? "altra-fase"}`;
    boto.style.setProperty("--posicio", posicioTemporal(anyRelatiu));
    boto.style.setProperty("--nivell", nivell);

    const dataLlegible = formatDataAcord.format(new Date(data));
    const descripcio = `${proces} · ${dataLlegible} · ${esPrimerGlobal ? "Primer acord global" : fase}`;
    boto.title = `${nom} (${descripcio})`;
    boto.setAttribute("aria-label", boto.title);
    boto.setAttribute("aria-pressed", "false");
    boto.tabIndex = esPrimerGlobal ? 0 : -1;
    boto.addEventListener("click", () => mostraAcord(id));
    fila.append(boto);
    acordsPerId.set(id, { boto, nom, descripcio });

    if (id === idAltoElFocBurundi) {
      // Aquesta anotació fa visible el pont amb la comparació documental.
      const anotacio = document.createElement("span");
      anotacio.className = "anotacio-cronologia";
      anotacio.style.setProperty("--posicio", posicioTemporal(anyRelatiu));
      anotacio.textContent = "Alto el foc de 2003";
      fila.append(anotacio);
    }

    return boto;
  });

  // Hi ha un punt de Tab per fila. Les fletxes mouen el focus en ordre
  // cronològic i el botó natiu permet confirmar la consulta amb Retorn.
  fila.addEventListener("focusin", (event) => {
    for (const marca of marques) marca.tabIndex = marca === event.target ? 0 : -1;
  });
  fila.addEventListener("keydown", (event) => {
    const pas = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!pas) return;
    event.preventDefault();
    // Si la fletxa surt de la primera o de l'última marca, no hi ha
    // cap botó veí i el focus es queda a l'acord actual.
    marques[marques.indexOf(event.target) + pas]?.focus();
  });
}

let botoAcordSeleccionat;
const contextAcord = document.querySelector("#context-acord");
const nomAcord = document.querySelector("#nom-acord");
const fontAcord = document.querySelector("#font-acord");
const enllacComparacio = document.querySelector("#ves-a-arusha");

/**
 * Canvia la marca activa i omple la fitxa amb el nom, el context i
 * l'enllaç de PA-X. També mostra l'accés a la comparació si l'acord triat
 * és l'alto el foc de Burundi del 2003.
 * @param {number} id Identificador de PA-X d'un acord present al registre.
 */
function mostraAcord(id) {
  const { boto, nom, descripcio } = acordsPerId.get(id);
  if (botoAcordSeleccionat) botoAcordSeleccionat.setAttribute("aria-pressed", "false");
  boto.setAttribute("aria-pressed", "true");
  // En tornar a entrar a la fila amb Tab, es reprèn l'acord que acabem
  // de seleccionar. L'altra fila conserva el seu propi punt d'entrada.
  boto.parentElement.querySelector('button[tabindex="0"]').tabIndex = -1;
  boto.tabIndex = 0;
  botoAcordSeleccionat = boto;
  contextAcord.textContent = descripcio;
  nomAcord.textContent = nom;
  fontAcord.href = `https://www.peaceagreements.org/agreements/${id}/`;
  enllacComparacio.hidden = id !== idAltoElFocBurundi;
}

// Comptem un tema quan el codi és positiu. Si hi ha etiquetes de nivell,
// també mostrem el detall amb què el tracta l'acord.
const cosTemes = document.querySelector("#temes-burundi tbody");
const totalsTemes = [0, 0];
for (const [tema, arusha, altoElFoc, nivells] of temesBurundi) {
  const fila = cosTemes.insertRow();
  const etiqueta = document.createElement("th");
  etiqueta.scope = "row";
  etiqueta.textContent = tema;
  fila.append(etiqueta);
  for (const [index, codi] of [arusha, altoElFoc].entries()) {
    const cella = fila.insertCell();
    const present = codi >= 1;
    totalsTemes[index] += Number(present);
    const estat = document.createElement("div");
    estat.className = "estat-tema";
    const marca = document.createElement("span");
    marca.className = `marca-tema ${present ? "present" : "absent"}`;
    marca.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = nivells?.[codi] ?? (present ? "Present" : "Absent");
    text.className = nivells ? "nivell-tema" : "text-accessible";
    estat.append(marca, text);
    cella.append(estat);
  }
}
for (const [index, documentId] of ["arusha", "alto-el-foc"].entries()) {
  document.getElementById(`total-temes-${documentId}`).textContent =
    `${totalsTemes[index]} de ${temesBurundi.length} temes`;
}

// La primera entrada a les cronologies situa el lector a l'acord que
// enllaça la vista de processos amb la comparació de documents.
mostraAcord(idAltoElFocBurundi);
