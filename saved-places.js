// Shared by the directory, map, search and planner. Storage is optional.
window.BTMSaved = (() => {
    const key = 'beyondthemap.saved-places.v1';
    let ids = new Set(), persistent = true;
    function decode(raw) {
        try {
            const value = JSON.parse(raw || '[]');
            return new Set(Array.isArray(value) ? value.filter(id => typeof id === 'string' && /^[a-z0-9-]+$/.test(id)) : []);
        } catch { return new Set(); }
    }
    try { ids = decode(localStorage.getItem(key)); } catch { persistent = false; }
    function notify() { window.dispatchEvent(new Event('btm-saved-change')); }
    function set(id, selected) {
        if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) return false;
        if (selected) ids.add(id); else ids.delete(id);
        if (persistent) {
            try { localStorage.setItem(key, JSON.stringify([...ids])); } catch { persistent = false; }
        }
        notify();
        return persistent;
    }
    window.addEventListener('storage', event => {
        if (event.key === key || event.key === null) { ids = decode(event.newValue); notify(); }
    });
    function updateButton(el) {
            const selected = ids.has(el.dataset.savedId);
            el.textContent = selected ? 'Saved ✓' : 'Save for later +';
            el.setAttribute('aria-pressed', String(selected));
            el.setAttribute('aria-label', `${selected ? 'Remove' : 'Save'} ${el.dataset.savedName} ${selected ? 'from' : 'to'} saved places`);
    }
    window.addEventListener('btm-saved-change', () => document.querySelectorAll('[data-saved-id]').forEach(updateButton));
    function button(place, feedback) {
        const el = document.createElement('button');
        el.type = 'button'; el.className = 'place-save-button';
        el.dataset.savedId = place.id; el.dataset.savedName = place.name;
        updateButton(el);
        el.addEventListener('click', () => {
            const selected = !ids.has(place.id);
            set(place.id, selected); updateButton(el);
            if (!feedback) {
                feedback = document.getElementById('btm-save-status');
                if (!feedback) {
                    feedback = document.createElement('span'); feedback.id = 'btm-save-status';
                    feedback.className = 'save-status'; feedback.setAttribute('role', 'status');
                    el.insertAdjacentElement('afterend', feedback);
                }
            }
            feedback.textContent = `${place.name} ${selected ? 'saved' : 'removed from saved places'}.${persistent ? '' : ' Storage is unavailable; this change lasts only on this page.'}`;
        });
        return el;
    }
    function prune(places) {
        const valid = new Set(places.filter(p => p.status !== 'closed').map(p => p.id));
        const next = new Set([...ids].filter(id => valid.has(id)));
        if (next.size === ids.size) return;
        ids = next;
        if (persistent) try { localStorage.setItem(key, JSON.stringify([...ids])); } catch { persistent = false; }
    }
    function canAdd(place, plan, limit, plans) {
        if (!place || !['visit','eat'].includes(place.type) || place.status === 'closed') return 'Not a day stop.';
        if (place.borough !== plan.borough) return 'Different borough.';
        if (plans.some(day => day.stops.some(p => p.id === place.id) || day.meal?.id === place.id)) return 'Already in the trip.';
        if (place.type === 'eat' && plan.meal) return 'This day already has a meal.';
        if (plan.stops.length + Number(Boolean(plan.meal)) + Number(Boolean(plan.event)) >= (limit || 4)) return 'This day is full.';
        return '';
    }
    async function copyLink(url, button) {
        try {
            await navigator.clipboard.writeText(url);
            button.textContent = 'Link copied';
        } catch {
            const existing = button.nextElementSibling;
            if (existing?.classList.contains('copy-link-fallback')) { existing.querySelector('input').select(); return; }
            const label = document.createElement('label');
            label.className = 'copy-link-fallback';
            label.append('Copy this link manually: ');
            const input = document.createElement('input');
            input.type = 'text'; input.readOnly = true; input.value = url;
            label.append(input); button.insertAdjacentElement('afterend', label);
            input.focus(); input.select();
        }
    }
    function shareButton(href) {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'place-save-button'; button.textContent = 'Copy link';
        button.addEventListener('click', async () => {
            const url = new URL(href || location.href, location.href);
            if (url.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(url.hostname)) {
                const publicUrl = new URL('https://beyondthemap.pages.dev/');
                publicUrl.pathname = url.pathname.split('/').pop() || '';
                publicUrl.search = url.search; publicUrl.hash = url.hash;
                url.href = publicUrl.href;
            }
            await copyLink(url.href, button);
        });
        return button;
    }
    document.addEventListener('DOMContentLoaded', () => {
        const target = document.querySelector('[data-share-page]') ||
            (document.body.hasAttribute('data-walk-id') || /\/(outing|outing\.html)$/.test(location.pathname) ? document.querySelector('main h1') : null);
        if (target) target.insertAdjacentElement('afterend', shareButton());
    });
    return {has: id => ids.has(id), list: () => [...ids], set, decode, button, prune, canAdd, shareButton, copyLink, available: () => persistent};
})();
