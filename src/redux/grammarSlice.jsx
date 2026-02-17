import {createSlice, createAsyncThunk} from "@reduxjs/toolkit";

const API = "http://localhost:3000";

export const fetchNouns = createAsyncThunk(
    "grammar/fetchNouns",
    async () => {
        const res = await fetch(`${API}/nouns`);
        if (!res.ok) throw new Error("Error fetching nouns");
        return await res.json();
    }
);

export const fetchAdjectives = createAsyncThunk(
    "grammar/fetchAdjectives",
    async () => {
        const res = await fetch(`${API}/adjectives`);
        if (!res.ok) throw new Error("Error fetching adjectives");
        return await res.json();
    }
);

export const fetchVerbs = createAsyncThunk(
    "grammar/fetchVerbs",
    async () => {
        const res = await fetch(`${API}/verbs`);
        if (!res.ok) throw new Error("Error fetching verbs");
        return await res.json();
    }
);

export const fetchNounFor = createAsyncThunk(
    "grammar/fetchNounFor",
    async({ id, role }) => {
        const res = await fetch(`${API}/nouns/${id}`);
        if (!res.ok) throw new Error("Error fetching noun by id");
        const data = await res.json();
        return { role, data };
    }
);

export const fetchAdjectiveFor = createAsyncThunk(
    "grammar/fetchAdjectiveFor",
    async({ id, role }) => {
        const res = await fetch(`${API}/adjectives/${id}`);
        if (!res.ok) throw new Error("Error fetching adjective by id");
        const data = await res.json();
        return { role, data };
    }
);

export const fetchVerbById = createAsyncThunk(
    "grammar/fetchVerbById",
    async(id) => {
        const res = await fetch(`${API}/verbs/${id}`)
        if (!res.ok) throw new Error("Error fetching verb by id");
        return await res.json();
    }
);

export const fetchVerbsByAspect = createAsyncThunk(
    "grammar/fetchVerbsByAspect",
    async (aspect) => {
        const res = await fetch(`${API}/verbs?aspect=${aspect}`);
        if (!res.ok) throw new Error("Error fetching verbs by aspect");
        return await res.json();
    }
)

export const fetchPronounFor = createAsyncThunk(
    "grammar/fetchPronounFor", 
    async({ person, number, gender, role }) => {
        let query = `person=${person}&number=${number}`;
        if (gender) query += `&gender=${gender}`;

        const res = await fetch(`${API}/pronouns?${query}`);
        if (!res.ok) throw new Error("Error fetcing pronoun");
        const data = await res.json();
        return { role, data: data[0] };
    }
);

export const fetchPronounAdjFor = createAsyncThunk(
    "grammar/fetchPronounAdjFor",
    async ({ type, additional, role }) => {
        const res = await fetch(`${API}/pronounAdj?type=${type}&additional=${additional}`);
        if (!res.ok) throw new Error("Error fetching pronounAdj");
        const data = await res.json();
        return { role, data: data[0] };
    }
);

