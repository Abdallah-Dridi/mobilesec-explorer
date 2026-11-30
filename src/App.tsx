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
import { attackScenarios, generations } from "./data";
import { Comparison, References } from "./Comparison";
import { authSequences, learningChallenges, securityLenses } from "./learningData";
import type { DiagramNode, GenerationId, GenerationSecurityProfile, LearningActorId } from "./types";

const zoneLabel: Record<DiagramNode["zone"], string> = {
  terminal: "Terminal",
  radio: "Acces radio",
  core: "Coeur reseau",
  external: "Externe"
};

const deviceEvolution: Record<GenerationId, {
  year: string;
  era: string;
  headline: string;
  network: string;
  security: string;
  compromise: string;
  screenTitle: string;
  screenLines: string[];
}> = {
  "2g": {
    year: "1991",
    era: "Le mobile devient numerique",
    headline: "Une SIM, une identite, un premier secret partage.",
    network: "Voix numerique et SMS sur GSM",
    security: "Ki, RAND, SRES, Kc et chiffrement A5",
    compromise: "Le mobile ne sait pas prouver que la BTS est legitime.",
    screenTitle: "GSM",
    screenLines: ["TMSI READY", "A5 LINK", "NETWORK ?"]
  },
  "3g": {
    year: "2001",
    era: "Internet arrive dans la poche",
    headline: "Le telephone commence enfin a verifier le reseau.",
    network: "Voix, navigation et donnees UMTS",
    security: "AKA mutuel, AUTN, CK et IK",
    compromise: "Le coeur historique et SS7 restent des zones sensibles.",
    screenTitle: "UMTS",
    screenLines: ["AUTN OK", "CK  LOCKED", "IK  VERIFIED"]
  },
  "4g": {
    year: "2009",
    era: "Le smartphone devient tout IP",
    headline: "Une hierarchie de cles separe chaque usage.",
    network: "Applications, video et voix sur LTE/EPC",
    security: "EPS-AKA, KASME, cles NAS, RRC et user plane",
    compromise: "Diameter et GTP agrandissent la surface d'attaque.",
    screenTitle: "LTE",
    screenLines: ["EPS-AKA", "KASME", "NAS  SECURE"]
  },
  "5g": {
    year: "2019",
    era: "Le reseau devient logiciel",
    headline: "La 5G SA peut dissimuler l’identite permanente.",
    network: "5G NR, slicing, IoT massif et coeur cloud",
    security: "SUCI, 5G-AKA, KSEAF, KAMF et protection SBA",
    compromise: "Les API, le cloud et les slices deviennent la nouvelle frontiere.",
    screenTitle: "5G",
    screenLines: ["SUCI ACTIVE", "KSEAF READY", "SLICE 01"]
  }
};

