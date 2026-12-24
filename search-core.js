// Local search helpers; no network or live availability claims.
window.BTMSearch = (() => {
    const aliases = {moma:'museum of modern art', met:'metropolitan museum', bk:'brooklyn', bx:'bronx', si:'staten island', nybg:'new york botanical garden', amnh:'american museum of natural history', nyc:'new york city', libery:'liberty'};
    const normalize = text => String(text || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    function expand(text) {
        return normalize(text).split(' ').map(word => aliases[word] || word).join(' ');
    }
    function near(a, b) {
        if (Math.abs(a.length - b.length) > 1) return false;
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
        if (title === q) return 100;
        if (title.includes(q)) return 80;
        const terms = q.split(' ');
        if (!terms.every(term => words.some(word => word.startsWith(term) || (term.length >= 5 && near(term, word))))) return 0;
        return terms.every(term => title.split(' ').some(word => word.startsWith(term))) ? 60 : 30;
    }
    return {normalize, expand, score};
})();
