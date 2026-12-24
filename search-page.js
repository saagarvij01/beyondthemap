const searchForm = document.getElementById('site-search-form');
const searchInput = document.getElementById('site-search-input');
const searchResults = document.getElementById('site-search-results');
const searchStatus = document.getElementById('site-search-status');
const searchFeedback = document.getElementById('search-save-feedback');
const todayNY = new Date().toLocaleDateString('sv-SE', {timeZone:'America/New_York'});
const records = BTMSearch.buildRecords(window.NYC_PLACES, window.NYC_ALL_WALKS, window.BTMSearchEvents, window.NYC_WALK_URL, todayNY);
function renderSearch() {
    const q = searchInput.value.trim();
    searchResults.replaceChildren();
    if (!q) { searchStatus.textContent = 'Enter a place, neighborhood, outing or event to search this guide.'; return; }
    const matches = BTMSearch.find(q, records);
    searchStatus.textContent = `${matches.length} result${matches.length === 1 ? '' : 's'} for “${q}”.`;
    if (!matches.length) { searchStatus.textContent += ' Try a shorter name or a borough.'; return; }
    const groups = [...new Set(matches.map(r => r.group))];
    for (const group of groups) {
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
    try { history.pushState(null,'',url); } catch { /* Local file URLs may restrict history. */ }
    renderSearch();
});
document.getElementById('search-clear').addEventListener('click', () => {
    searchInput.value = '';
    searchForm.requestSubmit();
    searchInput.focus();
});
window.addEventListener('popstate',restoreSearch);
restoreSearch();
