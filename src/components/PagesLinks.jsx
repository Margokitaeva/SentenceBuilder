import React from 'react';
import { NavLink } from 'react-router-dom';

import './PagesLinks.css';

const PagesLinks = () => {

    function getLinkClass(obj) {
        let className = 'PageLink';
        if (obj.isActive) {
            className += " ActivePageLink";
        }
        return className;
    }

    return (
        <div className="links">
            <NavLink to="/" end className={getLinkClass}>Home</NavLink>
            <NavLink to="/sentence" end className={getLinkClass}>Sentence</NavLink>
        </div>
    )
}

export default PagesLinks;