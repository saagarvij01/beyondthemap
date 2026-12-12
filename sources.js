const sourceList = document.getElementById("source-list");
const sourceSearch = document.getElementById("source-search");
const sourceRights = document.getElementById("source-rights");
const sourceCount = document.getElementById("source-count");

function sourceLink(url, label) {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = label;
    return link;
}

const sourceEntries = [...window.NYC_PLACES]
    .sort((first, second) => first.name.localeCompare(second.name))
    .map(place => {
        const image = window.NYC_VERIFIED_PLACE_IMAGES[place.id];
        const details = window.NYC_PHOTO_CREDITS[place.id] || {};
        const entry = document.createElement("li");
        entry.id = place.id;

        const title = document.createElement("h3");
        title.textContent = place.name;
        const byline = document.createElement("p");
        const source = details.source || image.source;
        const publisher = details.publisher || new URL(source).hostname.replace(/^www\./, "");
        byline.textContent = details.credit ? "Photo by " + details.credit : "Photo source " + publisher;
        if (details.license) {
            byline.append(" · ");
            byline.append(details.licenseUrl
                ? sourceLink(details.licenseUrl, details.license)
                : details.license);
        }
        const documented = Boolean(details.credit && details.license);
        if (!documented) {
            byline.append(" · Check the source for reuse terms");
        }

        const links = document.createElement("div");
        links.className = "credit-links";
        links.append(
            sourceLink(source, "Photo source and credits"),
            sourceLink(place.website, place.status === "closed" ? "Venue history" : "Venue reference")
        );
        entry.append(title, byline, links);
        return {
            entry,
            documented,
            searchText: [place.name, place.borough, image.title, details.credit, publisher, details.license].join(" ").toLowerCase()
        };
    });

sourceList.replaceChildren(...sourceEntries.map(({entry}) => entry));

function filterSources() {
    const query = sourceSearch.value.trim().toLowerCase();
    let shown = 0;
    for (const {entry, searchText, documented} of sourceEntries) {
        const matchesRights = !sourceRights.value || documented === (sourceRights.value === "documented");
        entry.hidden = !searchText.includes(query) || !matchesRights;
        if (!entry.hidden) shown += 1;
    }
    sourceCount.textContent = shown === 0
        ? "No sources match this search."
        : `Showing ${shown} of ${sourceEntries.length} place entries.`;
}

sourceSearch.addEventListener("input", filterSources);
sourceRights.addEventListener("change", filterSources);
filterSources();

if (window.location.hash) {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView();
}
