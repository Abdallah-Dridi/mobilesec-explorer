import { useState } from "react";
import { generations } from "./data";
import type { GenerationId, GenerationSecurityProfile } from "./types";

export const bibliography = [
  { id: "gsm", title: "[1] 3GPP TS 43.020 v8.2.0 — GSM, Security related network functions", sections: "§§ 3-4, annexes A et D : identité, authentification, chiffrement et GPRS", url: "https://www.etsi.org/deliver/etsi_ts/143000_143099/143020/08.02.00_60/ts_143020v080200p.pdf" },
  { id: "umts", title: "[2] 3GPP TS 33.102 v18.0.0 — 3G Security architecture", sections: "§ 6.3 : AKA et resynchronisation; §§ 6.5-6.6 : confidentialité et intégrité", url: "https://www.etsi.org/deliver/etsi_ts/133100_133199/133102/18.00.00_60/ts_133102v180000p.pdf" },
  { id: "lte", title: "[3] 3GPP TS 33.401 v18.3.0 — SAE Security architecture", sections: "§§ 5-7 : algorithmes, EPS-AKA, hiérarchie de clés et protection du plan usager", url: "https://www.etsi.org/deliver/etsi_ts/133400_133499/133401/18.03.00_60/ts_133401v180300p.pdf" },
  { id: "fiveg", title: "[4] 3GPP TS 33.501 v18.5.0 — Security architecture and procedures for 5G System", sections: "§ 6.1 : authentification; § 6.12 : identité; §§ 13.1-13.4 : SBA; annexe C : SUCI, schéma nul et ECIES", url: "https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/18.05.00_60/ts_133501v180500p.pdf" },
  { id: "alter", title: "[5] Rupprecht, Kohls, Holz et Pöpper — Breaking LTE on Layer Two (IEEE S&P 2019)", sections: "aLTEr : attaque expérimentale contre le plan usager LTE sans intégrité", url: "https://montsecure.com/research/alter-attack/" }
];

const criteria = [
  ["architecture", "Architecture"], ["authentication", "Authentification"],
  ["encryption", "Chiffrement"], ["vulnerabilities", "Vulnérabilités"],
  ["attacks", "Attaques connues"], ["countermeasures", "Contre-mesures"]
] as const;

function Cell({ value }: { value: string | string[] }) {
  return Array.isArray(value) ? <ul>{value.map(item => <li key={item}>{item}</li>)}</ul> : <p>{value}</p>;
}

export function Comparison() {
  const [selected, setSelected] = useState<GenerationId[]>(["2g", "3g", "4g", "5g"]);
  const [criterion, setCriterion] = useState("all");
  const profiles = generations.filter(g => selected.includes(g.id));
  const rows = criteria.filter(([key]) => criterion === "all" || criterion === key);
  return (
    <section className="comparison-section panel" id="comparison" aria-label="Comparaison des générations">
      <div className="comparison-controls">
        <fieldset><legend>Générations affichées</legend>{generations.map(g => (
          <label key={g.id}><input type="checkbox" checked={selected.includes(g.id)} onChange={() => setSelected(current => current.includes(g.id) ? current.filter(id => id !== g.id) : [...current, g.id])} />{g.id.toUpperCase()}</label>
        ))}</fieldset>
        <label>Critère <select value={criterion} onChange={e => setCriterion(e.target.value)}><option value="all">Les six critères</option>{criteria.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      </div>
      {profiles.length === 0 ? <p role="status">Sélectionnez au moins une génération pour afficher la comparaison.</p> : (
        <div className="comparison-scroll" role="region" aria-label="Tableau comparatif défilant" tabIndex={0}>
          <table><caption>Comparaison par critère</caption>
            <thead><tr><th scope="col">Critère</th>{profiles.map(g => <th scope="col" key={g.id}><span className="gen-name">{g.id.toUpperCase()}</span>{g.name.split(" - ")[1]}</th>)}</tr></thead>
            <tbody>{rows.map(([key, label]) => <tr key={key}><th scope="row">{label}</th>{profiles.map((g: GenerationSecurityProfile) => <td key={g.id}><Cell value={g[key]} /></td>)}</tr>)}
              <tr><th scope="row">Sources</th>{profiles.map(g => <td key={g.id}>{g.references.map(id => { const ref = bibliography.find(r => r.id === id)!; return <p key={id}><a href={ref.url} target="_blank" rel="noreferrer">{ref.title.split(" — ")[0]}</a></p>; })}</td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function References({ referenceIds }: { referenceIds: string[] }) {
  return <section className="references-section panel" id="references" aria-labelledby="references-heading">
    <h2 id="references-heading">Références bibliographiques</h2>
    <p>Les références marquées « Génération active » correspondent à la fiche sélectionnée.</p>
    <ul>{bibliography.map(ref => <li key={ref.id}><a href={ref.url} target="_blank" rel="noreferrer">{ref.title}</a>{referenceIds.includes(ref.id) && <strong className="source-tag"> Génération active</strong>}<p>{ref.sections}</p></li>)}</ul>
    <p>Limites : schémas fonctionnels simplifiés, sans toutes les interfaces ni toutes les fonctions du cœur. Les scénarios illustrent des risques; ils ne sont pas des tests executes sur une infrastructure télécom. La confidentialité radio ne constitue pas un chiffrement de bout en bout.</p>
  </section>;
}
