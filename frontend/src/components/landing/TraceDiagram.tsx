import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FileStack, GitCommitHorizontal, GitFork, ListChecks, NotebookText, Pause, Play, RotateCcw, ScanLine, TriangleAlert } from 'lucide-react';
import './trace.css';

export const stages = [
  { label:'Git commit', icon:GitCommitHorizontal, tag:'a18f32', title:'Trace the change', source:'worker/pool.yml', lines:['− maxConnections: 20','+ maxConnections: 4'], body:'The commit lowers the worker connection limit from 20 to 4.' },
  { label:'Runtime failure', icon:TriangleAlert, tag:'PoolTimeout', title:'Locate the failure', source:'runtime.log · 09:44:12', lines:['PoolTimeout: acquire timed out','  at Worker.acquire(Worker.java:42)'], body:'A worker times out waiting for a database connection.' },
  { label:'Evidence', icon:FileStack, tag:'EVD-01 · 02', title:'Connect the records', source:'EVD-01 → EVD-02', lines:['pool.yml     limit=4','runtime.log  active=4  idle=0'], body:'All four connections are busy. Twelve requests are waiting.' },
  { label:'Hypotheses', icon:GitFork, tag:'H-01 · H-02', title:'Compare explanations', source:'H-01 vs H-02', lines:['+ EVD-02  Pool saturation','− EVD-03  Network outage'], body:'The timeout supports saturation. A successful probe weakens the outage theory.' },
  { label:'Validation', icon:ListChecks, tag:'CLAIM-01', title:'Test the claim', source:'CLAIM-01 · Source check', lines:['✓ Limit changed in Git','? Deployed revision unknown'], body:'The diff verifies the change. The deployed value still needs verification.' },
  { label:'Dossier', icon:NotebookText, tag:'Probable', title:'Qualify the conclusion', source:'Verdict · Probable', lines:['H-01  Connection pool exhaustion','Next  Verify deployed limit'], body:'Pool exhaustion is probable. Check the deployed revision before changing production.' },
];

export function Artifact({stage}:{stage:typeof stages[number]}) {
  return <div className="artifact"><code>{stage.source}</code><pre>{stage.lines.map(line=><span key={line} data-sign={line[0]}>{line}</span>)}</pre></div>;
}

const wires = [
  'M100 70H300','M300 70H500','M500 70V210','M500 210H300','M300 210H100',
  'M500 70V118Q500 140 478 140H322Q300 140 300 162V210',
];
export function TraceDiagram() {
  const [step,setStep] = useState(0);
  const [playing,setPlaying] = useState(false);
  const [visible,setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(()=>{
    if (!ref.current || typeof matchMedia !== 'function') return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setPlaying(!motion.matches);
    apply();
    motion.addEventListener('change',apply);
    const observer = typeof IntersectionObserver==='undefined' ? null : new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    if(observer) observer.observe(ref.current);
    else setVisible(true);
    return ()=>{observer?.disconnect();motion.removeEventListener('change',apply);};
  },[]);
  useEffect(()=>{
    if(!visible || !playing) return;
    const timer = window.setTimeout(()=>{
      setStep((step+1)%stages.length);
    },3600);
    return ()=>window.clearTimeout(timer);
  },[step,visible,playing]);
  const select=(index:number)=>{setPlaying(false);setStep((index+stages.length)%stages.length);};
  const restart=()=>{setStep(0);setPlaying(true);};
  const stage=stages[step];
  return <figure id="demo" className="trace-instrument" data-running={visible && playing} ref={ref} aria-label="Illustrative investigation sequence">
    <figcaption><span><ScanLine size={18}/> Investigation trace</span><small>Example investigation</small></figcaption>
    <div className="trace-field"><div aria-hidden="true" className="trace-scan"/>
      <svg viewBox="0 0 600 280" preserveAspectRatio="none" aria-hidden="true">
        {wires.map((d,i)=><g key={d} data-active={i===step||i===step-1||(i===5&&step===3)} data-counter={i===5}><path d={d}/><path className="packet" d={d} pathLength="100"/></g>)}
      </svg>
      <div className="directions" aria-hidden="true"><i>›</i><i>›</i><i>⌄</i><i>‹</i><i>‹</i></div>
      <span className="counter-path">− EVD-03</span>
      {stages.map(({label,icon:Icon,tag},i)=><button key={label} aria-label={'Inspect '+(i===5?'Report':label)} aria-pressed={step===i}
        onClick={()=>select(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(i);}}}>
        <Icon size={21}/><strong>{label}</strong><code>{tag}</code>
      </button>)}
    </div>
    <div className="trace-caption" key={step}>
      <div><h3>{stage.title}</h3><p>{stage.body}</p></div><Artifact stage={stage}/>
    </div>
    <div className="trace-controls">
      <button aria-label="Previous stage" onClick={()=>select(step-1)}><ChevronLeft/></button>
      <button aria-label={playing?'Pause sequence':'Play sequence'} onClick={()=>{if(!playing&&step===stages.length-1)setStep(0);setPlaying(!playing);}}>{playing?<Pause/>:<Play/>}</button>
      <button aria-label="Next stage" onClick={()=>select(step+1)}><ChevronRight/></button>
      <div>{stages.map(({label},i)=><button key={label} aria-label={'Jump to '+label} data-done={i<=step} data-current={i===step} onClick={()=>select(i)}/>)}</div>
      <code>0{step+1} / 06</code>
      <button aria-label="Replay sequence" onClick={restart}><RotateCcw/></button>
    </div>
  </figure>;
}
