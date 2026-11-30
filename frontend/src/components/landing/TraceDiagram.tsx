import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, GitBranch } from 'lucide-react';

const stages = [
  {label:'Repository', title:'Trace the change', body:'A pool configuration changes in commit a18f32. The candidate enters the investigation.', point:[112,70]},
  {label:'Telemetry', title:'Locate the failure', body:'A timeout appears in the runtime log after the change. Timing establishes a lead.', point:[225,149]},
  {label:'Evidence', title:'Register the evidence', body:'The configuration diff and the error record receive separate references.', point:[322,102]},
  {label:'Hypotheses', title:'Compare explanations', body:'Connection exhaustion fits the observed trace. A competing network explanation has less support.', point:[404,68]},
  {label:'Validation', title:'Test the claim', body:'The records support a configuration overlap. Deployment of the change is still unverified.', point:[472,102]},
  {label:'Report', title:'Keep uncertainty visible', body:'Probable contributing change. Verify the deployed configuration before remediation.', point:[532,102]},
];
export function TraceDiagram() {
  const [step,setStep] = useState(0);
  const [playing,setPlaying] = useState(false);
  const [visible,setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const grid = useId().replace(/:/g,'');
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setPlaying(!motion.matches);
    apply(); motion.addEventListener('change',apply);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => {observer.disconnect();motion.removeEventListener('change',apply);};
  },[]);
  useEffect(() => {
    if (!visible || !playing) return;
    const timer=setInterval(() => setStep(current => (current+1)%stages.length),3600);
    return () => clearInterval(timer);
  },[visible,playing]);
  const select = (value:number) => {setPlaying(false);setStep((value+stages.length)%stages.length);};
  const stage=stages[step];
  return <figure className="trace-figure" data-running={visible && playing} ref={ref} aria-label="Illustrative investigation sequence">
    <figcaption><span><GitBranch size={16}/> Investigation trace</span><small>Illustrative sequence</small></figcaption>
    <svg className="trace-plot" viewBox="0 0 575 204" role="img" aria-label={'Example repository branches, telemetry and candidate relationships. '+stage.title}>
      <defs><pattern id={grid} width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#47524d"/></pattern></defs>
      <rect width="575" height="204" fill={'url(#'+grid+')'}/>
      <g fill="none" strokeWidth="2"><path stroke="#677772" d="M0 70H172Q184 70 198 85L240 127Q259 149 278 149H330Q348 149 362 134L386 110Q394 102 406 102H575"/>
      <path stroke="#92ba94" d="M0 102H88Q99 102 112 88L130 70H154Q171 70 183 83L242 141Q250 149 269 149H290Q305 149 314 134L334 102H575"/>
      <path stroke="#d7ac79" d="M0 149H225Q242 149 257 135L283 110Q290 102 304 102H322"/>
      <path stroke="#c4ee83" d="M322 102H348Q360 102 370 89L381 76Q388 68 404 68H415Q428 68 437 80L446 92Q454 102 472 102H532"/>
      <path stroke="#607876" strokeDasharray="4 5" d="M322 102H348Q361 102 372 116L394 143H451"/></g>
      <path className="directional-trace" fill="none" stroke="#ddffc0" strokeWidth="2.5" strokeDasharray="9 560" d="M0 70H172Q184 70 198 85L240 127Q259 149 278 149H290Q305 149 314 134L334 102H532"/>
      {stages.map(({point,label},i)=><g key={label}><circle cx={point[0]} cy={point[1]} r={i===step?7:4} fill={i===step?'#dcffab':'#17231e'} stroke="#b6cead" strokeWidth="2"/>{i===step&&<circle cx={point[0]} cy={point[1]} r="13" fill="none" stroke="#c4ee83"/>}</g>)}
      <g fill="#b1c1b5" fontSize="10" fontFamily="monospace"><text x="47" y="54">git / main</text><text x="155" y="173">runtime.log</text><text x="361" y="52">candidate A</text><text x="389" y="162">candidate B</text><text x="485" y="85">report</text></g>
    </svg>
    <div className="stage-strip">{stages.map((s,i)=><button key={s.label} aria-pressed={step===i} onClick={()=>select(i)}>{s.label}</button>)}</div>
    <div className="trace-caption"><div><h3>{stage.title}</h3><p>{stage.body}</p></div>
      <div className="trace-controls"><button aria-label="Previous stage" onClick={()=>select(step-1)}><ChevronLeft/></button><button aria-label={playing?'Pause sequence':'Play sequence'} onClick={()=>setPlaying(!playing)}>{playing?<Pause/>:<Play/>}</button><button aria-label="Next stage" onClick={()=>select(step+1)}><ChevronRight/></button></div>
    </div>
  </figure>;
}
