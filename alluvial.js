"use strict";

// El diagrama parteix dels recomptes que hi ha a dades.js. Primer situem
// els grups, després assignem les franges a cada parell de grups i, quan
// el lector fa clic, repintem el ressalt sobre la mateixa geometria.

// Una columna per pregunta. Al centre es classifica el que passa en una
// sola data. A la dreta es torna a classificar el mateix procés amb totes
// les dates posteriors, així es veu què afegeix ampliar el període.
const passosProcessos = [
  [["global", "Processos amb acord global"]],
  [["implementacio", "Només implementació"], ["altra", "Un altre tipus d’acord"],
    ["diverses", "Diversos tipus"], ["sense", "Sense acords posteriors"]],
  [["nomes", "Només implementació"], ["mixt", "Implementació i altres tipus"],
    ["altres", "Altres tipus, sense implementació"], ["cap", "Cap acord posterior"]],
];

const tracatAlluvial = document.querySelector("#tracat-alluvial");
const canvasAlluvial = tracatAlluvial.querySelector("canvas");
const dibuixAlluvial = canvasAlluvial.getContext("2d");
const botoTotsProcessos = document.querySelector("#tots-els-fluxos");
const cosTaulaAlluvial = document.querySelector("#taula-alluvial");
const abastRecomptesAlluvial = document.querySelector("#abast-recomptes-alluvial");
// Fem servir una escala comuna de quatre unitats de dibuix per procés.
// Les etiquetes i les franges s'escalen plegades quan canvia l'amplada.
const ampladaAlluvial = 1000;
const alcadaAlluvial = 360;
const pixelsPerProces = 4;
const separacioGrups = 22;
const escalaCanvas = 2;
const movimentReduitFluxos = matchMedia("(prefers-reduced-motion: reduce)");
let animacioFluxos;

// Si canvia la preferència del sistema mentre hi ha un ressalt en
// moviment, el diagrama es queda directament amb el resultat final.
movimentReduitFluxos.addEventListener("change", (event) => {
  if (event.matches) animacioFluxos?.cancel();
});

// El canvas té el doble de píxels que la mida amb què hi dibuixem.
// Així les vores i les xifres es mantenen nítides sense canviar les coordenades.
canvasAlluvial.width = ampladaAlluvial * escalaCanvas;
canvasAlluvial.height = alcadaAlluvial * escalaCanvas;
dibuixAlluvial.scale(escalaCanvas, escalaCanvas);

// Les franges acaben abans de les etiquetes i tornen a sortir-ne a la
// columna central. Reservar aquell espai permet llegir i prémer els noms.
const columnesProcessos = [
  { entrada: 171, sortida: 180, etiqueta: 0, ampleEtiqueta: 158 },
  { entrada: 406, sortida: 594, etiqueta: 421, ampleEtiqueta: 158 },
  { entrada: 797, sortida: 806, etiqueta: 820, ampleEtiqueta: 180 },
];

const grupsProcessos = new Map();

