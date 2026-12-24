const era = document.getElementById('history-era');
if (era) era.addEventListener('change', () => document.querySelectorAll('.timeline article').forEach(card => card.hidden = !!era.value && card.dataset.era !== era.value));
const borough = document.getElementById('borough-filter');
if (borough) {
    const cards = [...document.querySelectorAll('.borough-list .borough')];
    function showBorough() { cards.forEach(card => card.hidden = !!borough.value && card.querySelector('h2').textContent !== borough.value); }
    function restoreBorough() {
        const value = new URLSearchParams(location.search).get('borough') || '';
        borough.value = [...borough.options].some(option => option.value === value) ? value : '';
        showBorough();
    }
    borough.addEventListener('change', () => {
        showBorough();
        const url = new URL(location.href);
        if (borough.value) url.searchParams.set('borough', borough.value); else url.searchParams.delete('borough');
        try { history.pushState(null, '', url); } catch { /* Filtering still works on local files. */ }
    });
    window.addEventListener('popstate', restoreBorough);
    restoreBorough();
}
