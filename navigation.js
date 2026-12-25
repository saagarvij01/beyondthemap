// Direct file copies cannot reliably load external font files. Keep the embedded
// version available there; served copies use cacheable, subsetted WOFF2 files.
if (location.protocol === "file:") {
    const offlineFonts = document.createElement("link");
    offlineFonts.rel = "stylesheet";
    offlineFonts.href = "vendor/fonts/fonts.css";
    document.head.append(offlineFonts);
}

const siteHeader = document.querySelector("header");

// A downloaded copy can navigate locally even when the public site cannot.
if (siteHeader) {
    const existingNote = document.getElementById("connection-note");
    const connectionNote = existingNote || document.createElement("p");
    connectionNote.className = "connection-note";
    connectionNote.setAttribute("role", "status");
    if (!existingNote) siteHeader.after(connectionNote);
    function updateConnectionNote() {
        const localCopy = location.protocol === "file:" ||
            ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
        connectionNote.hidden = !localCopy && navigator.onLine;
        connectionNote.textContent = localCopy
            ? "Local copy: the guide and planner work offline. Live maps, city permits and external directions need internet. Shared links open the live site."
            : "Connection lost. Open the downloaded local copy to keep navigating. Live maps, city permits and external directions need internet.";
    }
    updateConnectionNote();
    window.addEventListener("online", updateConnectionNote);
    window.addEventListener("offline", updateConnectionNote);
}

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
            hasScrolled && movingDown && !navigationHasFocus && !siteHeader.classList.contains("menu-open")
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

const menuButton = document.querySelector(".nav-toggle");
const menuList = document.getElementById("navigation");

if (siteHeader && menuButton && menuList) {
    const mobileWidth = window.matchMedia("(max-width: 760px)");
    siteHeader.classList.add("js-nav-ready");

    function closeMobileMenu(returnFocus = false) {
        siteHeader.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open menu");
        menuButton.querySelector(".nav-toggle-text").textContent = "Menu";
        exploreDropdown && (exploreDropdown.open = false);
        if (returnFocus) menuButton.focus();
    }

    menuButton.addEventListener("click", () => {
        if (siteHeader.classList.contains("menu-open")) {
            closeMobileMenu();
        } else {
            siteHeader.classList.remove("nav-hidden");
            siteHeader.classList.add("menu-open");
            menuButton.setAttribute("aria-expanded", "true");
            menuButton.setAttribute("aria-label", "Close menu");
            menuButton.querySelector(".nav-toggle-text").textContent = "Close";
        }
    });

    menuList.addEventListener("click", event => {
        if (event.target.closest("a") && mobileWidth.matches) closeMobileMenu();
    });
    document.addEventListener("click", event => {
        if (mobileWidth.matches && siteHeader.classList.contains("menu-open") && !siteHeader.contains(event.target)) closeMobileMenu();
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !event.defaultPrevented && siteHeader.classList.contains("menu-open")) {
            event.preventDefault();
            closeMobileMenu(true);
        }
    });
    mobileWidth.addEventListener("change", () => closeMobileMenu());
}
