import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchNounFor, fetchAdjectiveFor, fetchVerbById, fetchPronounFor, fetchPronounAdjFor } from "../redux/grammarSlice";
import { getNounAdjectiveScore, getVerbNounScore, scoreToClass } from "../utils/frequency";


const FullSentence = () => {

    const dispatch = useDispatch();

    const subject = useSelector(state => state.sentence.subject);
    const verb = useSelector(state => state.sentence.verb);
    const object = useSelector(state => state.sentence.object);

    const {
        currentSubjectNoun,
        currentSubjectAdjective,
        currentSubjectPronoun,
        currentSubjectPronounAdj,

        currentVerb,

        currentObjectNoun,
        currentObjectAdjective,
        currentObjectPronoun,
        currentObjectPronounAdj,

    } = useSelector(state => state.grammar);

    const [sentence, setSentence] = useState("");
    const [pairs, setPairs] = useState([]);

    const lastReq = useRef({
        subj: {},
        verbId: null,
        obj: {},
    });

    function buildVerbForm(v, verb, subject) {
        const { mood, tense, voice, sentenceForm } = verb;

        const person = subject.correctedPerson ?? (subject.type === "pronoun" ? subject.person : "3");
        const number = subject.correctedNumber ?? (subject.type === "pronoun" ? subject.number : subject.nounNumber);
        const gender = (number === "single") ? (subject.gender || subject.nounGender) : null;

        let baseForm = "";

        // imperative
        if (mood === "imperative") {
            baseForm = v.forms.imperative?.[number]?.[person] ?? v.word;
            // return prefix + form + conditionalSuffix;
        } else if (mood === "conditional") {
            if (number === "single") {
                baseForm = v.forms.indicative.past.single[gender];
            } else {
                baseForm = v.forms.indicative.past.plural;
            }
        } else if (mood === "indicative") {

            if (voice === "active") {
                if (tense === "past") {
                    if (number === "single") {
                        baseForm = v.forms.indicative.past.single[gender];
                    } else {
                        baseForm = v.forms.indicative.past.plural;
                    }
                }
                else {
                    // present or future
                    baseForm = v.forms.indicative[tense][number][person];
                }
            } else if (voice === "passive") {

                if (!v.forms.passive) {
                    baseForm = v.word;
                } else {
                    if (tense === "past") {
                        if (number === "single") {
                            baseForm = v.forms.passive.past.single[gender];
                        } else {
                            baseForm = v.forms.passive.past.plural;
                        }
                    } else {
                        baseForm = v.forms.passive.present[number];
                    }
                }

            }
        }

        // passive


        // negative: adding "not"
        // let prefix = "";
        if (sentenceForm === "negative") {
            baseForm = "не " + baseForm;
        }

        // conditional: (form + бы)
        // let conditionalSuffix = "";
        if (mood === "conditional") {
            baseForm = baseForm + " бы";
        }

        return baseForm;
    }


    function resolveAccCaseForAdj(number, gender, animate) {
        // adjectives rule
        // m.sg + animate -> gen; m.sg + inanimate -> nom
        // plural + animate -> gen; plural + inanimate -> nom
        // n.sg -> nom
        // f.sg -> acc (seperate form)
        if (number === "plural") return animate ? "gen" : "nom";
        if (gender === "m") return animate ? "gen" : "nom";
        if (gender === "n") return "nom";
        return "acc"; // f
    }

    function resolveAccCaseForNoun(number, gender, animate) {
        // nouns rule:
        // m.sg: animate -> gen, inanimate -> nom
        // plural: animate -> gen, inanimate -> nom
        // n.sg -> nom
        // f.sg -> acc 
        if (number === "plural") return animate ? "gen" : "nom";
        if (gender === "m") return animate ? "gen" : "nom";
        if (gender === "n") return "nom";
        return "acc"; // f
    }

    // load data
    useEffect(() => {
        if (!subject || !verb) return;

        // SUBJECT fetch - if parameters change
        if (subject.type === "nounPhrase") {
            const key = `noun:${subject.nounId}`;
            if (lastReq.current.subj.nounKey !== key) {
                lastReq.current.subj.nounKey = key;
                dispatch(fetchNounFor({ id: subject.nounId, role: "subject" }));
            }

            if (subject.adjId) {
                const adjKey = `adj:${subject.adjId}`;
                if (lastReq.current.subj.adjKey !== adjKey) {
                    lastReq.current.subj.adjKey = adjKey;
                    dispatch(fetchAdjectiveFor({ id: subject.adjId, role: "subject" }));
                }
            }

            if (subject.pronounAdjType) {
                const paKey = `pa:${subject.pronounAdjType}:${subject.pronounAdjAdditionalChar ?? ""}`;
                if (lastReq.current.subj.paKey !== paKey) {
                    lastReq.current.subj.paKey = paKey;
                    dispatch(fetchPronounAdjFor({
                        type: subject.pronounAdjType,
                        additional: subject.pronounAdjAdditionalChar,
                        role: "subject"
                    }));
                }
            }
        }

        if (subject.type === "pronoun") {
            const pKey = `p:${subject.person}:${subject.number}:${subject.gender ?? ""}`;
            if (lastReq.current.subj.pKey !== pKey) {
                lastReq.current.subj.pKey = pKey;
                dispatch(fetchPronounFor({
                    person: subject.person,
                    number: subject.number,
                    gender: subject.gender,
                    role: "subject"
                }));
            }
        }

        // VERB fetch - if verbId changes
        if (verb.verbId && lastReq.current.verbId !== verb.verbId) {
            lastReq.current.verbId = verb.verbId;
            dispatch(fetchVerbById(verb.verbId));
        }

        // OBJECT fetch - if parameters change
        if (!object) return;

        if (object.type === "nounPhrase") {
            const key = `noun:${object.nounId}`;
            if (lastReq.current.obj.nounKey !== key) {
                lastReq.current.obj.nounKey = key;
                dispatch(fetchNounFor({ id: object.nounId, role: "object" }));
            }

            if (object.adjId) {
                const adjKey = `adj:${object.adjId}`;
                if (lastReq.current.obj.adjKey !== adjKey) {
                    lastReq.current.obj.adjKey = adjKey;
                    dispatch(fetchAdjectiveFor({ id: object.adjId, role: "object" }));
                }
            }

            if (object.pronounAdjType) {
                const paKey = `pa:${object.pronounAdjType}:${object.pronounAdjAdditionalChar ?? ""}`;
                if (lastReq.current.obj.paKey !== paKey) {
                    lastReq.current.obj.paKey = paKey;
                    dispatch(fetchPronounAdjFor({
                        type: object.pronounAdjType,
                        additional: object.pronounAdjAdditionalChar,
                        role: "object"
                    }));
                }
            }
        }

        if (object.type === "pronoun") {
            const pKey = `p:${object.person}:${object.number}:${object.gender ?? ""}`;
            if (lastReq.current.obj.pKey !== pKey) {
                lastReq.current.obj.pKey = pKey;
                dispatch(fetchPronounFor({
                    person: object.person,
                    number: object.number,
                    gender: object.gender,
                    role: "object"
                }));
            }
        }
    }, [subject, verb, object, dispatch]);

    // build sentence
    useEffect(() => {
        if (!subject || !verb || !object) return;

        const subjectReady =
            (subject.type === "nounPhrase" && currentSubjectNoun) ||
            (subject.type === "pronoun" && currentSubjectPronoun);

        const verbReady = !!currentVerb;

        const objectReady =
            (object.type === "nounPhrase" && currentObjectNoun) ||
            (object.type === "pronoun" && currentObjectPronoun);

        if (!(subjectReady && verbReady && objectReady)) return;

        let subjectText = "";
        let verbText = "";
        let objectText = "";

        // we store the *actual forms* to use in frequency lines
        let subjNounForm = "";
        let subjAdjForm = "";
        let objNounForm = "";
        let objAdjForm = "";

        // subject 
        if (subject.type === "nounPhrase") {
            const noun = currentSubjectNoun;
            const caseName = "nom";

            subjNounForm = noun.forms?.[subject.nounNumber]?.[caseName] ?? "";

            if (currentSubjectAdjective && subject.adjId) {
                const numberKey = subject.nounNumber;
                const genderKey = numberKey === "plural" ? "any" : subject.nounGender;

                subjAdjForm =
                    currentSubjectAdjective.forms?.[numberKey]?.[genderKey]?.[caseName] ?? "";
            }

            let pronounAdjForm = "";
            if (currentSubjectPronounAdj) {
                const numberKey = subject.nounNumber;
                const genderKey = numberKey === "plural" ? "any" : subject.nounGender;
                pronounAdjForm = currentSubjectPronounAdj.forms?.[numberKey]?.[genderKey]?.[caseName] ?? "";
            }

            subjectText = [subjAdjForm, pronounAdjForm, subjNounForm].filter(Boolean).join(" ");
        }

        if (subject.type === "pronoun") {
            subjectText = currentSubjectPronoun.forms?.nom ?? "";
        }

        // verb 
        let verbPerson = subject.type === "pronoun" ? subject.person : "3";
        let verbNumber = subject.type === "pronoun" ? subject.number : subject.nounNumber;

        let finalPerson = verbPerson;
        let finalNumber = verbNumber;

        if (verb.mood === "imperative") finalPerson = "2";

        verbText = buildVerbForm(currentVerb, verb, {
            ...subject,
            correctedPerson: finalPerson,
            correctedNumber: finalNumber
        });

        // object 
        if (object.type === "nounPhrase") {
            const baseCase = currentVerb.objectCase?.[verb.sentenceForm];
            const noun = currentObjectNoun;

            const animate = !!noun.animate;
            const number = object.nounNumber;
            const gender = object.nounGender;

            const nounCase = baseCase === "acc"
                ? resolveAccCaseForNoun(number, gender, animate)
                : baseCase;

            const adjCase = baseCase === "acc"
                ? resolveAccCaseForAdj(number, gender, animate)
                : baseCase;

            objNounForm = noun.forms?.[number]?.[nounCase] ?? "";

            if (currentObjectAdjective && object.adjId) {
                const genderKey = number === "plural" ? "any" : gender;
                objAdjForm = currentObjectAdjective.forms?.[number]?.[genderKey]?.[adjCase] ?? "";
            }

            let pronounAdjForm = "";
            if (currentObjectPronounAdj) {
                const numberKey = number;
                const genderKey = numberKey === "plural" ? "any" : gender;
                pronounAdjForm = currentObjectPronounAdj.forms?.[numberKey]?.[genderKey]?.[adjCase] ?? "";
            }

            objectText = [objAdjForm, pronounAdjForm, objNounForm].filter(Boolean).join(" ");
        }

        if (object.type === "pronoun") {
            const caseName = currentVerb.objectCase?.[verb.sentenceForm];
            objectText = currentObjectPronoun.forms?.[caseName] ?? "";
        }

        if (verb.mood === "imperative" && finalPerson !== verbPerson) {
            subjectText = subjectText + ",";
        }

        // final sentence
        let finalSentence = [subjectText, verbText, objectText].filter(Boolean).join(" ").trim();

        if (verb.sentenceForm === "interrogative") {
            finalSentence = "Ці " + finalSentence + "?";
        }

        // always start with uppercase
        if (finalSentence.length > 0) {
            finalSentence = finalSentence[0].toUpperCase() + finalSentence.slice(1);
        }

        setSentence(finalSentence);

        // frequency pairs (use correct forms)
        const newPairs = [];

        // subject: adj + noun (ONLY if normal adjective exists; pronounAdj ignored automatically)
        if (subject.type === "nounPhrase" && subject.adjId && subjAdjForm && subjNounForm) {
            const score = getNounAdjectiveScore(subject.nounId, subject.adjId);
            newPairs.push({
                key: "subj-na",
                label: "Podmiot: przymiotnik + rzeczownik",
                text: `${subjAdjForm} ${subjNounForm}`,
                score
            });
        }

        // subject: noun + verb (noun form + verb form)
        if (subject.type === "nounPhrase" && verb.verbId && subjNounForm) {
            const score = getVerbNounScore(verb.verbId, subject.nounId);
            newPairs.push({
                key: "subj-vn",
                label: "Podmiot: rzeczownik + czasownik",
                text: `${subjNounForm} ${verbText}`,
                score
            });
        }

        // object: adj + noun (ONLY if normal adjective exists)
        if (object.type === "nounPhrase" && object.adjId && objAdjForm && objNounForm) {
            const score = getNounAdjectiveScore(object.nounId, object.adjId);
            newPairs.push({
                key: "obj-na",
                label: "Dopełnienie: przymiotnik + rzeczownik",
                text: `${objAdjForm} ${objNounForm}`,
                score
            });
        }

        // object: verb + noun
        if (object.type === "nounPhrase" && verb.verbId && objNounForm) {
            const score = getVerbNounScore(verb.verbId, object.nounId);
            newPairs.push({
                key: "obj-vn",
                label: "Dopełnienie: czasownik + rzeczownik",
                text: `${verbText} ${objNounForm}`,
                score
            });
        }

        setPairs(newPairs);

    }, [
        subject, verb, object,
        currentSubjectNoun, currentSubjectAdjective, currentSubjectPronoun, currentSubjectPronounAdj,
        currentVerb,
        currentObjectNoun, currentObjectAdjective, currentObjectPronoun, currentObjectPronounAdj
    ]);

    return (
        <div>
            <p>Twoje zdanie:</p>
            <p>{sentence} </p>

            {pairs.length > 0 && (
                <div className="freqBlock">
                    {pairs.map(p => (
                        <div className="freqRow" key={p.key}>
                            <span className="freqLabel">{p.label}:</span>
                            <span className={`uPair ${scoreToClass(p.score)}`}>
                                {p.text}
                            </span>
                            <span> (score: {p.score})</span>
                        </div>
                    ))}

                    <div className="freqLegend">
                        <span className="freqChip"><span className="freqDot dotRed" /> 0</span>
                        <span className="freqChip"><span className="freqDot dotYellow" /> 1</span>
                        <span className="freqChip"><span className="freqDot dotGreen" /> 2+</span>
                        <span className="freqChip"><span className="freqDot dotBlue" /> 10+</span>
                    </div>
                </div>
            )}
        </div>
    );
}

export default FullSentence;