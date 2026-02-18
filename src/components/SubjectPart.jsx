import React, { useState, useEffect, useRef } from 'react';

import PronounComp from './PronounComp';
import NounPhraseComp from './NounPhraseComp';


const SubjectPart = ({ toggleDone, mode }) => {

    const [isSubjectTypeChosen, setIsSubjectTypeChosen] = useState(false);
    const [subjectType, setSubjectType] = useState("") // "pronoun" "nounPhrase"
    const [nounDone, setNounDone] = useState(false);
    const [pronounDone, setPronounDone] = useState(false);

    const detailsRef = useRef(null);

    useEffect(() => {
        if (subjectType) scrollToDetails();
    }, [subjectType]);

    const scrollToDetails = () => {
        if (!detailsRef.current) return;
        setTimeout(() => {
            detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 0);
    }

    const pronounChosen = (eo) => {
        setIsSubjectTypeChosen(true);
        setSubjectType("pronoun");
    }

    const nounPhraseChosen = (eo) => {
        setIsSubjectTypeChosen(true);
        setSubjectType("nounPhrase");
    }

    useEffect(() => {
        toggleDone(nounDone || pronounDone);
    }, [nounDone, pronounDone, toggleDone]);

    return (
        <div>
            {mode === "subject" && <p>Na początku musisz wybrać objekt, który będzie coś robił w tym zdaniu.</p>}
            {mode === "object" && <p>Na końcu musisz wybrać z jakim objektem jest podejmowane działanie</p>}
            <p>Najpierw wybierz, czy ty chcesz użyć zaimek osobowy czy frazę rzeczownikową:</p>
            <div className={"typeSubjectButton"} >
                <button className={subjectType === "pronoun" ? "isActive" : ""} onClick={pronounChosen}>Zaimek osobowy</button>
                <button className={subjectType === "nounPhrase" ? "isActive" : ""} onClick={nounPhraseChosen}>Fraza rzeczownikowa</button>
            </div>

            <div ref={detailsRef}>
                {subjectType === "nounPhrase" && <NounPhraseComp onDone={setNounDone} mode={mode} />}
                {subjectType === "pronoun" && <PronounComp onDone={setPronounDone} mode={mode} />}
            </div>

        </div>
    )
}

export default SubjectPart;