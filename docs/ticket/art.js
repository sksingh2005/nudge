// Original study artwork. The same skyline runs across the two services.
function vehicle(rail, small=false) {
  const wheels = (rail ? [35,49,112,126,152,166] : [47,143]).map(x =>
    `<circle cx="${x}" cy="85" r="${rail?8:13}" fill="#17364d"/><circle cx="${x}" cy="85" r="${rail?4:6}" fill="#cfdfeb"/>`).join('')
  const windows = Array.from({length:rail?5:4},(_,i)=>
    `<rect x="${26+i*(rail?19:21)}" y="42" width="${rail?14:17}" height="${rail?17:20}" rx="3" fill="#183f67"/>
     <path d="M${28+i*(rail?19:21)} 44h9l-9 11z" fill="#5087ab"/>`).join('')
  return `<svg aria-hidden="true" viewBox="0 0 200 110" width="${small?94:164}" fill="none" stroke-linejoin="round" stroke-linecap="round">
  <circle cx="147" cy="31" r="23" fill="#ffca49"/>
  <path fill="white" d="M17 27a8 8 0 0 1 9-8 13 13 0 0 1 25 0q11-2 11 8Z"/>
  <path d="M0 81Q36 42 88 76Q133 40 200 78V91H0Z" fill="${rail?'#efb990':'#abd6eb'}"/>
  <path d="M7 93H193" stroke="#92adac" stroke-width="4"/>
  ${rail?`<path d="M14 100h175M91 33l17-11-17-9h23" stroke="#6e4651" stroke-width="3"/>
    <rect x="17" y="31" width="154" height="53" rx="9" fill="#c24237"/>
    <rect x="17" y="36" width="147" height="29" rx="4" fill="#ffedca"/>
    ${windows}<path d="M19 71h112" stroke="#ffb440" stroke-width="4"/>
    <rect x="122" y="36" width="11" height="42" rx="2" fill="#802d36"/>
    ${wheels}<rect x="135" y="30" width="49" height="57" rx="10" fill="#fa643e"/>
    <rect x="139" y="40" width="41" height="21" rx="5" fill="#17364d"/>
    <path d="M142 43h13l-13 15zm20 0h12l-12 15z" fill="#5488a7"/>
    <path d="M160 41v19" stroke="#ffedca" stroke-width="3"/>
    <path d="M137 66l22 8 23-8" stroke="#ffdc77" stroke-width="5"/>
    <path d="M139 84h41" stroke="#562f42" stroke-width="7"/>
    <circle cx="146" cy="74" r="4" fill="#fff9db"/><circle cx="173" cy="74" r="4" fill="#fff9db"/>`:
    `<path d="M19 46q0-13 15-13h115q17 0 21 13l9 25v14H19Z" fill="#1756a7"/>
    <path d="M19 45q0-14 15-14h115q17 0 21 13l9 25v11H19Z" fill="#418ff3"/>
    <path d="M19 67h159v7H19z" fill="#ffca46"/>${windows}
    <rect x="112" y="41" width="18" height="40" rx="3" fill="#173f73"/>
    <path d="M136 42h23q5 0 8 8l5 12h-36z" fill="#193f6b"/>
    <path d="M139 44h15l-15 16zm21 0 3 3-11 13h-6z" fill="#96d7ee"/>
    <rect x="166" y="72" width="13" height="7" rx="3" fill="#fff6c6"/>
    <path d="M28 34h70" stroke="#9bd6ff" stroke-width="3"/>${wheels}`}
  </svg>`
}
const sun = `<svg aria-hidden="true" viewBox="0 0 64 64" width="48">
${Array.from({length:12},(_,i)=>`<path d="M32 2v5" transform="rotate(${i*30} 32 32)" stroke="#ed8b08" stroke-width="3" stroke-linecap="round"/>`).join('')}
<circle cx="32" cy="32" r="21" fill="#ffcd43"/><path d="M24 29v3m16-3v3M27 38q5 6 10 0" fill="none" stroke="#70411a" stroke-width="3" stroke-linecap="round"/>
<path d="M19 36h3m20 0h3" stroke="#f98c47" stroke-width="4" stroke-linecap="round"/></svg>`
