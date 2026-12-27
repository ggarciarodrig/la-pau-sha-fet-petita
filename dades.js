// Les dades del pilot provenen de PA-X v10, directament o via els CSV de prova de la PR2.
// Aquest fitxer es carrega abans d'interaccio.js i es pot llegir en local
// quan s'obre l'HTML directament amb el navegador.
// Cada bloc conserva només els camps o recomptes que necessita la seva
// vista. Mantenim els identificadors de PA-X quan cal obrir una fitxa.

// 01_evolucio_anual.csv. Comptem les files per fase i any i, dins de cada
// grup, les files amb l'abast «Local». Cada parell conté [total, locals].
// La primera posició de cada fila correspon a 1990 i l'última a 2025.
// En conjunt hi ha 2.257 acords, dels quals 396 són locals. Per tant, el
// filtre inicial deixa 1.861 acords. La vista anual fa servir aquests
// recomptes. Les dates dels dos casos provenen del CSV de cronologies.
const recomptes = {
  "Prenegociació": [[18, 0], [32, 1], [33, 2], [27, 0], [27, 1], [21, 0], [19, 0], [26, 0], [22, 0], [38, 0], [38, 0], [25, 0], [16, 0], [16, 0], [7, 0], [5, 0], [14, 1], [9, 0], [13, 2], [8, 1], [9, 0], [8, 1], [10, 2], [7, 3], [17, 3], [14, 4], [13, 5], [12, 3], [17, 6], [4, 1], [3, 0], [6, 0], [10, 3], [20, 7], [25, 5], [13, 1]],
  "Alto el foc": [[9, 0], [16, 1], [25, 2], [31, 1], [24, 0], [13, 1], [5, 0], [5, 0], [9, 0], [11, 0], [5, 0], [11, 0], [14, 1], [11, 0], [6, 0], [2, 0], [8, 0], [4, 0], [13, 3], [4, 4], [4, 1], [7, 1], [15, 1], [9, 2], [30, 21], [19, 14], [25, 16], [28, 23], [27, 20], [12, 5], [19, 4], [3, 0], [8, 0], [24, 2], [14, 3], [13, 0]],
  "Parcial": [[9, 0], [21, 0], [10, 0], [17, 2], [21, 0], [16, 0], [19, 0], [19, 0], [19, 1], [18, 3], [9, 2], [13, 1], [18, 4], [9, 2], [13, 1], [11, 2], [17, 2], [14, 4], [24, 5], [16, 7], [9, 1], [19, 3], [25, 3], [12, 2], [19, 6], [18, 5], [18, 11], [24, 19], [25, 20], [30, 25], [13, 5], [10, 7], [8, 3], [19, 6], [14, 5], [18, 6]],
  "Global": [[2, 0], [7, 0], [3, 0], [5, 0], [8, 0], [3, 0], [3, 1], [2, 1], [4, 0], [2, 0], [3, 0], [5, 0], [2, 0], [5, 0], [2, 0], [7, 0], [7, 0], [7, 5], [0, 0], [2, 0], [1, 1], [5, 0], [1, 0], [3, 1], [3, 2], [5, 0], [6, 3], [1, 1], [7, 3], [4, 2], [4, 3], [1, 0], [1, 0], [1, 0], [1, 1], [1, 0]],
  "Implementació": [[5, 0], [6, 0], [10, 0], [13, 2], [11, 0], [11, 0], [21, 0], [18, 1], [13, 0], [16, 1], [7, 0], [5, 0], [9, 0], [11, 0], [16, 1], [5, 0], [15, 0], [7, 1], [14, 0], [16, 3], [8, 0], [13, 0], [11, 0], [12, 0], [15, 0], [10, 0], [17, 3], [9, 1], [8, 6], [5, 3], [2, 0], [13, 2], [9, 0], [14, 0], [8, 1], [17, 2]],
  "Renovació": [[1, 0], [2, 0], [2, 0], [0, 0], [2, 0], [1, 0], [0, 0], [2, 0], [0, 0], [1, 0], [0, 0], [2, 0], [0, 0], [1, 0], [4, 0], [1, 0], [3, 0], [2, 0], [2, 0], [1, 0], [1, 0], [1, 0], [1, 0], [0, 0], [0, 0], [4, 1], [0, 0], [4, 0], [2, 0], [2, 0], [3, 0], [3, 0], [1, 0], [0, 0], [0, 0], [0, 0]],
  "Altres": [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [2, 2], [1, 1], [1, 0], [1, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
};

// Són els set temes del CSV 03_lectura_dels_acords.csv. Recuperem del
// PA-X original els codis d'Arusha (306) i de l'alto el foc (568).
// El repartiment polític del poder també té etiquetes per grau de detall.
const temesBurundi = [
  ["Dones, nenes i gènere", 1, 0],
  ["Persones refugiades i desplaçades", 3, 0],
  ["Eleccions", 3, 0],
  ["Repartiment polític del poder", 3, 1, ["Absent", "Només esment", "Alguns detalls", "Detallat"]],
  ["Societat civil", 1, 0],
  ["Víctimes", 3, 0],
  ["Alto el foc", 3, 3],
];

// 04_alluvial_processos.csv. Cada franja conté [origen, destinació,
// nombre de processos]. Comptem cada procés una vegada a cada pas.
// El mateix identificador, per exemple «altra», pot rebre una franja
// del primer pas i repartir-la en diverses franges cap al tercer.
// El pas central observa només la primera data posterior. El darrer
// inclou aquella data i la resta de dates posteriors al primer global.
const fluxosProcessos = [
  ["global", "implementacio", 10],
  ["global", "altra", 38],
  ["global", "diverses", 1],
  ["global", "sense", 17],
  ["implementacio", "nomes", 5],
  ["implementacio", "mixt", 5],
  ["altra", "mixt", 23],
  ["altra", "altres", 15],
  ["diverses", "mixt", 1],
  ["sense", "cap", 17],
];

// 02_cronologia_processos.csv. Les files són [id PA-X, data, fase,
// títol, nivell visual]. El nivell separa dates properes en vertical.
// Les distàncies horitzontals es calculen amb les dates originals.
// Les files de cada procés van per ordre de data. Això permet recórrer
// els acords amb les fletxes en el mateix ordre que a la cronologia.
const acordsCronologies = {
  "Burundi": [
    [1045, "1994-07-06", "Prenegociació", "Déclaration des partis politiques agrées et du gouvernement contre les fauteurs de guerre et en faveur de la paix et de la sécurité", 0],
    [303, "1994-09-10", "Prenegociació", "Agreement Embodying a Convention on Governance between the Forces for Democratic Change and the Political Parties of the Opposition", -1],
    [380, "1998-06-21", "Prenegociació", "Declaration by the Participants to the Peace Negotiations in Burundi", 0],
    [306, "2000-08-28", "Global", "Arusha Peace and Reconciliation Agreement for Burundi", 0],
    [1425, "2001-10-28", "Global", "Constitution de transition du 28 octobre 2001", 0],
    [321, "2002-12-02", "Alto el foc", "Ceasefire Agreement between the Transitional Government of Burundi and the Conseil National pour la Defence de la Democratie-Forces pour la Defense de la Democratie", 0],
    [1904, "2003-01-25", "Alto el foc", "Memorandum of Agreement for the Implementation of the Ceasefire Agreement Signed on 07/10/2002", -1],
    [1304, "2003-01-27", "Alto el foc", "Joint Declaration of Agreement between the Government of Burundi and the CNDD-FDD (The Pretorial Protocol)", -2],
    [582, "2003-10-08", "Implementació", "The Pretoria Protocol on Political, Defence and Security Power Sharing in Burundi", 0],
    [565, "2003-11-02", "Parcial", "Forces Technical Agreement between the Transitional Government of the Republic of Burundi and the CNDD-FDD", -1],
    [584, "2003-11-02", "Parcial", "The Protocol on Outstanding Issues of Political, Defence and Security Power Sharing in Burundi ('Pretoria II Protocol')", -2],
    [568, "2003-11-16", "Alto el foc", "The Global Ceasefire Agreement", -3],
    [1419, "2003-11-21", "Global", "Loi du 21 novembre 2003 portant amendement à la Constitution de Transition du 28 octobre 2001", -4],
    [202, "2004-08-06", "Parcial", "Accord de Partage de Pouvoir au Burundi", 0],
    [1421, "2005-03-18", "Global", "Constitution of 18 March 2005", 0],
    [702, "2006-06-18", "Global", "Dar-es-Salaam Agreement on Principles Towards lasting Peace, Security, and Stability in Burundi", 0],
    [336, "2006-09-07", "Alto el foc", "Comprehensive Ceasefire Agreement between the Government of the Republic of Burundi and the Palipehutu - FNL", -1],
    [711, "2008-05-26", "Alto el foc", "Déclaration conjointe du Palipehutu FNL et du gouvernement du Burundi relative à la cessation des hostilités", 0],
    [1905, "2008-06-10", "Implementació", "Magaliesburg Declaration on the Burundi Peace Process", -1],
    [712, "2008-12-04", "Implementació", "Déclaration du Sommet des chefs d'Etats et de gouvernements de l'initiative régionale sur le processus de Paix au Burundi", -2],
    [1907, "2009-01-09", "Parcial", "Declaration of the Palipehutu-FNL", 0],
    [713, "2009-04-08", "Implementació", "Déclaration du Directoire Politique du processus de paix au Burundi sur le processus de mise en oeuvre des décisions conjointes prises à Pretoria", -1],
  ],
  "Irlanda del Nord": [
    [127, "1993-12-15", "Prenegociació", "Joint Declaration Issued by The Prime Minister Rt John Major MP and the Taoiseach Mr Albert Reynolds TD (Downing Street Declaration)", 0],
    [1257, "1994-08-31", "Alto el foc", "IRA Ceasefire Statement", 0],
    [1258, "1994-10-13", "Alto el foc", "Combined Loyalist Military Command Ceasefire Statement", -1],
    [128, "1995-02-22", "Prenegociació", "A New Framework Agreement: A Shared Understanding between the British and Irish Governments to Assist Discussion and Negotiation Involving the Northern Ireland Parties", -2],
    [1259, "1995-11-28", "Prenegociació", "Joint Communique", 0],
    [136, "1996-01-22", "Prenegociació", "Mitchell Report", -1],
    [1250, "1996-03-15", "Prenegociació", "Northern Ireland: Ground Rules for Substantive All-Party Negotiations", -2],
    [1253, "1996-07-29", "Prenegociació", "Rules of Procedure", 0],
    [1260, "1997-06-25", "Prenegociació", "Text of Document on Decommissioning", 0],
    [129, "1997-08-26", "Prenegociació", "Agreement between the Government of Ireland and the Government of the United Kingdom establishing the Independent International Commission on Decommissioning", -1],
    [1251, "1998-01-12", "Prenegociació", "Joint Statement by the British and Irish Governments and Propositions on Heads of Agreement (Lancaster House)", -2],
    [556, "1998-04-10", "Global", "The Agreement Reached in the Multi-Party Negotiations (Good Friday Agreement or Belfast Agreement)", 0],
    [1266, "1998-12-18", "Implementació", "Agreement Reached on Departments and Cross-border Bodies", 0],
    [130, "1999-03-08", "Implementació", "Agreement between the Government of the United Kingdom of Great Britain and Northern Ireland and the Government of Ireland establishing a British-Irish Council", -1],
    [131, "1999-03-08", "Implementació", "Agreement between the Government of Great Britain and Northern Ireland and the Government of Ireland establishing Implementation Bodies", -2],
    [982, "1999-03-08", "Implementació", "Agreement between the United Kingdom of Great Britain and Northern Ireland and Ireland establishing a North/South Ministerial Council", -3],
    [121, "1999-04-01", "Implementació", "Declaration issued by British and Irish Governments, Hillsborough", -4],
    [1268, "2000-05-05", "Implementació", "Joint Statement by the British and Irish Governments (Friday evening statement)", 0],
    [1267, "2000-05-06", "Implementació", "Joint Statement by Tony Blair and Bertie Ahern (Saturday afternoon statement)", -1],
    [1269, "2000-05-06", "Implementació", "Letter from British and Irish governments to the political parties in Northern Ireland (Saturday morning)", -2],
    [1270, "2000-05-06", "Implementació", "Statement by the Irish Republican Army (IRA) (Saturday)", -3],
    [125, "2001-08-01", "Implementació", "Implementation of the Good Friday Agreement: Proposals by the Two Governments", 0],
    [132, "2003-04-01", "Implementació", "Joint Declaration by the British and Irish Governments", 0],
    [134, "2003-04-01", "Implementació", "Agreement between the British and Irish Governments: Monitoring and Compliance", -1],
    [135, "2003-05-01", "Implementació", "Proposals in Relation to On the Runs", -2],
    [124, "2004-12-08", "Implementació", "Proposals for a Comprehensive Agreement", 0],
    [123, "2006-01-26", "Prenegociació", "Joint Statement January 2006", 0],
    [122, "2006-04-06", "Implementació", "Joint Strategy for the Restoration of the Assembly and Executive", -1],
    [126, "2006-10-13", "Implementació", "St Andrews Agreement", 0],
    [764, "2010-02-05", "Implementació", "Hillsborough Castle Agreement", 0],
    [903, "2014-12-23", "Implementació", "Stormont House Agreement", 0],
    [904, "2014-12-23", "Implementació", "Stormont House Agreement Financial Annex", -1],
    [1435, "2015-11-17", "Implementació", "A Fresh Start: The Stormont Agreement and Implementation Plan", 0],
    [1801, "2016-09-13", "Implementació", "Agreement between the Government of the United Kingdom of Great Britain and Northern Ireland and the Government of Ireland Establishing the Independent Reporting Commission", 0],
    [2270, "2020-01-10", "Implementació", "New Decade, New Approach", 0],
    [2842, "2025-09-19", "Implementació", "A Joint Framework between the Government of the United Kingdom of Great Britain and Northern Ireland and the Government of Ireland", 0],
  ],
};
