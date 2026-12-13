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
        const documented = window.NYC_HAS_DOCUMENTED_PHOTO(place);
        const entry = document.createElement("li");
        entry.id = place.id;

        const title = document.createElement("h3");
        title.textContent = place.name;
        const byline = document.createElement("p");
        if (documented) {
            if (image.representative) byline.append(window.NYC_PHOTO_LABEL(place) + " · ");
            byline.append("Photo by " + details.credit + " · ");
            byline.append(details.licenseUrl
                ? sourceLink(details.licenseUrl, details.license)
                : details.license);
            byline.append(" · Cropped for card display when needed");
        } else {
            byline.textContent = "Original site illustration; no place photograph is shown because reuse rights were not documented.";
        }

        const links = document.createElement("div");
        links.className = "credit-links";
        if (documented) links.append(sourceLink(image.source, "Original photo and attribution"));
        links.append(sourceLink(place.website, place.status === "closed" ? "Venue history" : place.website.includes("openstreetmap.org/search") ? "Area map reference" : "Venue or operator source"));
        const checked = document.createElement("p");
        checked.className = "source-check-date";
        checked.textContent = place.checkedAt
            ? `Visitor details last checked ${place.checkedAt}. Hours, menus, and access can change.`
            : "Current hours and operating status have not been independently checked; use the linked source before traveling.";
        entry.append(title, byline, checked, links);
        return {
            entry,
            documented,
            representative: Boolean(image?.representative),
            searchText: [place.name, place.borough, place.neighborhood, details.credit, details.license].join(" ").toLowerCase()
        };
    });

sourceList.replaceChildren(...sourceEntries.map(({entry}) => entry));

function filterSources() {
    const query = sourceSearch.value.trim().toLowerCase();
    let shown = 0;
    for (const {entry, searchText, representative} of sourceEntries) {
        const matchesRights = !sourceRights.value || representative === (sourceRights.value === "area");
        entry.hidden = !searchText.includes(query) || !matchesRights;
        if (!entry.hidden) shown += 1;
    }
    const credited = sourceEntries.filter(({documented}) => documented).length;
    sourceCount.textContent = `Showing ${shown} of ${sourceEntries.length} place entries. ${credited} photographs with creator and license details; ${sourceEntries.length - credited} illustrated listings. Representative photos are labeled by what they show.`;
}

sourceSearch.addEventListener("input", filterSources);
sourceRights.addEventListener("change", filterSources);
filterSources();

if (window.location.hash) {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView();
}
