import type { AttackScenario, GenerationSecurityProfile } from "./types";

export const generations: GenerationSecurityProfile[] = [
  {
    id: "2g",
    name: "2G - GSM/GPRS",
    period: "Annees 1990",
    architecture:
      "Schema du domaine voix GSM : MS/SIM, BTS, BSC, MSC/VLR et HLR/AuC; EIR non represente. Le chiffrement voix se limite surtout au lien radio MS-BTS; GPRS ajoute SGSN/GGSN pour le trafic paquet.",
    authentication:
      "Authentification unilaterale par defi/reponse: l'AuC genere RAND, calcule SRES et Kc avec Ki; le mobile renvoie SRES via VLR/MSC.",
    encryption:
      "A3/A8 sont des fonctions d’authentification/derivation, pas des chiffrements; famille A5 pour la confidentialite GSM. Kc GSM classique fait 64 bits (certaines implementations historiques reduisent son entropie); GPRS utilise des variantes GEA.",
    vulnerabilities: [
      "Pas d'authentification du reseau par le mobile.",
      "Pas d'integrite forte sur la signalisation et la voix.",
      "Algorithmes A5/1, A5/2 et COMP128v1 historiquement faibles.",
      "IMSI parfois expose lors de l'attachement initial."
    ],
    attacks: [
      "IMSI catcher et station de base rogue.",
      "Rejeu de signalisation non protegee; RAND frais indispensable pour l’authentification.",
      "Clonage SIM si Ki est compromise.",
      "Ecoute ou degradation vers un chiffrement faible."
    ],
    countermeasures: [
      "Utiliser TMSI et le renouveler regulierement.",
      "Desactiver A5/0 et A5/2; privilegier A5/3 ou migrations 3G/4G/5G.",
      "Surveiller les stations suspectes et anomalies radio.",
      "Limiter les tentatives challenge/reponse contre la SIM."
    ],
    diagramNodes: [
      { id: "MS", label: "MS + SIM", role: "Terminal abonne", zone: "terminal" },
      { id: "BTS", label: "BTS", role: "Station radio 2G", zone: "radio" },
      { id: "BSC", label: "BSC", role: "Controleur radio", zone: "radio" },
      { id: "MSC", label: "MSC/VLR", role: "Commutation et mobilite", zone: "core" },
      { id: "HLR", label: "HLR/AuC", role: "Abonnes et authentification", zone: "core" },
      { id: "PSTN", label: "PSTN", role: "Reseau telephonique externe", zone: "external" }
    ],
    diagramLinks: [
      { source: "MS", target: "BTS", label: "Um chiffre par A5" },
      { source: "BTS", target: "BSC", label: "Abis" },
      { source: "BSC", target: "MSC", label: "A" },
      { source: "MSC", target: "HLR", label: "RAND/SRES/Kc" },
      { source: "MSC", target: "PSTN", label: "Voix/SMS" }
    ],
    references: ["gsm"]
  },
  {
    id: "3g",
    name: "3G - UMTS",
    period: "Annees 2000",
    architecture:
      "UE/USIM, NodeB, RNC, MSC/VLR ou SGSN, HLR/AuC; chemin paquet via GGSN omis du schema simplifie. Le RNC devient le point important pour chiffrement et integrite radio.",
    authentication:
      "AKA avec authentification mutuelle: RAND et AUTN permettent au mobile de verifier le reseau; RES est compare a XRES cote VLR/SGSN.",
    encryption:
      "Cles CK et IK de 128 bits. Algorithmes UEA/UIA, notamment KASUMI et SNOW 3G; fonctions f8 pour confidentialite et f9 pour integrite.",
    vulnerabilities: [
      "Manipulation possible de donnees si les interfaces internes sont mal protegees.",
      "Ecoute de trafic si la confidentialite est desactivee par configuration reseau.",
      "Dependance aux protections SS7 pour l'interconnexion historique.",
      "Risques sur terminaux ou USIM compromis."
    ],
    attacks: [
      "Fausse station et downgrade vers GSM si le terminal accepte la 2G.",
      "Exploitation de signalisation SS7.",
      "Acces frauduleux aux donnees de coeur ou de terminaux.",
      "Rejeu de defis AKA : rejet par SQN; differences de reponses pouvant affecter la confidentialite."
    ],
    countermeasures: [
      "Exiger l'authentification mutuelle AKA.",
      "Activer l'integrite RRC et le chiffrement radio.",
      "Filtrer et superviser la signalisation inter-operateur.",
      "Durcir HLR/AuC, VLR/SGSN et acces administrateur."
    ],
    diagramNodes: [
      { id: "UE", label: "UE + USIM", role: "Terminal 3G", zone: "terminal" },
      { id: "NodeB", label: "NodeB", role: "Acces radio", zone: "radio" },
      { id: "RNC", label: "RNC", role: "Controle radio et securite", zone: "radio" },
      { id: "VLR", label: "VLR/SGSN", role: "Authentificateur visite", zone: "core" },
      { id: "HLR", label: "HLR/AuC", role: "Vecteurs AKA", zone: "core" },
      { id: "EXT", label: "Internet/PSTN", role: "Services externes", zone: "external" }
    ],
    diagramLinks: [
      { source: "UE", target: "NodeB", label: "Uu" },
      { source: "NodeB", target: "RNC", label: "Iub" },
      { source: "RNC", target: "VLR", label: "Iu" },
      { source: "VLR", target: "HLR", label: "AV: RAND/XRES/CK/IK/AUTN" },
      { source: "VLR", target: "EXT", label: "CS/PS" }
    ],
    references: ["umts"]
  },
  {
    id: "4g",
    name: "4G - LTE/EPC",
    period: "Annees 2010",
    architecture:
      "UE, eNodeB, MME, HSS/AuC, SGW, PGW et PCRF. Architecture tout IP avec separation du plan de controle et du plan usager.",
    authentication:
      "EPS-AKA, proche de l'AKA 3G, avec KASME puis derivation de cles NAS, RRC et user plane.",
    encryption:
      "Algorithmes 128-EEA1/EIA1 (SNOW 3G), 128-EEA2/EIA2 (AES) et 128-EEA3/EIA3 (ZUC). Chiffrement et integrite geres par NAS et AS.",
    vulnerabilities: [
      "Messages initiaux avant activation de securite non proteges.",
      "LTE initial : plan usager sans integrite; extensions ulterieures selon capacites et politique reseau.",
      "Surface IP plus large dans EPC et interfaces S1.",
      "Risques Diameter, GTP et mauvaise isolation eNodeB/coeur."
    ],
    attacks: [
      "IMSI catcher LTE sur messages d'identite initiaux.",
      "Abus Diameter pour localisation ou interception.",
      "aLTEr : manipulation de donnees LTE sans integrite; attaques GTP/DDoS contre le coeur.",
      "Compromission d'eNodeB distant ou tiers."
    ],
    countermeasures: [
      "GUTI pour limiter l'exposition de l'identite.",
      "NAS/RRC integrity et chiffrement EEA/EIA.",
      "SecGW avec IPsec/IKEv2 entre eNodeB et EPC.",
      "Pare-feu Diameter/GTP, sondes et SOC operateur."
    ],
    diagramNodes: [
      { id: "UE", label: "UE + USIM", role: "Terminal LTE", zone: "terminal" },
      { id: "eNB", label: "eNodeB", role: "Radio + PDCP", zone: "radio" },
      { id: "MME", label: "MME", role: "Mobilite et NAS", zone: "core" },
      { id: "HSS", label: "HSS/AuC", role: "EPS-AKA", zone: "core" },
      { id: "SGW", label: "SGW/PGW", role: "Plan usager IP", zone: "core" },
      { id: "NET", label: "Internet", role: "Data network", zone: "external" }
    ],
    diagramLinks: [
      { source: "UE", target: "eNB", label: "RRC/UP chiffre" },
      { source: "eNB", target: "MME", label: "S1-MME" },
      { source: "MME", target: "HSS", label: "Diameter AKA" },
      { source: "eNB", target: "SGW", label: "S1-U GTP-U" },
      { source: "SGW", target: "NET", label: "IP" }
    ],
    references: ["lte", "alter"]
  },
  {
    id: "5g",
    name: "5G - NR/5GC",
    period: "Annees 2020",
    architecture:
      "UE, gNB et coeur 5G SBA: AMF/SEAF, AUSF, UDM/ARPF/SIDF, SMF, UPF, PCF, NRF, NEF et SEPP pour l'interconnexion.",
    authentication:
      "5G-AKA ou EAP-AKA'. En 5G SA, le SUPI peut etre dissimule en SUCI par ECIES non nul (le schema nul ne protege pas l’identite); AUSF/UDM controlent l’authentification; AUSF fournit KSEAF au SEAF et l’AMF derive KAMF.",
    encryption:
      "Cles NAS, RRC et user plane derivees depuis KSEAF/KAMF/KgNB. 128-NEA1/NIA1 (SNOW 3G), 128-NEA2/NIA2 (AES), 128-NEA3/NIA3 (ZUC); integrite du plan usager selon capacites et politique.",
    vulnerabilities: [
      "Complexite SBA, API et fonctions virtualisees.",
      "Risques de mauvaise configuration des slices ou fonctions exposees.",
      "Attaques possibles sur roaming/interconnexion sans SEPP robuste.",
      "Compatibilite NSA/4G pouvant conserver des faiblesses LTE."
    ],
    attacks: [
      "Fausses stations : collecte de metadonnees, leurres et deni de service restent possibles.",
      "Abus d'API SBA ou mauvaise exposition NEF/NRF.",
      "Attaques sur slicing, orchestration cloud ou UPF.",
      "Risque d'identite si SUCI n'est pas correctement configure."
    ],
    countermeasures: [
      "SUCI avec ECIES non nul cote UE; SIDF retrouve le SUPI dans le reseau d'origine.",
      "SEPP pour securiser l'interconnexion entre reseaux.",
      "Zero-trust interne, TLS, OAuth/API security sur SBA.",
      "Supervision, detection de fausses stations et durcissement cloud."
    ],
    diagramNodes: [
      { id: "UE", label: "UE + USIM", role: "Terminal 5G", zone: "terminal" },
      { id: "gNB", label: "gNB", role: "Acces NR", zone: "radio" },
      { id: "AMF", label: "AMF/SEAF", role: "Acces, mobilite, ancrage", zone: "core" },
      { id: "AUSF", label: "AUSF", role: "Serveur authentification", zone: "core" },
      { id: "UDM", label: "UDM/ARPF/SIDF", role: "Donnees et SUPI/SUCI", zone: "core" },
      { id: "UPF", label: "UPF", role: "Plan utilisateur", zone: "core" },
      { id: "DN", label: "DN", role: "Reseau de donnees", zone: "external" }
    ],
    diagramLinks: [
      { source: "UE", target: "gNB", label: "NR radio" },
      { source: "gNB", target: "AMF", label: "N2/NAS" },
      { source: "AMF", target: "AUSF", label: "5G-AKA" },
      { source: "AUSF", target: "UDM", label: "HE AV / SUPI" },
      { source: "gNB", target: "UPF", label: "N3" },
      { source: "UPF", target: "DN", label: "N6" }
    ],
    references: ["fiveg"]
  }
];

