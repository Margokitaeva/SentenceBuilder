import React, { useState, useEffect, useRef } from 'react';

import SubjectPart from "../components/SubjectPart";
import VerbPart from "../components/VerbPart";
import ObjectPart from "../components/ObjectPart";
import FullSentence from "../components/FullSentence";

const SentencePage = () => {

    const [subjectDone, setSubjectDone] = useState(false);
    const [verbDone, setVerbDone] = useState(false);
    const [objectDone, setObjectDone] = useState(false);

    const verbStepRef = useRef(null);
    const objectStepRef = useRef(null);
    const fullStepRef = useRef(null);

    const scrollToRef = (ref) => {
        if (!ref?.current) return;
        // timeout helps when the element appears after state change
        setTimeout(() => {
            ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 0);
    };

    useEffect(() => {
        if (subjectDone) scrollToRef(verbStepRef);
    }, [subjectDone]);

    useEffect(() => {
        if (verbDone) scrollToRef(objectStepRef);
    }, [verbDone]);

    useEffect(() => {
        if (objectDone) scrollToRef(fullStepRef);
    }, [objectDone]);

    // const subjectDone = false;
    // const verbDone = false;
    // const objectDone = false;

    // const toggleSubjectDone = () => {
    //     subjectDone = !subjectDone;
    // }

    // const toggleVerbDone = () => {
    //     verbDone = !verbDone;
    // }

    // const toggleObjectDone = () => {
    //     objectDone = !objectDone;
    // }
 
    return (
        <div className="stepStack">
            <section className="stepCard">
                <h2 className="stepTitle">1) Podmiot (subject)</h2>
                <SubjectPart toggleDone={setSubjectDone} mode={"subject"} />
            </section>

            { subjectDone &&
                <section className="stepCard" ref={verbStepRef}>
                    <h2 className="stepTitle">2) Orzeczenie (verb)</h2>
                    <VerbPart toggleDone={setVerbDone} />
                </section>
            }

            { verbDone &&
                <section className="stepCard" ref={objectStepRef}>
                    <h2 className="stepTitle">3) Dopełnienie (object)</h2>
                    <SubjectPart toggleDone={setObjectDone} mode={"object"} />
                </section>
            }

            { objectDone &&
                <section className="stepCard" ref={fullStepRef}>
                    <h2 className="stepTitle">4) Gotowe zdanie</h2>
                    <FullSentence />
                </section>
            }

        </div>
    )
}

export default SentencePage;