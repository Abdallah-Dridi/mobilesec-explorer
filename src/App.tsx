import { bilingual, useLanguage, LanguageSwitch } from "./language";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Binary,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Database,
  Fingerprint,
  FlaskConical,
  KeyRound,
  LockKeyhole,
  Network,
  Pause,
  Play,
  Radar,
  RadioTower,
  RotateCcw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Signal,
  Smartphone,
  Wifi
} from "lucide-react";
import { attackScenariosByLanguage, generationsByLanguage } from "./data";
import { Comparison, References } from "./Comparison";
import { authSequencesByLanguage, learningChallengesByLanguage, securityLensesByLanguage } from "./learningData";
import type { DiagramNode, GenerationId, GenerationSecurityProfile, LearningActorId } from "./types";

const zoneLabelByLanguage = bilingual((t): Record<DiagramNode["zone"], string> => ({
  terminal: "Terminal",
  radio: t("Acces radio", "Radio access"),
  core: t("Coeur reseau", "Core network"),
  external: t("Externe", "External")
}));

const deviceEvolutionByLanguage = bilingual((t): Record<GenerationId, {
  year: string;
  era: string;
  headline: string;
  network: string;
  security: string;
  compromise: string;
  screenTitle: string;
  screenLines: string[];
}> => ({
  "2g": {
    year: "1991",
    era: t("Le mobile devient numerique", "Mobile phones go digital"),
    headline: t("Une SIM, une identite, un premier secret partage.", "A SIM, an identity and a shared secret"),
    network: t("Voix numerique et SMS sur GSM", "Digital voice and SMS over GSM"),
    security: t("Ki, RAND, SRES, Kc et chiffrement A5", "Ki, RAND, SRES, Kc and A5 encryption"),
    compromise: t("Le mobile ne sait pas prouver que la BTS est legitime.", "The handset cannot verify that the BTS is legitimate."),
    screenTitle: "GSM",
    screenLines: ["TMSI READY", "A5 LINK", "NETWORK ?"]
  },
  "3g": {
    year: "2001",
    era: t("Internet arrive dans la poche", "Internet in your pocket"),
    headline: t("Le telephone commence enfin a verifier le reseau.", "The handset can now authenticate the network."),
    network: t("Voix, navigation et donnees UMTS", "Voice, browsing and UMTS data"),
    security: t("AKA mutuel, AUTN, CK et IK", "Mutual AKA, AUTN, CK and IK"),
    compromise: t("Le coeur historique et SS7 restent des zones sensibles.", "Legacy core networks and SS7 remain vulnerable."),
    screenTitle: "UMTS",
    screenLines: ["AUTN OK", "CK  LOCKED", "IK  VERIFIED"]
  },
  "4g": {
    year: "2009",
    era: t("Le smartphone devient tout IP", "Smartphones move to all-IP networks"),
    headline: t("Une hierarchie de cles separe chaque usage.", "A key hierarchy separates security functions."),
    network: t("Applications, video et voix sur LTE/EPC", "Apps, video and voice over LTE/EPC"),
    security: t("EPS-AKA, KASME, cles NAS, RRC et user plane", "EPS-AKA, KASME and separate NAS, RRC and user plane keys"),
    compromise: t("Diameter et GTP agrandissent la surface d'attaque.", "Diameter and GTP expand the attack surface."),
    screenTitle: "LTE",
    screenLines: ["EPS-AKA", "KASME", "NAS  SECURE"]
  },
  "5g": {
    year: "2019",
    era: t("Le reseau devient logiciel", "Software-defined networks"),
    headline: t("La 5G SA peut dissimuler l’identite permanente.", "Standalone 5G can conceal the permanent subscriber identity."),
    network: t("5G NR, slicing, IoT massif et coeur cloud", "5G NR, slicing, massive IoT and a cloud core"),
    security: t("SUCI, 5G-AKA, KSEAF, KAMF et protection SBA", "SUCI, 5G-AKA, KSEAF, KAMF and service protection"),
    compromise: t("Les API, le cloud et les slices deviennent la nouvelle frontiere.", "APIs, cloud systems and slices introduce new risks."),
    screenTitle: "5G",
    screenLines: ["SUCI ACTIVE", "KSEAF READY", "SLICE 01"]
  }
}));

