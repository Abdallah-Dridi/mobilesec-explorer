import { bilingual, useLanguage } from "./language";
import { useState } from "react";
import { generationsByLanguage } from "./data";
import type { GenerationId, GenerationSecurityProfile } from "./types";

export const bibliographyByLanguage = bilingual((t) => ([
  { id: "gsm", title: "[1] 3GPP TS 43.020 v8.2.0 — GSM, Security related network functions", sections: t("§§ 3-4, annexes A et D : identite, authentification, chiffrement et GPRS", "§§ 3–4, Annexes A and D — identity, authentication, encryption and GPRS"), url: "https://www.etsi.org/deliver/etsi_ts/143000_143099/143020/08.02.00_60/ts_143020v080200p.pdf" },
  { id: "umts", title: "[2] 3GPP TS 33.102 v18.0.0 — 3G Security architecture", sections: t("§ 6.3 : AKA et resynchronisation; §§ 6.5-6.6 : confidentialite et integrite", "§ 6.3 — AKA and resynchronization. §§ 6.5–6.6 — confidentiality and integrity"), url: "https://www.etsi.org/deliver/etsi_ts/133100_133199/133102/18.00.00_60/ts_133102v180000p.pdf" },
  { id: "lte", title: "[3] 3GPP TS 33.401 v18.3.0 — SAE Security architecture", sections: t("§§ 5-7 : algorithmes, EPS-AKA, hierarchie de cles et protection du plan usager", "§§ 5–7 — algorithms, EPS-AKA, key hierarchy and user plane protection"), url: "https://www.etsi.org/deliver/etsi_ts/133400_133499/133401/18.03.00_60/ts_133401v180300p.pdf" },
  { id: "fiveg", title: "[4] 3GPP TS 33.501 v18.5.0 — Security architecture and procedures for 5G System", sections: t("§ 6.1 : authentification; § 6.12 : identite; §§ 13.1-13.4 : SBA; annexe C : SUCI, schema nul et ECIES", "§ 6.1 — authentication. § 6.12 — identity. §§ 13.1–13.4 — SBA. Annex C — SUCI, null scheme and ECIES"), url: "https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/18.05.00_60/ts_133501v180500p.pdf" },
  { id: "alter", title: t("[5] Rupprecht, Kohls, Holz et Pöpper — Breaking LTE on Layer Two (IEEE S&P 2019)", "[5] Rupprecht, Kohls, Holz and Pöpper — Breaking LTE on Layer Two (IEEE S&P 2019)"), sections: t("aLTEr : attaque experimentale contre le plan usager LTE sans integrite", "aLTEr — experimental attack on LTE user traffic without integrity protection"), url: "https://montsecure.com/research/alter-attack/" }
]));

const criteriaByLanguage = bilingual((t) => ([
  ["architecture", "Architecture"], ["authentication", t("Authentification", "Authentication")],
  ["encryption", t("Chiffrement", "Encryption")], ["vulnerabilities", t("Vulnerabilites", "Vulnerabilities")],
  ["attacks", t("Attaques connues", "Known attacks")], ["countermeasures", t("Contre-mesures", "Countermeasures")]
] as const));

function Cell({ value }: { value: string | string[] }) {
  return Array.isArray(value) ? <ul>{value.map(item => <li key={item}>{item}</li>)}</ul> : <p>{value}</p>;
}

export function Comparison() {
  const { language, t } = useLanguage();
  const criteria = criteriaByLanguage[language];
  const bibliography = bibliographyByLanguage[language];
  const generations = generationsByLanguage[language];
  const [selected, setSelected] = useState<GenerationId[]>(["2g", "3g", "4g", "5g"]);
  const [criterion, setCriterion] = useState("all");
  const profiles = generations.filter(g => selected.includes(g.id));
  const rows = criteria.filter(([key]) => criterion === "all" || criterion === key);
  return (
    <section className="comparison-section panel" id="comparison" aria-labelledby="comparison-heading">
      <h2 id="comparison-heading">{t("Tableau comparatif 2G-5G", "2G–5G comparison table")}</h2>
      <p>{t("Comparez les memes criteres cote a cote. Les protections dependent de la configuration, de la version et du mode de deploiement.", "Compare the same criteria across the selected generations.")}</p>
      <div className="comparison-controls">
        <fieldset><legend>{t("Generations a comparer", "Generations to compare")}</legend>{generations.map(g => (
          <label key={g.id}><input type="checkbox" checked={selected.includes(g.id)} onChange={() => setSelected(current => current.includes(g.id) ? current.filter(id => id !== g.id) : [...current, g.id])} />{g.id.toUpperCase()}</label>
        ))}</fieldset>
        <label>{t("Critere", "Criterion")} <select value={criterion} onChange={e => setCriterion(e.target.value)}><option value="all">{t("Les six criteres", "All six criteria")}</option>{criteria.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      </div>
      {profiles.length === 0 ? <p role="status">{t("Selectionnez au moins une generation pour afficher la comparaison.", "Select at least one generation to display the comparison.")}</p> : (
        <div className="comparison-scroll" role="region" aria-label={t("Tableau comparatif defilant", "Scrollable comparison table")} tabIndex={0}>
          <table><caption>{t("Architecture, authentification, chiffrement, vulnerabilites, attaques et contre-mesures", "Architecture, authentication, encryption, vulnerabilities, attacks and countermeasures")}</caption>
            <thead><tr><th scope="col">{t("Critere", "Criterion")}</th>{profiles.map(g => <th scope="col" key={g.id}>{g.name}</th>)}</tr></thead>
            <tbody>{rows.map(([key, label]) => <tr key={key}><th scope="row">{label}</th>{profiles.map((g: GenerationSecurityProfile) => <td key={g.id}><Cell value={g[key]} /></td>)}</tr>)}
              <tr><th scope="row">Sources</th>{profiles.map(g => <td key={g.id}>{g.references.map(id => { const ref = bibliography.find(r => r.id === id)!; return <p key={id}><a href={ref.url} target="_blank" rel="noreferrer">{ref.title}</a></p>; })}</td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function References({ referenceIds }: { referenceIds: string[] }) {
  const { language, t } = useLanguage();
  const bibliography = bibliographyByLanguage[language];
  return <section className="references-section panel" id="references" aria-labelledby="references-heading">
    <h2 id="references-heading">{t("References bibliographiques", "References")}</h2>
    <p>{t("Les references marquees « Generation active » correspondent a la fiche selectionnee.", "“Active generation” marks sources for the selected profile.")}</p>
    <ul>{bibliography.map(ref => <li key={ref.id}><a href={ref.url} target="_blank" rel="noreferrer">{ref.title}</a>{referenceIds.includes(ref.id) && <strong className="source-tag"> {t("Generation active", "Active generation")}</strong>}<p>{ref.sections}</p></li>)}</ul>
    <p>{t("Limites : schemas fonctionnels simplifies, sans toutes les interfaces ni toutes les fonctions du coeur. Les scenarios illustrent des risques; ils ne sont pas des tests executes sur une infrastructure telecom. La confidentialite radio ne constitue pas un chiffrement de bout en bout.", "The diagrams omit some interfaces and core functions. Scenarios illustrate risks without testing telecom infrastructure. Radio encryption alone does not provide end-to-end confidentiality.")}</p>
  </section>;
}
