import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, ArrowUpRight, GitBranch, Menu, ShieldCheck, X } from 'lucide-react';
import { TraceDiagram } from '../components/landing/TraceDiagram';
import { ProductPreview } from '../components/landing/ProductPreview';
import { Capabilities, Reconstruction, Scoring } from '../components/landing/Showcase';
import { useHealth } from '../hooks/useHealth';
import { useLandingMotion } from '../components/landing/useLandingMotion';
import './landing.css';
import './landing-motion.css';

const destinations = [['how-it-works','How It Works'],['capabilities','Capabilities'],['demo','Interactive Demo'],['preview','Dossier Preview']];
const contours = Array.from({length:35},(_,i)=>
  <path key={i} pathLength="100" d={'M-20 '+(125+i*4)+' C240 '+(34+i*7)+' 365 '+(320-i*3)+' 620 '+(162+i*3)+' S950 '+(280-i*6)+' 1460 '+(15+i*6)}/>);
function StartLink(){
  return <Link className="signal-action" to="/new">Start an Investigation <ArrowRight size={17}/></Link>;
}
export function LandingPage() {
  const root = useLandingMotion();
  const [menu,setMenu]=useState(false);
  const [raised,setRaised]=useState(false);
  const [active,setActive]=useState('');
  const menuTrigger=useRef<HTMLButtonElement>(null);
  const { isOnline,isChecking }=useHealth();
  useEffect(()=>{
    const update=()=>{
      const section=['demo','how-it-works','capabilities','preview'].filter(id=>
        (document.getElementById(id)?.getBoundingClientRect().top??Infinity)<window.innerHeight*.45).pop();
      setRaised(window.scrollY>8);
      setActive(section??'');
      if(window.innerWidth>940)setMenu(false);
    };
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};
  },[]);
  const links=destinations.map(([id,title])=><a href={'#'+id} key={id} aria-current={active===id?'location':undefined} onClick={()=>setMenu(false)}>{title}</a>);
  const brand=<Link className="wordmark" to="/"><span className="trace-mark"><GitBranch size={20}/></span> TRACEBACK</Link>;
  return <div className="product-site" ref={root}>
    <nav className="product-nav" data-raised={raised} aria-label="Product navigation" onKeyDown={e=>{
      if(e.key==='Escape'&&menu){setMenu(false);menuTrigger.current?.focus();}
    }}>
      <div>{brand}<div className="nav-sections">{links}</div>
        <Link to="/dashboard" className="nav-workspace">Open Workspace <ArrowUpRight size={16}/></Link>
        <button ref={menuTrigger} className="site-menu" aria-label="Product menu" aria-controls="product-menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
      </div>
      {menu&&<div id="product-menu">{links}</div>}
    </nav>
    <main>
      <div className="hero-scene">
        <svg className="contours" aria-hidden="true" viewBox="0 0 1440 320" preserveAspectRatio="none">{contours}<g className="wave-pulses">{[6,17,28].map(i=>contours[i])}</g></svg>
        <section className="product-hero" onPointerMove={e=>{
          if(e.pointerType!=='mouse'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
          const box=e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--spot',(e.clientX-box.left)+'px '+(e.clientY-box.top)+'px');
        }}>
          <div className="hero-text">
            <p className="eyebrow"><Activity size={18}/> Autonomous Investigation</p>
            <h1>Every failure<br/>leaves a <em>trace.<svg className="trace-underline" viewBox="0 0 200 25" aria-hidden="true"><path pathLength="1" d="M2 14H52L61 8 69 20 82 2 94 23 103 14H198"/></svg></em></h1>
            <p>Trace runtime failures back to Git changes, compare hypotheses, and verify every claim against its source.</p>
            <div className="hero-actions"><StartLink/><Link to="/dashboard">Explore Workspace <ArrowUpRight size={16}/></Link></div>
            <div className="hero-tools"><span><GitBranch/> Git analysis</span><span><Activity/> Runtime telemetry</span><span><ShieldCheck/> Evidence validation</span></div>
          </div>
          <TraceDiagram/>
        </section>
      </div>
      <section id="how-it-works"><p className="eyebrow">How TraceBack Works</p><h2>Reconstruct an incident, step by step.</h2><Reconstruction/></section>
      <section id="capabilities"><p className="eyebrow">Core Capabilities</p><h2>Understand why your software failed.</h2><small>Example investigation · Worker connection timeout</small><Capabilities/></section>
      <section><Scoring/></section>
      <section id="preview"><p className="eyebrow">Dossier Preview</p><h2>Inspect the evidence behind the verdict.</h2><ProductPreview/></section>
      <section className="conversion"><h2>Don’t just identify the failure.<br/><em>Understand why it happened.</em></h2><i/><StartLink/></section>
    </main>
    <footer>{brand}<span>Engine {isChecking?'checking':isOnline?'online':'unavailable'}</span><Link to="/dashboard">Explore Dashboard</Link><Link to="/history">History</Link><Link to="/settings">System settings</Link></footer>
  </div>;
}
export default LandingPage;
