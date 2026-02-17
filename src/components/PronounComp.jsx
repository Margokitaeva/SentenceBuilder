import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setObjectNounPhrase, setObjectPronoun, setSubjectPronoun } from '../redux/sentenceSlice';

const PronounComp = ({ onDone, mode }) => {

    const [person, setPerson] = useState(0); // 1 2 3
    const [number, setNumber] = useState(""); // single, plural
    const [gender, setGender] = useState(""); // man, woman, neuter

    const dispatch = useDispatch();

    useEffect(() => {
        const done = person !== 0 && number !== "" && gender !== "";
        onDone(done)

        if (done) {
            const payload = {
                person, number, gender, 
                text: `${person} os., ${number}, ${gender}`
            };

            if (mode === "subject") 
                dispatch(setSubjectPronoun(payload));
            else
                dispatch(setObjectPronoun(payload));
            
        }
    }, [person, number, gender, mode, onDone, dispatch]);


    const setPersonButton = (eo) => {
        const n = Number(eo.currentTarget.dataset.person);
        setPerson(n);
    }

    const setNumberButton = (eo) => {
        const num = String(eo.currentTarget.dataset.number);
        setNumber(num);
    }

    const setGenderButton = (eo) => {
        const gen = String(eo.currentTarget.dataset.gender);
        setGender(gen);
    }


    return (
        <div>
            <div className="person">
                <p>Osoba: </p>
                <button className={person === 1 ? "isActive" : ""} data-person="1" onClick={setPersonButton}>1</button>
                <button className={person === 2 ? "isActive" : ""} data-person="2" onClick={setPersonButton}>2</button>
                <button className={person === 3 ? "isActive" : ""} data-person="3" onClick={setPersonButton}>3</button>
            </div>
            { person !== 0 && 
            <div className="number">
                <p>Liczba: </p>
                <button className={number === "single" ? "isActive" : ""} data-number="single" onClick={setNumberButton}>pojedyncza</button>
                <button className={number === "plural" ? "isActive" : ""} data-number="plural" onClick={setNumberButton}>mnoga</button>
            </div> }
            { number !== "" && 
            <div className="gender">
                <p>Rodzaj</p>
                <button className={gender === "man" ? "isActive" : ""} data-gender="man" onClick={setGenderButton}>męski</button>
                <button className={gender === "woman" ? "isActive" : ""} data-gender="woman" onClick={setGenderButton}>żeński</button>
                {person === 3 && <button className={gender === "neuter" ? "isActive" : ""} data-gender="neuter" onClick={setGenderButton}>nijaki</button> }
            </div> }
            {/* {gender !== "" && <p>Final data: {person} {number} {gender} </p> } */}
        </div>
    )
}

export default PronounComp;