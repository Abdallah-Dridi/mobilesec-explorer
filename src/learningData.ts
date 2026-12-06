import { bilingual } from "./language";
import type {
  AuthLearningStep,
  GenerationId,
  LearningChallenge,
  SecurityLens
} from "./types";

export const authSequencesByLanguage = bilingual((t): Record<GenerationId, AuthLearningStep[]> => ({
  "2g": [
    {
      from: "device",
      to: "core",
      title: t("Le mobile annonce son identite", "The handset identifies itself"),
      payload: ["TMSI", t("IMSI si inconnu", "IMSI if unknown")],
      explanation: t("Le MSC/VLR doit retrouver l'abonne. Si le TMSI n'est pas reconnu, l'IMSI peut traverser la radio en clair.", "The MSC/VLR looks up the temporary identity and may request IMSI if it cannot resolve it."),
      insight: t("C'est la fenetre exploitee par un IMSI catcher.", "A rogue cell can exploit this initial exchange."),
      tone: "warning"
    },
    {
      from: "core",
      to: "auth",
      title: t("Le reseau demande un triplet", "The network requests a triplet"),
      payload: ["RAND", "SRES", "Kc"],
      explanation: t("Le HLR/AuC calcule un defi, la reponse attendue et une cle de session depuis le secret Ki.", "The HLR/AuC generates RAND and computes the expected SRES and session key Kc."),
      insight: t("Ki ne quitte jamais la SIM ni l'AuC.", "Ki stays inside the SIM and the home authentication center."),
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: t("Le reseau envoie le defi", "The network sends the challenge"),
      payload: ["RAND"],
      explanation: t("La SIM applique A3/A8 avec RAND et Ki pour produire SRES et Kc.", "The SIM applies A3/A8 to RAND and Ki to compute SRES and Kc."),
      insight: t("Le mobile prouve qu'il connait Ki sans jamais l'envoyer.", "The handset proves possession of Ki without sending it."),
      tone: "neutral"
    },
    {
      from: "device",
      to: "core",
      title: t("La SIM renvoie SRES", "The SIM returns SRES"),
      payload: ["SRES"],
      explanation: t("Le MSC compare SRES avec la valeur calculee par l'AuC. Si elles correspondent, l'abonne est accepte.", "The MSC compares SRES with the expected response."),
      insight: t("Le reseau authentifie le mobile, mais le mobile n'authentifie pas le reseau.", "The network authenticates the subscriber. The handset cannot verify the network."),
      tone: "warning"
    },
    {
      from: "radio",
      to: "device",
      title: t("Le lien radio passe sous A5", "Radio encryption starts"),
      payload: ["Cipher Mode Command", "A5/x"],
      explanation: t("La commande choisit A5/x; Kc est deja calculee dans la SIM et n’est pas envoyee sur la radio. Une fausse BTS peut proposer A5/0 ou un algorithme faible.", "The command selects an A5 variant for the radio link using Kc."),
      insight: t("Chiffrer ne suffit pas si l'autre extremite n'est pas authentifiee.", "A weak or null algorithm undermines confidentiality."),
      tone: "warning"
    }
  ],
  "3g": [
    {
      from: "device",
      to: "core",
      title: t("Le mobile demande l'acces", "The handset requests access"),
      payload: ["TMSI", t("IMSI si necessaire", "IMSI if needed")],
      explanation: t("Le VLR/SGSN identifie l'abonne et contacte le domaine d'origine.", "The VLR/SGSN identifies the subscriber using a temporary identity where possible."),
      insight: t("L'identite temporaire limite l'exposition de l'IMSI.", "Temporary identities reduce IMSI exposure."),
      tone: "neutral"
    },
    {
      from: "core",
      to: "auth",
      title: t("Le coeur demande un vecteur AKA", "The core requests an AKA vector"),
      payload: ["RAND", "XRES", "CK", "IK", "AUTN"],
      explanation: t("L'AuC fabrique un vecteur qui permet d'authentifier les deux parties et de separer chiffrement et integrite.", "The AuC generates RAND, XRES, CK, IK and AUTN."),
      insight: t("AUTN est la grande rupture de securite avec la 2G.", "AUTN gives the handset a way to authenticate the challenge."),
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: t("Le reseau presente AUTN", "The network presents AUTN"),
      payload: ["RAND", "AUTN"],
      explanation: t("La USIM verifie le MAC et la fraicheur du compteur SQN avant de faire confiance au reseau.", "The USIM checks the message authentication code and sequence number."),
      insight: t("AUTN verifie un defi du reseau d’origine; les leurres radio et le deni de service restent possibles.", "AUTN authenticates the home network challenge. It cannot rule out every rogue relay."),
      tone: "protected"
    },
    {
      from: "device",
      to: "core",
      title: t("La USIM repond avec RES", "The USIM returns RES"),
      payload: ["RES"],
      explanation: t("Le VLR/SGSN compare RES a XRES. Les deux parties sont maintenant authentifiees.", "The VLR/SGSN compares RES with XRES."),
      insight: t("C'est une authentification mutuelle.", "Both sides have now verified authentication evidence."),
      tone: "protected"
    },
    {
      from: "core",
      to: "radio",
      title: t("Deux protections sont activees", "Two protections take effect"),
      payload: ["CK", "IK", "UEA", "UIA"],
      explanation: t("CK protege la confidentialite et IK protege l'integrite de la signalisation radio.", "CK protects confidentiality. IK protects signaling integrity."),
      insight: t("Modifier un message devient detectable, pas seulement difficile a lire.", "Integrity checks detect changes to protected messages."),
      tone: "protected"
    }
  ],
  "4g": [
    {
      from: "device",
      to: "core",
      title: t("L'UE lance un attach LTE", "The UE initiates LTE attachment"),
      payload: ["GUTI", "Attach Request"],
      explanation: t("Le message NAS traverse l'eNodeB vers le MME. Avant activation de la securite, certains messages restent exposes.", "The NAS request passes through the eNodeB to the MME."),
      insight: t("Le GUTI remplace l'identite permanente dans les echanges ordinaires.", "GUTI replaces the permanent identity when available."),
      tone: "warning"
    },
    {
      from: "core",
      to: "auth",
      title: t("Le MME interroge le HSS", "The MME queries the HSS"),
      payload: ["Diameter", t("EPS-AV (dont KASME)", "EPS-AV including KASME")],
      explanation: t("Le HSS/AuC retourne un vecteur EPS-AKA adapte au reseau tout IP.", "The HSS/AuC returns an EPS vector with RAND, AUTN, XRES and KASME."),
      insight: t("Diameter devient une nouvelle surface d'attaque du coeur.", "Diameter introduces an interconnection risk."),
      tone: "warning"
    },
    {
      from: "core",
      to: "device",
      title: t("L’USIM verifie le defi EPS-AKA", "The USIM checks the EPS challenge"),
      payload: ["RAND", "AUTN"],
      explanation: t("L’USIM verifie AUTN puis calcule RES; la reponse sera comparee a XRES par le MME.", "The USIM verifies AUTN and computes RES, CK and IK. The UE derives KASME."),
      insight: t("LTE conserve l'authentification mutuelle introduite par la 3G.", "LTE retains mutual authentication."),
      tone: "protected"
    },
    {
      from: "device",
      to: "core",
      title: t("Le MME verifie RES", "The MME verifies RES"),
      payload: ["RES"],
      explanation: t("Le MME compare RES a XRES. L’UE derive KASME depuis CK/IK; le MME l’a recue dans le vecteur EPS. KASME n’est pas transmise sur la radio.", "The MME compares RES with XRES before activating security."),
      insight: t("Une cle compromise n'expose pas automatiquement tous les usages.", "Separating keys limits the impact of a compromised traffic key."),
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: t("NAS et AS recoivent leurs cles", "NAS and AS get separate keys"),
      payload: ["Security Mode Command"],
      explanation: t("NAS, RRC et donnees utilisateur utilisent des cles derivees distinctes. La commande negocie les algorithmes : les cles ne sont pas transmises sur la radio.", "NAS, RRC and user traffic use purpose-specific keys."),
      insight: t("La derivation de cles separe les domaines de securite.", "Key derivation separates core signaling, radio control and user traffic."),
      tone: "protected"
    }
  ],
  "5g": [
    {
      from: "device",
      to: "core",
      title: t("L'UE dissimule son identite", "The UE conceals its identity"),
      payload: [t("SUCI (ECIES non nul)", "SUCI with non-null ECIES")],
      explanation: t("En 5G SA, l’UE (USIM ou terminal selon configuration) calcule SUCI avec la cle publique du reseau d’origine. Un schema ECIES non nul est necessaire pour dissimuler le SUPI.", "In standalone 5G, the USIM or handset uses the home network public key to conceal the subscriber-specific part of SUPI in SUCI."),
      insight: t("Avec le schema nul, SUCI ne dissimule pas le SUPI; les metadonnees restent observables.", "The null scheme provides no concealment."),
      tone: "protected"
    },
    {
      from: "core",
      to: "auth",
      title: t("L'AMF consulte AUSF et UDM", "The AMF contacts AUSF and UDM"),
      payload: ["Nausf", "Nudm", "SUCI"],
      explanation: t("Le SIDF revele le SUPI dans le reseau d'origine, puis l'ARPF produit le vecteur 5G-AKA.", "The SIDF recovers SUPI in the home network. UDM/ARPF prepares authentication material."),
      insight: t("Les fonctions du coeur communiquent desormais par des API SBA.", "Core functions communicate through service APIs."),
      tone: "warning"
    },
    {
      from: "auth",
      to: "core",
      title: t("AUSF lie la preuve au reseau", "AUSF binds authentication to the serving network"),
      payload: ["RAND", "AUTN", "HXRES*"],
      explanation: t("Le vecteur inclut le nom du reseau servant afin de limiter le detournement d'authentification.", "The serving network name is used in key and response derivation."),
      insight: t("La preuve est liee au contexte du reseau visite.", "The proof is bound to the serving network context."),
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: t("L'UE verifie AUTN", "The UE verifies AUTN"),
      payload: ["RAND", "AUTN"],
      explanation: t("La USIM verifie AUTN (MAC et SQN); l’UE derive ensuite RES*.", "The USIM checks the MAC and freshness of SQN. The UE derives RES*."),
      insight: t("La fraicheur bloque la reutilisation d'un ancien defi.", "Freshness checks prevent reuse of old challenges."),
      tone: "protected"
    },
    {
      from: "device",
      to: "core",
      title: t("L’UE renvoie sa preuve RES*", "The UE sends RES*"),
      payload: ["RES*"],
      explanation: t("Le SEAF compare HRES* a HXRES*; AUSF verifie ensuite RES* contre XRES* dans le reseau d’origine (aller-retour SBA regroupe ici).", "SEAF compares HRES* with HXRES*. AUSF compares RES* with XRES*."),
      insight: t("L’acceptation repose aussi sur la verification par le reseau d’origine.", "The home network also verifies the response."),
      tone: "protected"
    },
    {
      from: "auth",
      to: "core",
      title: t("La chaine de cles 5G est etablie", "The 5G key hierarchy is established"),
      payload: ["KSEAF", "KAMF", "KgNB"],
      explanation: t("AUSF fournit KSEAF; l'AMF derive KAMF puis les cles NAS et radio.", "AUSF supplies KSEAF. AMF derives KAMF and then KgNB for radio access."),
      insight: t("Chaque fonction ne recoit que les cles necessaires a son role.", "Each function receives key material for its role."),
      tone: "protected"
    }
  ]
}));

