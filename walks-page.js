const walkGrid = document.getElementById('walks-grid');
const selectedWalk = document.body.dataset.walkId || new URLSearchParams(location.search).get('walk');
const walks = selectedWalk ? window.NYC_WALKS.filter(w => w.id === selectedWalk) : window.NYC_WALKS;
if (!walks.length) walkGrid.textContent = 'That walk was not found. Choose a route from the Explore page.';
for (const walk of walks) {
  const article = document.createElement('article'); article.className = 'walk-card';
  const h = document.createElement('h2'); h.textContent = walk.title;
  const meta = document.createElement('p'); meta.className='walk-meta'; meta.textContent = `${walk.borough} · ${walk.duration}`;
  const summary = document.createElement('p'); summary.textContent=walk.summary;
  const start = document.createElement('p'); start.textContent=`Start: ${walk.start}`;
  const list=document.createElement('ol'); list.className='walk-stops';
  for (const step of walk.steps) {const place=window.NYC_PLACES.find(p=>p.id===step.id); if (!place) continue; const li=document.createElement('li'); const name=document.createElement('strong');name.textContent=place.name; const tip=document.createElement('p');tip.textContent=step.tip; const link=document.createElement('a');link.href=`map.html?place=${encodeURIComponent(place.id)}`;link.textContent='See on map →';li.append(name,tip,link);list.append(li);}
  const transit=document.createElement('p'); transit.textContent=`Getting around: ${walk.transit}`;
  const access=document.createElement('p'); access.textContent=`Access: ${walk.access}`;
  const actions=document.createElement('div');actions.className='walk-actions';
  const route=document.createElement('a');route.href=`walk-${encodeURIComponent(walk.id)}.html`;route.textContent='Open walk →';
  const map=document.createElement('a');map.href=`map.html?ids=${walk.steps.map(s=>encodeURIComponent(s.id)).join(',')}`;map.textContent='Map all stops →';
  const plan=document.createElement('a');plan.href=`planner.html?walk=${encodeURIComponent(walk.id)}`;plan.textContent='Add to trip →';
  actions.append(route,map,plan);
  const sources=document.createElement('p');sources.className='walk-sources';sources.append('Route sources: ');walk.sources.forEach(([label,url],i)=>{if(i) sources.append(' · ');const a=document.createElement('a');a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';sources.append(a);});
  article.append(meta,h,summary,start,list,transit,access,actions,sources); walkGrid.append(article);
}
