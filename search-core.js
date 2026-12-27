// Local search helpers; no network or live availability claims.
window.BTMSearch = (() => {
    const aliases = {moma:'museum of modern art', met:'metropolitan museum', bk:'brooklyn', bx:'bronx', si:'staten island', nybg:'new york botanical garden', amnh:'american museum of natural history', nyc:'new york city', libery:'liberty', kids:'family', kid:'family', indoors:'indoor'};
    const normalize = text => String(text || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    function expand(text) {
        return normalize(text).replace(/\bfamily activities\b/g, 'family').split(' ').map(word => aliases[word] || word).join(' ');
    }
    function near(a, b) {
        if (Math.abs(a.length - b.length) > 1) return false;
        if (a.length === b.length) {
            const diff = [...a].map((c,i) => c === b[i] ? -1 : i).filter(i => i >= 0);
            if (diff.length === 2 && diff[1] === diff[0] + 1 && a[diff[0]] === b[diff[1]] && a[diff[1]] === b[diff[0]]) return true;
        }
        let row = Array.from({length:b.length + 1}, (_, i) => i);
        for (let i = 1; i <= a.length; i++) {
            const next = [i];
            for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j-1]+1, row[j]+1, row[j-1]+Number(a[i-1] !== b[j-1]));
            row = next;
        }
        return row[b.length] <= 1;
    }
    function score(query, name, details = '') {
        const q = expand(query), title = expand(name), words = expand(name + ' ' + details).split(' ');
        if (!q) return 0;
        if (normalize(query) === 'met' && normalize(name) === 'the metropolitan museum of art') return 100;
        if (title === q) return 100;
        if (title.startsWith(q)) return 90;
        if (title.includes(q)) return 80;
        const terms = q.split(' ');
        const titleWords = title.split(' ');
        if (terms.every(term => titleWords.some(word => word.startsWith(term)))) return 70;
        if (terms.every(term => titleWords.some(word => word.startsWith(term) || (term.length >= 3 && word.length >= 4 && near(term, word))))) return 55;
        // Fuzzy matching in descriptions produces noisy hits for unrelated venues.
        if (!terms.every(term => words.some(word => word.startsWith(term)))) return 0;
        return 30;
    }
    function buildRecords(places, walks, events, walkUrl, today) {
        const boroughs = ['Manhattan','Brooklyn','Queens','The Bronx','Staten Island'];
        const active = places.filter(p => p.status !== 'closed');
        const group = p => p.type === 'eat' ? 'Restaurants' : p.type === 'stay' ? 'Hotels' : ['shopping','markets'].includes(p.category) ? 'Shopping' : 'Attractions';
        return [
            ...active.map(p => ({name:p.name, group:group(p), detail:`${p.neighborhood} · ${p.borough}`, terms:[p.category,p.description,p.searchTerms,...(p.interests || []), ...(p.category === 'parks' && p.costLevel === 0 ? ['free attractions public park'] : [])].join(' '), href:`map.html?place=${encodeURIComponent(p.id)}`, place:p})),
            ...walks.map(w => ({name:w.title, group:'Outings', detail:`${w.borough} · ${w.duration}${w.shortVersion ? ' · Short version' : ''}`, terms:[w.id,w.borough,w.summary,...(w.interests || [])].join(' ').replace(/-/g,' '), href:walkUrl(w.id)})),
            ...boroughs.map(b => ({name:b, group:'Boroughs', detail:'Browse places in this borough', terms:'New York City', href:`places.html?borough=${encodeURIComponent(b)}`})),
            ...[...new Map(active.map(p => [`${p.borough}|${p.neighborhood}`,p])).values()].map(p => ({name:p.neighborhood, group:'Neighborhoods', detail:p.borough, terms:p.borough, href:`places.html?borough=${encodeURIComponent(p.borough)}&area=${encodeURIComponent(p.neighborhood)}`})),
            ...events.filter(e => !e.end || e.end >= today).map(e => ({name:e.name, group:'Events', detail:`${e.location}${e.date ? ' · Listed start '+e.date : ' · Dates unconfirmed'}`, terms:e.borough, href:`events.html#event-${e.id}`}))
        ];
    }
    function find(query, records) {
        return records.map(r => ({...r, score:score(query,r.name,r.detail+' '+r.terms)}))
            .filter(r => r.score > 0).sort((a,b) => b.score-a.score || a.name.length-b.name.length || a.name.localeCompare(b.name));
    }
    return {normalize, expand, score, buildRecords, find};
})();
