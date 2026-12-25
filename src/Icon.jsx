import React from 'react'
const paths = {
  group:'M3 16h6v5H3zM15 16h6v5h-6zM9 3h6v5H9zM12 8v4M6 16v-4h12v4',
  stop:'M6 6h12v12H6z',
  code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  list:'M3 6l2 2 3-4M11 6h10M3 16l2 2 3-4M11 16h10',
  settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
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
