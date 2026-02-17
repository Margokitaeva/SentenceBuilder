import React from 'react';

const ObjectPart = () => {
    return (
        <div>
            {/* <p>This is object part</p> */}
            <p>Na końcu musisz wybrać z jakim objektem jest podejmowane działanie</p>
            <p>Proszę wybrać, czy to będzie zaimek osobowy czy fraza rzeczownikowa:</p>
            <div className={"typeSubjectButton"} >
                <button onClick={pronounChosen}>Zaimek osobowy</button>
                <button onClick={nounPhraseChosen}>Fraza rzeczownikowa</button> 
            </div>

            
        </div>
    )
}

export default ObjectPart;