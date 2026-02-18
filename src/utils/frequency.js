import nounAdjective from "../data/nouns_adjectives.json";
import verbNoun from "../data/verbs_nouns.json";

// adj+noun
const naMap = new Map(
    nounAdjective.map(r => [`${r.adj_id}-${r.noun_id}`, r.score ?? 0])
);

// verb+noun
const vnMap = new Map(
    verbNoun.map(r => [`${r.verb_id}-${r.noun_id}`, r.score ?? 0])
);

export function getNounAdjectiveScore(nounId, adjId) {
    if (!nounId || !adjId) return 0;
    return naMap.get(`${adjId}-${nounId}`) ?? 0;
}

export function getVerbNounScore(verbId, nounId) {
    if (!verbId || !nounId) return 0;
    return vnMap.get(`${verbId}-${nounId}`) ?? 0;
}

export function scoreToClass(score) {
    if (score > 10) return "uBlue";
    if (score >= 2) return "uGreen";
    if (score === 1) return "uYellow";
    return "uRed";
}
