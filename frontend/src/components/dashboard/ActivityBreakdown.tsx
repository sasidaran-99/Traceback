import type { AuthoritativeInvestigationItem as Item } from '../../utils/verdictAggregation';

export type Slice = { group:'Service' | 'Started (UTC)'; value:string };

function bucket(item:Item, group:Slice['group']){
  if(group==='Service')return item.serviceName;
  if(item.startedAt && Number.isFinite(Date.parse(item.startedAt)))return new Date(item.startedAt).toISOString().slice(0,10);
}

export function matchesSlice(item:Item, slice:Slice | null){
  return !slice || bucket(item,slice.group)===slice.value;
}

export function ActivityBreakdown({items,selection,select}:{items:Item[];selection:Slice|null;select:(slice:Slice|null)=>void}){
  return <>{(['Service','Started (UTC)'] as const).map(group=>{
    const counts=new Map<string,number>();
    for(const item of items){
      const value=bucket(item,group);
      if(value)counts.set(value,(counts.get(value)??0)+1);
    }
    if(!counts.size)return null;
    const sorted=Array.from(counts).sort(([a,x],[b,y])=>group==='Service'?y-x:b.localeCompare(a));
    return <section className="activity-breakdown" key={group}>
      <h3>{group} <small>{group==='Service'?'Most investigated':'Recent active days'}</small></h3>
      {sorted.slice(0,5).map(([value,count])=>{
        const active=selection?.group===group && selection.value===value;
        return <button key={value} aria-pressed={active} onClick={()=>select(active?null:{group,value})}>
          <span>{value}</span><i><b style={{width:count/items.length*100+'%'}}/></i>{count}
        </button>;
      })}
    </section>;
  })}</>;
}
