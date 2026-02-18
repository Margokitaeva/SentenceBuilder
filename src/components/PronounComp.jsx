import React, { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { setObjectPronoun, setSubjectPronoun } from '../redux/sentenceSlice';

const PronounComp = ({ onDone, mode }) => {
  const [person, setPerson] = useState(0);
  const [number, setNumber] = useState("");
  const [gender, setGender] = useState("");

  const dispatch = useDispatch();
  const endRef = useRef(null);

  const scrollDown = () => {
    requestAnimationFrame(() => {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  };

  useEffect(() => {
    scrollDown();
  }, [person, number, gender]);

  useEffect(() => {
    const done = person !== 0 && number !== "" && gender !== "";
    onDone(done);

    if (done) {
      const payload = {
        person, number, gender,
        text: `${person} os., ${number}, ${gender}`
      };

      if (mode === "subject") dispatch(setSubjectPronoun(payload));
      else dispatch(setObjectPronoun(payload));
    }
  }, [person, number, gender, mode, onDone, dispatch]);

  return (
    <div>
      <div className="person">
        <p>Osoba: </p>
        <button className={person === 1 ? "isActive" : ""} onClick={() => setPerson(1)}>1</button>
        <button className={person === 2 ? "isActive" : ""} onClick={() => setPerson(2)}>2</button>
        <button className={person === 3 ? "isActive" : ""} onClick={() => setPerson(3)}>3</button>
      </div>

      {person !== 0 &&
        <div className="number">
          <p>Liczba: </p>
          <button className={number === "single" ? "isActive" : ""} onClick={() => setNumber("single")}>pojedyncza</button>
          <button className={number === "plural" ? "isActive" : ""} onClick={() => setNumber("plural")}>mnoga</button>
        </div>
      }

      {number !== "" &&
        <div className="gender">
          <p>Rodzaj</p>
          <button className={gender === "man" ? "isActive" : ""} onClick={() => setGender("man")}>męski</button>
          <button className={gender === "woman" ? "isActive" : ""} onClick={() => setGender("woman")}>żeński</button>
          {person === 3 && (
            <button className={gender === "neuter" ? "isActive" : ""} onClick={() => setGender("neuter")}>nijaki</button>
          )}
        </div>
      }

      <div ref={endRef} />
    </div>
  );
};

export default PronounComp;