const generationStory: Record<GenerationId, {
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
}> = {
  "2g": {
    shortName: "GSM",
    standard: "Circuit + radio",
    identity: "L'identite permanente peut reapparaitre sur l'interface radio.",
    identityCode: "IMSI / TMSI",
    trust: "Le reseau verifie la SIM, mais la SIM ne verifie pas la BTS.",
    trustCode: "RAND -> SRES",
    keys: "Une cle de session protege principalement le lien radio.",
    keyCode: "Ki -> Kc -> A5",
    exposure: "Une fausse BTS peut demander l'identite et imposer A5/0.",
    protection: "TMSI renouvele, A5 faible desactive et detection des cellules anormales."
  },
  "3g": {
    shortName: "UMTS",
    standard: "Radio + coeur hybride",
    identity: "L'identite temporaire reste la representation courante de l'abonne.",
    identityCode: "IMSI / TMSI",
    trust: "AUTN permet a la USIM de verifier l'origine et la fraicheur du defi.",
    trustCode: "RAND + AUTN <-> RES",
    keys: "Confidentialite et integrite obtiennent des cles distinctes.",
    keyCode: "CK + IK",
    exposure: "La radio progresse, mais l'interconnexion SS7 reste une frontiere fragile.",
    protection: "AKA mutuel, controle SQN et filtrage de la signalisation inter-operateur."
  },
  "4g": {
    shortName: "LTE / EPC",
    standard: "Coeur tout IP",
    identity: "Le GUTI limite l'usage de l'IMSI apres l'attachement initial.",
    identityCode: "IMSI -> GUTI",
    trust: "EPS-AKA conserve AUTN et ancre la confiance dans le MME.",
    trustCode: "EPS-AKA",
    keys: "Une hierarchie isole NAS, controle radio et donnees utilisateur.",
    keyCode: "KASME -> KNAS / KRRC / KUP",
    exposure: "Diameter, GTP et les pairs IP agrandissent le perimetre a defendre.",
    protection: "Pare-feu Diameter/GTP, SecGW et separation stricte des plans."
  },
  "5g": {
    shortName: "NR / 5GC",
    standard: "Coeur cloud et API",
    identity: "En 5G SA, SUCI dissimule le SUPI avec un schema ECIES non nul; le schema nul ne le protege pas.",
    identityCode: "SUPI -> SUCI",
    trust: "La preuve est liee au reseau servant et verifiee par AUSF/UDM.",
    trustCode: "5G-AKA / EAP-AKA'",
    keys: "Les cles sont derivees selon la fonction et le contexte d'acces.",
    keyCode: "KSEAF -> KAMF -> KgNB",
    exposure: "Les API SBA, le slicing et l'orchestration cloud deviennent critiques.",
    protection: "mTLS, OAuth, SEPP, isolation des slices et controle zero-trust."
  }
};

