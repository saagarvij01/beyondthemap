// Motion is an enhancement: the index and every outing link work without it.
const motionAllowed = window.matchMedia("(prefers-reduced-motion: no-preference)");
const indexLabel = document.querySelector(".home-walks .section-label");

if (indexLabel && "IntersectionObserver" in window && motionAllowed.matches) {
    const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-index-visible");
        observer.disconnect();
    });
    observer.observe(indexLabel);
}

// Mark only the visible card title immediately before the browser captures it.
// Other navigation, unsupported browsers, and reduced motion stay static.
window.addEventListener("pageswap", event => {
    if (!event.viewTransition) return;
    // Skipping a transition rejects ready; navigation must still proceed quietly.
    event.viewTransition.ready.catch(() => {});
    const connection = navigator.connection;
    if (connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType || "")) {
        event.viewTransition.skipTransition();
        return;
    }
    const destination = event.activation?.entry?.url;
    let title;
    if (motionAllowed.matches && destination && indexLabel) {
        const url = new URL(destination, location.href);
        const match = url.pathname.match(/\/walk-(manhattan|brooklyn|queens|bronx|staten-island)(?:\.html)?\/?$/);
        const routePath = path => path.replace(/\.html$/, "").replace(/\/$/, "");
        if (url.origin === location.origin && match &&
            routePath(url.pathname) === routePath(new URL(`walk-${match[1]}.html`, location.href).pathname)) {
            title = document.querySelector(`.home-walk-card[href="walk-${match[1]}.html"] strong`);
        }
    }
    const rect = title?.getBoundingClientRect();
    if (!rect || rect.bottom <= 0 || rect.top >= window.innerHeight) {
        event.viewTransition.skipTransition();
        return;
    }
    title.classList.add("outing-handoff-source");
});

// A page restored from the back/forward cache must not retain the temporary name.
window.addEventListener("pageshow", () => {
    document.querySelectorAll(".outing-handoff-source").forEach(title => {
        title.classList.remove("outing-handoff-source");
    });
});
