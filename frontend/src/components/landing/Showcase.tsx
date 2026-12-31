import { useEffect, useRef, useState } from 'react';
import { Activity, ArrowRight, Check, CircleHelp, GitBranch, X, Network, FileCheck2, GitCompareArrows, ListChecks, Rocket } from 'lucide-react';
import { Artifact, stages } from './TraceDiagram';

const events = [
  { ...stages[0], icon:Rocket, label:'Deployment', title:'A new worker release', source:'deploy.log · 09:42', lines:['worker  →  production','revision  unknown'], body:'A release precedes the timeout. The deployment record does not identify its Git revision.' },
  ...stages,
];
export function Reconstruction(){
  const [event,setEvent]=useState(0);
  const [manual,setManual]=useState(false);
  const list=useRef<HTMLDivElement>(null);
  const current=events[event];
  const choose=(index:number)=>{setManual(true);setEvent(index);};
  useEffect(()=>{
    if(typeof matchMedia==='undefined'||manual)return;
    const wide=matchMedia('(min-width: 901px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
    const follow=()=>{
      if(!wide.matches||!list.current)return;
      const {top,height}=list.current.getBoundingClientRect();
      const index=Math.floor((window.innerHeight*.5-top)/height*events.length);
      setEvent(Math.max(0,Math.min(events.length-1,index)));
    };
    follow();
    window.addEventListener('scroll',follow,{passive:true});
    window.addEventListener('resize',follow);
    return ()=>{
      window.removeEventListener('scroll',follow);
      window.removeEventListener('resize',follow);
    };
  },[manual]);
  return <div className="reconstruction">
    <div className="events" ref={list}>{events.map(({label,icon:Icon,title},i)=>
      <button key={label} aria-pressed={event===i} data-past={i<event} onClick={()=>choose(i)}>
        <code>0{i+1}</code><Icon size={17}/><span>{label}<small>{title}</small></span>
        {event===i&&<ArrowRight size={16}/>}
      </button>
    )}</div>
    <article>
      <small>Example investigation / Connection acquisition timeout</small>
      <div className="event-strip" aria-hidden="true">{events.map(({icon:Icon,label},i)=>
        <span key={label} data-lit={i<=event} data-focus={i===event}><Icon size={17}/></span>
      )}</div>
      <div className="event-detail" key={event} aria-live={manual?'polite':'off'}>
        <h3>{current.title}</h3><p>{current.body}</p><Artifact stage={current}/>
      </div>
      <div className="event-actions">
        <button onClick={()=>choose((event+1)%events.length)}>{event===events.length-1?'Start over':'Next event'} <ArrowRight size={16}/></button>
        {manual?<button className="follow-scroll" onClick={()=>setManual(false)}>Follow scroll</button>:<small className="follow-scroll">Scroll or select an event</small>}
      </div>
    </article>
  </div>;
}

export function Capabilities(){
  return <div className="cap-grid">
    <article><h3><GitBranch/>Git Forensics</h3><code><GitBranch size={15}/> 7b411d → a18f32 · main</code><Artifact stage={stages[0]}/></article>
    <article><h3><Activity/>Runtime Telemetry</h3><code><Activity size={16}/> 09:42 deploy → 09:44 timeout</code><Artifact stage={stages[1]}/></article>
    <article><h3><Network/>Evidence Correlation</h3><div className="mini-map"><div><code>EVD-01</code><code>EVD-02</code></div><svg viewBox="0 0 80 100" aria-hidden="true"><path pathLength="1" d="M0 24C42 24 34 50 80 50M0 76C42 76 34 50 80 50"/></svg><code>H-01</code></div></article>
    <article><h3><GitCompareArrows/>Hypothesis Comparison</h3><p>Pool saturation <b>+ Supported</b></p><p>Network outage <em>− Weakened</em></p><small>Probe succeeded in 8 ms</small></article>
    <article><h3><ListChecks/>Claim Validation</h3><p><Check/> Limit change · Verified</p><p><X/> Outage · Unsupported</p><p><CircleHelp/> Deployment · Unresolved</p></article>
    <article><h3><FileCheck2/>Investigation Dossier</h3><div className="mini-report"><small>01 / Probable cause</small><h4>Connection pool exhaustion</h4><code>Sources · EVD-01, EVD-02</code></div></article>
  </div>;
}

const terms=[
  ['T','Temporal proximity','30 / 30','Commit within 15 minutes of failure, inside the search window.'],
  ['O','Overlap','25 / 30','A configuration key matches the failure domain. A stack file match would earn 30.'],
  ['A','Independent evidence agreement','10 / 25','The commit message mentions “database”. Repeated logged errors could add 15.'],
  ['C','Contradiction penalty','−25 / 30','A later commit supersedes the same key. Penalties are capped at 30.'],
];
export function Scoring(){
  const [superseded,setSuperseded]=useState(true);
  const raw=65-(superseded?25:0);
  return <div className="engine">
    <div><p className="eyebrow">Scoring engine · Example</p><h2>S = T + O + A − C</h2>
      <p>TraceBack ranks candidate changes by evidence. It divides nonnegative points by 85 and rounds to two decimals. Without code or configuration overlap, the rank is capped at 0.15.</p>
      <label><input type="checkbox" checked={superseded} onChange={e=>setSuperseded(e.target.checked)}/> Include a superseding commit</label>
      <output aria-live="polite" key={raw}>{raw} / 85 → {(raw/85).toFixed(2)}</output><small>Heuristic score · No probability estimate</small>
    </div>
    <div>{terms.map(([letter,name,points,description],i)=>{
      const omitted=i===3&&!superseded;
      return <article key={letter}><code>{letter}</code><div><h3>{name}</h3><p>{omitted?'No conflicting change in this example.':description}</p>
        <div className="term-bar"><i style={{width:omitted?0:[100,25/30*100,40,25/30*100][i]+'%'}}/></div></div><code>{omitted?'0 / 30':points}</code></article>;
    })}</div>
  </div>;
}