function App() {
  const [selectedId, setSelectedId] = useState<GenerationId>("4g");
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [view, setView] = useState<"learn" | "explore">("learn");

  const selected = useMemo(
    () => generations.find((generation) => generation.id === selectedId) ?? generations[0],
    [selectedId]
  );

  const visibleAttacks = attackScenarios.filter((attack) => attack.impactedGenerations.includes(selectedId));

  return (
    <main className={`app-shell active-${selectedId}`}>
      <header className="topbar">
        <div>
          <p className="eyebrow">Projet securite des reseaux mobiles</p>
          <h1>MobileSec Explorer</h1>
          <p className="subtitle">
            Comprendre la securite mobile en faisant circuler les messages, en suivant les cles
            et en prenant les decisions d'un analyste reseau.
          </p>
        </div>
        <div className="status-pill">
          <ShieldCheck size={18} />
          <span>2G-5G</span>
        </div>
      </header>

      <nav className="view-switcher" aria-label="Mode d'apprentissage">
        <button
          type="button"
          className={view === "learn" ? "active" : ""}
          onClick={() => setView("learn")}
        >
          <FlaskConical size={18} />
          Apprendre par la pratique
        </button>
        <button
          type="button"
          className={view === "explore" ? "active" : ""}
          onClick={() => setView("explore")}
        >
          <BookOpen size={18} />
          Explorer le cours
        </button>
      </nav>

      <DeviceEvolution
        selectedId={selectedId}
        onSelect={(generationId) => {
          setSelectedId(generationId);
          setActiveNode(null);
        }}
      />

      <p className="scope-note">Support pedagogique : sequences simplifiees, sans connexion a un reseau telecom ni attaque reelle. La vue 5G decrit le mode SA; le mode NSA repose sur l’EPC LTE. <a href="#comparison">Comparer les six criteres</a> · <a href="#references">Sources</a></p>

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
  return (
    <nav className="context-rail" aria-label="Contexte de navigation">
      <div className="context-generation">
        <Signal size={16} />
        <span>Generation active</span>
        <strong>{selectedId.toUpperCase()}</strong>
      </div>
      <div className="rail-generations" aria-label="Changer de generation">
        {generations.map((generation) => (
          <button
            type="button"
            key={generation.id}
            className={generation.id === selectedId ? "active" : ""}
            onClick={() => onSelect(generation.id)}
            aria-label={`Afficher ${generation.name}`}
            aria-pressed={generation.id === selectedId}
          >
            {generation.id.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="rail-topics">
        {view === "learn" ? (
          <a href="#protocol-lab">Protocole</a>
        ) : (
          <>
            <a href="#architecture">Architecture</a>
            <a href="#trust">Confiance</a>
            <a href="#threats">Attaques</a>
            <a href="#evolution">Evolution</a>
            <a href="#comparison">Comparaison</a>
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
  attacks: typeof attackScenarios;
  onSelectGeneration: (id: GenerationId) => void;
}) {
  const story = generationStory[selectedId];

  return (
    <div className="exhibition-path">
      <section className="exhibit-section architecture-exhibit" id="architecture">
        <SectionHeading
          marker="01 / TOPOLOGIE"
          title={`Entrez dans le reseau ${story.shortName}`}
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
          marker="02 / CHAINE DE CONFIANCE"
          title="De l'identite a la cle de session"
          text="Chaque etape repond a une question differente : qui se presente, qui est digne de confiance et quelle cle protege ensuite le trafic."
          icon={<Fingerprint size={22} />}
        />
        <div className="trust-flow">
          <TrustStage number="01" icon={<Fingerprint />} label="Identite" code={story.identityCode} text={story.identity} />
          <ArrowRight className="trust-arrow" aria-hidden="true" />
          <TrustStage number="02" icon={<Wifi />} label="Preuve reseau" code={story.trustCode} text={story.trust} />
          <ArrowRight className="trust-arrow" aria-hidden="true" />
          <TrustStage number="03" icon={<LockKeyhole />} label="Protection" code={story.keyCode} text={story.keys} />
        </div>
        <div className="technical-ledger">
          <div><span>AUTHENTIFICATION</span><p>{profile.authentication}</p></div>
          <div><span>CHIFFREMENT</span><p>{profile.encryption}</p></div>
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
  attacks: typeof attackScenarios;
  story: (typeof generationStory)[GenerationId];
}) {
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
    ? "Le trafic suit le chemin nominal et les controles attendus restent actifs."
    : phase === "attack"
      ? attack.description
      : attack.countermeasures.join(" · ");

  return (
    <section className="exhibit-section threat-exhibit" id="threats">
      <SectionHeading
        marker="03 / SURFACE D'ATTAQUE"
        title="Observez l'incident traverser le reseau"
        text={story.exposure}
        icon={<ShieldAlert size={22} />}
      />
      <div className="threat-workbench">
        <aside className="threat-selector">
          <span className="workbench-label">SCENARIO ACTIF</span>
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
              <small>{item.severity}</small>
            </button>
          ))}
        </aside>
        <div className={`threat-stage phase-${phase} attack-${attack.id}`}>
          <div className="phase-switch" aria-label="Etat du reseau">
            <button type="button" className={phase === "normal" ? "active" : ""} onClick={() => setPhase("normal")}><Activity size={16} /> Normal</button>
            <button type="button" className={phase === "attack" ? "active" : ""} onClick={() => setPhase("attack")}><Radar size={16} /> Attaque</button>
            <button type="button" className={phase === "secured" ? "active" : ""} onClick={() => setPhase("secured")}><ShieldCheck size={16} /> Protege</button>
          </div>
          <div className="attack-route" aria-label={`Parcours reseau: ${phase}`}>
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
            <span>{phase === "normal" ? "CHEMIN NOMINAL" : phase === "attack" ? "SCENARIO ILLUSTRE" : "CONTROLE PROPOSE"}</span>
            <h3>{phase === "attack" ? attack.title : phase === "secured" ? "Chemin renforce" : story.standard}</h3>
            <p>{phaseText}</p>
          </div>
          <div className="countermeasure-chain">
            <div><AlertTriangle size={18} /><span>Faiblesse</span><strong>{attack.description}</strong></div>
            <ArrowRight aria-hidden="true" />
            <div><ShieldAlert size={18} /><span>Attaque</span><strong>{attack.title}</strong></div>
            <ArrowRight aria-hidden="true" />
            <div><ShieldCheck size={18} /><span>Reponse</span><strong>{attack.countermeasures[0]}</strong></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SecurityEvolution({ selectedId, onSelect }: { selectedId: GenerationId; onSelect: (id: GenerationId) => void }) {
  return (
    <section className="exhibit-section evolution-exhibit" id="evolution">
      <SectionHeading
        marker="04 / EVOLUTION"
        title="Une faiblesse corrigee, une nouvelle frontiere"
        text="Suivez la progression de la confiance, de l'identite et des cles sans perdre de vue la surface d'attaque qui se deplace."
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
    <section className={`device-evolution era-${selectedId}`} aria-label="Evolution des telephones mobiles">
      <div className="evolution-copy">
        <span className="evolution-year">{evolution.year}</span>
        <p className="evolution-era">{evolution.era}</p>
        <h2>{evolution.headline}</h2>
        <p className="evolution-network">{evolution.network}</p>
      </div>

      <div className="device-stage" aria-live="polite">
        <div className={`phone-model phone-${selectedId}`} aria-label={`Telephone de l'ere ${selectedGeneration.name}`}>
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
          <span>PROGRES SECURITE</span>
          <strong>{evolution.security}</strong>
        </div>
        <div>
          <span>NOUVEAU COMPROMIS</span>
          <strong>{evolution.compromise}</strong>
        </div>
        <p><ShieldCheck size={18} /> La forme change. Le modele de confiance aussi.</p>
      </aside>

      <div className="evolution-track" ref={trackRef} role="group" aria-label="Choisir une generation mobile">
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
    device: { label: terminal?.label ?? "UE", caption: "Abonne", icon: <Smartphone size={22} /> },
    radio: { label: radio?.label ?? "Radio", caption: "Acces radio", icon: <RadioTower size={22} /> },
    core: { label: coreNodes[0]?.label ?? "Coeur", caption: "Controle", icon: <Server size={22} /> },
    auth: { label: authNode?.label ?? "AuC", caption: "Authentification", icon: <Database size={22} /> }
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
    <section className="learning-lab" id="protocol-lab" aria-label={`Laboratoire ${profile.name}`}>
      <header className="mission-header">
        <div>
          <span className="mission-number">MISSION 01</span>
          <h2>Faire entrer un abonne sur le reseau</h2>
          <p>Suivez chaque message, puis utilisez ce que vous avez compris pour traiter un incident.</p>
        </div>
        <div className="mission-progress" aria-label={`Progression ${progress}%`}>
          <strong>{progress}%</strong>
          <span>maitrise</span>
          <div><i style={{ width: `${progress}%` }} /></div>
        </div>
      </header>

      <div className="lab-layout">
        <article className="panel protocol-lab">
          <div className="lab-title-row">
            <div>
              <span className="section-label">SEQUENCE PEDAGOGIQUE</span>
              <h3>{profile.name} · Etape {stepIndex + 1}/{steps.length}</h3>
            </div>
            <button className="icon-button" type="button" onClick={resetMission} title="Recommencer" aria-label="Recommencer">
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
              aria-label={`Sequence d'authentification ${profile.name}`}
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
            <button className="icon-button" type="button" onClick={() => goToStep(stepIndex - 1)} disabled={stepIndex === 0} aria-label="Etape precedente" title="Etape precedente">
              <ChevronLeft size={19} />
            </button>
            <button className="play-button" type="button" onClick={() => setIsPlaying((playing) => !playing)}>
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              {isPlaying ? "Pause" : "Animer"}
            </button>
            <div className="step-dots" aria-label="Etapes du protocole">
              {steps.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  className={`${index === stepIndex ? "active" : ""} ${index <= maxSeen ? "seen" : ""}`}
                  onClick={() => goToStep(index)}
                  aria-label={`Etape ${index + 1}: ${item.title}`}
                  aria-current={index === stepIndex ? "step" : undefined}
                />
              ))}
            </div>
            <button className="icon-button" type="button" onClick={() => goToStep(stepIndex + 1)} disabled={stepIndex === steps.length - 1} aria-label="Etape suivante" title="Etape suivante">
              <ChevronRight size={19} />
            </button>
          </div>
        </article>

        <aside className="panel security-lens">
          <span className="section-label">CARTE MENTALE</span>
          <h3>Les 4 questions a retenir</h3>
          <dl>
            <div><dt>Qui suis-je ?</dt><dd>{lens.identity}</dd></div>
            <div><dt>Le reseau est-il legitime ?</dt><dd>{lens.networkProof}</dd></div>
            <div><dt>Quelles cles protegent quoi ?</dt><dd>{lens.sessionKeys}</dd></div>
            <div><dt>Ou l'attaque se deplace-t-elle ?</dt><dd>{lens.newRisk}</dd></div>
          </dl>
          <div className="generation-takeaway">
            <ShieldCheck size={20} />
            <p><strong>Regle du cours</strong> Chaque generation corrige une faiblesse et ouvre une nouvelle surface d'attaque.</p>
          </div>
        </aside>
      </div>

      <article className="panel incident-lab">
        <div className="incident-console">
          <div className="console-heading">
            <span><CircleAlert size={18} /> SCENARIO PEDAGOGIQUE</span>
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
          <span className="section-label">A VOUS DE DECIDER</span>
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
              <strong>{isCorrect ? "Decision solide" : "Reanalysez les indices"}</strong>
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
  const active = profile.diagramNodes.find((node) => node.id === activeNode);
  const [activeLinkKey, setActiveLinkKey] = useState<string | null>(null);
  const activeLink = profile.diagramLinks.find(
    (link) => `${link.source}-${link.target}-${link.label}` === activeLinkKey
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
          <h3>Plan de signalisation interactif</h3>
        </div>
        <div className="diagram-legend" aria-label="Legende des liaisons">
          <span className="wireless">Radio</span>
          <span className="core">Coeur</span>
          <span className="trust">Confiance</span>
        </div>
      </div>
      <p className="diagram-hint">Selectionnez un equipement ou une liaison pour explorer le parcours.</p>
      <div className="diagram-viewport">
        <svg
          className="network-diagram"
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="group"
          aria-label={`Architecture reseau ${profile.name}`}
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

            const key = `${link.source}-${link.target}-${link.label}`;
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
                    title={`${link.source} vers ${link.target}: ${link.label}`}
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
      <div className="mobile-network-route" aria-label={`Architecture verticale ${profile.name}`}>
        {mobileNodes.map((node, index) => {
          const incomingLinks = profile.diagramLinks.filter((item) => item.target === node.id);
          return (
            <div className="mobile-route-step" key={node.id}>
              {index > 0 && incomingLinks.map((link) => (
                <button
                  type="button"
                  className="mobile-route-link"
                  key={`${link.source}-${link.target}-${link.label}`}
                  onClick={() => selectLink(`${link.source}-${link.target}-${link.label}`)}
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
            <span className="detail-kicker">Liaison</span>
            <strong>{activeLink.source} vers {activeLink.target}</strong>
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
                    key={`${link.source}-${link.target}-${link.label}`}
                    onClick={() => selectLink(`${link.source}-${link.target}-${link.label}`)}
                  >
                    {link.source} - {link.target}: {link.label}
                  </button>
                ))}
            </div>
          </>
        ) : (
          <p>Selectionnez un element du schema pour afficher son role ou le protocole utilise.</p>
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
