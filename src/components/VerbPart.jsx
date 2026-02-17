import React, { useEffect, useState, useRef } from 'react';
import Select from "react-select";
import { useDispatch, useSelector } from 'react-redux';
import { fetchVerbsByAspect } from '../redux/grammarSlice';
import { setVerb } from '../redux/sentenceSlice';

const VerbPart = ({toggleDone}) => {

    const verbs = [
        {word: "ісці"},
        {word: "ехаць"},
        {word: "рабіць"},
    ];

    const dispatch = useDispatch();

    const { currentVerbList } = useSelector(state => state.grammar);

    // const verbs = useSelector(state => state.grammar.verbs);

    const verbOptions = currentVerbList.map(v => ({
        value: v.id,
        label: v.word,
    }));

    const [selectedVerb, setSelectedVerb] = useState(null);
    const [aspect, setAspect] = useState(""); // imperfective - няскончаны, perfective - скончаны
    const [tense, setTense] = useState(""); 
    const [voice, setVoice] = useState(""); // active - дзеячны, passive - залежны
    const [mood, setMood] = useState(""); // indicative - выяўны, imperative - загадны, conditional - умоўны
    const [sentenceForm, setSentenceForm] = useState(""); // affirmative - twierdząca, negative - przecząca, interrogative - pytająca
    
    const selectRef = useRef(null);
    const moodRef = useRef(null);
    const voiceRef = useRef(null);
    const tenseRef = useRef(null);
    const formRef = useRef(null);

    const scrollTo = (ref) => {
        if (!ref?.current) return;
        setTimeout(() => {
            ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 0);
    }


    const verbSelectionChange = (opt) => {
        setSelectedVerb(opt);
        // console.log("wybrano: " + opt.value);
        // setMood("");
        // setVoice("");
        // setTense("");
        // setSentenceForm("");
    }

    const selectAspect = (val) => {
        setAspect(val);
        setSelectedVerb(null);
        // setMood("");
        // setVoice("");
        // setTense("");
        // setSentenceForm("");
        dispatch(fetchVerbsByAspect(val));
    }

    const isDone = (() => {
        return selectedVerb && aspect && tense && voice && mood && sentenceForm;
    })();

    useEffect(() => {
        if (aspect) {
            dispatch(fetchVerbsByAspect(aspect));
        }
    }, [dispatch, aspect]);

    useEffect(() => {
        if (aspect) scrollTo(selectRef);
    }, [aspect]);

    useEffect(() => {
        if (selectedVerb) scrollTo(moodRef);
    }, [selectedVerb]);

    useEffect(() => {
        if (!mood) return;

        if (mood === "indicative") {
            scrollTo(voiceRef);
        } else {
            // imperative/conditional: voice+tense are auto-set, next choice is the sentence form
            scrollTo(formRef);
        }
    }, [mood]);

    useEffect(() => {
        if (mood === "indicative" && voice) scrollTo(tenseRef);
    }, [voice, mood]);

    useEffect(() => {
        if (tense) scrollTo(formRef);
    }, [tense]);

    useEffect(() => {
        toggleDone(isDone);
        if (isDone) {
            dispatch(setVerb({
                verbId: selectedVerb.value,
                verbBase: selectedVerb.label,
                aspect, tense, voice, mood, sentenceForm,
                verbText: selectedVerb.label
            }));
        }
    }, [isDone, toggleDone, dispatch, selectedVerb, aspect, tense, voice, mood, sentenceForm]);

    useEffect(() => {
        if (!mood) return;

        if (mood === "imperative") {
            setVoice("active");
            setTense("present");
        }

        if (mood === "conditional") {
            setVoice("active");
            setTense("past");
        }

        if (mood === "indicative") {
            setVoice("");
            setTense("");
        }
    }, [mood]);

    useEffect(() => {
        if (voice === "passive") {
            // future is NOT allowed in passive
            if (tense === "future") setTense("");

            // if aspect = perfective, present also disappears
            // (optional rule depending on your language logic)
        }
    }, [voice]);

    return (
        <div>
            <p>Sooooooo, następnie trzeba wybrać, co wykonuje ten object. Więc proszę o wybranie czasownika:</p>
            <div>
                <p>Wybierz aspekt czasownika.</p>
                <div className={"button_group"}>
                    <button className={aspect === "imperfective" ? "isActive" : ""} onClick={() => selectAspect("imperfective")}>niedokonany - co robić?</button>
                    <button className={aspect === "perfective" ? "isActive" : ""} onClick={() => selectAspect("perfective")}>dokonany - co zrobić?</button>
                </div>
            </div>

            {aspect && 
            <div ref={selectRef}>
                <p>Wybierz czasownik:</p>
                <Select options={verbOptions} onChange={verbSelectionChange} placeholder={"Wybierz czasownik"} isSearchable />
            </div>
            }

            {!!selectedVerb && 
            <div ref={moodRef}>
                <p>Wybierz tryb:</p>
                <div className={"button_group"}>
                    <button className={mood === "indicative" ? "isActive" : ""} onClick={() => setMood("indicative")}>oznajmujący</button>
                    <button className={mood === "imperative" ? "isActive" : ""} onClick={() => setMood("imperative")}>rozkazujący</button>
                    <button className={mood === "conditional" ? "isActive" : ""} onClick={() => setMood("conditional")}>warunkowy</button>
                </div>
            </div> }

            {mood === "indicative" && 
            <div ref={voiceRef}>
                <p>Wybierz stronę:</p>
                <div className={"button_group"}>
                    <button className={voice === "active" ? "isActive" : ""} onClick={() => setVoice("active")}>strona czynna</button>
                    <button className={voice === "passive" ? "isActive" : ""} onClick={() => setVoice("passive")}>strona bierna</button>
                </div>
            </div> }

            {/*  */}
            {/* {mood !== "indicative" && setVoice("active")} */}

            {mood === "indicative" && voice && 
            <div ref={tenseRef}>
                <p>Teraz wybierz czas, w którym coś się wykonuje:</p>
                <div className={"button_group"}>
                    <button className={tense === "past" ? "isActive" : ""} onClick={() => setTense("past")}>przeszły</button>
                    {aspect === "imperfective" && <button className={tense === "present" ? "isActive" : ""} onClick={() => setTense("present")}>teraźniejszy</button>}
                    {voice === "active" && <button className={tense === "future" ? "isActive" : ""} onClick={() => setTense("future")}>przyszły</button> }
                </div>
            </div> }

            {/*  */}
            {/* {mood === "imperative" && setTense("present")}
            {mood === "conditional" && setTense("past")} */}

            {/* {tense && 
            }

            {voice &&
            } */}

            {tense &&
            <div ref={formRef}>
                <p>Wybierz formę zdania</p>
                <div className={"button_group"}>
                    <button className={sentenceForm === "affirmative" ? "isActive" : ""} onClick={() => setSentenceForm("affirmative")}>twierdząca</button>
                    <button className={sentenceForm === "negative" ? "isActive" : ""} onClick={() => setSentenceForm("negative")}>przecząca</button>
                    <button className={sentenceForm === "interrogative" ? "isActive" : ""} onClick={() => setSentenceForm("interrogative")}>pytająca</button>
                </div>
            </div>}

        </div>
    )
}

export default VerbPart;
