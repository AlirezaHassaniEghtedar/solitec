type Name = 'bag'|'menu'|'close'|'arrow'|'scroll'|'compare'|'sliders'|'search'|'reset'|'minus'|'plus'|'book'|'layers'|'grid'|'check'|'user';
const paths: Record<Name, React.ReactNode> = {
 bag:<><path d="M5 7.5h14l1 13H4z"/><path d="M8.5 8V6a3.5 3.5 0 017 0v2"/></>,
 menu:<path d="M3 6h18M3 12h18M3 18h18"/>,close:<path d="m6 6 12 12M18 6 6 18"/>,
 arrow:<path d="M19 12H5m6-6-6 6 6 6"/>,scroll:<><rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/></>,
 compare:<><rect x="3" y="5" width="7" height="14" rx="1.5"/><rect x="14" y="5" width="7" height="14" rx="1.5"/></>,
 sliders:<path d="M3 6h6m5 0h7M3 12h12m4 0h2M3 18h3m5 0h10M10 3v6m6 0v6M8 15v6"/>,
 search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
 reset:<><path d="M4 10a8 8 0 111 8M4 4v6h6"/></>,
 minus:<path d="M5 12h14"/>,plus:<path d="M5 12h14M12 5v14"/>,
 book:<><path d="M12 6C8 3 5 4 2 4v14c4 0 7 0 10 3 3-3 7-3 10-3V4c-4 0-7 0-10 2Zm0 0v15"/></>,
 layers:<><path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/></>,
 grid:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
 check:<path d="m4 12 5 5L20 6"/>,
 user:<><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0115 0"/></>
};
export function Icon({name,size=20}:{name:Name,size?:number}){return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>}