export const securityLensesByLanguage = bilingual((t): Record<GenerationId, SecurityLens> => ({
  "2g": {
    identity: t("IMSI parfois en clair, TMSI temporaire", "IMSI may be sent in cleartext. TMSI is temporary."),
    networkProof: t("Absente: le mobile ne verifie pas la BTS", "None. The handset cannot authenticate the network."),
    sessionKeys: t("Kc unique pour le lien radio", "Kc protects the radio link."),
    newRisk: t("Fausse BTS, downgrade A5, clonage SIM", "Rogue BTS and A5 downgrades")
  },
  "3g": {
    identity: "TMSI / P-TMSI",
    networkProof: t("AUTN + MAC + compteur SQN", "AUTN, MAC and SQN counter"),
    sessionKeys: t("CK pour chiffrer, IK pour l'integrite", "CK for encryption and IK for integrity"),
    newRisk: t("Signalisation SS7 et coeur historique", "SS7 signaling and legacy core")
  },
  "4g": {
    identity: t("GUTI, IMSI encore possible au premier contact", "GUTI, with possible IMSI exposure"),
    networkProof: "AUTN via EPS-AKA",
    sessionKeys: t("KASME puis cles NAS, RRC et user plane", "KASME, then NAS, RRC and user plane keys"),
    newRisk: t("Diameter, GTP et surface tout IP", "Diameter, GTP and the IP attack surface")
  },
  "5g": {
    identity: t("SUPI dissimule par SUCI non nul (5G SA)", "Non-null SUCI conceals the subscriber identity in standalone 5G."),
    networkProof: t("AUTN et liaison au serving network", "AUTN and serving network binding"),
    sessionKeys: t("KSEAF, KAMF, KgNB et cles dediees", "KSEAF, KAMF, KgNB and purpose-specific keys"),
    newRisk: t("API SBA, cloud, slicing et roaming", "Service APIs, cloud, slicing and orchestration")
  }
}));