// Cada columna produeix un grup per categoria. El registre conserva el
// total, el gruix i la posició perquè totes les franges que hi arribin
// i en surtin puguin consultar la mateixa geometria.
for (const [pas, categories] of passosProcessos.entries()) {
  const columna = columnesProcessos[pas];
  const grups = categories.map(([id, nom]) => {
    // El primer pas només té sortides. Els altres es poden comptar a
    // partir de les entrades. Cada grup té la mateixa escala de gruix.
    const total = fluxosProcessos.reduce((suma, [origen, desti, n]) => {
      return (pas === 0 ? origen : desti) === id ? suma + n : suma;
    }, 0);
    return { id, nom, total, gruix: total * pixelsPerProces };
  });

  // Centrem cada columna. Hi deixem espai entre grups perquè els
  // resultats amb pocs processos també es puguin etiquetar.
  const espaiOcupat = grups.reduce((suma, grup) => suma + grup.gruix, 0)
    + (grups.length - 1) * separacioGrups;
  let y = (alcadaAlluvial - espaiOcupat) / 2;

  for (const grup of grups) {
    Object.assign(grup, { pas, columna, y, entradaY: y, sortidaY: y });
    grupsProcessos.set(grup.id, grup);

    // Les etiquetes del centre són botons natius. El text és HTML fins
    // i tot quan la resta del gràfic es dibuixa dins del canvas.
    const etiqueta = document.createElement(pas === 1 ? "button" : "div");
    etiqueta.className = "grup-processos";
    etiqueta.style.left = `${100 * columna.etiqueta / ampladaAlluvial}%`;
    etiqueta.style.width = `${100 * columna.ampleEtiqueta / ampladaAlluvial}%`;
    etiqueta.style.top = `${100 * (y + grup.gruix / 2) / alcadaAlluvial}%`;

    const total = document.createElement("strong");
    total.textContent = grup.total;
    if (pas === 2) {
      etiqueta.classList.add("resultat-processos");
      grup.recompte = total;
      grup.etiqueta = etiqueta;
    }
    etiqueta.append(total, document.createTextNode(grup.nom));
    tracatAlluvial.append(etiqueta);

    if (pas === 1) {
      etiqueta.type = "button";
      etiqueta.addEventListener("click", () => ressaltaBranca(grup.id));
      grup.control = etiqueta;
    }

    y += grup.gruix + separacioGrups;
  }
}

// Repartim les franges per ordre, sense encavalcar-les dins del mateix
// grup. Les entrades i sortides tenen comptadors independents. Així els
// 10 processos del grup d'implementació poden sortir en dues franges de 5.
const frangesProcessos = fluxosProcessos.map(([origen, desti, total]) => {
  const inici = grupsProcessos.get(origen);
  const final = grupsProcessos.get(desti);
  const gruix = total * pixelsPerProces;
  const franja = { inici, final, total, gruix, y1: inici.sortidaY, y2: final.entradaY };
  inici.sortidaY += gruix;
  final.entradaY += gruix;

  // La taula dona els recomptes del segon tram del diagrama en text.
  // El recompte de cada franja del primer tram consta al grup central.
  if (inici.pas === 1) {
    const fila = cosTaulaAlluvial.insertRow();
    fila.insertCell().textContent = inici.nom;
    fila.insertCell().textContent = final.nom;
    fila.insertCell().textContent = total;
  }

  return franja;
});

/**
 * Dibuixa una franja amb les coordenades que ja té assignades. El seu
 * gruix codifica el recompte i es manté en tota la corba.
 * @param {Object} franja Origen, destinació, posicions verticals i gruix.
 * @param {string} color Color de farciment que correspon al ressalt actual.
 */
function dibuixaFranja({ inici, final, y1, y2, gruix }, color) {
  const x1 = inici.columna.sortida;
  const x2 = final.columna.entrada;
  const mig = (x1 + x2) / 2;

  // Les dues vores comparteixen la mateixa corba, separades pel gruix
  // corresponent al recompte. El gruix es manté al llarg de la franja.
  dibuixAlluvial.beginPath();
  dibuixAlluvial.moveTo(x1, y1);
  dibuixAlluvial.bezierCurveTo(mig, y1, mig, y2, x2, y2);
  dibuixAlluvial.lineTo(x2, y2 + gruix);
  dibuixAlluvial.bezierCurveTo(mig, y2 + gruix, mig, y1 + gruix, x1, y1 + gruix);
  dibuixAlluvial.closePath();
  dibuixAlluvial.fillStyle = color;
  dibuixAlluvial.fill();
}

/**
 * Repinta les franges i sincronitza el grup seleccionat, el detall i
 * l'accés a Burundi. Amb l'id buit, tots els fluxos tenen el mateix èmfasi.
 * @param {string} [id] Identificador del grup central seleccionat.
 * @param {boolean} [anima=true] Si s'aplica la transició del ressalt.
 */
