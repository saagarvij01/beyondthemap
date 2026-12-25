// Enhance the ordinary story links; every story remains readable without JS.
(() => {
    const links = [...document.querySelectorAll("[data-story-link]")];
    const stories = [...document.querySelectorAll(".discovery-story")];
    if (!links.length || !stories.length) return;
    function showFromHash() {
        const match = links.find(link => link.hash === location.hash);
        const active = match ? match.dataset.storyLink : links[0].dataset.storyLink;
        for (const link of links) {
            if (link.dataset.storyLink === active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        }
        for (const story of stories) story.hidden = story.id !== "story-" + active;
    }
    for (const link of links) {
        link.addEventListener("click", event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (location.hash !== link.hash) history.pushState(null, "", link.hash);
            showFromHash();
            const heading = document.querySelector("#title-" + link.dataset.storyLink);
            if (heading) heading.focus({preventScroll: true});
        });
    }
    window.addEventListener("popstate", showFromHash);
    window.addEventListener("hashchange", showFromHash);
    showFromHash();
})();
