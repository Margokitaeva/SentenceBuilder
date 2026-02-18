import React, { useEffect, useState, useRef } from 'react';
import Select from 'react-select';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNouns, fetchAdjectives } from '../redux/grammarSlice';
import { setSubjectNounPhrase, setObjectNounPhrase } from '../redux/sentenceSlice';


const NounPhraseComp = ({ onDone, mode }) => {

    const dispatch = useDispatch();

    const nouns = useSelector(state => state.grammar.nouns);
    const adjectives = useSelector(state => state.grammar.adjectives);

    const [typeNounPhrase, setTypeNounPhrase] = useState(""); // "n - rzeczownik, nadj - rzeczownik z przymiotnikiem"
    const [number, setNumber] = useState(""); // single, plural
    const [adjType, setAdjType] = useState(""); // "adj" - przymiotnik, "pronoun" - zaimek
    const [pronounType, setPronounType] = useState("") // demonstrative, possessive, indefinite, negative, general
    const [additionalCharPronoun, setAdditionalCharPronoun] = useState("");
    const [selectedNoun, setSelectedNoun] = useState(null); // wybrany rzeczownik
    const [selectedAdj, setSelectedAdj] = useState(null); // wybrany przymiotnik


    const endRef = useRef(null);

    useEffect(() => {
        requestAnimationFrame(() => {
            endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
        });
    }, [typeNounPhrase, number, selectedNoun, adjType, pronounType, additionalCharPronoun, selectedAdj]);

    const pronounTypeChosen = (eo) => {
        const prType = String(eo.currentTarget.dataset.pronountype);
        setPronounType(prType);
        setAdditionalCharPronoun("");
    }

    const nounSelectionChange = (opt) => {
        setSelectedNoun(opt);
        console.log("wybrano: " + opt.value);
    }

    const adjSelectionChange = (opt) => {
        setSelectedAdj(opt);
        console.log("wybrano: " + opt.value);
    }

    const nounOptions = nouns.map(n => ({
        value: n.id,
        label: n.word,
        gender: n.gender
    }));

    const adjOptions = adjectives.map(a => ({
        value: a.id,
        label: a.word,
    }));

    const isDone = (() => {

        const nounPicked = !!selectedNoun;
        const adjPicked = !!selectedAdj;

        if (!typeNounPhrase) return false;
        if (!number) return false;

        if (typeNounPhrase === "n") return nounPicked;

        if (typeNounPhrase === "nadj") {
            if (!nounPicked) return false;
            if (adjType === "adj") return adjPicked;

            if (adjType === "pronoun") {
                if (!pronounType) return false;

                if (!additionalCharPronoun) return false;

                if (additionalCharPronoun === "most") return adjPicked;

                return true;
            }
        }

        return false;
    })();

    useEffect(() => {
        dispatch(fetchNouns());
        dispatch(fetchAdjectives());
    }, [dispatch]);

    useEffect(() => {
        onDone(isDone)

        if (isDone) {
            const payload = {
                nounId: selectedNoun.value,
                nounText: selectedNoun.label,
                nounGender: selectedNoun.gender,
                nounNumber: number,

                adjId: selectedAdj?.value || null,
                adjText: selectedAdj?.label || "",

                pronounAdjType: pronounType,
                pronounAdjAdditionalChar: additionalCharPronoun,
                pronounAdjText: pronounType ? `${pronounType} (${additionalCharPronoun})` : ""
            }

            if (mode === "subject")
                dispatch(setSubjectNounPhrase(payload));
            else
                dispatch(setObjectNounPhrase(payload));
        }
    }, [isDone, onDone, dispatch, selectedNoun, number, selectedAdj, pronounType, additionalCharPronoun, mode]);

    const clearPronounInfo = () => {
        setPronounType("");
        setAdditionalCharPronoun("");
        setSelectedAdj(null);
    }

    return (
        <div>
            <div>
                <p>Proszę wybrać, czy objekt ma się składać z samego obiektu czy ma zawierać przymiotnik oraz rzeczownik</p>
                <div className={"button_group"} >
                    <button className={typeNounPhrase === "n" ? "isActive" : ""} onClick={() => { setTypeNounPhrase("n"); setAdjType(""); clearPronounInfo(); }} >Rzeczownik</button>
                    <button className={typeNounPhrase === "nadj" ? "isActive" : ""} onClick={() => { setTypeNounPhrase("nadj"); setAdjType(""); clearPronounInfo(); }} >Rzeczownik z przymiotnikiem</button>
                </div>
            </div>

            {typeNounPhrase !== "" &&
                <div>
                    <p>Czy objekt jest w liczbie mnogiej czy pojedynczej?</p>
                    <div className={"button_group"}>
                        <button className={number === "single" ? "isActive" : ""} onClick={() => setNumber("single")}>poj</button>
                        <button className={number === "plural" ? "isActive" : ""} onClick={() => setNumber("plural")}>mnoga</button>
                    </div>
                </div>}

            {number &&
                <div>
                    <p>Wybierz rzeczownik:</p>
                    <Select options={nounOptions} onChange={nounSelectionChange} placeholder={"Wybierz rzeczownik"} isSearchable />
                </div>}

            {selectedNoun && typeNounPhrase === "nadj" &&
                <div>
                    <p>Wybierz czy ty chcesz żeby to był przymiotnik czy jakiś zaimek?</p>
                    <div className={"button_group"}>
                        <button className={adjType === "adj" ? "isActive" : ""} onClick={() => { setAdjType("adj"); clearPronounInfo(); }}>przymiotnik</button>
                        <button className={adjType === "pronoun" ? "isActive" : ""} onClick={() => { setAdjType("pronoun"); clearPronounInfo(); }}>zaimek</button>
                    </div>
                </div>}

            {adjType === "adj" &&
                <div>
                    <p>Wybierz przymiotnik:</p>
                    <Select options={adjOptions} onChange={adjSelectionChange} placeholder={"Wybierz przymiotnik"} isSearchable />
                </div>}

            {number && adjType === "pronoun" &&
                <div>
                    <p>Wybierz typ zaimka</p>
                    <div className={"button_group"}>
                        <button className={pronounType === "demonstrative" ? "isActive" : ""} data-pronountype="demonstrative" onClick={pronounTypeChosen}>wskazujący</button>
                        <button className={pronounType === "possessive" ? "isActive" : ""} data-pronountype="possessive" onClick={pronounTypeChosen}>dzierżawczy</button>
                        <button className={pronounType === "indefinite" ? "isActive" : ""} data-pronountype="indefinite" onClick={pronounTypeChosen}>nieokreślony</button>
                        <button className={pronounType === "negative" ? "isActive" : ""} data-pronountype="negative" onClick={pronounTypeChosen}>przeczące</button>
                        <button className={pronounType === "general" ? "isActive" : ""} data-pronountype="general" onClick={pronounTypeChosen}>określające</button>
                    </div>
                </div>}

            {pronounType === "demonstrative" &&
                <div>
                    <p>Zaimek ma wskazywać ma coś bliskie czy dalekie?</p>
                    <div className={"button_group"}>
                        <button className={additionalCharPronoun === "close" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("close")}>bliski</button>
                        <button className={additionalCharPronoun === "far" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("far")}>daleki</button>
                    </div>
                </div>}

            {pronounType === "possessive" &&
                <div>
                    <div className="person">
                        <p>Wybierz osobę: </p>
                        <div className={"button_group"}>
                            <button className={additionalCharPronoun === "1" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("1")}>1</button>
                            <button className={additionalCharPronoun === "2" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("2")}>2</button>
                            <button className={additionalCharPronoun === "3" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("3")}>3</button>
                        </div>
                    </div>
                </div>}

            {pronounType === "indefinite" &&
                <div>
                    <p>Co chcesz powiedzieć o rzeczowniku? </p>
                    <div className={"button_group"}>
                        <button className={additionalCharPronoun === "person" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("person")}>Ktoś/coś nieznanego</button>
                        <button className={additionalCharPronoun === "owner" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("owner")}>Czyjś (nieokreślony właściciel) </button>
                        <button className={additionalCharPronoun === "certain" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("certain")}>Pewien, ale nienazwany przedmiot</button>
                    </div>
                </div>}

            {pronounType === "negative" &&
                <div>
                    <p>Co chesz powiedzieć o rzeczowniku?</p>
                    <div className={"button_group"}>
                        <button className={additionalCharPronoun === "lack" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("lack")}>Brak czegoś</button>
                        <button className={additionalCharPronoun === "noones" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("noones")}>Nie należy nikomu</button>
                    </div>
                </div>}

            {pronounType === "general" &&
                <div>
                    <p>Jak bardzo chcesz uogólnić lub podkreślić rzeczownik?</p>
                    <div className={"button_group"}>
                        <button className={additionalCharPronoun === "every" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("every")}>Każdy/wszyscy/cały</button>
                        <button className={additionalCharPronoun === "itself" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("itself")}>sam/sama/sami</button>
                        <button className={additionalCharPronoun === "most" ? "isActive" : ""} onClick={() => setAdditionalCharPronoun("most")}>Najbardziej / w najwyższym stopniu („naj-”)</button>
                    </div>
                </div>}

            {additionalCharPronoun === "most" &&
                <div>
                    <p>Wybierz przymiotnik:</p>
                    <Select options={adjOptions} onChange={adjSelectionChange} placeholder={"Wybierz przymiotnik"} isSearchable />
                </div>}
                
            <div ref={endRef} />
        </div>
    );

}

export default NounPhraseComp;