const year = document.getElementById("year");
if (year) {
    year.textContent = new Date().getFullYear();
}

if ("IntersectionObserver" in window && "animate" in Element.prototype) {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animatedCards = new WeakSet();
    const runningAnimations = new Set();
    const cardSelector = ".place-index-card, .place-guide-card, .event-card, .city-feature-card, .walk-card:not(.collection-card)";
    const cardObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            cardObserver.unobserve(entry.target);
            if (motionPreference.matches) continue;
            const animation = entry.target.animate([
                {opacity: .7, translate: "0 10px"},
                {opacity: 1, translate: "0 0"}
            ], {duration: 280, easing: "ease-out"});
            runningAnimations.add(animation);
            animation.finished.catch(() => {}).finally(() => runningAnimations.delete(animation));
        }
    }, {threshold: .08});

    function observeNewCards(root) {
        if (motionPreference.matches) return;
        const cards = [...root.querySelectorAll(cardSelector)];
        if (root.matches?.(cardSelector)) cards.unshift(root);
        for (const card of cards) {
            if (animatedCards.has(card)) continue;
            animatedCards.add(card);
            cardObserver.observe(card);
        }
    }

    observeNewCards(document);
    const addedCards = new MutationObserver(records => {
        for (const record of records) {
            for (const node of record.removedNodes) {
                if (node.nodeType !== 1) continue;
                cardObserver.unobserve(node);
                node.querySelectorAll(cardSelector).forEach(card => cardObserver.unobserve(card));
            }
            for (const node of record.addedNodes) {
                if (node.nodeType === 1) observeNewCards(node);
            }
        }
    });
    addedCards.observe(document.body, {childList: true, subtree: true});
    motionPreference.addEventListener("change", () => {
        if (!motionPreference.matches) return;
        for (const animation of runningAnimations) animation.cancel();
        cardObserver.disconnect();
    });
}
