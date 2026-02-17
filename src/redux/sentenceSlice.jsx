import { createSlice } from "@reduxjs/toolkit";
import SubjectPart from "../components/SubjectPart";

const sentenceSlice = createSlice({
    name: "sentence",
    initialState: {
        subject: {},
        verb: {},
        object: {}
    },
    reducers: {
        setSubjectPronoun(state, action) {
            state.subject = {
                type: "pronoun",
                ...action.payload
            };
        },

        setSubjectNounPhrase(state, action) {
            state.subject = {
                type: "nounPhrase",
                ...action.payload
            };
        },

        setVerb(state, action) {
            state.verb = {
                ...action.payload
            };
        },

        setObjectPronoun(state, action) {
            state.object = {
                type: "pronoun",
                ...action.payload
            };
        },

        setObjectNounPhrase(state, action) {
            state.object = {
                type: "nounPhrase",
                ...action.payload
            };
        },
    }
});

export const { setSubjectPronoun, setSubjectNounPhrase, setVerb, setObjectPronoun, setObjectNounPhrase } = sentenceSlice.actions;

export default sentenceSlice.reducer;