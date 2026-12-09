import Link from 'next/link';
export function PageTitle({title,description}:{title:string,description:string}){return <header className="sectionhead"><Link className="crumb" href="/">سیلوتک</Link><h1>{title}</h1><p>{description}</p></header>}
