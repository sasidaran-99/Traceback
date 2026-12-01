import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FileCheck2, FileStack, GitCommitHorizontal, GitFork, ListChecks, NotebookText, TriangleAlert, GitBranch, Pause, Play, RotateCcw } from 'lucide-react';
import './trace.css';

const stages = [
  { label: 'Git history', title: 'Trace the change', body: 'Commit a18f32 lowers the worker pool limit from 20 to 4.', tag: 'a18f32', x: 117, y: 97 },
  { label: 'Runtime', title: 'Locate the failure', body: 'A worker times out waiting for a connection. TraceBack captures the runtime record.', tag: 'pool.timeout', x: 162, y: 180 },
  { label: 'Evidence', title: 'Connect the records', body: 'The pool setting and the timeout refer to the same worker. Their sources stay linked.', tag: 'EVD-01 + 02', x: 264, y: 127 },
  { label: 'Hypotheses', title: 'Compare explanations', body: 'Pool saturation fits both records. A successful network probe weighs against an outage.', tag: 'H-01 / H-02', x: 376, y: 75 },
  { label: 'Validation', title: 'Test the claim', body: 'The diff verifies the changed limit. The runtime log verifies the wait. Deployment remains unverified.', tag: 'CLAIM-01', x: 450, y: 127 },
  { label: 'Report', title: 'Qualify the conclusion', body: 'Pool exhaustion is probable. Verify the deployed limit before changing production.', tag: 'PROBABLE', x: 541, y: 127 },
];

const routes = [
  { step: 0, path: 'M-14 68 H57 C79 68 80 97 102 97 H150 C183 97 179 127 212 127 H264' },
  { step: 0, path: 'M-14 97 H117' },
  { step: 1, path: 'M-14 180 H162 C198 180 198 127 236 127 H264' },
  { step: 2, path: 'M264 127 H293 C329 127 322 75 359 75 H376' },
  { step: 3, path: 'M264 127 H293 C327 127 321 180 357 180 H389' },
  { step: 4, path: 'M376 75 C417 75 401 127 450 127' },
  { step: 5, path: 'M450 127 H577' },
];

