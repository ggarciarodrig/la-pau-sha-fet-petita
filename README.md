# La pau s’ha fet petita

Com ha canviat la manera de posar la pau per escrit? Aquesta visualització interactiva explora els acords de pau registrats a PA-X entre el 1990 i el 2025. El recorregut comença amb l’evolució anual, segueix què se signa després del primer acord global i compara els processos de Burundi i Irlanda del Nord. Acaba amb una lectura de l’acord d’Arusha i l’alto el foc del 2003.

Projecte de Gabriel García Rodríguez per a l’assignatura de Visualització de Dades de la UOC.

## Execució en local

La web està feta amb HTML, CSS i JavaScript. Des de la carpeta que conté `index.html`, engega un servidor local amb aquesta ordre.

```bash
python3 -m http.server --bind 127.0.0.1 8000
```

Obre [http://127.0.0.1:8000](http://127.0.0.1:8000) al navegador.

## Què fa cada fitxer

| Fitxer | Funció |
|---|---|
| [`index.html`](index.html) | Defineix la portada, els quatre capítols, els textos i els controls. Carrega el CSS i els scripts. |
| [`estils.css`](estils.css) | Defineix la tipografia, els colors, la disposició de les vistes i l’adaptació a pantalles estretes. |
| [`dades.js`](dades.js) | Conté les dades que consumeixen els gràfics: recomptes anuals, fluxos entre grups, acords dels dos processos i codis dels documents comparats. |
| [`interaccio.js`](interaccio.js) | Construeix la graella anual i les barres per període. Gestiona el filtre de locals, el canvi d’unitat, la selecció de cel·les i el pas al cas de Burundi. |
| [`alluvial.js`](alluvial.js) | Dibuixa les franges del diagrama al·luvial. Quan es tria un grup, en ressalta els fluxos i actualitza els recomptes i el detall. |
| [`cronologies.js`](cronologies.js) | Situa els acords de Burundi i Irlanda del Nord en una escala comuna, obre la fitxa de l’acord seleccionat i genera la matriu que compara els dos documents de Burundi. |
| [`relat.js`](relat.js) | Gestiona el pas de la portada als capítols, els enllaços directes, l’historial del navegador i el focus quan es canvia de capítol. |

## Dades i llicències

- **Codi.** [Llicència MIT](LICENSE).
- **Dades.** `dades.js` conté recomptes i seleccions derivats de [PA-X Peace Agreements Database, v10](https://www.peaceagreements.org/downloads/). Drets d’autor i de base de dades © University of Edinburgh. Les dades derivades es distribueixen sota [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), d’acord amb les [condicions d’ús de PA-X](https://www.peaceagreements.org/cms/documents/8/Terms_of_Use_updated_added_local.pdf).