export const attackScenarios: AttackScenario[] = [
  {
    id: "alter", title: "aLTEr / manipulation LTE",
    description: "Attaque publiee en laboratoire : une station intermediaire modifie du trafic LTE chiffre sans integrite, notamment pour rediriger des requetes DNS. Conditions radio et materiel specialise requis.",
    impactedGenerations: ["4g"],
    countermeasures: ["TLS applicatif avec verification des certificats", "Integrite du plan usager lorsque supportee et activee", "Supervision des anomalies radio"],
    severity: "Elevee"
  },
  {
    id: "imsi-catcher",
    title: "IMSI catcher / fausse station",
    description:
      "Station radio frauduleuse qui force ou observe l'identification d'un abonne et peut degrader la securite si le reseau le permet.",
    impactedGenerations: ["2g", "3g", "4g", "5g"],
    countermeasures: ["Desactiver la 2G si possible; AKA mutuel en 3G+", "TMSI/GUTI; SUCI non nul en 5G SA", "Detection radio et limitation des identifications", "Desactivation des algorithmes faibles"],
    severity: "Elevee"
  },
  {
    id: "replay",
    title: "Replay de signalisation",
    description:
      "Repetition d'un message intercepte afin de tromper une procedure d'acces ou de perturber une session.",
    impactedGenerations: ["2g", "3g"],
    countermeasures: ["Compteurs", "MAC d'integrite", "RAND non reutilise", "Synchronisation SQN en AKA (3G+)"],
    severity: "Moyenne"
  },
  {
    id: "sim-cloning",
    title: "Clonage SIM",
    description:
      "Compromission de Ki ou exploitation de challenge/reponse pour reproduire l'identite d'un abonne.",
    impactedGenerations: ["2g"],
    countermeasures: ["SIM durcie", "Limitation des tentatives", "Migration vers AKA moderne", "Supervision fraude"],
    severity: "Elevee"
  },
  {
    id: "ss7-diameter",
    title: "SS7 / Diameter",
    description:
      "Abus de la signalisation inter-operateur pour localiser un abonne, intercepter certains flux ou contourner des controles.",
    impactedGenerations: ["2g", "3g", "4g"],
    countermeasures: ["Pare-feu SS7/Diameter", "Sondes", "Regles de roaming", "SOC operateur"],
    severity: "Elevee"
  },
  {
    id: "simbox",
    title: "SIMBOX",
    description:
      "Terminaison frauduleuse d'appels internationaux via des SIM locales, causant pertes de revenus et degradation de qualite.",
    impactedGenerations: ["2g", "3g", "4g"],
    countermeasures: ["Analyse CDR", "Detection volume/duree", "Correlation geographique", "Blocage SIM suspectes"],
    severity: "Variable"
  },
  {
    id: "sba-api",
    title: "Exposition SBA/API 5G",
    description:
      "Mauvaise protection des fonctions 5G cloud-native, des API internes ou de l'exposition NEF/NRF.",
    impactedGenerations: ["5g"],
    countermeasures: ["TLS", "Controle d'acces API", "Segmentation", "Journalisation et supervision"],
    severity: "Moyenne"
  }
];