function TraceMap({ step, onSelect }: { step: number; onSelect: (step: number) => void }) {
  const grid = useId().replace(/:/g, '');
  const selected = stages[step];
  const glyphs = [GitCommitHorizontal, TriangleAlert, FileStack, GitFork, ListChecks, NotebookText];
  const markerX = Math.max(65, Math.min(515, selected.x));
  return <svg className="trace-map" viewBox="0 0 580 236" aria-label="Interactive map of the illustrative investigation">
    <defs><pattern id={grid} width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#667259" opacity=".48"/></pattern></defs>
    <rect width="580" height="236" fill={'url(#'+grid+')'}/>
    <g className="map-register"><path d="M14 28v-9h9 M557 19h9v9 M14 209v9h9 M557 218h9v-9"/></g>
    <g className="map-ghost"><path d="M-15 43H52C85 43 94 74 124 74H147Q170 74 187 99T232 121H262M-12 143H82C110 143 115 162 145 162H167M-12 153H70C103 153 107 172 142 172H163M403 62C439 62 434 108 460 108H592M414 60C450 60 446 100 470 100H592M-12 115H66Q90 115 111 97"/></g>
    {routes.map((r,i)=><g key={r.path} className={'map-route route-'+i} data-revealed={step>=r.step}>
      <path d={r.path}/>{step===r.step&&<path className="map-packet" d={r.path} pathLength="100"/>}
    </g>)}
    <g className="map-commits">{[[43,68],[72,97],[150,97],[74,180],[213,127],[317,112],[487,127]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="3"/>)}</g>
    <g className="map-labels"><text x="85" y="64">git / main</text><text x="129" y="208">runtime.log</text><text x="246" y="156">records</text><text x="341" y="50">pool limit</text><text x="344" y="207">network</text><text x="436" y="157">claim</text><text x="506" y="103">report</text></g>
    <g transform="translate(389 180)" className="map-counter"><circle r="6"/><path d="M-3 0h6"/></g>
    <g className="map-crosshair" aria-hidden="true" transform={'translate(' + markerX + ' 0)'}>
      <path d={'M0 34 V' + (selected.y - 18)}/>
      <rect x="-51" y="10" width="102" height="22" rx="5"/>
      <text x="0" y="25" textAnchor="middle">{selected.tag}</text>
    </g>
    {stages.map((s,i)=>{
      const Glyph = glyphs[i];
      return <g key={s.label} className="map-node" transform={'translate('+s.x+' '+s.y+')'} data-selected={step===i} role="button" tabIndex={0} aria-label={'Inspect '+s.label} aria-pressed={step===i} onClick={()=>onSelect(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(i);}}}>
      <circle r="16" fill="transparent"/><circle className="node-aura" r="15"/><rect className="node-body" x="-10" y="-10" width="20" height="20" rx={i===1?10:5}/><Glyph x="-6" y="-6" width="12" height="12" className="map-glyph" strokeWidth={2}/>
    </g>;})}
  </svg>;
}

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
      if(step===stages.length-1) setPlaying(false);
      else setStep(step+1);
    },4400);
    return ()=>window.clearTimeout(timer);
  },[step,visible,playing]);
  const select=(index:number)=>{setPlaying(false);setStep((index+stages.length)%stages.length);};
  const restart=()=>{setStep(0);setPlaying(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);};
  const stage=stages[step];
  return <figure className="trace-figure trace-instrument" data-running={visible && playing} ref={ref} aria-label="Illustrative investigation sequence">
    <figcaption><span><GitBranch size={16}/> Investigation trace</span><small>Illustrative sequence</small></figcaption>
    <div className="trace-field"><TraceMap step={step} onSelect={select}/></div>
    <div className="stage-strip">{stages.map((s,i)=><button key={s.label} aria-pressed={step===i} onClick={()=>select(i)}>{s.label}</button>)}</div>
    <div className="trace-caption"><div key={step} className="trace-reading"><code>{stage.tag}</code><h3>{stage.title}</h3><p>{stage.body}</p></div>
      <div className="trace-controls">
        <button aria-label="Replay sequence" onClick={restart}><RotateCcw/></button>
        <button aria-label="Previous stage" onClick={()=>select(step-1)}><ChevronLeft/></button>
        <button aria-label={playing?'Pause sequence':'Play sequence'} onClick={()=>{if(!playing&&step===stages.length-1)setStep(0);setPlaying(!playing);}}>{playing?<Pause/>:<Play/>}</button>
        <button aria-label="Next stage" onClick={()=>select(step+1)}><ChevronRight/></button>
      </div>
    </div>
  </figure>;
}

export function TraceChapterScene({chapter}:{chapter:number}) {
  const names=['worker/pool.yml','Evidence comparison','Claim validation'];
  return <div className="chapter-artifact" aria-label={'Illustrative '+names[chapter]}>
    <header><span>{chapter===2?<FileCheck2 size={15}/>:<GitBranch size={15}/>} {names[chapter]}</span><small>Example</small></header>
    <div key={chapter} className="chapter-artifact-body">
      {chapter===0&&<><code>commit a18f32</code><pre><del>− maxConnections: 20</del><ins>+ maxConnections: 4</ins></pre></>}
      {chapter===1&&<><div className="chapter-edge"><i/>Pool saturation <span>Supported by timeout</span></div><div className="chapter-edge counter"><i/>Network outage <span>Probe succeeded</span></div></>}
      {chapter===2&&<><code>CLAIM-01 · Probable</code><p>The worker exhausted its connection pool.</p><span className="chapter-caveat">Pending verification · deployed pool limit</span></>}
    </div>
  </div>;
}