const generationStoryByLanguage = bilingual((t): Record<GenerationId, {
  shortName: string;
  standard: string;
  identity: string;
  identityCode: string;
  trust: string;
  trustCode: string;
  keys: string;
  keyCode: string;
  exposure: string;
  protection: string;
}> => ({
  "2g": {
    shortName: "GSM",
    standard: t("Circuit + radio", "Circuit switching and radio"),
    identity: t("L'identite permanente peut reapparaitre sur l'interface radio.", "The permanent identity may be exposed when the temporary one is unknown."),
    identityCode: "IMSI / TMSI",
    trust: t("Le reseau verifie la SIM, mais la SIM ne verifie pas la BTS.", "The network authenticates the SIM. The SIM cannot authenticate the network."),
    trustCode: "RAND -> SRES",
    keys: t("Une cle de session protege principalement le lien radio.", "A session key protects the radio link."),
    keyCode: "Ki -> Kc -> A5",
    exposure: t("Une fausse BTS peut demander l'identite et imposer A5/0.", "A rogue BTS can request the permanent identity and weaken encryption."),
    protection: t("TMSI renouvele, A5 faible desactive et detection des cellules anormales.", "Refresh TMSI, disable weak A5 variants and monitor cells.")
  },
  "3g": {
    shortName: "UMTS",
    standard: t("Radio + coeur hybride", "Radio and hybrid core"),
    identity: t("L'identite temporaire reste la representation courante de l'abonne.", "Temporary identities reduce exposure of the permanent identity."),
    identityCode: "IMSI / TMSI",
    trust: t("AUTN permet a la USIM de verifier l'origine et la fraicheur du defi.", "AUTN lets the USIM verify the challenge’s origin and freshness."),
    trustCode: "RAND + AUTN <-> RES",
    keys: t("Confidentialite et integrite obtiennent des cles distinctes.", "Confidentiality and integrity use separate keys."),
    keyCode: "CK + IK",
    exposure: t("La radio progresse, mais l'interconnexion SS7 reste une frontiere fragile.", "Radio security improves, while legacy interconnection remains exposed."),
    protection: t("AKA mutuel, controle SQN et filtrage de la signalisation inter-operateur.", "Mutual AKA, SQN checks and signaling filters.")
  },
  "4g": {
    shortName: "LTE / EPC",
    standard: t("Coeur tout IP", "All-IP core"),
    identity: t("Le GUTI limite l'usage de l'IMSI apres l'attachement initial.", "GUTI reduces IMSI use after registration."),
    identityCode: "IMSI -> GUTI",
    trust: t("EPS-AKA conserve AUTN et ancre la confiance dans le MME.", "EPS-AKA retains AUTN and derives the anchor key KASME."),
    trustCode: "EPS-AKA",
    keys: t("Une hierarchie isole NAS, controle radio et donnees utilisateur.", "Separate keys protect NAS, radio control and user traffic."),
    keyCode: "KASME -> KNAS / KRRC / KUP",
    exposure: t("Diameter, GTP et les pairs IP agrandissent le perimetre a defendre.", "Diameter, GTP and IP peers expand the attack surface."),
    protection: t("Pare-feu Diameter/GTP, SecGW et separation stricte des plans.", "Diameter/GTP firewalls, security gateways and key separation.")
  },
  "5g": {
    shortName: "NR / 5GC",
    standard: t("Coeur cloud et API", "Cloud core and APIs"),
    identity: t("En 5G SA, SUCI dissimule le SUPI avec un schema ECIES non nul; le schema nul ne le protege pas.", "In standalone 5G, a non-null SUCI scheme conceals the subscriber-specific part of the SUPI."),
    identityCode: "SUPI -> SUCI",
    trust: t("La preuve est liee au reseau servant et verifiee par AUSF/UDM.", "Authentication is bound to the serving network and verified by the home network."),
    trustCode: "5G-AKA / EAP-AKA'",
    keys: t("Les cles sont derivees selon la fonction et le contexte d'acces.", "Keys are derived for specific network functions and purposes."),
    keyCode: "KSEAF -> KAMF -> KgNB",
    exposure: t("Les API SBA, le slicing et l'orchestration cloud deviennent critiques.", "Service APIs, slicing and cloud orchestration introduce new trust boundaries."),
    protection: t("mTLS, OAuth, SEPP, isolation des slices et controle zero-trust.", "mTLS, OAuth, SEPP, slice isolation and monitoring.")
  }
}));

function App() {
  const { language, t } = useLanguage();
  const generations = generationsByLanguage[language];
  const attackScenarios = attackScenariosByLanguage[language];
  const [selectedId, setSelectedId] = useState<GenerationId>("4g");
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [view, setView] = useState<"learn" | "explore">("learn");

  const selected = useMemo(
    () => generations.find((generation) => generation.id === selectedId) ?? generations[0],
    [selectedId, generations]
  );

  const visibleAttacks = attackScenarios.filter((attack) => attack.impactedGenerations.includes(selectedId));

  return (
    <main className={`app-shell active-${selectedId}`}>
      <header className="topbar">
        <div>
          <p className="eyebrow">{t("Projet securite des reseaux mobiles", "Mobile network security project")}</p>
          <h1>MobileSec Explorer</h1>
          <p className="subtitle">
            {t("Comprendre la securite mobile en faisant circuler les messages, en suivant les cles et en prenant les decisions d'un analyste reseau.", "Follow protocol messages and keys, then make decisions as a network analyst.")}
          </p>
        </div>
        <div className="header-tools"><LanguageSwitch />
        <div className="status-pill">
          <ShieldCheck size={18} />
          <span>2G-5G</span>
        </div></div>
      </header>

      <nav className="view-switcher" aria-label={t("Mode d'apprentissage", "Learning mode")}>
        <button
          type="button"
          className={view === "learn" ? "active" : ""}
          onClick={() => setView("learn")}
        >
          <FlaskConical size={18} />
          {t("Apprendre par la pratique", "Hands-on lab")}
        </button>
        <button
          type="button"
          className={view === "explore" ? "active" : ""}
          onClick={() => setView("explore")}
        >
          <BookOpen size={18} />
          {t("Explorer le cours", "Explore the course")}
        </button>
      </nav>

      <DeviceEvolution
        selectedId={selectedId}
        onSelect={(generationId) => {
          setSelectedId(generationId);
          setActiveNode(null);
        }}
      />

      <p className="scope-note">{t("Support pedagogique : sequences simplifiees, sans connexion a un reseau telecom ni attaque reelle. La vue 5G decrit le mode SA; le mode NSA repose sur l’EPC LTE.", "These simplified sequences use no live telecom network or real attacks. The 5G view covers standalone mode. Common non-standalone deployments use the LTE EPC.")} <a href="#comparison">{t("Comparer les six criteres", "Compare all six criteria")}</a> · <a href="#references">Sources</a></p>

      <ContextRail
        selectedId={selectedId}
        view={view}
        onSelect={(id) => {
          setSelectedId(id);
          setActiveNode(null);
        }}
      />

      {view === "learn" ? (
        <LearningLab key={selected.id} profile={selected} />
      ) : (
        <ExploreCourse
          profile={selected}
          selectedId={selectedId}
          activeNode={activeNode}
          onSelectNode={setActiveNode}
          attacks={visibleAttacks}
          onSelectGeneration={(id) => {
            setSelectedId(id);
            setActiveNode(null);
          }}
        />
      )}

      <Comparison />
      <References referenceIds={selected.references} />
    </main>
  );
}

