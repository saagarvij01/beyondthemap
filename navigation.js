const siteHeader = document.querySelector("header");

if (siteHeader) {
    let previousScrollY = window.scrollY;
    let scrollUpdateScheduled = false;

    function updateHeaderVisibility() {
        const currentScrollY = window.scrollY;
        const movingDown = currentScrollY > previousScrollY;
        const hasScrolled = currentScrollY > 100;
        const navigationHasFocus = siteHeader.contains(document.activeElement);

        siteHeader.classList.toggle(
            "nav-hidden",
            hasScrolled && movingDown && !navigationHasFocus
        );
        previousScrollY = currentScrollY;
        scrollUpdateScheduled = false;
    }

    window.addEventListener("scroll", () => {
        if (scrollUpdateScheduled) return;
        scrollUpdateScheduled = true;
        window.requestAnimationFrame(updateHeaderVisibility);
    }, {passive: true});

    siteHeader.addEventListener("focusin", () => {
        siteHeader.classList.remove("nav-hidden");
    });

    siteHeader.addEventListener("focusout", () => {
        window.requestAnimationFrame(updateHeaderVisibility);
    });
}

const exploreDropdown = document.querySelector(".nav-dropdown");

if (exploreDropdown) {
    const exploreTrigger = exploreDropdown.querySelector("summary");

    document.addEventListener("click", event => {
        if (exploreDropdown.open && !exploreDropdown.contains(event.target)) {
            exploreDropdown.open = false;
        }
    });

    exploreDropdown.addEventListener("focusout", event => {
        if (event.relatedTarget && !exploreDropdown.contains(event.relatedTarget)) {
            exploreDropdown.open = false;
        }
    });

    exploreDropdown.addEventListener("keydown", event => {
        if (event.key === "Escape" && exploreDropdown.open) {
            event.preventDefault();
            exploreDropdown.open = false;
            exploreTrigger.focus();
        }
    });
}
