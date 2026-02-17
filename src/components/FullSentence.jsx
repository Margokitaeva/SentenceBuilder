import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchNounFor, fetchAdjectiveFor, fetchVerbById, fetchPronounFor, fetchPronounAdjFor } from "../redux/grammarSlice";
import { addListener } from '@reduxjs/toolkit';

const API = "http://localhost:3000";



// async function loadById(type, id) {
//     const res = await fetch(`${API}/${type}/${id}`);
//     if (!res.ok) throw new Error(`Cannot load ${type}/${id}`);
//     return await res.json();
// }


// function nounForm(noun, number, caseName) {
//     return noun.forms?.[number]?.[caseName] || noun.lemma;
// }

// function adjForm(adj, gender, number, caseName) {
//     if (number === "plural") return adj.forms?.plural?.any?.[caseName] || adj.lemma;
//     return adj.forms?.single?.[gender]?.[caseName] || adj.lemma;
// }

// function verbForm(v, mood, tense, person, number, gender) {
//     if (mood === "imperative") {
//         return v.forms?.imperative?.[`${person}_${number}`] || v.lemma;
//     }

//     if (mood === "conditional") {
//         if (number === "single") return v.forms?.conditional?.single?.[gender] || v.lemma;
//         return v.forms?.indicative?.[tense]?.[`${person}_${number}`] || v.lemma;
//     }

//     if (mood === "indicative") {
//         if (tense === "past") {
//             if (number === "single") return v.forms?.indicative?.past?.[gender] || v.lemma;
//             return v.forms?.indicative?.past?.plural || v.lemma;
//         }

//         return v.forms?.indicative?.[tense]?.[`${person}_${number}`] || v.lemma;
//     }

