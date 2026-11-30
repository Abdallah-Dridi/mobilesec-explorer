import { useState } from "react";
import { generations } from "./data";
import type { GenerationId, GenerationSecurityProfile } from "./types";

export const bibliography = [
  { id: "gsm", title: "[1] 3GPP TS 43.020 v8.2.0 — GSM, Security related network functions", sections: "§§ 3-4, annexes A et D : identite, authentification, chiffrement et GPRS", url: "https://www.etsi.org/deliver/etsi_ts/143000_143099/143020/08.02.00_60/ts_143020v080200p.pdf" },
  { id: "umts", title: "[2] 3GPP TS 33.102 v18.0.0 — 3G Security architecture", sections: "§ 6.3 : AKA et resynchronisation; §§ 6.5-6.6 : confidentialite et integrite", url: "https://www.etsi.org/deliver/etsi_ts/133100_133199/133102/18.00.00_60/ts_133102v180000p.pdf" },
  { id: "lte", title: "[3] 3GPP TS 33.401 v18.3.0 — SAE Security architecture", sections: "§§ 5-7 : algorithmes, EPS-AKA, hierarchie de cles et protection du plan usager", url: "https://www.etsi.org/deliver/etsi_ts/133400_133499/133401/18.03.00_60/ts_133401v180300p.pdf" },
  { id: "fiveg", title: "[4] 3GPP TS 33.501 v18.5.0 — Security architecture and procedures for 5G System", sections: "§ 6.1 : authentification; § 6.12 : identite; §§ 13.1-13.4 : SBA; annexe C : SUCI, schema nul et ECIES", url: "https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/18.05.00_60/ts_133501v180500p.pdf" },
  { id: "alter", title: "[5] Rupprecht, Kohls, Holz et Pöpper — Breaking LTE on Layer Two (IEEE S&P 2019)", sections: "aLTEr : attaque experimentale contre le plan usager LTE sans integrite", url: "https://montsecure.com/research/alter-attack/" }
];

const criteria = [
  ["architecture", "Architecture"], ["authentication", "Authentification"],
  ["encryption", "Chiffrement"], ["vulnerabilities", "Vulnerabilites"],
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
    <section className="comparison-section panel" id="comparison" aria-labelledby="comparison-heading">
      <h2 id="comparison-heading">Tableau comparatif 2G-5G</h2>
      <p>Comparez les memes criteres cote a cote. Les protections dependent de la configuration, de la version et du mode de deploiement.</p>
      <div className="comparison-controls">
        <fieldset><legend>Generations a comparer</legend>{generations.map(g => (
          <label key={g.id}><input type="checkbox" checked={selected.includes(g.id)} onChange={() => setSelected(current => current.includes(g.id) ? current.filter(id => id !== g.id) : [...current, g.id])} />{g.id.toUpperCase()}</label>
        ))}</fieldset>
        <label>Critere <select value={criterion} onChange={e => setCriterion(e.target.value)}><option value="all">Les six criteres</option>{criteria.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      </div>
      {profiles.length === 0 ? <p role="status">Selectionnez au moins une generation pour afficher la comparaison.</p> : (
        <div className="comparison-scroll" role="region" aria-label="Tableau comparatif defilant" tabIndex={0}>
          <table><caption>Architecture, authentification, chiffrement, vulnerabilites, attaques et contre-mesures</caption>
            <thead><tr><th scope="col">Critere</th>{profiles.map(g => <th scope="col" key={g.id}>{g.name}</th>)}</tr></thead>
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
  return <section className="references-section panel" id="references" aria-labelledby="references-heading">
    <h2 id="references-heading">References bibliographiques</h2>
    <p>Sources techniques consultees le 29 novembre 2026. Les references marquees « Generation active » correspondent a la fiche selectionnee.</p>
    <ul>{bibliography.map(ref => <li key={ref.id}><a href={ref.url} target="_blank" rel="noreferrer">{ref.title}</a>{referenceIds.includes(ref.id) && <strong className="source-tag"> Generation active</strong>}<p>{ref.sections}</p></li>)}</ul>
    <p>Limites : schemas fonctionnels simplifies, sans toutes les interfaces ni toutes les fonctions du coeur. Les scenarios illustrent des risques; ils ne sont pas des tests executes sur une infrastructure telecom. La confidentialite radio ne constitue pas un chiffrement de bout en bout.</p>
  </section>;
}