function ContextRail({
  selectedId,
  view,
  onSelect
}: {
  selectedId: GenerationId;
  view: "learn" | "explore";
  onSelect: (id: GenerationId) => void;
}) {
  const { language, t } = useLanguage();
  const generations = generationsByLanguage[language];
  return (
    <nav className="context-rail" aria-label={t("Contexte de navigation", "Navigation")}>
      <div className="context-generation">
        <Signal size={16} />
        <span>{t("Generation active", "Active generation")}</span>
        <strong>{selectedId.toUpperCase()}</strong>
      </div>
      <div className="rail-generations" aria-label={t("Changer de generation", "Switch generation")}>
        {generations.map((generation) => (
          <button
            type="button"
            key={generation.id}
            className={generation.id === selectedId ? "active" : ""}
            onClick={() => onSelect(generation.id)}
            aria-label={`${t("Afficher", "Show")} ${generation.name}`}
            aria-pressed={generation.id === selectedId}
          >
            {generation.id.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="rail-topics">
        {view === "learn" ? (
          <a href="#protocol-lab">{t("Protocole", "Protocol")}</a>
        ) : (
          <>
            <a href="#architecture">Architecture</a>
            <a href="#trust">{t("Confiance", "Trust")}</a>
            <a href="#threats">{t("Attaques", "Attacks")}</a>
            <a href="#evolution">{t("Evolution", "Evolution")}</a>
            <a href="#comparison">{t("Comparaison", "Comparison")}</a>
          </>
        )}
      </div>
    </nav>
  );
}

function ExploreCourse({
  profile,
  selectedId,
  activeNode,
  onSelectNode,
  attacks,
  onSelectGeneration
}: {
  profile: GenerationSecurityProfile;
  selectedId: GenerationId;
  activeNode: string | null;
  onSelectNode: (id: string | null) => void;
  attacks: typeof attackScenariosByLanguage.fr;
  onSelectGeneration: (id: GenerationId) => void;
}) {
  const { language, t } = useLanguage();
  const generationStory = generationStoryByLanguage[language];
  const story = generationStory[selectedId];

  return (
    <div className="exhibition-path">
      <section className="exhibit-section architecture-exhibit" id="architecture">
        <SectionHeading
          marker={t("01 / TOPOLOGIE", "01 / TOPOLOGY")}
          title={`${t("Entrez dans le reseau", "Explore the network")} ${story.shortName}`}
          text={profile.architecture}
          icon={<Network size={22} />}
        />
        <ArchitectureDiagram
          key={profile.id}
          profile={profile}
          activeNode={activeNode}
          onSelectNode={onSelectNode}
        />
      </section>

      <section className="exhibit-section trust-exhibit" id="trust">
        <SectionHeading
          marker={t("02 / CHAINE DE CONFIANCE", "02 / CHAIN OF TRUST")}
          title={t("De l'identite a la cle de session", "From identity to session key")}
          text={t("Chaque etape repond a une question differente : qui se presente, qui est digne de confiance et quelle cle protege ensuite le trafic.", "Who is connecting? How is trust established? Which key protects traffic?")}
          icon={<Fingerprint size={22} />}
        />
        <div className="trust-flow">
          <TrustStage number="01" icon={<Fingerprint />} label={t("Identite", "Identity")} code={story.identityCode} text={story.identity} />
          <ArrowRight className="trust-arrow" aria-hidden="true" />
          <TrustStage number="02" icon={<Wifi />} label={t("Preuve reseau", "Network authentication")} code={story.trustCode} text={story.trust} />
          <ArrowRight className="trust-arrow" aria-hidden="true" />
          <TrustStage number="03" icon={<LockKeyhole />} label="Protection" code={story.keyCode} text={story.keys} />
        </div>
        <div className="technical-ledger">
          <div><span>{t("AUTHENTIFICATION", "AUTHENTICATION")}</span><p>{profile.authentication}</p></div>
          <div><span>{t("CHIFFREMENT", "ENCRYPTION")}</span><p>{profile.encryption}</p></div>
        </div>
      </section>

      <ThreatWorkbench key={profile.id} profile={profile} attacks={attacks} story={story} />
      <SecurityEvolution selectedId={selectedId} onSelect={onSelectGeneration} />
    </div>
  );
}

function SectionHeading({ marker, title, text, icon }: { marker: string; title: string; text: string; icon: React.ReactNode }) {
  return (
    <header className="exhibit-heading">
      <div className="exhibit-marker">{icon}<span>{marker}</span></div>
      <div><h2>{title}</h2><p>{text}</p></div>
    </header>
  );
}

function TrustStage({ number, icon, label, code, text }: { number: string; icon: React.ReactNode; label: string; code: string; text: string }) {
  return (
    <article className="trust-stage">
      <span className="stage-number">{number}</span>
      <div className="stage-icon">{icon}</div>
      <span className="stage-label">{label}</span>
      <code>{code}</code>
      <p>{text}</p>
    </article>
  );
}

function ThreatWorkbench({
  profile,
  attacks,
  story
}: {
  profile: GenerationSecurityProfile;
  attacks: typeof attackScenariosByLanguage.fr;
  story: (typeof generationStoryByLanguage.fr)[GenerationId];
}) {
  const { language, t } = useLanguage();
  const zoneLabel = zoneLabelByLanguage[language];
  const [attackIndex, setAttackIndex] = useState(0);
  const [phase, setPhase] = useState<"normal" | "attack" | "secured">("attack");
  const attack = attacks[Math.min(attackIndex, attacks.length - 1)];
  const terminal = profile.diagramNodes.find((node) => node.zone === "terminal");
  const radio = profile.diagramNodes.find((node) => node.zone === "radio");
  const core = profile.diagramNodes.find((node) => node.zone === "core");
  const coreNodes = profile.diagramNodes.filter((node) => node.zone === "core");
  const auth = coreNodes[coreNodes.length - 1];
  const external = profile.diagramNodes.find((node) => node.zone === "external");
  const route = [terminal, radio, core, auth, external].filter(Boolean) as DiagramNode[];
  const phaseText = phase === "normal"
    ? t("Le trafic suit le chemin nominal et les controles attendus restent actifs.", "Traffic follows the expected route with security controls active.")
    : phase === "attack"
      ? attack.description
      : attack.countermeasures.join(" · ");

  return (
    <section className="exhibit-section threat-exhibit" id="threats">
      <SectionHeading
        marker={t("03 / SURFACE D'ATTAQUE", "03 / ATTACK SURFACE")}
        title={t("Observez l'incident traverser le reseau", "Trace the incident through the network")}
        text={story.exposure}
        icon={<ShieldAlert size={22} />}
      />
      <div className="threat-workbench">
        <aside className="threat-selector">
          <span className="workbench-label">{t("SCENARIO ACTIF", "ACTIVE SCENARIO")}</span>
          {attacks.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={index === attackIndex ? "active" : ""}
              onClick={() => {
                setAttackIndex(index);
                setPhase("attack");
              }}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{item.title}</strong>
              <small>{item.severity === "Elevee" ? t("Élevée", "High") : item.severity === "Moyenne" ? t("Moyenne", "Medium") : item.severity}</small>
            </button>
          ))}
        </aside>
        <div className={`threat-stage phase-${phase} attack-${attack.id}`}>
          <div className="phase-switch" aria-label={t("Etat du reseau", "Network state")}>
            <button type="button" className={phase === "normal" ? "active" : ""} onClick={() => setPhase("normal")}><Activity size={16} /> Normal</button>
            <button type="button" className={phase === "attack" ? "active" : ""} onClick={() => setPhase("attack")}><Radar size={16} /> {t("Attaque", "Attack")}</button>
            <button type="button" className={phase === "secured" ? "active" : ""} onClick={() => setPhase("secured")}><ShieldCheck size={16} /> {t("Protege", "Protected")}</button>
          </div>
          <div className="attack-route" aria-label={`${t("Parcours reseau:", "Network path")} ${phase}`}>
            {route.map((node, index) => (
              <div className={`route-stop stop-${node.zone}`} key={`${node.id}-${index}`}>
                <span className="route-node">
                  {node.zone === "terminal" ? <Smartphone /> : node.zone === "radio" ? <RadioTower /> : node.zone === "external" ? <Network /> : <Server />}
                </span>
                <strong>{node.label}</strong>
                <small>{zoneLabel[node.zone]}</small>
                {index < route.length - 1 && <span className="route-link"><i /></span>}
              </div>
            ))}
          </div>
          <div className="phase-readout" aria-live="polite">
            <span>{phase === "normal" ? t("CHEMIN NOMINAL", "EXPECTED PATH") : phase === "attack" ? t("SCENARIO ILLUSTRE", "ILLUSTRATED SCENARIO") : t("CONTROLE PROPOSE", "PROPOSED CONTROL")}</span>
            <h3>{phase === "attack" ? attack.title : phase === "secured" ? t("Chemin renforce", "Protected path") : story.standard}</h3>
            <p>{phaseText}</p>
          </div>
          <div className="countermeasure-chain">
            <div><AlertTriangle size={18} /><span>{t("Faiblesse", "Weakness")}</span><strong>{attack.description}</strong></div>
            <ArrowRight aria-hidden="true" />
            <div><ShieldAlert size={18} /><span>{t("Attaque", "Attack")}</span><strong>{attack.title}</strong></div>
            <ArrowRight aria-hidden="true" />
            <div><ShieldCheck size={18} /><span>{t("Reponse", "Response")}</span><strong>{attack.countermeasures[0]}</strong></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SecurityEvolution({ selectedId, onSelect }: { selectedId: GenerationId; onSelect: (id: GenerationId) => void }) {
  const { language, t } = useLanguage();
  const generationStory = generationStoryByLanguage[language];
  const generations = generationsByLanguage[language];
  return (
    <section className="exhibit-section evolution-exhibit" id="evolution">
      <SectionHeading
        marker="04 / EVOLUTION"
        title={t("Une faiblesse corrigee, une nouvelle frontiere", "Each generation changes the trust boundary")}
        text={t("Suivez la progression de la confiance, de l'identite et des cles sans perdre de vue la surface d'attaque qui se deplace.", "Track how identity, keys and trust evolve as the attack surface shifts.")}
        icon={<Binary size={22} />}
      />
      <div className="security-evolution-strip">
        {generations.map((generation, index) => {
          const story = generationStory[generation.id];
          return (
            <button
              type="button"
              key={generation.id}
              className={generation.id === selectedId ? "active" : ""}
              onClick={() => onSelect(generation.id)}
              aria-pressed={generation.id === selectedId}
            >
              <span className="evolution-index">0{index + 1}</span>
              <strong>{generation.id.toUpperCase()}</strong>
              <small>{story.shortName}</small>
              <code>{story.trustCode}</code>
              <p>{story.trust}</p>
              {index < generations.length - 1 && <span className="evolution-connector"><ArrowRight /></span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function DeviceEvolution({
  selectedId,
  onSelect
}: {
  selectedId: GenerationId;
  onSelect: (id: GenerationId) => void;
}) {
  const { language, t } = useLanguage();
  const deviceEvolution = deviceEvolutionByLanguage[language];
  const generations = generationsByLanguage[language];
  const selectedGeneration = generations.find((generation) => generation.id === selectedId) ?? generations[0];
  const evolution = deviceEvolution[selectedId];
  const hasKeypad = selectedId === "2g" || selectedId === "3g";
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const index = generations.findIndex((generation) => generation.id === selectedId);
    const itemWidth = track.scrollWidth / generations.length;
    track.scrollTo({
      left: Math.max(0, itemWidth * index - track.clientWidth / 2 + itemWidth / 2),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  }, [selectedId]);

  return (
    <section className={`device-evolution era-${selectedId}`} aria-label={t("Evolution des telephones mobiles", "Evolution of mobile phones")}>
      <div className="evolution-copy">
        <span className="evolution-year">{evolution.year}</span>
        <p className="evolution-era">{evolution.era}</p>
        <h2>{evolution.headline}</h2>
        <p className="evolution-network">{evolution.network}</p>
      </div>

      <div className="device-stage" aria-live="polite">
        <div className={`phone-model phone-${selectedId}`} aria-label={`${t("Telephone de l'ere", "Phone from the era of")} ${selectedGeneration.name}`}>
          {selectedId === "2g" && <span className="phone-antenna" />}
          <span className="phone-speaker" />
          {selectedId === "5g" && <span className="phone-camera" />}
          <div className="phone-screen">
            <div className="screen-status">
              <span className="signal-bars"><i /><i /><i /><i /></span>
              <b>{selectedId.toUpperCase()}</b>
              <span className="battery"><i /></span>
            </div>
            <div className="screen-content">
              <span>{evolution.screenTitle}</span>
              <strong>{evolution.screenLines[0]}</strong>
              {!hasKeypad && (
                <div className="screen-key-chain" aria-hidden="true">
                  <span>{selectedId === "4g" ? "Ki / CK / IK" : "SUPI"}</span>
                  <i />
                  <span>{selectedId === "4g" ? "KASME" : "KSEAF"}</span>
                  <i />
                  <span>{selectedId === "4g" ? "NAS · AS" : "KAMF · KgNB"}</span>
                </div>
              )}
              <code>{evolution.screenLines[1]}</code>
              <code>{evolution.screenLines[2]}</code>
            </div>
          </div>
          {hasKeypad ? (
            <div className="phone-controls" aria-hidden="true">
              <div className="navigation-key"><i /></div>
              <div className="number-pad">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((key) => <span key={key}>{key}</span>)}
              </div>
            </div>
          ) : (
            <span className={selectedId === "4g" ? "home-key" : "gesture-key"} />
          )}
        </div>
        <span className="device-caption">{selectedGeneration.name}</span>
      </div>

      <aside className="evolution-notes">
        <div>
          <span>{t("PROGRES SECURITE", "SECURITY ADVANCE")}</span>
          <strong>{evolution.security}</strong>
        </div>
        <div>
          <span>{t("NOUVEAU COMPROMIS", "NEW TRADE-OFF")}</span>
          <strong>{evolution.compromise}</strong>
        </div>
        <p><ShieldCheck size={18} /> {t("La forme change. Le modele de confiance aussi.", "Phone designs and trust models evolve together.")}</p>
      </aside>

      <div className="evolution-track" ref={trackRef} role="group" aria-label={t("Choisir une generation mobile", "Choose a mobile generation")}>
        <span className="track-line" />
        {generations.map((generation) => (
          <button
            type="button"
            key={generation.id}
            className={generation.id === selectedId ? "active" : ""}
            onClick={() => onSelect(generation.id)}
            aria-pressed={generation.id === selectedId}
          >
            <span className={`mini-phone mini-${generation.id}`} aria-hidden="true"><i /></span>
            <strong>{generation.id.toUpperCase()}</strong>
            <small>{deviceEvolution[generation.id].year}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

const actorOrder: LearningActorId[] = ["device", "radio", "core", "auth"];

function LearningLab({ profile }: { profile: GenerationSecurityProfile }) {
  const { language, t } = useLanguage();
  const authSequences = authSequencesByLanguage[language];
  const securityLenses = securityLensesByLanguage[language];
  const learningChallenges = learningChallengesByLanguage[language];
  const steps = authSequences[profile.id];
  const lens = securityLenses[profile.id];
  const challenge = learningChallenges[profile.id];
  const [stepIndex, setStepIndex] = useState(0);
  const [maxSeen, setMaxSeen] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const sequenceViewportRef = useRef<HTMLDivElement>(null);
  const step = steps[stepIndex];
  const isCorrect = answer === challenge.correctOption;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      if (stepIndex === steps.length - 1) {
        setIsPlaying(false);
        return;
      }
      const nextStep = stepIndex + 1;
      setStepIndex(nextStep);
      setMaxSeen((current) => Math.max(current, nextStep));
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length]);

  const goToStep = (index: number) => {
    const boundedIndex = Math.max(0, Math.min(steps.length - 1, index));
    setIsPlaying(false);
    setStepIndex(boundedIndex);
    setMaxSeen((current) => Math.max(current, boundedIndex));
  };

  const resetMission = () => {
    setStepIndex(0);
    setMaxSeen(0);
    setIsPlaying(false);
    setAnswer(null);
  };

  const terminal = profile.diagramNodes.find((node) => node.zone === "terminal");
  const radio = profile.diagramNodes.find((node) => profile.id === "3g" ? node.id === "RNC" : node.zone === "radio");
  const coreNodes = profile.diagramNodes.filter((node) => node.zone === "core");
  const authNode = coreNodes.find((node) => /HLR|HSS|AUSF|authent|AKA|vecteur/i.test(`${node.id} ${node.label} ${node.role}`));
  const actorMeta: Record<LearningActorId, { label: string; caption: string; icon: React.ReactNode }> = {
    device: { label: terminal?.label ?? "UE", caption: t("Abonne", "Subscriber"), icon: <Smartphone size={22} /> },
    radio: { label: radio?.label ?? "Radio", caption: t("Acces radio", "Radio access"), icon: <RadioTower size={22} /> },
    core: { label: coreNodes[0]?.label ?? t("Coeur", "Core"), caption: t("Controle", "Control"), icon: <Server size={22} /> },
    auth: { label: authNode?.label ?? "AuC", caption: t("Authentification", "Authentication"), icon: <Database size={22} /> }
  };
  const progress = Math.round((((maxSeen + 1) / steps.length) * 80) + (isCorrect ? 20 : 0));
  const sequenceWidth = 920;
  const sequenceHeight = 132 + steps.length * 62;
  const actorX = (actorId: LearningActorId) => {
    const index = actorOrder.indexOf(actorId);
    return 94 + (index * (sequenceWidth - 188)) / (actorOrder.length - 1);
  };

  useEffect(() => {
    const viewport = sequenceViewportRef.current;
    if (!viewport) return;
    const senderX = actorX(steps[stepIndex].from);
    viewport.scrollTo({
      left: Math.max(0, senderX - viewport.clientWidth / 2),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  }, [stepIndex, steps]);

  return (
    <section className="learning-lab" id="protocol-lab" aria-label={`${t("Laboratoire", "Lab")} ${profile.name}`}>
      <header className="mission-header">
        <div>
          <span className="mission-number">MISSION 01</span>
          <h2>{t("Faire entrer un abonne sur le reseau", "Connect a subscriber to the network")}</h2>
          <p>{t("Suivez chaque message, puis utilisez ce que vous avez compris pour traiter un incident.", "Follow each message, then use what you learned to assess an incident.")}</p>
        </div>
        <div className="mission-progress" aria-label={`${t("Progression", "Progress")} ${progress}%`}>
          <strong>{progress}%</strong>
          <span>{t("maîtrise", "mastery")}</span>
          <div><i style={{ width: `${progress}%` }} /></div>
        </div>
      </header>

      <div className="lab-layout">
        <article className="panel protocol-lab">
          <div className="lab-title-row">
            <div>
              <span className="section-label">{t("SEQUENCE PEDAGOGIQUE", "PROTOCOL WALKTHROUGH")}</span>
              <h3>{profile.name} {t("· Etape", "· Step")} {stepIndex + 1}/{steps.length}</h3>
            </div>
            <button className="icon-button" type="button" onClick={resetMission} title={t("Recommencer", "Restart")} aria-label={t("Recommencer", "Restart")}>
              <RotateCcw size={18} />
            </button>
          </div>

          <div className="sequence-viewport" ref={sequenceViewportRef}>
            <svg
              className="sequence-diagram"
              viewBox={`0 0 ${sequenceWidth} ${sequenceHeight}`}
              width={sequenceWidth}
              height={sequenceHeight}
              role="group"
              aria-label={`${t("Sequence d'authentification", "Authentication sequence")} ${profile.name}`}
            >
              <defs>
                <marker id={`sequence-arrow-future-${profile.id}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" />
                </marker>
                <marker id={`sequence-arrow-seen-${profile.id}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" />
                </marker>
                <marker id={`sequence-arrow-active-${profile.id}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" />
                </marker>
              </defs>

              {actorOrder.map((actorId) => {
                const x = actorX(actorId);
                const isEndpoint = actorId === step.from || actorId === step.to;
                return (
                  <g key={actorId}>
                    <line className="lifeline" x1={x} y1="88" x2={x} y2={sequenceHeight - 18} />
                    <foreignObject x={x - 68} y="8" width="136" height="76">
                      <div className={`sequence-actor ${isEndpoint ? "active" : ""} ${actorId === step.from ? "sender" : ""}`}>
                        <span>{actorMeta[actorId].icon}</span>
                        <div>
                          <strong>{actorMeta[actorId].label}</strong>
                          <small>{actorMeta[actorId].caption}</small>
                        </div>
                      </div>
                    </foreignObject>
                  </g>
                );
              })}

              {steps.map((sequenceStep, index) => {
                const y = 120 + index * 62;
                const sourceX = actorX(sequenceStep.from);
                const targetX = actorX(sequenceStep.to);
                const direction = sourceX < targetX ? 1 : -1;
                const lineStart = sourceX + direction * 10;
                const lineEnd = targetX - direction * 12;
                const state = index === stepIndex ? "active" : index <= maxSeen ? "seen" : "future";
                const payload = sequenceStep.payload.join(" + ");
                const labelX = (sourceX + targetX) / 2 - 78;
                const path = `M ${lineStart} ${y} L ${lineEnd} ${y}`;
                return (
                  <g className={`sequence-row ${state}`} key={sequenceStep.title}>
                    {index === stepIndex && <rect className="sequence-row-highlight" x="8" y={y - 25} width={sequenceWidth - 16} height="50" rx="7" />}
                    <text className="sequence-index" x="21" y={y + 5}>{String(index + 1).padStart(2, "0")}</text>
                    <path
                      className="sequence-arrow"
                      d={path}
                      markerEnd={`url(#sequence-arrow-${state}-${profile.id})`}
                    />
                    {index === stepIndex && (
                      <circle className="sequence-packet" r="7">
                        {!window.matchMedia("(prefers-reduced-motion: reduce)").matches && <animateMotion dur="1.55s" repeatCount="indefinite" path={path} />}
                      </circle>
                    )}
                    <foreignObject x={labelX} y={y - 18} width="156" height="36">
                      <button
                        type="button"
                        className="sequence-message"
                        onClick={() => goToStep(index)}
                        aria-current={index === stepIndex ? "step" : undefined}
                        title={`${sequenceStep.title}: ${payload}`}
                      >
                        {payload}
                      </button>
                    </foreignObject>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className={`transmission-card ${step.tone}`} aria-live="polite">
            <div className="transmission-route">
              <span>{actorMeta[step.from].label}</span>
              <ChevronRight size={17} />
              <span>{actorMeta[step.to].label}</span>
            </div>
            <h3>{step.title}</h3>
            <div className="payload-list">
              {step.payload.map((payload) => <code key={payload}>{payload}</code>)}
            </div>
            <p>{step.explanation}</p>
            <aside><KeyRound size={16} /><span>{step.insight}</span></aside>
          </div>

          <div className="protocol-controls">
            <button className="icon-button" type="button" onClick={() => goToStep(stepIndex - 1)} disabled={stepIndex === 0} aria-label={t("Etape precedente", "Previous step")} title={t("Etape precedente", "Previous step")}>
              <ChevronLeft size={19} />
            </button>
            <button className="play-button" type="button" onClick={() => setIsPlaying((playing) => !playing)}>
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              {isPlaying ? "Pause" : t("Animer", "Play")}
            </button>
            <div className="step-dots" aria-label={t("Etapes du protocole", "Protocol steps")}>
              {steps.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  className={`${index === stepIndex ? "active" : ""} ${index <= maxSeen ? "seen" : ""}`}
                  onClick={() => goToStep(index)}
                  aria-label={`${t("Etape", "Step")} ${index + 1}: ${item.title}`}
                  aria-current={index === stepIndex ? "step" : undefined}
                />
              ))}
            </div>
            <button className="icon-button" type="button" onClick={() => goToStep(stepIndex + 1)} disabled={stepIndex === steps.length - 1} aria-label={t("Etape suivante", "Next step")} title={t("Etape suivante", "Next step")}>
              <ChevronRight size={19} />
            </button>
          </div>
        </article>

        <aside className="panel security-lens">
          <span className="section-label">{t("CARTE MENTALE", "MIND MAP")}</span>
          <h3>{t("Les 4 questions a retenir", "Four key questions")}</h3>
          <dl>
            <div><dt>{t("Qui suis-je ?", "Who am I?")}</dt><dd>{lens.identity}</dd></div>
            <div><dt>{t("Le reseau est-il legitime ?", "Is the network legitimate?")}</dt><dd>{lens.networkProof}</dd></div>
            <div><dt>{t("Quelles cles protegent quoi ?", "Which keys protect what?")}</dt><dd>{lens.sessionKeys}</dd></div>
            <div><dt>{t("Ou l'attaque se deplace-t-elle ?", "Where does the attack surface shift?")}</dt><dd>{lens.newRisk}</dd></div>
          </dl>
          <div className="generation-takeaway">
            <ShieldCheck size={20} />
            <p><strong>{t("Regle du cours", "Key principle")}</strong> {t("Chaque generation corrige une faiblesse et ouvre une nouvelle surface d'attaque.", "Each generation addresses weaknesses and introduces new attack surfaces.")}</p>
          </div>
        </aside>
      </div>

      <article className="panel incident-lab">
        <div className="incident-console">
          <div className="console-heading">
            <span><CircleAlert size={18} /> {t("SCENARIO PEDAGOGIQUE", "PRACTICE SCENARIO")}</span>
            <i className="live-dot" />
          </div>
          <h3>{challenge.title}</h3>
          <p>{challenge.briefing}</p>
          <div className="signal-log">
            {challenge.signals.map((signal, index) => (
              <div key={signal}><code>0{index + 1}</code><span>{signal}</span></div>
            ))}
          </div>
        </div>
        <div className="decision-panel">
          <span className="section-label">{t("A VOUS DE DECIDER", "YOUR DECISION")}</span>
          <h3>{challenge.question}</h3>
          <div className="decision-options">
            {challenge.options.map((option, index) => {
              const selected = answer === index;
              const resultClass = selected ? (index === challenge.correctOption ? "correct" : "incorrect") : "";
              return (
                <button type="button" className={resultClass} key={option} onClick={() => setAnswer(index)}>
                  <span>{String.fromCharCode(65 + index)}</span>
                  {option}
                  {selected && index === challenge.correctOption && <CheckCircle2 size={18} />}
                  {selected && index !== challenge.correctOption && <AlertTriangle size={18} />}
                </button>
              );
            })}
          </div>
          {answer !== null && (
            <div className={`decision-feedback ${isCorrect ? "correct" : "incorrect"}`} aria-live="polite">
              <strong>{isCorrect ? t("Decision solide", "Correct decision") : t("Reanalysez les indices", "Review the evidence")}</strong>
              <p>{isCorrect ? challenge.success : challenge.failure}</p>
            </div>
          )}
        </div>
      </article>
    </section>
  );
}

function ArchitectureDiagram({
  profile,
  activeNode,
  onSelectNode
}: {
  profile: GenerationSecurityProfile;
  activeNode: string | null;
  onSelectNode: (id: string | null) => void;
}) {
  const { language, t } = useLanguage();
  const zoneLabel = zoneLabelByLanguage[language];
  const active = profile.diagramNodes.find((node) => node.id === activeNode);
  const [activeLinkKey, setActiveLinkKey] = useState<string | null>(null);
  const activeLink = profile.diagramLinks.find(
    (link) => `${link.source}-${link.target}-${profile.diagramLinks.indexOf(link)}` === activeLinkKey
  );
  const { nodes, width, height } = useMemo(() => buildDiagramLayout(profile), [profile]);
  const nodePositions = new Map(nodes.map((node) => [node.id, node]));
  const mobileNodes = [...nodes].sort((left, right) => left.x - right.x || left.y - right.y);

  const selectNode = (nodeId: string) => {
    setActiveLinkKey(null);
    onSelectNode(nodeId === activeNode ? null : nodeId);
  };

  const selectLink = (linkKey: string) => {
    onSelectNode(null);
    setActiveLinkKey(linkKey === activeLinkKey ? null : linkKey);
  };

  return (
    <article className="diagram-panel">
      <div className="diagram-toolbar">
        <div className="panel-title">
          <Network size={20} />
          <h3>{t("Plan de signalisation interactif", "Interactive signaling diagram")}</h3>
        </div>
        <div className="diagram-legend" aria-label={t("Legende des liaisons", "Link legend")}>
          <span className="wireless">Radio</span>
          <span className="core">{t("Coeur", "Core")}</span>
          <span className="trust">{t("Confiance", "Trust")}</span>
        </div>
      </div>
      <p className="diagram-hint">{t("Selectionnez un equipement ou une liaison pour explorer le parcours.", "Select a component or link to inspect its role.")}</p>
      <div className="diagram-viewport">
        <svg
          className="network-diagram"
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="group"
          aria-label={`${t("Architecture reseau", "Network architecture")} ${profile.name}`}
        >
          <defs>
            <marker id={`arrow-${profile.id}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" />
            </marker>
          </defs>

          {profile.diagramLinks.map((link) => {
            const source = nodePositions.get(link.source);
            const target = nodePositions.get(link.target);
            if (!source || !target) return null;

            const key = `${link.source}-${link.target}-${profile.diagramLinks.indexOf(link)}`;
            const isSelected = key === activeLinkKey;
            const isRelated = !activeLinkKey && Boolean(activeNode) && (link.source === activeNode || link.target === activeNode);
            const startX = source.x + 70;
            const endX = target.x - 70;
            const curve = Math.max(34, Math.abs(endX - startX) * 0.42);
            const path = `M ${startX} ${source.y} C ${startX + curve} ${source.y}, ${endX - curve} ${target.y}, ${endX} ${target.y}`;
            const labelX = (startX + endX) / 2;
            const labelY = (source.y + target.y) / 2;
            const linkType = source.zone === "terminal" && target.zone === "radio"
              ? "wireless"
              : /HLR|HSS|AUSF|UDM|AuC|auth/i.test(`${target.id} ${target.role}`)
                ? "trust"
                : "core";

            return (
              <g className={`diagram-link ${linkType} ${isSelected ? "active" : ""} ${isRelated ? "related" : ""}`} key={key}>
                <path className="link-hitbox" d={path} onClick={() => selectLink(key)} />
                <path className="link-line" d={path} markerEnd={`url(#arrow-${profile.id})`} />
                <circle className="network-packet" r="4">
                  {!window.matchMedia("(prefers-reduced-motion: reduce)").matches && <animateMotion dur={`${3.2 + (key.length % 3)}s`} repeatCount="indefinite" path={path} />}
                </circle>
                <foreignObject x={labelX - 47} y={labelY - 17} width="94" height="34">
                  <button
                    type="button"
                    className="link-label"
                    onClick={() => selectLink(key)}
                    aria-pressed={isSelected}
                    title={`${link.source} ${t("vers", "to")} ${link.target}: ${link.label}`}
                  >
                    {link.label}
                  </button>
                </foreignObject>
              </g>
            );
          })}

          {nodes.map((node) => (
            <foreignObject x={node.x - 70} y={node.y - 38} width="140" height="76" key={node.id}>
              <button
                type="button"
                className={`diagram-node ${node.zone} ${node.id === activeNode ? "active" : ""}`}
                onClick={() => selectNode(node.id)}
                aria-pressed={node.id === activeNode}
                title={node.role}
              >
                <strong>{node.label}</strong>
                <small>{zoneLabel[node.zone]}</small>
              </button>
            </foreignObject>
          ))}
        </svg>
      </div>
      <div className="mobile-network-route" aria-label={`${t("Architecture verticale", "Vertical architecture")} ${profile.name}`}>
        {mobileNodes.map((node, index) => {
          const incomingLinks = profile.diagramLinks.filter((item) => item.target === node.id);
          return (
            <div className="mobile-route-step" key={node.id}>
              {index > 0 && incomingLinks.map((link) => (
                <button
                  type="button"
                  className="mobile-route-link"
                  key={`${link.source}-${link.target}-${profile.diagramLinks.indexOf(link)}`}
                  onClick={() => selectLink(`${link.source}-${link.target}-${profile.diagramLinks.indexOf(link)}`)}
                >
                  <span />
                  <code>{link.source} / {link.label}</code>
                </button>
              ))}
              <button
                type="button"
                className={`diagram-node ${node.zone} ${node.id === activeNode ? "active" : ""}`}
                onClick={() => selectNode(node.id)}
                aria-pressed={node.id === activeNode}
              >
                <strong>{node.label}</strong>
                <small>{node.role}</small>
              </button>
            </div>
          );
        })}
      </div>
      <div className="node-detail" aria-live="polite">
        {activeLink ? (
          <>
            <span className="detail-kicker">{t("Liaison", "Link")}</span>
            <strong>{activeLink.source} {t("vers", "to")} {activeLink.target}</strong>
            <p>{activeLink.label}</p>
          </>
        ) : active ? (
          <>
            <span className="detail-kicker">{zoneLabel[active.zone]}</span>
            <strong>{active.label}</strong>
            <p>{active.role}</p>
            <div className="related-links">
              {profile.diagramLinks
                .filter((link) => link.source === active.id || link.target === active.id)
                .map((link) => (
                  <button
                    type="button"
                    key={`${link.source}-${link.target}-${profile.diagramLinks.indexOf(link)}`}
                    onClick={() => selectLink(`${link.source}-${link.target}-${profile.diagramLinks.indexOf(link)}`)}
                  >
                    {link.source} - {link.target}: {link.label}
                  </button>
                ))}
            </div>
          </>
        ) : (
          <p>{t("Selectionnez un element du schema pour afficher son role ou le protocole utilise.", "Select an element in the diagram.")}</p>
        )}
      </div>
    </article>
  );
}

function buildDiagramLayout(profile: GenerationSecurityProfile) {
  const depths = new Map<string, number>();
  const incoming = new Set(profile.diagramLinks.map((link) => link.target));
  const roots = profile.diagramNodes.filter((node) => !incoming.has(node.id));
  const queue = (roots.length ? roots : profile.diagramNodes.slice(0, 1)).map((node) => node.id);

  queue.forEach((id) => depths.set(id, 0));
  while (queue.length) {
    const sourceId = queue.shift()!;
    const sourceDepth = depths.get(sourceId) ?? 0;
    profile.diagramLinks
      .filter((link) => link.source === sourceId)
      .forEach((link) => {
        const nextDepth = sourceDepth + 1;
        if ((depths.get(link.target) ?? -1) < nextDepth) {
          depths.set(link.target, nextDepth);
          queue.push(link.target);
        }
      });
  }

  profile.diagramNodes.forEach((node) => {
    if (!depths.has(node.id)) depths.set(node.id, 0);
  });

  const maxDepth = Math.max(...depths.values(), 0);
  const width = Math.max(860, (maxDepth + 1) * 220);
  const columns = new Map<number, DiagramNode[]>();
  profile.diagramNodes.forEach((node) => {
    const depth = depths.get(node.id) ?? 0;
    columns.set(depth, [...(columns.get(depth) ?? []), node]);
  });
  const maxRows = Math.max(...Array.from(columns.values(), (column) => column.length), 1);
  const height = Math.max(220, maxRows * 112 + 56);

  const nodes = profile.diagramNodes.map((node) => {
    const depth = depths.get(node.id) ?? 0;
    const column = columns.get(depth) ?? [node];
    const row = column.findIndex((item) => item.id === node.id);
    return {
      ...node,
      x: maxDepth === 0 ? width / 2 : 90 + (depth * (width - 180)) / maxDepth,
      y: ((row + 1) * height) / (column.length + 1)
    };
  });

  return { nodes, width, height };
}

export default App;
