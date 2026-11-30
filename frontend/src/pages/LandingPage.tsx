import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, GitCommitHorizontal, ScanLine, ShieldCheck, Menu, X } from 'lucide-react';
import { TraceDiagram } from '../components/landing/TraceDiagram';
import { ProductPreview } from '../components/landing/ProductPreview';
import { useHealth } from '../hooks/useHealth';
import './landing.css';

const chapters = [
  { icon: GitCommitHorizontal, title:'Reconstruct the incident', detail:'Trace Git history, working-tree changes, runtime logs and stack frames back to their sources.' },
  { icon: ScanLine, title:'Follow the evidence', detail:'Compare ranked explanations, inspect contradictory records and check the reasons behind each heuristic score.' },
  { icon: ShieldCheck, title:'Review the conclusion', detail:'Read validated claims alongside the agent’s recorded steps. Review remediation operations with explicit authorization.' }
];
export function LandingPage() {
  const [menu,setMenu]=useState(false);
  const [chapter,setChapter]=useState(0);
  const story=useRef<HTMLDivElement>(null);
  const {isOnline,isChecking}=useHealth();
  useEffect(()=>{
    if (!story.current || typeof IntersectionObserver==='undefined') return;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting) setChapter(Number((entry.target as HTMLElement).dataset.chapter));
    },{rootMargin:'-28% 0px -28% 0px'});
    story.current.querySelectorAll('[data-chapter]').forEach(el=>observer.observe(el));
    return ()=>observer.disconnect();
  },[]);
  return <div className="product-site">
    <nav className="product-nav" aria-label="Product navigation"><div>
      <Link className="wordmark" to="/"><span className="trace-mark" aria-hidden="true">⌁</span> TRACEBACK</Link>
      <div className="nav-sections"><a href="#how-it-works">Workflow</a><a href="#preview">Dossier preview</a><Link to="/history">History</Link></div>
      <Link to="/dashboard" className="nav-workspace">Open Workspace <ArrowUpRight size={15}/></Link>
      <button className="site-menu" aria-label="Product menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
    </div>{menu&&<div className="site-menu-links" onClick={()=>setMenu(false)}><a href="#how-it-works">Workflow</a><a href="#preview">Dossier preview</a><Link to="/new">New investigation</Link></div>}</nav>
    <main>
      <section className="product-hero"><div className="hero-text">
        <p className="section-kicker"><span/> Autonomous Investigation</p>
        <h1>Every failure<br/>leaves a <em>trace.</em></h1>
        <h2>Understand why your software failed.</h2>
        <p>Connect the change, the failure and the evidence. TraceBack investigates your repository and shows how each conclusion was reached.</p>
        <div className="hero-actions"><Link className="signal-action" to="/new">Start an Investigation <ArrowRight size={16}/></Link><Link to="/dashboard">Explore Dashboard <ArrowUpRight size={15}/></Link></div>
      </div><TraceDiagram/></section>
      <section className="story-section" id="how-it-works" ref={story}><div className="story-heading">
        <p className="section-kicker">How TraceBack Works</p><h2>From a stack trace<br/>to a case file.</h2>
        <div className="chapter-meter" aria-hidden="true">{chapters.map((c,i)=><i key={c.title} className={i<=chapter?'on':''}/>)}</div>
      </div><div className="chapter-list"><h3>Core Capabilities</h3>{chapters.map(({icon:Icon,title,detail},i)=><article key={title} data-chapter={i} data-current={chapter===i}><Icon size={24}/><div><h4>{title}</h4><p>{detail}</p></div></article>)}</div></section>
      <section id="preview" className="demo-section"><header><div><p className="section-kicker">Interactive example dossier</p><h2>Inspect the reasoning.</h2></div><Link to="/dashboard">Open workbench <ArrowUpRight size={16}/></Link></header><ProductPreview/></section>
      <section className="final-section"><h2>Investigate a failure.</h2><Link className="signal-action" to="/new">New investigation <ArrowRight size={16}/></Link></section>
    </main><footer><b>TraceBack 2.0</b><span>Engine {isChecking?'checking':isOnline?'online':'unavailable'}</span><Link to="/history">History</Link><Link to="/settings">System settings</Link></footer>
  </div>;
}
export default LandingPage;
