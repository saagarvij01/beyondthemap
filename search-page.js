const searchForm = document.getElementById('site-search-form');
const searchInput = document.getElementById('site-search-input');
const searchResults = document.getElementById('site-search-results');
const searchStatus = document.getElementById('site-search-status');
const searchFeedback = document.getElementById('search-save-feedback');
const boroughs = ['Manhattan','Brooklyn','Queens','The Bronx','Staten Island'];
const placeGroup = p => p.type === 'eat' ? 'Restaurants' : p.type === 'stay' ? 'Hotels' : ['shopping','markets'].includes(p.category) ? 'Shopping' : 'Attractions';
const todayNY = new Date().toLocaleDateString('sv-SE', {timeZone:'America/New_York'});
const records = [
    ...window.NYC_PLACES.filter(p => p.status !== 'closed').map(p => ({name:p.name, group:placeGroup(p), detail:`${p.neighborhood} · ${p.borough}`, terms:[p.category,p.description,...p.interests].join(' '), href:`map.html?place=${encodeURIComponent(p.id)}`, place:p})),
    ...window.NYC_ALL_WALKS.map(w => ({name:w.title, group:'Outings', detail:`${w.borough} · ${w.duration}${w.shortVersion ? ' · Short version' : ''}`, terms:[w.borough,w.summary,...(w.interests || [])].join(' '), href:window.NYC_WALK_URL(w.id)})),
    ...boroughs.map(b => ({name:b, group:'Boroughs', detail:'Browse places in this borough', terms:'New York City', href:`places.html?borough=${encodeURIComponent(b)}`})),
    ...[...new Map(window.NYC_PLACES.filter(p => p.status !== 'closed').map(p => [`${p.borough}|${p.neighborhood}`,p])).values()].map(p => ({name:p.neighborhood, group:'Neighborhoods', detail:p.borough, terms:p.borough, href:`places.html?borough=${encodeURIComponent(p.borough)}&area=${encodeURIComponent(p.neighborhood)}`})),
    ...window.BTMSearchEvents.filter(e => !e.end || e.end >= todayNY).map(e => ({name:e.name, group:'Events', detail:`${e.location}${e.date ? ' · Listed start '+e.date : ' · Dates unconfirmed'}`, terms:e.borough, href:`events.html#event-${e.id}`}))
];
function renderSearch() {
    const q = searchInput.value.trim();
    searchResults.replaceChildren();
    if (!q) { searchStatus.textContent = 'Enter a place, neighborhood, outing or event to search this guide.'; return; }
    const matches = records.map(r => ({...r, score:BTMSearch.score(q,r.name,r.detail+' '+r.terms)})).filter(r => r.score > 0).sort((a,b) => b.score-a.score || a.name.localeCompare(b.name));
    searchStatus.textContent = `${matches.length} result${matches.length === 1 ? '' : 's'} for “${q}”.`;
    if (!matches.length) { searchStatus.textContent += ' Try a shorter name or a borough.'; return; }
    for (const group of ['Attractions','Restaurants','Hotels','Shopping','Neighborhoods','Boroughs','Outings','Events']) {
        const rows = matches.filter(r => r.group === group);
        if (!rows.length) continue;
        const section = document.createElement('section'); section.className = 'search-result-group';
        const heading = document.createElement('h2'); heading.textContent = `${group} (${rows.length})`; section.append(heading);
        const list = document.createElement('ul');
        for (const r of rows) {
            const item = document.createElement('li'), link = document.createElement('a'), detail = document.createElement('span');
            link.href = r.href; link.textContent = r.name; detail.textContent = r.detail;
            item.append(link, detail);
            if (r.place) item.append(BTMSaved.button(r.place, searchFeedback));
            list.append(item);
        }
        section.append(list); searchResults.append(section);
    }
}
function restoreSearch() { searchInput.value = new URLSearchParams(location.search).get('q') || ''; renderSearch(); }
searchForm.addEventListener('submit', event => {
    event.preventDefault();
    const url = new URL(location.href), q = searchInput.value.trim();
    if (q) url.searchParams.set('q',q); else url.searchParams.delete('q');
    history.pushState(null,'',url); renderSearch();
});
window.addEventListener('popstate',restoreSearch);
restoreSearch();
