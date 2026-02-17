import React from 'react';
import "./App.css";

import { Router, Route } from 'react-router-dom';
import { BrowserRouter } from 'react-router-dom';

import PagesLinks from "./components/PagesLinks";
import PagesRouter from "./routes/PagesRouter";

function App() {
  	return (
		<BrowserRouter>
			<div className="appShell">
				<PagesLinks />
				<main className="pageShell">
					<div className="pageInner">
						<PagesRouter />
					</div>
				</main>
				{/* <PagesRouter /> */}
			</div>
		</BrowserRouter>
	)
}

export default App;
