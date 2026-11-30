import type {
  AuthLearningStep,
  GenerationId,
  LearningChallenge,
  SecurityLens
} from "./types";

export const authSequences: Record<GenerationId, AuthLearningStep[]> = {
  "2g": [
    {
      from: "device",
      to: "core",
      title: "Le mobile annonce son identite",
      payload: ["TMSI", "IMSI si inconnu"],
      explanation: "Le MSC/VLR doit retrouver l'abonne. Si le TMSI n'est pas reconnu, l'IMSI peut traverser la radio en clair.",
      insight: "C'est la fenetre exploitee par un IMSI catcher.",
      tone: "warning"
    },
    {
      from: "core",
      to: "auth",
      title: "Le reseau demande un triplet",
      payload: ["RAND", "SRES", "Kc"],
      explanation: "Le HLR/AuC calcule un defi, la reponse attendue et une cle de session depuis le secret Ki.",
      insight: "Ki ne quitte jamais la SIM ni l'AuC.",
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: "Le reseau envoie le defi",
      payload: ["RAND"],
      explanation: "La SIM applique A3/A8 avec RAND et Ki pour produire SRES et Kc.",
      insight: "Le mobile prouve qu'il connait Ki sans jamais l'envoyer.",
      tone: "neutral"
    },
    {
      from: "device",
      to: "core",
      title: "La SIM renvoie SRES",
      payload: ["SRES"],
      explanation: "Le MSC compare SRES avec la valeur calculee par l'AuC. Si elles correspondent, l'abonne est accepte.",
      insight: "Le reseau authentifie le mobile, mais le mobile n'authentifie pas le reseau.",
      tone: "warning"
    },
    {
      from: "radio",
      to: "device",
      title: "Le lien radio passe sous A5",
      payload: ["Cipher Mode Command", "A5/x"],
      explanation: "La commande choisit A5/x; Kc est deja calculee dans la SIM et n’est pas envoyee sur la radio. Une fausse BTS peut proposer A5/0 ou un algorithme faible.",
      insight: "Chiffrer ne suffit pas si l'autre extremite n'est pas authentifiee.",
      tone: "warning"
    }
  ],
  "3g": [
    {
      from: "device",
      to: "core",
      title: "Le mobile demande l'acces",
      payload: ["TMSI", "IMSI si necessaire"],
      explanation: "Le VLR/SGSN identifie l'abonne et contacte le domaine d'origine.",
      insight: "L'identite temporaire limite l'exposition de l'IMSI.",
      tone: "neutral"
    },
    {
      from: "core",
      to: "auth",
      title: "Le coeur demande un vecteur AKA",
      payload: ["RAND", "XRES", "CK", "IK", "AUTN"],
      explanation: "L'AuC fabrique un vecteur qui permet d'authentifier les deux parties et de separer chiffrement et integrite.",
      insight: "AUTN est la grande rupture de securite avec la 2G.",
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: "Le reseau presente AUTN",
      payload: ["RAND", "AUTN"],
      explanation: "La USIM verifie le MAC et la fraicheur du compteur SQN avant de faire confiance au reseau.",
      insight: "AUTN verifie un defi du reseau d’origine; les leurres radio et le deni de service restent possibles.",
      tone: "protected"
    },
    {
      from: "device",
      to: "core",
      title: "La USIM repond avec RES",
      payload: ["RES"],
      explanation: "Le VLR/SGSN compare RES a XRES. Les deux parties sont maintenant authentifiees.",
      insight: "C'est une authentification mutuelle.",
      tone: "protected"
    },
    {
      from: "core",
      to: "radio",
      title: "Deux protections sont activees",
      payload: ["CK", "IK", "UEA", "UIA"],
      explanation: "CK protege la confidentialite et IK protege l'integrite de la signalisation radio.",
      insight: "Modifier un message devient detectable, pas seulement difficile a lire.",
      tone: "protected"
    }
  ],
  "4g": [
    {
      from: "device",
      to: "core",
      title: "L'UE lance un attach LTE",
      payload: ["GUTI", "Attach Request"],
      explanation: "Le message NAS traverse l'eNodeB vers le MME. Avant activation de la securite, certains messages restent exposes.",
      insight: "Le GUTI remplace l'identite permanente dans les echanges ordinaires.",
      tone: "warning"
    },
    {
      from: "core",
      to: "auth",
      title: "Le MME interroge le HSS",
      payload: ["Diameter", "EPS-AV (dont KASME)"],
      explanation: "Le HSS/AuC retourne un vecteur EPS-AKA adapte au reseau tout IP.",
      insight: "Diameter devient une nouvelle surface d'attaque du coeur.",
      tone: "warning"
    },
    {
      from: "core",
      to: "device",
      title: "L’USIM verifie le defi EPS-AKA",
      payload: ["RAND", "AUTN"],
      explanation: "L’USIM verifie AUTN puis calcule RES; la reponse sera comparee a XRES par le MME.",
      insight: "LTE conserve l'authentification mutuelle introduite par la 3G.",
      tone: "protected"
    },
    {
      from: "device",
      to: "core",
      title: "Le MME verifie RES",
      payload: ["RES"],
      explanation: "Le MME compare RES a XRES. L’UE derive KASME depuis CK/IK; le MME l’a recue dans le vecteur EPS. KASME n’est pas transmise sur la radio.",
      insight: "Une cle compromise n'expose pas automatiquement tous les usages.",
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: "NAS et AS recoivent leurs cles",
      payload: ["Security Mode Command"],
      explanation: "NAS, RRC et donnees utilisateur utilisent des cles derivees distinctes. La commande negocie les algorithmes : les cles ne sont pas transmises sur la radio.",
      insight: "La derivation de cles separe les domaines de securite.",
      tone: "protected"
    }
  ],
  "5g": [
    {
      from: "device",
      to: "core",
      title: "L'UE dissimule son identite",
      payload: ["SUCI (ECIES non nul)"],
      explanation: "En 5G SA, l’UE (USIM ou terminal selon configuration) calcule SUCI avec la cle publique du reseau d’origine. Un schema ECIES non nul est necessaire pour dissimuler le SUPI.",
      insight: "Avec le schema nul, SUCI ne dissimule pas le SUPI; les metadonnees restent observables.",
      tone: "protected"
    },
    {
      from: "core",
      to: "auth",
      title: "L'AMF consulte AUSF et UDM",
      payload: ["Nausf", "Nudm", "SUCI"],
      explanation: "Le SIDF revele le SUPI dans le reseau d'origine, puis l'ARPF produit le vecteur 5G-AKA.",
      insight: "Les fonctions du coeur communiquent desormais par des API SBA.",
      tone: "warning"
    },
    {
      from: "auth",
      to: "core",
      title: "AUSF lie la preuve au reseau",
      payload: ["RAND", "AUTN", "HXRES*"],
      explanation: "Le vecteur inclut le nom du reseau servant afin de limiter le detournement d'authentification.",
      insight: "La preuve est liee au contexte du reseau visite.",
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: "L'UE verifie AUTN",
      payload: ["RAND", "AUTN"],
      explanation: "La USIM verifie AUTN (MAC et SQN); l’UE derive ensuite RES*.",
      insight: "La fraicheur bloque la reutilisation d'un ancien defi.",
      tone: "protected"
    },
    {
      from: "device",
      to: "core",
      title: "L’UE renvoie sa preuve RES*",
      payload: ["RES*"],
      explanation: "Le SEAF compare HRES* a HXRES*; AUSF verifie ensuite RES* contre XRES* dans le reseau d’origine (aller-retour SBA regroupe ici).",
      insight: "L’acceptation repose aussi sur la verification par le reseau d’origine.",
      tone: "protected"
    },
    {
      from: "auth",
      to: "core",
      title: "La chaine de cles 5G est etablie",
      payload: ["KSEAF", "KAMF", "KgNB"],
      explanation: "AUSF fournit KSEAF; l'AMF derive KAMF puis les cles NAS et radio.",
      insight: "Chaque fonction ne recoit que les cles necessaires a son role.",
      tone: "protected"
    }
  ]
};

