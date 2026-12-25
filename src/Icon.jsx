import React from 'react'
const paths = {
  folder:'M3 19V5h7l3 3h8v11z',
  add:'M12 4v16M4 12h16',
  send:'M12 20V4M5 11l7-7 7 7',
  chat:'M4 5h16v12H9l-5 4z',
  file:'M6 3h8l5 5v13H6zM14 3v6h5M10 14h5',
  remove:'M6 6l12 12M18 6L6 18'
}
export default function Icon({name}){
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
