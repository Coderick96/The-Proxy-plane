import React from 'react';
import {createRoot} from 'react-dom/client';
import BetaGate from './BetaGate.jsx';
import PublicInfoPage,{publicPageForPath} from './PublicInfoPage.jsx';

const publicPage=publicPageForPath(window.location.pathname);
createRoot(document.getElementById('root')).render(publicPage?<PublicInfoPage page={publicPage}/>:<BetaGate/>);
