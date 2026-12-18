'use strict';
const paths={
 castle:'M3 21V5h3v3h3V3h2v2h2V3h2v5h3V5h3v16h-7v-4a2 2 0 0 0-4 0v4H3ZM6 12v1m12-1v1',
 scroll:'M6 3h13a2 2 0 0 1 2 2v3h-4V5a2 2 0 0 1 2-2M6 3a2 2 0 0 0-2 2v12m13-9v11a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3v-1h11v2a2 2 0 0 0 2 2M8 8h5m-5 4h4',
 shield:'M12 2 3 6v6c0 5 5 8 9 10 4-2 9-5 9-10V6L12 2Zm0 4v12m-5-8h10',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 muted:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-13-3a3 3 0 1 1 4 3q-1 .4-1 2m0 3v.3',
 screen:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',
 eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Zm14 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
 timer:'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM10 2h4m-2 0v3m6 3 2-2m-8 4v4l-3 2',
 moon:'M20.9 14A9 9 0 0 1 10 3a9.3 9.3 0 1 0 10.9 11ZM17 3v6m-3-3h6',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 reset:'M3 4v6h6m-6 0a9 9 0 1 1 .5 6',
 focus:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 1v6m0 10v6M1 12h6m10 0h6m-11 0v.1',
 close:'M5 5l14 14M19 5 5 19',plus:'M12 4v16M4 12h16',minus:'M4 12h16',
 drag:'M9 8h6m-3-3v6m7 0V9a7 7 0 0 0-14 0v6a7 7 0 0 0 14 0Z',
 home:'M3 10 12 3l9 7v10H3V10Zm6 9v-7h6v7',
 stone:'M3 6h18v12H3zM3 12h18m-9-6v6m-5 0v6m10-6v6'
};
function icon(key){
 return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'
}
function illustration(i){
 const wheel=(x,y,r)=>`<g transform="translate(${x},${y}) scale(${r/10})"><circle r="10" fill="#342433" stroke="#bf7b40" stroke-width="3"/><path d="M-8 0H8M0-8V8M-6-6 6 6M-6 6 6-6" stroke="#c77e39" stroke-width="2"/><circle r="3" fill="#ffcd7b"/></g>`;
 const blaze=`<path fill="#ff661c" d="M22 3Q41 7 43 21L46 15Q59 40 39 43 22 40 19 18L27 23Z"/><path fill="#ffca31" d="M30 14 44 31 34 38 26 25 32 28Z"/>`;
 const art=[
 `<path d="M12 49 80 44 93 50 23 56Z" fill="#744126" stroke="#e09a47" stroke-width="2"/>
 <path d="M18 48 44 15 71 48M43 48V17" stroke="#623221" fill="none" stroke-width="8"/><path d="M18 48 44 15 71 48M43 48V17" stroke="#dea24d" fill="none" stroke-width="4"/>
 <path d="M66 9 32 49" stroke="#edbe76" stroke-width="2"/><path d="M10 2 77 27" transform="rotate(-31 45 18)" stroke="#703b25" stroke-width="7"/>
 <path d="M13 22 79 7" stroke="#ffc064" stroke-width="4"/>
 <path d="M11 22v11h14V20M78 7l-6 22m6-22 8 22" stroke="#ffda9b" stroke-width="1.6" fill="none"/>
 <path d="M5 28h24v13H5z" fill="#a95f2c" stroke="#efba67" stroke-width="2"/><path d="M11 27v15m11-15v15" stroke="#44383b" stroke-width="3"/>
 <circle cx="78" cy="27" r="7" fill="#333d4c" stroke="#aeb4b4" stroke-width="2"/><circle cx="45" cy="15" r="4" fill="#ffdc8d"/>${wheel(24,51,6)}${wheel(71,49,7)}`,
 `<path d="M11 49 33 30 65 27 75 42 15 54Z" fill="#9d522b" stroke="#f3ad54" stroke-width="3"/>
 <g transform="rotate(-21 50 23)"><rect x="15" y="10" width="68" height="23" rx="11" fill="#ae5726" stroke="#ffbd51" stroke-width="2"/>
 <path d="M19 16H78" stroke="#ffd575" stroke-width="4"/>
 <path d="M27 9v25m7-25v24m31-24v24m9-24v24" stroke="#653625" stroke-width="4"/>
 <path d="M26 9v23m37-23v23" stroke="#f6bd57" stroke-width="3"/>
 <ellipse cx="82" cy="21" rx="7" ry="13" fill="#201e2a" stroke="#efa943" stroke-width="4"/></g>
 ${wheel(62,43,12)}${wheel(36,42,15)}<circle cx="83" cy="49" r="7" fill="#555f73"/><circle cx="81" cy="47" r="2" fill="#b7becd"/>`,
 `<g transform="translate(8 -2) rotate(17 49 28)">${blaze}
 <path d="M35 20Q51 14 69 20L71 50Q51 58 34 50Z" fill="#a14a1e" stroke="#ffc16a" stroke-width="2"/>
 <path d="M43 19 41 51m19-33 2 34" stroke="#ed913c" stroke-width="5"/>
 <path d="M32 26Q53 32 71 26M32 45Q52 51 72 45" stroke="#384053" stroke-width="6"/>
 <path d="M33 24Q53 30 71 24M33 43Q52 49 71 43" stroke="#b4b5bb" stroke-width="2"/>
 <ellipse cx="52" cy="19" rx="17" ry="4" fill="#66311f" stroke="#df9d46" stroke-width="2"/></g>
 <path d="M10 15 28 25M20 43l11-2M28 4l5 9" stroke="#ffab2d" stroke-width="3"/>`,
 `<path d="M52 28 Q56 4 68 12T81 8" stroke="#f7c87a" stroke-width="3" fill="none"/>
 <path d="M82 9 88 0 87 8 98 6 88 13 92 22 82 16 75 23 78 13 70 8Z" fill="#ff8e20"/>
 <circle cx="83" cy="12" r="4" fill="#fff185"/>
 <path d="M30 22h36l2 31Q49 60 28 53Z" fill="#ba2730" stroke="#fb9556" stroke-width="2"/>
 <ellipse cx="48" cy="22" rx="18" ry="5" fill="#ce7b36" stroke="#ffcc80" stroke-width="2"/>
 <path d="M28 29Q48 35 68 29M27 48Q48 55 69 48" stroke="#293447" stroke-width="6"/>
 <path d="M28 27Q48 33 68 27M27 46Q48 53 69 46" stroke="#a8abb1" stroke-width="2"/>
 <path d="M48 34 54 40 48 46 42 40Z" fill="#ffdf78"/>
 <path fill="#aba5a0" d="M5 53 13 42 24 46 34 56ZM65 56l8-16 11 3 10 12Z"/><path fill="#615c62" d="M5 53l19-7 10 10Zm60 3 19-13 10 12Z"/>`
 ];
 return '<svg class="art" viewBox="0 -2 100 64" aria-hidden="true">'+art[i]+'</svg>'
}