export const learningChallengesByLanguage = bilingual((t): Record<GenerationId, LearningChallenge> => ({
  "2g": {
    title: t("Une BTS trop curieuse", "A suspicious BTS"),
    briefing: t("Un telephone se connecte a une nouvelle cellule. La station reclame immediatement l'IMSI puis propose A5/0.", "A handset connects to a cell requesting IMSI and unencrypted communication."),
    signals: [t("Cellule inconnue avec signal anormalement fort", "Unknown cell with a strong signal"), "Identity Request: IMSI", "Cipher Mode: A5/0"],
    question: t("Quelle decision protege le mieux l'abonne ?", "Which decision best protects the subscriber?"),
    options: [t("Accepter: le signal est excellent", "Accept because the signal is strong"), t("Basculer vers A5/2", "Switch to A5/2"), t("Refuser la cellule et declencher une alerte radio", "Reject the cell and disable 2G if possible")],
    correctOption: 2,
    success: t("Exact. L'absence d'authentification du reseau et la demande A5/0 indiquent une possible fausse BTS.", "Correct. Without network authentication, a rogue BTS can request IMSI and disable encryption."),
    failure: t("A5/0 ne chiffre rien et A5/2 est faible. Le signal fort n'est pas une preuve de legitimite.", "A5/0 provides no encryption. A5/2 is weak and signal strength cannot establish trust.")
  },
  "3g": {
    title: t("Un defi qui revient du passe", "An old challenge resurfaces"),
    briefing: t("La USIM recoit RAND et AUTN, mais le compteur SQN contenu dans AUTN est plus ancien que celui memorise.", "The USIM receives RAND and AUTN with a valid MAC but a stale sequence number."),
    signals: [t("MAC valide", "Valid MAC"), t("SQN ancien", "Stale SQN"), t("RAND deja observe", "Previously observed RAND")],
    question: t("Que doit faire la USIM ?", "What should the USIM do?"),
    options: [t("Accepter car le MAC est valide", "Accept because the MAC is valid"), t("Rejeter et lancer la resynchronisation", "Reject and initiate resynchronization"), t("Reutiliser l'ancienne cle CK", "Reuse the previous key")],
    correctOption: 1,
    success: t("Exact. Le MAC prouve l'origine, mais SQN controle la fraicheur. Un SQN hors fenetre peut indiquer un rejeu ou une desynchronisation; AUTS permet la resynchronisation.", "Correct. The MAC proves origin. SQN checks freshness. AUTS supports resynchronization."),
    failure: t("Un MAC valide ne suffit pas: sans controle de SQN, un ancien message authentique pourrait etre rejoue.", "A valid MAC alone cannot rule out replay. A stale SQN can also indicate loss of synchronization.")
  },
  "4g": {
    title: t("Tunnel GTP suspect", "Suspicious GTP tunnel"),
    briefing: t("Le coeur EPC recoit une creation de tunnel GTP depuis une adresse qui ne correspond a aucun pair operateur autorise.", "The EPC receives session requests from an unfamiliar peer."),
    signals: [t("Nouveau TEID", "New TEID"), t("Pair source inconnu", "Unknown source peer"), t("Pic soudain de Create Session Request", "Sudden spike in Create Session requests")],
    question: t("Quel controle est prioritaire ?", "Which control takes priority?"),
    options: [t("Laisser passer puis analyser les CDR", "Allow traffic and investigate later"), t("Valider le pair et bloquer via le pare-feu GTP", "Validate the peer and block unauthorized GTP traffic"), t("Changer l'algorithme AES radio", "Change the AES algorithm")],
    correctOption: 1,
    success: t("Exact. Le probleme se situe dans le coeur IP: le filtrage des pairs et des messages GTP est la bonne frontiere.", "Correct. The issue concerns trust between core network peers."),
    failure: t("Le chiffrement radio ne protege pas GTP dans le coeur. Un pair inconnu doit etre valide avant creation du tunnel.", "Radio encryption cannot authenticate a GTP peer.")
  },
  "5g": {
    title: t("API SBA exposee", "Exposed service API"),
    briefing: t("Une fonction inconnue appelle une API UDM avec un jeton expire et sans certificat client valide.", "An unknown network function requests subscriber profiles from a 5G core service."),
    signals: [t("Echec mTLS", "mTLS failure"), t("Jeton OAuth expire", "Expired OAuth token"), t("Lecture massive de profils abonnes", "Bulk profile reads")],
    question: t("Quelle reponse applique le principe zero-trust ?", "Which response enforces zero trust?"),
    options: [t("Autoriser depuis le reseau interne", "Allow access from the internal network"), t("Limiter seulement le debit", "Only rate-limit requests"), t("Bloquer, verifier identite/service et journaliser l'incident", "Block access, verify identity and permissions, and log the incident")],
    correctOption: 2,
    success: t("Exact. Dans une SBA, etre dans le coeur ne suffit plus: chaque service doit etre authentifie et autorise.", "Correct. Internal services must authenticate and have permission to access the requested resource."),
    failure: t("Le reseau interne n'est pas une zone de confiance implicite. mTLS et OAuth doivent etre valides a chaque appel.", "An internal network address does not establish trust. Check credentials and authorization.")
  }
}));