const grammarSlice = createSlice({
    name: "grammar",
    initialState: {
        nouns: [],
        adjectives: [],
        verbs: [],
        currentVerbList: [],
        loading: false,
        error: null,

        currentSubjectNoun: null,
        currentSubjectAdjective: null,
        currentSubjectPronoun: null,
        currentSubjectPronounAdj: null,

        currentVerb: null,

        currentObjectNoun: null,
        currentObjectAdjective: null,
        currentObjectPronoun: null,
        currentObjectPronounAdj: null,

    },
    reducers: {},
    extraReducers: builder => {
        builder

            // nouns
            .addCase(fetchNouns.pending, state => {
                state.loading = true;
            })
            .addCase(fetchNouns.fulfilled, (state, action) => {
                state.loading = false;
                state.nouns = action.payload;
            })
            .addCase(fetchNouns.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // adjectives
            .addCase(fetchAdjectives.pending, state => {
                state.loading = true;
            })
            .addCase(fetchAdjectives.fulfilled, (state, action) => {
                state.loading = false;
                state.adjectives = action.payload;
            })
            .addCase(fetchAdjectives.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // verbs
            .addCase(fetchVerbs.pending, state => {
                state.loading = true;
            })
            .addCase(fetchVerbs.fulfilled, (state, action) => {
                state.loading = false;
                state.verbs = action.payload;
            })
            .addCase(fetchVerbs.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // verb by aspect
            .addCase(fetchVerbsByAspect.pending, state => {
                state.loading = true;
            })
            .addCase(fetchVerbsByAspect.fulfilled, (state, action) => {
                state.loading = false;
                state.currentVerbList = action.payload;
            })
            .addCase(fetchVerbsByAspect.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // by id
            // noun 
            .addCase(fetchNounFor.pending, state => {
                state.loading = true;
            })
            .addCase(fetchNounFor.fulfilled, (state, action) => {
                state.loading = false;
                const { role, data } = action.payload;
                if (role === "subject") state.currentSubjectNoun = data;
                else state.currentObjectNoun = data;
            })
            .addCase(fetchNounFor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })


            // adjective subject
            .addCase(fetchAdjectiveFor.pending, state => {
                state.loading = true;
            })
            .addCase(fetchAdjectiveFor.fulfilled, (state, action) => {
                state.loading = false;
                const { role, data } = action.payload;
                if (role === "subject") state.currentSubjectAdjective = data;
                else state.currentObjectAdjective = data;
            })
            .addCase(fetchAdjectiveFor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })


            // pronoun as full subject/object
            .addCase(fetchPronounFor.pending, state => {
                state.loading = true;
            })
            .addCase(fetchPronounFor.fulfilled, (state, action) => {
                state.loading = false;
                const { role, data } = action.payload;
                if (role === "subject") state.currentSubjectPronoun = data;
                else state.currentObjectPronoun = data;
            })
            .addCase(fetchPronounFor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })


            // pronoun as adjective in subject/object
            .addCase(fetchPronounAdjFor.pending, state => {
                state.loading = true;
            })
            .addCase(fetchPronounAdjFor.fulfilled, (state, action) => {
                state.loading = false;
                const { role, data } = action.payload;
                if (role === "subject") state.currentSubjectPronounAdj = data;
                else state.currentObjectPronounAdj = data;
            })
            .addCase(fetchPronounAdjFor.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })


            // verb
            .addCase(fetchVerbById.pending, state => {
                state.loading = true;
            })
            .addCase(fetchVerbById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentVerb = action.payload;
            })
            .addCase(fetchVerbById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            });


            
            
            // .addCase(fetchSubjectNounbyId.fulfilled, (state, action) => {
            //     state.loading = false;
            //     state.currentSubjectNoun = action.payload;
            // })
            

            // // noun object
            // .addCase(fetchObjectNounbyId.pending, state => {
            //     state.loading = true;
            // })
            // .addCase(fetchObjectNounbyId.fulfilled, (state, action) => {
            //     state.loading = false;
            //     state.currentObjectNoun = action.payload;
            // })
            // .addCase(fetchObjectNounbyId.rejected, (state, action) => {
            //     state.loading = false;
            //     state.error = action.error.message;
            // })
            

            // // adjective subject
            // .addCase(fetchSubjectAdjectiveById.pending, state => {
            //     state.loading = true;
            // })
            // .addCase(fetchSubjectAdjectiveById.fulfilled, (state, action) => {
            //     state.loading = false;
            //     state.currentSubjectAdjective = action.payload;
            // })
            // .addCase(fetchSubjectAdjectiveById.rejected, (state, action) => {
            //     state.loading = false;
            //     state.error = action.error.message;
            // })

            // // adjective object
            // .addCase(fetchObjectAdjectiveById.pending, state => {
            //     state.loading = true;
            // })
            // .addCase(fetchObjectAdjectiveById.fulfilled, (state, action) => {
            //     state.loading = false;
            //     state.currentObjectAdjective = action.payload;
            // })
            // .addCase(fetchObjectAdjectiveById.rejected, (state, action) => {
            //     state.loading = false;
            //     state.error = action.error.message;
            // })


            // // pronoun as full subject
            // .addCase(fetchSubjectPronoun.pending, state => {
            //     state.loading = true;
            // })
            // .addCase(fetchSubjectPronoun.fulfilled, (state, action) => {
            //     state.loading = false;
            //     state.currentSubjectPronoun = action.payload;
            // })
            // .addCase(fetchSubjectPronoun.rejected, (state, action) => {
            //     state.loading = false;
            //     state.error = action.error.message;
            // })

            // // pronoun as full object
            // .addCase(fetchObjectPronoun.pending, state => {
            //     state.loading = true;
            // })
            // .addCase(fetchObjectPronoun.fulfilled, (state, action) => {
            //     state.loading = false;
            //     state.currentObjectPronoun = action.payload;
            // })
            // .addCase(fetchObjectPronoun.rejected, (state, action) => {
            //     state.loading = false;
            //     state.error = action.error.message;
            // })


            // // pronoun as adjective in subject
            // .addCase(fetchSubjectPronounAdj.pending, state => {
            //     state.loading = true;
            // })
            // .addCase(fetchSubjectPronounAdj.fulfilled, (state, action) => {
            //     state.loading = false;
            //     state.currentSubjectPronounAdj = action.payload;
            // })
            // .addCase(fetchSubjectPronounAdj.rejected, (state, action) => {
            //     state.loading = false;
            //     state.error = action.error.message;
            // })

            // // pronoun as adjective in object
            // .addCase(fetchObjectPronounAdj.pending, state => {
            //     state.loading = true;
            // })
            // .addCase(fetchObjectPronounAdj.fulfilled, (state, action) => {
            //     state.loading = false;
            //     state.currentObjectPronounAdj = action.payload;
            // })
            // .addCase(fetchObjectPronounAdj.rejected, (state, action) => {
            //     state.loading = false;
            //     state.error = action.error.message;
            // })



    }
});

export default grammarSlice.reducer;