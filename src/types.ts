export type GenerationId = "2g" | "3g" | "4g" | "5g";

export interface DiagramNode {
  id: string;
  label: string;
  role: string;
  zone: "terminal" | "radio" | "core" | "external";
}

export interface DiagramLink {
  source: string;
  target: string;
  label: string;
}

export interface GenerationSecurityProfile {
  id: GenerationId;
  name: string;
  period: string;
  architecture: string;
  authentication: string;
  encryption: string;
  vulnerabilities: string[];
  attacks: string[];
  countermeasures: string[];
  diagramNodes: DiagramNode[];
  diagramLinks: DiagramLink[];
  references: string[];
}

export interface AttackScenario {
  id: string;
  title: string;
  description: string;
  impactedGenerations: GenerationId[];
  countermeasures: string[];
  severity: "Elevee" | "Moyenne" | "Variable";
}

export type LearningActorId = "device" | "radio" | "core" | "auth";

export interface AuthLearningStep {
  from: LearningActorId;
  to: LearningActorId;
  title: string;
  payload: string[];
  explanation: string;
  insight: string;
  tone: "neutral" | "protected" | "warning";
}

export interface SecurityLens {
  identity: string;
  networkProof: string;
  sessionKeys: string;
  newRisk: string;
}

export interface LearningChallenge {
  title: string;
  briefing: string;
  signals: string[];
  question: string;
  options: string[];
  correctOption: number;
  success: string;
  failure: string;
}
