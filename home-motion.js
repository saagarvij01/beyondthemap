if ("IntersectionObserver" in window) {
    const sections = document.querySelectorAll(
        ".home-walk-card, .home-local-life-card, .home-connection-grid, .featured-place-card, " +
        ".feature-grid > *, .visitor-essentials-grid > article, .home-credits-inner"
    );
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;

            observer.unobserve(entry.target);
            entry.target.classList.add("scroll-reveal");
        }
    }, { rootMargin: "0px 0px -16px 0px" });

    // Leave the opening view and restored scroll positions undisturbed.
    for (const section of sections) {
        if (section.getBoundingClientRect().top >= window.innerHeight) {
            observer.observe(section);
        }
    }
}