export const securityLenses: Record<GenerationId, SecurityLens> = {
  "2g": {
    identity: "IMSI parfois en clair, TMSI temporaire",
    networkProof: "Absente: le mobile ne verifie pas la BTS",
    sessionKeys: "Kc unique pour le lien radio",
    newRisk: "Fausse BTS, downgrade A5, clonage SIM"
  },
  "3g": {
    identity: "TMSI / P-TMSI",
    networkProof: "AUTN + MAC + compteur SQN",
    sessionKeys: "CK pour chiffrer, IK pour l'integrite",
    newRisk: "Signalisation SS7 et coeur historique"
  },
  "4g": {
    identity: "GUTI, IMSI encore possible au premier contact",
    networkProof: "AUTN via EPS-AKA",
    sessionKeys: "KASME puis cles NAS, RRC et user plane",
    newRisk: "Diameter, GTP et surface tout IP"
  },
  "5g": {
    identity: "SUPI dissimule par SUCI non nul (5G SA)",
    networkProof: "AUTN et liaison au serving network",
    sessionKeys: "KSEAF, KAMF, KgNB et cles dediees",
    newRisk: "API SBA, cloud, slicing et roaming"
  }
};

export const learningChallenges: Record<GenerationId, LearningChallenge> = {
  "2g": {
    title: "Une BTS trop curieuse",
    briefing: "Un telephone se connecte a une nouvelle cellule. La station reclame immediatement l'IMSI puis propose A5/0.",
    signals: ["Cellule inconnue avec signal anormalement fort", "Identity Request: IMSI", "Cipher Mode: A5/0"],
    question: "Quelle decision protege le mieux l'abonne ?",
    options: ["Accepter: le signal est excellent", "Basculer vers A5/2", "Refuser la cellule et declencher une alerte radio"],
    correctOption: 2,
    success: "Exact. L'absence d'authentification du reseau et la demande A5/0 indiquent une possible fausse BTS.",
    failure: "A5/0 ne chiffre rien et A5/2 est faible. Le signal fort n'est pas une preuve de legitimite."
  },
  "3g": {
    title: "Un defi qui revient du passe",
    briefing: "La USIM recoit RAND et AUTN, mais le compteur SQN contenu dans AUTN est plus ancien que celui memorise.",
    signals: ["MAC valide", "SQN ancien", "RAND deja observe"],
    question: "Que doit faire la USIM ?",
    options: ["Accepter car le MAC est valide", "Rejeter et lancer la resynchronisation", "Reutiliser l'ancienne cle CK"],
    correctOption: 1,
    success: "Exact. Le MAC prouve l'origine, mais SQN controle la fraicheur. Un SQN hors fenetre peut indiquer un rejeu ou une desynchronisation; AUTS permet la resynchronisation.",
    failure: "Un MAC valide ne suffit pas: sans controle de SQN, un ancien message authentique pourrait etre rejoue."
  },
  "4g": {
    title: "Tunnel GTP suspect",
    briefing: "Le coeur EPC recoit une creation de tunnel GTP depuis une adresse qui ne correspond a aucun pair operateur autorise.",
    signals: ["Nouveau TEID", "Pair source inconnu", "Pic soudain de Create Session Request"],
    question: "Quel controle est prioritaire ?",
    options: ["Laisser passer puis analyser les CDR", "Valider le pair et bloquer via le pare-feu GTP", "Changer l'algorithme AES radio"],
    correctOption: 1,
    success: "Exact. Le probleme se situe dans le coeur IP: le filtrage des pairs et des messages GTP est la bonne frontiere.",
    failure: "Le chiffrement radio ne protege pas GTP dans le coeur. Un pair inconnu doit etre valide avant creation du tunnel."
  },
  "5g": {
    title: "API SBA exposee",
    briefing: "Une fonction inconnue appelle une API UDM avec un jeton expire et sans certificat client valide.",
    signals: ["Echec mTLS", "Jeton OAuth expire", "Lecture massive de profils abonnes"],
    question: "Quelle reponse applique le principe zero-trust ?",
    options: ["Autoriser depuis le reseau interne", "Limiter seulement le debit", "Bloquer, verifier identite/service et journaliser l'incident"],
    correctOption: 2,
    success: "Exact. Dans une SBA, etre dans le coeur ne suffit plus: chaque service doit etre authentifie et autorise.",
    failure: "Le reseau interne n'est pas une zone de confiance implicite. mTLS et OAuth doivent etre valides a chaque appel."
  }
};
