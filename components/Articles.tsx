import Link from 'next/link';import {articles} from '@/lib/articles';
export function ArticleList(){return <div className="articlegrid">{articles.map(a=><Link key={a.slug} href={'/academy/'+a.slug} className="articlecard"><span className="section-tag">{a.tag}</span><h3>{a.title}</h3><p>{a.summary}</p></Link>)}</div>}
