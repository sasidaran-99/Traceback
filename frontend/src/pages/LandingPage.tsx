import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowUpRight, GitBranch, Menu, X } from 'lucide-react';
import { TraceDiagram, TraceChapterScene } from '../components/landing/TraceDiagram';
import { ProductPreview } from '../components/landing/ProductPreview';
import { useHealth } from '../hooks/useHealth';
import './landing.css';

const chapters = [
  { title: 'Reconstruct the incident', detail: 'Follow a timeout back through the deployment and the commits that changed the connection pool.' },
  { title: 'Compare explanations', detail: 'Read the configuration diff alongside runtime telemetry. See which records support connection exhaustion and which weaken the network hypothesis.' },
  { title: 'Validate the claim', detail: 'Check the links behind the conclusion. The deployed configuration still needs verification before an engineer can act.' },
];

export function LandingPage() {
  const [menu, setMenu] = useState(false);
  const [chapter, setChapter] = useState(0);
  const story = useRef<HTMLDivElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const { isOnline, isChecking } = useHealth();

  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const narrow = matchMedia('(max-width: 680px)');
    const resize = () => setMenu(false);
    narrow.addEventListener('change', resize);
    return () => narrow.removeEventListener('change', resize);
  }, []);

  useEffect(() => {
    if (!story.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.find(entry => entry.isIntersecting);
      if (visible) setChapter(Number((visible.target as HTMLElement).dataset.chapter));
    }, { rootMargin: '-38% 0px -43% 0px' });
    story.current.querySelectorAll('[data-chapter]').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return <div className="product-site">
    <nav className="product-nav" aria-label="Product navigation" onKeyDown={event => {
      if (event.key === 'Escape' && menu) { setMenu(false); menuTrigger.current?.focus(); }
    }}>
      <div>
        <Link className="wordmark" to="/"><span className="trace-mark"><GitBranch size={19}/></span> TRACEBACK</Link>
        <div className="nav-sections"><a href="#how-it-works">Workflow</a><a href="#preview">Dossier preview</a><Link to="/history">History</Link></div>
        <Link to="/dashboard" className="nav-workspace">Open Workspace <ArrowUpRight size={15}/></Link>
        <button ref={menuTrigger} className="site-menu" aria-label="Product menu" aria-controls="product-menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
      </div>
      {menu && <div id="product-menu" className="site-menu-links" onClick={() => setMenu(false)}><a href="#how-it-works">Workflow</a><a href="#preview">Dossier preview</a><Link to="/history">History</Link></div>}
    </nav>
    <main>
      <section className="product-hero">
        <div className="hero-text">
          <p className="section-kicker"><Activity size={16}/> Autonomous Investigation</p>
          <h1>Every failure<br/>leaves a <em>trace.</em></h1>
          <h2>Understand why your software failed.</h2>
          <p>Trace runtime failures through Git history. Inspect competing explanations and the evidence behind every claim.</p>
          <div className="hero-actions"><Link className="signal-action" to="/new">Start an Investigation</Link><Link to="/dashboard">Explore Dashboard <ArrowUpRight size={15}/></Link></div>
        </div>
        <TraceDiagram/>
      </section>
      <section className="story-section" id="how-it-works" ref={story}>
        <div className="story-heading"><p className="section-kicker">How TraceBack Works</p><h2>From stack trace<br/>to case file.</h2><TraceChapterScene chapter={chapter}/></div>
        <div className="chapter-list"><h3>Core Capabilities</h3>{chapters.map(({title, detail}, i) =>
          <article key={title} data-chapter={i} data-current={chapter === i}>
            <i aria-hidden="true"/><div><h4><button onClick={() => setChapter(i)} aria-pressed={chapter === i}>{title}</button></h4><p>{detail}</p></div>
          </article>)}</div>
      </section>
      <section id="preview" className="demo-section"><header><div><p className="section-kicker">Illustrative dossier</p><h2>Inspect the reasoning.</h2></div><Link to="/dashboard">Open workbench <ArrowUpRight size={16}/></Link></header><ProductPreview/></section>
    </main>
    <footer><Link className="wordmark" to="/"><GitBranch size={16}/> TraceBack</Link><span>Engine {isChecking ? 'checking' : isOnline ? 'online' : 'unavailable'}</span><Link to="/history">History</Link><Link to="/settings">System settings</Link></footer>
  </div>;
}
export default LandingPage;
