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
      title: "Le mobile annonce son identité",
      payload: ["TMSI", "IMSI si inconnu"],
      explanation: "Le MSC/VLR doit retrouver l'abonné. Si le TMSI n'est pas reconnu, l'IMSI peut traverser la radio en clair.",
      insight: "C'est la fenetre exploitee par un IMSI catcher.",
      tone: "warning"
    },
    {
      from: "core",
      to: "auth",
      title: "Le réseau demande un triplet",
      payload: ["RAND", "SRES", "Kc"],
      explanation: "Le HLR/AuC calcule un défi, la réponse attendue et une clé de session depuis le secret Ki.",
      insight: "Ki ne quitte jamais la SIM ni l'AuC.",
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: "Le réseau envoie le défi",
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
      explanation: "Le MSC compare SRES avec la valeur calculee par l'AuC. Si elles correspondent, l'abonné est accepte.",
      insight: "Le réseau authentifie le mobile, mais le mobile n'authentifie pas le réseau.",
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
      title: "Le mobile demande l'accès",
      payload: ["TMSI", "IMSI si nécessaire"],
      explanation: "Le VLR/SGSN identifie l'abonné et contacte le domaine d'origine.",
      insight: "L'identité temporaire limite l'exposition de l'IMSI.",
      tone: "neutral"
    },
    {
      from: "core",
      to: "auth",
      title: "Le cœur demande un vecteur AKA",
      payload: ["RAND", "XRES", "CK", "IK", "AUTN"],
      explanation: "L'AuC fabrique un vecteur qui permet d'authentifier les deux parties et de separer chiffrement et intégrité.",
      insight: "AUTN est la grande rupture de sécurité avec la 2G.",
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: "Le réseau presente AUTN",
      payload: ["RAND", "AUTN"],
      explanation: "La USIM vérifie le MAC et la fraîcheur du compteur SQN avant de faire confiance au réseau.",
      insight: "AUTN vérifie un défi du réseau d’origine; les leurres radio et le déni de service restent possibles.",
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
      explanation: "CK protège la confidentialité et IK protège l'intégrité de la signalisation radio.",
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
      explanation: "Le message NAS traverse l'eNodeB vers le MME. Avant activation de la sécurité, certains messages restent exposes.",
      insight: "Le GUTI remplace l'identité permanente dans les echanges ordinaires.",
      tone: "warning"
    },
    {
      from: "core",
      to: "auth",
      title: "Le MME interroge le HSS",
      payload: ["Diameter", "EPS-AV (dont KASME)"],
      explanation: "Le HSS/AuC retourne un vecteur EPS-AKA adapte au réseau tout IP.",
      insight: "Diameter devient une nouvelle surface d'attaque du cœur.",
      tone: "warning"
    },
    {
      from: "core",
      to: "device",
      title: "L’USIM vérifie le défi EPS-AKA",
      payload: ["RAND", "AUTN"],
      explanation: "L’USIM vérifie AUTN puis calcule RES; la réponse sera comparee a XRES par le MME.",
      insight: "LTE conserve l'authentification mutuelle introduite par la 3G.",
      tone: "protected"
    },
    {
      from: "device",
      to: "core",
      title: "Le MME vérifie RES",
      payload: ["RES"],
      explanation: "Le MME compare RES a XRES. L’UE dérive KASME depuis CK/IK; le MME l’a recue dans le vecteur EPS. KASME n’est pas transmise sur la radio.",
      insight: "Une clé compromise n'exposé pas automatiquement tous les usages.",
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: "NAS et AS recoivent leurs clés",
      payload: ["Security Mode Command"],
      explanation: "NAS, RRC et données utilisateur utilisent des clés dérivées distinctes. La commande negocie les algorithmes : les clés ne sont pas transmises sur la radio.",
      insight: "La dérivation de clés separe les domaines de sécurité.",
      tone: "protected"
    }
  ],
  "5g": [
    {
      from: "device",
      to: "core",
      title: "L'UE dissimule son identité",
      payload: ["SUCI (ECIES non nul)"],
      explanation: "En 5G SA, l’UE (USIM ou terminal selon configuration) calcule SUCI avec la clé publique du réseau d’origine. Un schéma ECIES non nul est nécessaire pour dissimuler le SUPI.",
      insight: "Avec le schéma nul, SUCI ne dissimule pas le SUPI; les métadonnées restent observables.",
      tone: "protected"
    },
    {
      from: "core",
      to: "auth",
      title: "L'AMF consulte AUSF et UDM",
      payload: ["Nausf", "Nudm", "SUCI"],
      explanation: "Le SIDF révèle le SUPI dans le réseau d'origine, puis l'ARPF produit le vecteur 5G-AKA.",
      insight: "Les fonctions du cœur communiquent desormais par des API SBA.",
      tone: "warning"
    },
    {
      from: "auth",
      to: "core",
      title: "AUSF lie la preuve au réseau",
      payload: ["RAND", "AUTN", "HXRES*"],
      explanation: "Le vecteur inclut le nom du réseau servant afin de limiter le detournement d'authentification.",
      insight: "La preuve est liée au contexte du réseau visite.",
      tone: "protected"
    },
    {
      from: "core",
      to: "device",
      title: "L'UE vérifie AUTN",
      payload: ["RAND", "AUTN"],
      explanation: "La USIM vérifie AUTN (MAC et SQN); l’UE dérive ensuite RES*.",
      insight: "La fraîcheur bloque la reutilisation d'un ancien défi.",
      tone: "protected"
    },
    {
      from: "device",
      to: "core",
      title: "L’UE renvoie sa preuve RES*",
      payload: ["RES*"],
      explanation: "Le SEAF compare HRES* a HXRES*; AUSF vérifie ensuite RES* contre XRES* dans le réseau d’origine (aller-retour SBA regroupe ici).",
      insight: "L’acceptation repose aussi sur la vérification par le réseau d’origine.",
      tone: "protected"
    },
    {
      from: "auth",
      to: "core",
      title: "La chaine de clés 5G est etablie",
      payload: ["KSEAF", "KAMF", "KgNB"],
      explanation: "AUSF fournit KSEAF; l'AMF dérive KAMF puis les clés NAS et radio.",
      insight: "Chaque fonction ne recoit que les clés necessaires a son role.",
      tone: "protected"
    }
  ]
};