function ressaltaBranca(id, anima = true) {
  const grup = grupsProcessos.get(id);
  const veureTots = !grup;
  botoTotsProcessos.setAttribute("aria-pressed", veureTots);
  dibuixAlluvial.clearRect(0, 0, ampladaAlluvial, alcadaAlluvial);

  // El ressalt conserva la posició i l'amplada de les branques. Dibuixem
  // les franges seleccionades al final perquè quedin visibles als encreuaments.
  const actives = [];
  for (const franja of frangesProcessos) {
    if (franja.inici === grup || franja.final === grup) actives.push(franja);
    else dibuixaFranja(franja, veureTots ? "#a4b2a1" : "#dfdfd1");
  }
  for (const franja of actives) dibuixaFranja(franja, "#a94d39");

  const sortidesGrup = actives.filter(franja => franja.inici === grup);
  const sortidesPerDesti = new Map(sortidesGrup.map(franja => [franja.final, franja]));
  abastRecomptesAlluvial.textContent = veureTots
    ? "Tots els acords posteriors · total de cada grup"
    : "Tots els acords posteriors · recompte del grup triat";

  // Les barres curtes uneixen visualment les franges a cada grup.
  // El pas central té costat d'entrada i de sortida. Els passos dels
  // extrems tenen un sol costat connectat.
  for (const node of grupsProcessos.values()) {
    const { entrada, sortida } = node.columna;
    dibuixAlluvial.fillStyle = node === grup ? "#963b2a" : "#59695b";
    if (node.pas !== 0) dibuixAlluvial.fillRect(entrada, node.y, 9, node.gruix);
    if (node.pas !== 2) dibuixAlluvial.fillRect(sortida - 9, node.y, 9, node.gruix);
    if (node.control) node.control.setAttribute("aria-pressed", node === grup);
    if (node.pas === 2) {
      const franja = sortidesPerDesti.get(node);
      const centre = franja ? franja.y2 + franja.gruix / 2 : node.y + node.gruix / 2;
      node.recompte.textContent = veureTots ? node.total : franja?.total ?? "";
      node.etiqueta.style.top = `${100 * centre / alcadaAlluvial}%`;
    }
  }
  // El tram acolorit de la barra de destí correspon al recompte visible.
  dibuixAlluvial.fillStyle = "#963b2a";
  for (const { final, y2, gruix } of sortidesGrup) {
    dibuixAlluvial.fillRect(final.columna.entrada, y2, 9, gruix);
  }

  // El panell torna a donar els valors exactes del grup seleccionat.
  // També és el punt d'entrada a Burundi quan es tria la seva branca.
  document.querySelector("#titol-branca").textContent = veureTots
    ? "Els 66 processos amb acord global"
    : `${grup.nom} · ${grup.total} ${grup.total === 1 ? "procés" : "processos"}`;

  document.querySelector("#lectura-branca").textContent = veureTots
    ? "En 17 processos, PA-X no registra cap acord en dates posteriors."
    : sortidesGrup.map(({ final, total }) => {
        return `${total} ${total === 1 ? "procés" : "processos"} · ${final.nom}`;
      }).join(" / ");

  document.querySelector("#exemple-irlanda").hidden = id !== "implementacio";
  document.querySelector("#exemple-branca").hidden = id !== "altra";
  document.querySelector("#burundi-des-alluvial").hidden = id !== "altra";

  // El traçat es recalcula immediatament. El ressalt entra de manera
  // gradual sense moure cap franja. Cancel·lem l'efecte anterior si
  // es fan clics seguits perquè sempre prevalgui la selecció més recent.
  animacioFluxos?.cancel();
  if (anima && !movimentReduitFluxos.matches) {
    animacioFluxos = canvasAlluvial.animate([{ opacity: 0.6 }, { opacity: 1 }], 220);
  }
}

// Sense cap grup, el mateix mètode restitueix la lectura general.
botoTotsProcessos.addEventListener("click", () => ressaltaBranca());
// La primera lectura mostra el resultat de tots els processos. A partir
// d'aquí es pot resseguir un grup concret, com la bifurcació dels deu.
ressaltaBranca(undefined, false);
