import { configureStore } from "@reduxjs/toolkit";
import grammarReducer from "./grammarSlice";
import sentenceReducer from "./sentenceSlice";

export const store = configureStore({
    reducer: {
        grammar: grammarReducer,
        sentence: sentenceReducer
    }
});