import React from 'react';
import { Route, Routes } from 'react-router-dom';

import HomePage from '../pages/HomePage';
import SentencePage from '../pages/SentencePage';

const PageRouter = () => {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/sentence" element={<SentencePage />} />
        </Routes>
    )
}

export default PageRouter;