//     return v.lemma;
// }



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

        // negative: adding "not"
        // let prefix = "";
        // if (verb.sentenceForm === "negative") {
        //     prefix = "не ";
        // }

        // conditional: (form + бы)
        // let conditionalSuffix = "";
        // if (mood === "conditional") {
        //     conditionalSuffix = " бы";
        // }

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

    // const [subjectText, setSubjectText] = useState("");
    // const [verbText, setVerbText] = useState("");
    // const [objectText, setObjectText] = useState("");

    function resolveAccCaseForAdj(number, gender, animate) {
        // Правило для прилагательных/заимений-прыметнікаў:
        // m.sg + animate -> gen; m.sg + inanimate -> nom
        // plural + animate -> gen; plural + inanimate -> nom
        // n.sg -> nom
        // f.sg -> acc (отдельная форма)
        if (number === "plural") return animate ? "gen" : "nom";
        if (gender === "m") return animate ? "gen" : "nom";
        if (gender === "n") return "nom";
        return "acc"; // f
    }

    function resolveAccCaseForNoun(number, gender, animate) {
        // Для существительных:
        // m.sg: animate -> gen, inanimate -> nom
        // plural: animate -> gen, inanimate -> nom
        // n.sg -> nom
        // f.sg -> acc (как есть в словаре)
        if (number === "plural") return animate ? "gen" : "nom";
        if (gender === "m") return animate ? "gen" : "nom";
        if (gender === "n") return "nom";
        return "acc"; // f
    }

    // load data
    useEffect(() => {
        if (!subject || !verb) return;

        // SUBJECT fetch (только если изменились параметры)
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

        // VERB fetch (только если изменился verbId)
        if (verb.verbId && lastReq.current.verbId !== verb.verbId) {
            lastReq.current.verbId = verb.verbId;
            dispatch(fetchVerbById(verb.verbId));
        }

        // OBJECT fetch (только если изменились параметры)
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

        // subject
        if (subject.type === "nounPhrase") {
            const noun = currentSubjectNoun;
            const caseName = "nom";
            const nounForm = noun.forms[subject.nounNumber][caseName];

            let adjForm = "";
            if (currentSubjectAdjective) {
                const numberKey = subject.nounNumber;
                const genderKey = numberKey === "plural" ? "any" : subject.nounGender;

                adjForm = currentSubjectAdjective.forms?.[numberKey]?.[genderKey]?.[caseName] ?? "";
                // adjForm = currentSubjectAdjective.forms[subject.nounNumber][subject.nounGender][caseName];
            }

            let pronounAdjForm = "";
            if (currentSubjectPronounAdj) {
                const numberKey = subject.nounNumber;
                const genderKey = numberKey === "plural" ? "any" : subject.nounGender;
                pronounAdjForm = currentSubjectPronounAdj.forms?.[numberKey]?.[genderKey]?.[caseName] ?? "";
            }

            subjectText = [adjForm, pronounAdjForm, nounForm].filter(Boolean).join(" ");
        }

        if (subject.type === "pronoun") {
            subjectText = currentSubjectPronoun.forms.nom;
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

            const nounForm = noun.forms?.[number]?.[nounCase] ?? "";

            let adjForm = "";
            if (currentObjectAdjective) {
                const genderKey = number === "plural" ? "any" : gender;

                adjForm = currentObjectAdjective.forms?.[number]?.[genderKey]?.[adjCase] ?? "";
                // adjForm = currentObjectAdjective.forms?.[number]?.[gender]?.[adjCase] ?? "";
            }

            let pronounAdjForm = "";
            if (currentObjectPronounAdj) {
                const numberKey = number;
                const genderKey = numberKey === "plural" ? "any" : gender;
                pronounAdjForm = currentObjectPronounAdj.forms?.[numberKey]?.[genderKey]?.[adjCase] ?? "";
            }

            objectText = [adjForm, pronounAdjForm, nounForm].filter(Boolean).join(" ");
        }

        if (object.type === "pronoun") {
            const caseName = currentVerb.objectCase[verb.sentenceForm];
            objectText = currentObjectPronoun.forms[caseName];
        }

        if (verb.mood === "imperative" && finalPerson !== verbPerson) {
            subjectText = subjectText + ",";
        }

        let finalSentence = [subjectText, verbText, objectText].filter(Boolean).join(" ");
        if (verb.sentenceForm === "interrogative") {
            finalSentence = "Ці " + finalSentence + "?";
        }

        setSentence(finalSentence);
    }, [
        subject, verb, object,
        currentSubjectNoun, currentSubjectAdjective, currentSubjectPronoun, currentSubjectPronounAdj,
        currentVerb,
        currentObjectNoun, currentObjectAdjective, currentObjectPronoun, currentObjectPronounAdj
    ]);



    // useEffect(() => {
    //     if (!subject || !verb) return;

    //     // subject
    //     if (subject.type === "nounPhrase") {
    //         dispatch(fetchNounFor({ id: subject.nounId, role: "subject" }));

    //         if (subject.adjId) {
    //             dispatch(fetchAdjectiveFor({ id: subject.adjId, role: "subject" }));
    //         }

    //         if (subject.pronounAdjType) {
    //             dispatch(fetchPronounAdjFor({ type: subject.pronounAdjType, additional: subject.pronounAdjAdditionalChar, role: "subject" }));
    //         }
    //     }

    //     if (subject.type === "pronoun") {
    //         dispatch(fetchPronounFor({ person: subject.person, number: subject.number, gender: subject.gender, role: "subject" }));
    //     }

    //     // verb
    //     dispatch(fetchVerbById(verb.verbId));

    //     // object
    //     if (object?.type === "nounPhrase") {
    //         dispatch(fetchNounFor({ id: object.nounId, role: "object" }));

    //         if (object.adjId) {
    //             dispatch(fetchAdjectiveFor({ id: object.adjId, role: "object" }));
    //         }

    //         if (object.pronounAdjType) {
    //             dispatch(fetchPronounAdjFor({ type: object.pronounAdjType, additional: object.pronounAdjAdditionalChar, role: "object" }));
    //         }
    //     }

    //     if (object?.type === "pronoun") {
    //         dispatch(fetchPronounFor({ person: object.person, number: object.number, gender: object.gender, role: "object" }));
    //     }


    //     // build sentence

    //     const subjectReady = (subject.type === "nounPhrase" && currentSubjectNoun) ||
    //         (subject.type === "pronoun" && currentSubjectPronoun);

    //     const verbReady = currentVerb;

    //     const objectReady = (object.type === "nounPhrase" && currentObjectNoun) ||
    //         (object.type === "pronoun" && currentObjectPronoun);

    //     const readyToBuild = subjectReady && verbReady && objectReady;

    //     // const readyToBuild = (!subject || subject.type !== "nounPhrase" || currentNoun) &&
    //     //                     (!subject || subject.type !== "pronoun" || currentPronoun) &&
    //     //                     currentVerb &&
    //     //                     (!object || object.type !== "nounPhrase" || currentNoun) && 
    //     //                     (!object || object.type !== "pronoun" || currentPronoun);

    //     if (!readyToBuild) return;

    //     let subjectText = "";
    //     let verbText = "";
    //     let objectText = "";

    //     // subject
    //     if (subject.type === "nounPhrase") {
    //         const noun = currentSubjectNoun;
    //         const caseName = "nom";

    //         const nounSubjectForm = noun.forms[subject.nounNumber][caseName];

    //         let adjForm = "";
    //         if (currentSubjectAdjective) {
    //             adjForm = currentSubjectAdjective.forms[subject.nounNumber][subject.nounGender][caseName];
    //         }

    //         let pronounAdjForm = "";
    //         if (currentSubjectPronounAdj) {
    //             const numberKey = subject.nounNumber; // "single" | "plural"
    //             const genderKey = numberKey === "plural" ? "any" : subject.nounGender; // "m"|"f"|"n"|"any"

    //             pronounAdjForm = currentSubjectPronounAdj.forms?.[numberKey]?.[genderKey]?.[caseName] ?? "";
    //             // pronounAdjForm = currentSubjectPronounAdj.forms[subject.nounNumber][subject.nounGender][caseName];
    //         }

    //         subjectText = [adjForm, pronounAdjForm, nounSubjectForm].filter(Boolean).join(" ");

    //     }

    //     if (subject.type === "pronoun") {
    //         const pron = currentSubjectPronoun;
    //         subjectText = pron.forms.nom;
    //     }

    //     // verb
    //     // napisac normalny verb
    //     // verbText = v.forms[verb.tense][`${verb.person}_${verb.number}`];

    //     let verbPerson = subject.type === "pronoun" ? subject.person : "3";
    //     let verbNumber = subject.type === "pronoun" ? subject.number : subject.nounNumber;

    //     let finalPerson = verbPerson;
    //     let finalNumber = verbNumber;

    //     if (verb.mood === "imperative") finalPerson = "2";
    //     verbText = buildVerbForm(currentVerb, verb, { ...subject, correctedPerson: finalPerson, correctedNumber: finalNumber });

    //     // object
    //     if (object?.type === "nounPhrase") {
    //         const baseCase = currentVerb.objectCase?.[verb.sentenceForm]; // "acc"/"gen"/"dat"/...
    //         const noun = currentObjectNoun;

    //         const animate = !!noun.animate;
    //         const number = object.nounNumber;
    //         const gender = object.nounGender;

    //         // noun case
    //         const nounCase = baseCase === "acc"
    //             ? resolveAccCaseForNoun(number, gender, animate)
    //             : baseCase;

    //         // adj/pronounAdj case
    //         const adjCase = baseCase === "acc"
    //             ? resolveAccCaseForAdj(number, gender, animate)
    //             : baseCase;

    //         const nounObjectForm = noun.forms?.[number]?.[nounCase] ?? "";

    //         let adjForm = "";
    //         if (currentObjectAdjective) {
    //             adjForm = currentObjectAdjective.forms?.[number]?.[gender]?.[adjCase] ?? "";
    //         }

    //         let pronounAdjForm = "";
    //         if (currentObjectPronounAdj) {
    //             const numberKey = number; // "single" | "plural"
    //             const genderKey = numberKey === "plural" ? "any" : gender; // "m"|"f"|"n"|"any"

    //             pronounAdjForm = currentObjectPronounAdj.forms?.[numberKey]?.[genderKey]?.[adjCase] ?? "";
    //             // pronounAdjForm = currentObjectPronounAdj.forms?.[number]?.[gender]?.[adjCase] ?? "";
    //         }

    //         objectText = [adjForm, pronounAdjForm, nounObjectForm].filter(Boolean).join(" ");
    //     }


    //     if (object?.type === "pronoun") {
    //         const caseName = currentVerb.objectCase[verb.sentenceForm];
    //         objectText = currentObjectPronoun.forms[caseName];
    //     }

    //     if (verb.mood === "imperative" && finalPerson !== verbPerson) {
    //         subjectText = subjectText + ",";
    //     }

    //     let finalSentence = [subjectText, verbText, objectText].filter(Boolean).join(" ")
    //     if (verb.sentenceForm === "interrogative") {
    //         finalSentence = "Ці " + finalSentence + "?";
    //     }

    //     setSentence(finalSentence);
    // }, [subject, verb, object, currentSubjectNoun, currentObjectNoun, currentSubjectAdjective, currentObjectAdjective, currentVerb, currentSubjectPronoun, currentObjectPronoun, currentSubjectPronounAdj, currentObjectPronounAdj, dispatch]);


    return (
        <div>
            <p>Twoje zdanie:</p>
            <p>{sentence} </p>
        </div>
    );
}

export default FullSentence;