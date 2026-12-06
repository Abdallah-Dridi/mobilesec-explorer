import { bilingual } from "./language";
import type { AttackScenario, GenerationSecurityProfile } from "./types";

export const generationsByLanguage = bilingual((t): GenerationSecurityProfile[] => ([
  {
    id: "2g",
    name: "2G - GSM/GPRS",
    period: t("Annees 1990", "1990s"),
    architecture:
      t("Schema du domaine voix GSM : MS/SIM, BTS, BSC, MSC/VLR et HLR/AuC; EIR non represente. Le chiffrement voix se limite surtout au lien radio MS-BTS; GPRS ajoute SGSN/GGSN pour le trafic paquet.", "GSM voice uses MS/SIM, BTS, BSC, MSC/VLR and HLR/AuC. The diagram omits EIR. Voice encryption covers the MS–BTS radio link. GPRS adds SGSN/GGSN for packet traffic."),
    authentication:
      t("Authentification unilaterale par defi/reponse: l'AuC genere RAND, calcule SRES et Kc avec Ki; le mobile renvoie SRES via VLR/MSC.", "One-way challenge and response. The AuC generates RAND and uses Ki to calculate SRES and Kc. The handset returns SRES to the MSC/VLR."),
    encryption:
      t("A3/A8 sont des fonctions d’authentification/derivation, pas des chiffrements; famille A5 pour la confidentialite GSM. Kc GSM classique fait 64 bits (certaines implementations historiques reduisent son entropie); GPRS utilise des variantes GEA.", "A3 authenticates and A8 derives keys. A5 encrypts GSM traffic. Classic Kc is 64 bits, with reduced entropy in some older implementations. GPRS uses GEA."),
    vulnerabilities: [
      t("Pas d'authentification du reseau par le mobile.", "The handset cannot authenticate the network."),
      t("Pas d'integrite forte sur la signalisation et la voix.", "No strong radio signaling integrity."),
      t("Algorithmes A5/1, A5/2 et COMP128v1 historiquement faibles.", "Legacy A5/1, A5/2 and COMP128v1 weaknesses."),
      t("IMSI parfois expose lors de l'attachement initial.", "Initial exchanges may expose IMSI.")
    ],
    attacks: [
      t("IMSI catcher et station de base rogue.", "IMSI catchers and rogue base stations."),
      t("Rejeu de signalisation non protegee; RAND frais indispensable pour l’authentification.", "Replay of unprotected signaling."),
      t("Clonage SIM si Ki est compromise.", "SIM cloning if Ki is compromised."),
      t("Ecoute ou degradation vers un chiffrement faible.", "Eavesdropping or downgrade to weak or null encryption.")
    ],
    countermeasures: [
      t("Utiliser TMSI et le renouveler regulierement.", "Use and regularly refresh TMSI."),
      t("Desactiver A5/0 et A5/2; privilegier A5/3 ou migrations 3G/4G/5G.", "Disable A5/0 and A5/2. Use stronger supported algorithms."),
      t("Surveiller les stations suspectes et anomalies radio.", "Monitor for rogue cells."),
      t("Limiter les tentatives challenge/reponse contre la SIM.", "Limit repeated challenges and protect SIM and AuC secrets.")
    ],
    diagramNodes: [
      { id: "MS", label: "MS + SIM", role: t("Terminal abonne", "Subscriber device"), zone: "terminal" },
      { id: "BTS", label: "BTS", role: t("Station radio 2G", "2G base station"), zone: "radio" },
      { id: "BSC", label: "BSC", role: t("Controleur radio", "Radio controller"), zone: "radio" },
      { id: "MSC", label: "MSC/VLR", role: t("Commutation et mobilite", "Switching and mobility"), zone: "core" },
      { id: "HLR", label: "HLR/AuC", role: t("Abonnes et authentification", "Subscriber data and authentication"), zone: "core" },
      { id: "PSTN", label: "PSTN", role: t("Reseau telephonique externe", "External telephone network"), zone: "external" }
    ],
    diagramLinks: [
      { source: "MS", target: "BTS", label: t("Um chiffre par A5", "A5-encrypted Um") },
      { source: "BTS", target: "BSC", label: "Abis" },
      { source: "BSC", target: "MSC", label: "A" },
      { source: "MSC", target: "HLR", label: "RAND/SRES/Kc" },
      { source: "MSC", target: "PSTN", label: t("Voix/SMS", "Voice/SMS") }
    ],
    references: ["gsm"]
  },
  {
    id: "3g",
    name: "3G - UMTS",
    period: t("Annees 2000", "2000s"),
    architecture:
      t("UE/USIM, NodeB, RNC, MSC/VLR ou SGSN, HLR/AuC; chemin paquet via GGSN omis du schema simplifie. Le RNC devient le point important pour chiffrement et integrite radio.", "UE/USIM, NodeB, RNC, MSC/VLR or SGSN and HLR/AuC. The diagram omits the packet path through GGSN. Radio encryption and integrity terminate at the RNC."),
    authentication:
      t("AKA avec authentification mutuelle: RAND et AUTN permettent au mobile de verifier le reseau; RES est compare a XRES cote VLR/SGSN.", "Mutual AKA. The handset verifies the challenge using RAND and AUTN. The VLR/SGSN compares RES with XRES."),
    encryption:
      t("Cles CK et IK de 128 bits. Algorithmes UEA/UIA, notamment KASUMI et SNOW 3G; fonctions f8 pour confidentialite et f9 pour integrite.", "128-bit CK and IK. UEA/UIA use algorithms including KASUMI and SNOW 3G. Functions f8 and f9 provide confidentiality and integrity respectively."),
    vulnerabilities: [
      t("Manipulation possible de donnees si les interfaces internes sont mal protegees.", "Weakly protected internal interfaces can allow data manipulation."),
      t("Ecoute de trafic si la confidentialite est desactivee par configuration reseau.", "Weak configurations can expose traffic."),
      t("Dependance aux protections SS7 pour l'interconnexion historique.", "Reliance on legacy core network safeguards."),
      t("Risques sur terminaux ou USIM compromis.", "Compromised devices or subscriber modules.")
    ],
    attacks: [
      t("Fausse station et downgrade vers GSM si le terminal accepte la 2G.", "Rogue stations and fallback to 2G."),
      t("Exploitation de signalisation SS7.", "SS7 signaling abuse."),
      t("Acces frauduleux aux donnees de coeur ou de terminaux.", "Unauthorized access to subscriber data."),
      t("Rejeu de defis AKA : rejet par SQN; differences de reponses pouvant affecter la confidentialite.", "Replayed AKA challenges fail freshness checks. Failure responses may leak information.")
    ],
    countermeasures: [
      t("Exiger l'authentification mutuelle AKA.", "Require mutual AKA and verify SQN."),
      t("Activer l'integrite RRC et le chiffrement radio.", "Enable RRC integrity and radio encryption."),
      t("Filtrer et superviser la signalisation inter-operateur.", "Filter and monitor SS7 signaling."),
      t("Durcir HLR/AuC, VLR/SGSN et acces administrateur.", "Harden HLR/AuC, VLR/SGSN and their interfaces.")
    ],
    diagramNodes: [
      { id: "UE", label: "UE + USIM", role: t("Terminal 3G", "3G device"), zone: "terminal" },
      { id: "NodeB", label: "NodeB", role: t("Acces radio", "Radio access"), zone: "radio" },
      { id: "RNC", label: "RNC", role: t("Controle radio et securite", "Radio control and security"), zone: "radio" },
      { id: "VLR", label: "VLR/SGSN", role: t("Authentificateur visite", "Visited network authenticator"), zone: "core" },
      { id: "HLR", label: "HLR/AuC", role: t("Vecteurs AKA", "AKA vectors"), zone: "core" },
      { id: "EXT", label: "Internet/PSTN", role: t("Services externes", "External services"), zone: "external" }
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
    period: t("Annees 2010", "2010s"),
    architecture:
      t("UE, eNodeB, MME, HSS/AuC, SGW, PGW et PCRF. Architecture tout IP avec separation du plan de controle et du plan usager.", "UE and eNodeB connect to the EPC. MME and HSS/AuC handle mobility and authentication. SGW/PGW carry user traffic and PCRF sets policy. The all-IP core separates control and user traffic."),
    authentication:
      t("EPS-AKA, proche de l'AKA 3G, avec KASME puis derivation de cles NAS, RRC et user plane.", "EPS-AKA extends 3G AKA with KASME and separate keys for NAS, RRC and user traffic."),
    encryption:
      t("Algorithmes 128-EEA1/EIA1 (SNOW 3G), 128-EEA2/EIA2 (AES) et 128-EEA3/EIA3 (ZUC). Chiffrement et integrite geres par NAS et AS.", "128-EEA1/EIA1 (SNOW 3G), 128-EEA2/EIA2 (AES) and 128-EEA3/EIA3 (ZUC). NAS and AS manage encryption and integrity."),
    vulnerabilities: [
      t("Messages initiaux avant activation de securite non proteges.", "Initial messages precede security activation."),
      t("LTE initial : plan usager sans integrite; extensions ulterieures selon capacites et politique reseau.", "Early LTE lacked user plane integrity. Extensions depend on support and policy."),
      t("Surface IP plus large dans EPC et interfaces S1.", "A larger IP attack surface in the core."),
      t("Risques Diameter, GTP et mauvaise isolation eNodeB/coeur.", "Diameter and GTP risks and poor isolation between eNodeB and the core.")
    ],
    attacks: [
      t("IMSI catcher LTE sur messages d'identite initiaux.", "IMSI collection during initial LTE exchanges."),
      t("Abus Diameter pour localisation ou interception.", "Diameter abuse for tracking or interception."),
      t("aLTEr : manipulation de donnees LTE sans integrite; attaques GTP/DDoS contre le coeur.", "aLTEr modifies encrypted LTE traffic without integrity protection. GTP and DDoS attacks can target the core."),
      t("Compromission d'eNodeB distant ou tiers.", "Compromise of remote eNodeBs.")
    ],
    countermeasures: [
      t("GUTI pour limiter l'exposition de l'identite.", "Use GUTI to reduce IMSI exposure."),
      t("NAS/RRC integrity et chiffrement EEA/EIA.", "Enable NAS/RRC integrity and encryption."),
      t("SecGW avec IPsec/IKEv2 entre eNodeB et EPC.", "Protect backhaul with SecGW and IPsec/IKEv2."),
      t("Pare-feu Diameter/GTP, sondes et SOC operateur.", "Deploy Diameter/GTP firewalls, segmentation and monitoring.")
    ],
    diagramNodes: [
      { id: "UE", label: "UE + USIM", role: t("Terminal LTE", "LTE device"), zone: "terminal" },
      { id: "eNB", label: "eNodeB", role: "Radio + PDCP", zone: "radio" },
      { id: "MME", label: "MME", role: t("Mobilite et NAS", "Mobility and NAS"), zone: "core" },
      { id: "HSS", label: "HSS/AuC", role: "EPS-AKA", zone: "core" },
      { id: "SGW", label: "SGW/PGW", role: t("Plan usager IP", "IP user plane"), zone: "core" },
      { id: "NET", label: "Internet", role: "Data network", zone: "external" }
    ],
    diagramLinks: [
      { source: "UE", target: "eNB", label: t("RRC/UP chiffre", "Encrypted RRC/UP") },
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
    period: t("Annees 2020", "2020s"),
    architecture:
      t("UE, gNB et coeur 5G SBA: AMF/SEAF, AUSF, UDM/ARPF/SIDF, SMF, UPF, PCF, NRF, NEF et SEPP pour l'interconnexion.", "UE and gNB connect to the 5G service-based core. AMF/SEAF, AUSF and UDM handle access and authentication. SMF manages sessions and UPF forwards user traffic. Other functions include ARPF, SIDF, PCF, NRF, NEF and SEPP for interconnection."),
    authentication:
      t("5G-AKA ou EAP-AKA'. En 5G SA, le SUPI peut etre dissimule en SUCI par ECIES non nul (le schema nul ne protege pas l’identite); AUSF/UDM controlent l’authentification; AUSF fournit KSEAF au SEAF et l’AMF derive KAMF.", "5G-AKA or EAP-AKA′. In standalone 5G, non-null ECIES conceals the subscriber identity in SUCI. The null scheme provides no concealment. AUSF/UDM oversee authentication. AUSF supplies KSEAF to SEAF and AMF derives KAMF."),
    encryption:
      t("Cles NAS, RRC et user plane derivees depuis KSEAF/KAMF/KgNB. 128-NEA1/NIA1 (SNOW 3G), 128-NEA2/NIA2 (AES), 128-NEA3/NIA3 (ZUC); integrite du plan usager selon capacites et politique.", "NAS, RRC and user plane keys derive from KSEAF/KAMF/KgNB. 128-NEA/NIA variants use SNOW 3G, AES or ZUC. User plane integrity depends on capabilities and policy."),
    vulnerabilities: [
      t("Complexite SBA, API et fonctions virtualisees.", "Complex service APIs and cloud functions."),
      t("Risques de mauvaise configuration des slices ou fonctions exposees.", "Misconfigured credentials, permissions or slice isolation."),
      t("Attaques possibles sur roaming/interconnexion sans SEPP robuste.", "Roaming and interconnection attacks where SEPP protection is weak."),
      t("Compatibilite NSA/4G pouvant conserver des faiblesses LTE.", "NSA deployments can inherit LTE dependencies.")
    ],
    attacks: [
      t("Fausses stations : collecte de metadonnees, leurres et deni de service restent possibles.", "Rogue cells can collect metadata, lure devices and cause denial of service."),
      t("Abus d'API SBA ou mauvaise exposition NEF/NRF.", "Service API abuse or misconfigured NEF/NRF exposure."),
      t("Attaques sur slicing, orchestration cloud ou UPF.", "Attacks on slices, orchestration or cloud infrastructure."),
      t("Risque d'identite si SUCI n'est pas correctement configure.", "Identity exposure under the null SUCI scheme.")
    ],
    countermeasures: [
      t("SUCI avec ECIES non nul cote UE; SIDF retrouve le SUPI dans le reseau d'origine.", "Use non-null ECIES for SUCI."),
      t("SEPP pour securiser l'interconnexion entre reseaux.", "Secure interconnection with SEPP."),
      t("Zero-trust interne, TLS, OAuth/API security sur SBA.", "Verify internal service identities and permissions using TLS and OAuth."),
      t("Supervision, detection de fausses stations et durcissement cloud.", "Monitor for rogue cells and harden cloud infrastructure.")
    ],
    diagramNodes: [
      { id: "UE", label: "UE + USIM", role: t("Terminal 5G", "5G device"), zone: "terminal" },
      { id: "gNB", label: "gNB", role: t("Acces NR", "NR access"), zone: "radio" },
      { id: "AMF", label: "AMF/SEAF", role: t("Acces, mobilite, ancrage", "Access, mobility and security anchor"), zone: "core" },
      { id: "AUSF", label: "AUSF", role: t("Serveur authentification", "Authentication server"), zone: "core" },
      { id: "UDM", label: "UDM/ARPF/SIDF", role: t("Donnees et SUPI/SUCI", "Subscriber data and SUPI/SUCI"), zone: "core" },
      { id: "UPF", label: "UPF", role: t("Plan utilisateur", "User plane"), zone: "core" },
      { id: "DN", label: "DN", role: t("Reseau de donnees", "Data network"), zone: "external" }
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
]));

export const attackScenariosByLanguage = bilingual((t): AttackScenario[] => ([
  {
    id: "alter", title: t("aLTEr / manipulation LTE", "aLTEr / LTE traffic manipulation"),
    description: t("Attaque publiee en laboratoire : une station intermediaire modifie du trafic LTE chiffre sans integrite, notamment pour rediriger des requetes DNS. Conditions radio et materiel specialise requis.", "In a published lab experiment, a relay modified encrypted LTE traffic without integrity protection to redirect DNS requests. Specific radio conditions and specialized equipment were required."),
    impactedGenerations: ["4g"],
    countermeasures: [t("TLS applicatif avec verification des certificats", "Application TLS with certificate verification"), t("Integrite du plan usager lorsque supportee et activee", "User plane integrity where supported and enabled"), t("Supervision des anomalies radio", "Monitor traffic anomalies")],
    severity: "Elevee"
  },
  {
    id: "imsi-catcher",
    title: t("IMSI catcher / fausse station", "IMSI catcher / rogue station"),
    description:
      t("Station radio frauduleuse qui force ou observe l'identification d'un abonne et peut degrader la securite si le reseau le permet.", "A rogue cell requests subscriber identifiers or attempts a downgrade. Exposure depends on the generation and configuration."),
    impactedGenerations: ["2g", "3g", "4g", "5g"],
    countermeasures: [t("Desactiver la 2G si possible; AKA mutuel en 3G+", "Disable 2G where possible"), t("TMSI/GUTI; SUCI non nul en 5G SA", "TMSI/GUTI and non-null SUCI in standalone 5G"), t("Detection radio et limitation des identifications", "Detect rogue cells and restrict fallback"), t("Desactivation des algorithmes faibles", "Disable weak algorithms")],
    severity: "Elevee"
  },
  {
    id: "replay",
    title: t("Replay de signalisation", "Signaling replay"),
    description:
      t("Repetition d'un message intercepte afin de tromper une procedure d'acces ou de perturber une session.", "An attacker repeats an earlier message to exploit missing freshness checks."),
    impactedGenerations: ["2g", "3g"],
    countermeasures: [t("Compteurs", "Counters"), t("MAC d'integrite", "Message authentication codes"), t("RAND non reutilise", "Fresh RAND challenges"), t("Synchronisation SQN en AKA (3G+)", "SQN synchronization in AKA")],
    severity: "Moyenne"
  },
  {
    id: "sim-cloning",
    title: t("Clonage SIM", "SIM cloning"),
    description:
      t("Compromission de Ki ou exploitation de challenge/reponse pour reproduire l'identite d'un abonne.", "Exposure of Ki or weaknesses in legacy SIM implementations can allow impersonation."),
    impactedGenerations: ["2g"],
    countermeasures: [t("SIM durcie", "Hardened SIM"), t("Limitation des tentatives", "Limit authentication attempts"), t("Migration vers AKA moderne", "Migrate to modern AKA"), t("Supervision fraude", "Fraud monitoring")],
    severity: "Elevee"
  },
  {
    id: "ss7-diameter",
    title: "SS7 / Diameter",
    description:
      t("Abus de la signalisation inter-operateur pour localiser un abonne, intercepter certains flux ou contourner des controles.", "Interconnection signaling abuse can expose location or redirect communications."),
    impactedGenerations: ["2g", "3g", "4g"],
    countermeasures: [t("Pare-feu SS7/Diameter", "SS7/Diameter firewall"), t("Sondes", "Monitoring probes"), t("Regles de roaming", "Roaming policies"), t("SOC operateur", "Operator SOC")],
    severity: "Elevee"
  },
  {
    id: "simbox",
    title: "SIMBOX",
    description:
      t("Terminaison frauduleuse d'appels internationaux via des SIM locales, causant pertes de revenus et degradation de qualite.", "International calls are fraudulently terminated through local SIMs, reducing revenue and service quality."),
    impactedGenerations: ["2g", "3g", "4g"],
    countermeasures: [t("Analyse CDR", "Call detail record analysis"), t("Detection volume/duree", "Detect unusual call volumes and durations"), t("Correlation geographique", "Geographic correlation"), t("Blocage SIM suspectes", "Block suspicious SIMs")],
    severity: "Variable"
  },
  {
    id: "sba-api",
    title: t("Exposition SBA/API 5G", "5G service API exposure"),
    description:
      t("Mauvaise protection des fonctions 5G cloud-native, des API internes ou de l'exposition NEF/NRF.", "Poorly protected core services may allow unauthorized access to subscriber data."),
    impactedGenerations: ["5g"],
    countermeasures: ["TLS", t("Controle d'acces API", "API access controls"), "Segmentation", t("Journalisation et supervision", "Logging and monitoring")],
    severity: "Moyenne"
  }
]));