export const securityLenses: Record<GenerationId, SecurityLens> = {
  "2g": {
    identity: "IMSI parfois en clair, TMSI temporaire",
    networkProof: "Absente: le mobile ne vérifie pas la BTS",
    sessionKeys: "Kc unique pour le lien radio",
    newRisk: "Fausse BTS, downgrade A5, clonage SIM"
  },
  "3g": {
    identity: "TMSI / P-TMSI",
    networkProof: "AUTN + MAC + compteur SQN",
    sessionKeys: "CK pour chiffrer, IK pour l'intégrité",
    newRisk: "Signalisation SS7 et cœur historique"
  },
  "4g": {
    identity: "GUTI, IMSI encore possible au premier contact",
    networkProof: "AUTN via EPS-AKA",
    sessionKeys: "KASME puis clés NAS, RRC et user plane",
    newRisk: "Diameter, GTP et surface tout IP"
  },
  "5g": {
    identity: "SUPI dissimule par SUCI non nul (5G SA)",
    networkProof: "AUTN et liaison au serving network",
    sessionKeys: "KSEAF, KAMF, KgNB et clés dediees",
    newRisk: "API SBA, cloud, slicing et roaming"
  }
};

export const learningChallenges: Record<GenerationId, LearningChallenge> = {
  "2g": {
    title: "Une BTS trop curieuse",
    briefing: "Un telephone se connecte à une nouvelle cellule. La station reclame immediatement l'IMSI puis propose A5/0.",
    signals: ["Cellule inconnue avec signal anormalement fort", "Identity Request: IMSI", "Cipher Mode: A5/0"],
    question: "Quelle decision protège le mieux l'abonné ?",
    options: ["Accepter: le signal est excellent", "Basculer vers A5/2", "Refuser la cellule et declencher une alerte radio"],
    correctOption: 2,
    success: "Exact. L'absence d'authentification du réseau et la demande A5/0 indiquent une possible fausse BTS.",
    failure: "A5/0 ne chiffré rien et A5/2 est faible. Le signal fort n'est pas une preuve de legitimite."
  },
  "3g": {
    title: "Un défi qui revient du passe",
    briefing: "La USIM recoit RAND et AUTN, mais le compteur SQN contenu dans AUTN est plus ancien que celui memorise.",
    signals: ["MAC valide", "SQN ancien", "RAND deja observe"],
    question: "Que doit faire la USIM ?",
    options: ["Accepter car le MAC est valide", "Rejeter et lancer la resynchronisation", "Reutiliser l'ancienne clé CK"],
    correctOption: 1,
    success: "Exact. Le MAC prouve l'origine, mais SQN contrôle la fraîcheur. Un SQN hors fenetre peut indiquer un rejeu ou une désynchronisation; AUTS permet la resynchronisation.",
    failure: "Un MAC valide ne suffit pas: sans contrôle de SQN, un ancien message authentique pourrait etre rejoué."
  },
  "4g": {
    title: "Tunnel GTP suspect",
    briefing: "Le cœur EPC recoit une creation de tunnel GTP depuis une adresse qui ne correspond a aucun pair opérateur autorise.",
    signals: ["Nouveau TEID", "Pair source inconnu", "Pic soudain de Create Session Request"],
    question: "Quel contrôle est prioritaire ?",
    options: ["Laisser passer puis analyser les CDR", "Valider le pair et bloquer via le pare-feu GTP", "Changer l'algorithme AES radio"],
    correctOption: 1,
    success: "Exact. Le probleme se situe dans le cœur IP: le filtrage des pairs et des messages GTP est la bonne frontiere.",
    failure: "Le chiffrement radio ne protège pas GTP dans le cœur. Un pair inconnu doit etre valide avant creation du tunnel."
  },
  "5g": {
    title: "API SBA exposee",
    briefing: "Une fonction inconnue appelle une API UDM avec un jeton expire et sans certificat client valide.",
    signals: ["Echec mTLS", "Jeton OAuth expire", "Lecture massive de profils abonnés"],
    question: "Quelle réponse applique le principe zero-trust ?",
    options: ["Autoriser depuis le réseau interne", "Limiter seulement le debit", "Bloquer, vérifier identité/service et journaliser l'incident"],
    correctOption: 2,
    success: "Exact. Dans une SBA, etre dans le cœur ne suffit plus: chaque service doit etre authentifie et autorise.",
    failure: "Le réseau interne n'est pas une zone de confiance implicite. mTLS et OAuth doivent etre valides a chaque appel."
  }
};
