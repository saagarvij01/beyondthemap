const savedList = document.getElementById('saved-list');
BTMSaved.prune(window.NYC_PLACES);
const savedStatus = document.getElementById('saved-status');
const savedFeedback = document.getElementById('saved-feedback');
const savedPlanLink = document.getElementById('saved-plan-link');
const chosen = new Set();
const valid = () => window.NYC_PLACES.filter(p => BTMSaved.has(p.id) && p.status !== 'closed');
const canPlan = p => p.type === 'visit' || p.type === 'eat';
function updatePlanLink() {
    savedPlanLink.hidden = !chosen.size;
    savedPlanLink.href = `planner.html?saved=${encodeURIComponent([...chosen].join(','))}`;
    savedStatus.textContent = `${valid().length} saved · ${chosen.size} selected for one day.${BTMSaved.available() ? '' : ' Browser storage is unavailable.'}`;
}
function renderSaved() {
    const places = valid();
    for (const id of chosen) if (!places.some(p => p.id === id)) chosen.delete(id);
    savedList.replaceChildren();
    if (!places.length) {
        const empty = document.createElement('p'); empty.textContent = 'No saved places yet. Save a place from Search, Places or Map to compare it here.'; savedList.append(empty);
    }
    for (const borough of ['Manhattan','Brooklyn','Queens','The Bronx','Staten Island']) {
        const group = places.filter(p => p.borough === borough);
        if (!group.length) continue;
        const section = document.createElement('section'); section.className = 'search-result-group';
        const heading = document.createElement('h2'); heading.textContent = borough; section.append(heading);
        const list = document.createElement('ul');
        for (const p of group) {
            const item = document.createElement('li');
            if (canPlan(p)) {
                const label = document.createElement('label'), check = document.createElement('input');
                check.type = 'checkbox'; check.checked = chosen.has(p.id);
                check.addEventListener('change', () => {
                    const selected = [...chosen].map(id => places.find(x => x.id === id));
                    if (check.checked && (chosen.size >= 4 || selected.some(x => x.borough !== p.borough) || (p.type === 'eat' && selected.some(x => x.type === 'eat')))) {
                        check.checked = false; savedFeedback.textContent = 'Choose up to four stops in one borough, including at most one meal.'; return;
                    }
                    if (check.checked) chosen.add(p.id); else chosen.delete(p.id);
                    savedFeedback.textContent = ''; updatePlanLink();
                });
                label.append(check, document.createTextNode(` Select ${p.name}`)); item.append(label);
            } else {
                const text = document.createElement('span'); text.textContent = `${p.name} · Hotel, not a day stop`; item.append(text);
            }
            const map = document.createElement('a'); map.href = `map.html?place=${encodeURIComponent(p.id)}&return=saved.html`; map.textContent = 'View on map';
            item.append(map, BTMSaved.button(p, savedFeedback)); list.append(item);
        }
        section.append(list); savedList.append(section);
    }
    updatePlanLink();
}
window.addEventListener('btm-saved-change', () => {
    const focused = document.activeElement;
    const removedId = focused?.dataset?.savedId;
    const nextId = focused?.closest('li')?.nextElementSibling?.querySelector('[data-saved-id]')?.dataset.savedId;
    renderSaved();
    if (removedId && !BTMSaved.has(removedId)) {
        const next = nextId && [...savedList.querySelectorAll('[data-saved-id]')].find(el => el.dataset.savedId === nextId);
        (next || document.querySelector('#main h1')).focus({preventScroll:true});
    }
});
document.querySelector('#main h1').tabIndex = -1;
renderSaved();
