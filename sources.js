const sourceList = document.getElementById("source-list");
const sourceSearch = document.getElementById("source-search");
const sourceRights = document.getElementById("source-rights");
const sourceCount = document.getElementById("source-count");
const boroughGroups = new Map();

function boroughKey(borough) {
    return ({
        Manhattan: "manhattan",
        Brooklyn: "brooklyn",
        Queens: "queens",
        "The Bronx": "the-bronx",
        "Staten Island": "staten-island"
    })[borough] || borough.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

for (const borough of ["Manhattan", "Brooklyn", "Queens", "The Bronx", "Staten Island"]) {
    const section = document.createElement("section");
    section.className = "source-group";
    section.id = `credits-${boroughKey(borough)}`;
    const heading = document.createElement("h3");
    heading.textContent = borough;
    const list = document.createElement("ul");
    list.className = "credit-list";
    section.append(heading, list);
    sourceList.append(section);
    boroughGroups.set(borough, {section, list, entries: []});
}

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
        entry.className = "source-entry";
        entry.id = place.id;
        const byline = document.createElement("span");
        byline.className = "source-entry-summary";
        if (documented) {
            if (image.representative) byline.append(window.NYC_PHOTO_LABEL(place) + " · ");
            byline.append(details.credit === "Creator not identified" ? details.credit : "Photo by " + details.credit);
            byline.append(" · ");
            byline.append(details.license);
            byline.append(" · Resized and converted to WebP");
        } else {
            byline.textContent = "Original site illustration · no place photograph shown.";
        }

        const links = document.createElement("div");
        links.className = "credit-links";
        if (documented) {
            links.append(sourceLink(image.source, "Original photo and attribution"));
            if (details.licenseUrl) links.append(sourceLink(details.licenseUrl, "License details"));
        }
        const sourceUrls = new Set();
        const venueLabel = place.status === "closed" ? "Venue history" : place.website.includes("openstreetmap.org/search") ? "Area map reference" : "Venue or operator source";
        links.append(sourceLink(place.website, venueLabel));
        sourceUrls.add(place.website);
        for (const [url, label] of [
            [place.accessUrl, "Visitor access information"],
            [place.ticketsUrl, "Tickets and admission"],
            [place.menuUrl, "Menu and ordering"]
        ]) {
            if (!url || sourceUrls.has(url)) continue;
            links.append(sourceLink(url, label));
            sourceUrls.add(url);
        }
        const checked = document.createElement("p");
        checked.className = "source-check-date";
        checked.textContent = place.checkedAt
            ? `Visitor details last checked ${place.checkedAt}. Hours, menus, and access can change.`
            : "Current hours and operating status have not been independently checked; use the linked source before traveling.";
        const disclosure = document.createElement("details");
        const summary = document.createElement("summary");
        summary.append(document.createTextNode(place.name), byline);
        const content = document.createElement("div");
        content.className = "source-entry-content";
        if (!documented) {
            const reason = document.createElement("p");
            reason.textContent = window.NYC_PLACE_PHOTO_FALLBACKS?.[place.id] || "No verified reusable place photo is available.";
            content.append(reason);
        }
        content.append(checked, links);
        if (place.research?.length) {
            const heading = document.createElement("h4");
            heading.textContent = "Sources for this listing";
            const claims = document.createElement("ul");
            claims.className = "source-research-claims";
            for (const reference of place.research) {
                const claim = document.createElement("li");
                claim.append(reference.claim + " ", sourceLink(reference.url, reference.publisher));
                claims.append(claim);
            }
            content.append(heading, claims);
        }
        disclosure.append(summary, content);
        entry.append(disclosure);
        return {
            entry,
            borough: place.borough,
            documented,
            representative: Boolean(image?.representative),
            searchText: [place.name, place.borough, place.neighborhood, details.credit, details.license,
                details.publisher, image?.title, image?.source,
                ...(place.research || []).flatMap(reference => [reference.claim, reference.publisher])].join(" ").toLowerCase()
        };
    });

for (const item of sourceEntries) {
    let group = boroughGroups.get(item.borough);
    if (!group) {
        const section = document.createElement("section");
        section.className = "source-group";
        section.id = `credits-${boroughKey(item.borough)}`;
        const heading = document.createElement("h3");
        heading.textContent = item.borough || "Other";
        const list = document.createElement("ul");
        list.className = "credit-list";
        section.append(heading, list);
        sourceList.append(section);
        group = {section, list, entries: []};
        boroughGroups.set(item.borough, group);
    }
    group.list.append(item.entry);
    group.entries.push(item);
}

function filterSources() {
    const query = sourceSearch.value.trim().toLowerCase();
    let shown = 0;
    for (const {entry, searchText, representative, documented} of sourceEntries) {
        const matchesRights = !sourceRights.value ||
            (sourceRights.value === "illustration" && !documented) ||
            (sourceRights.value === "area" && documented && representative) ||
            (sourceRights.value === "place" && documented && !representative);
        entry.hidden = !searchText.includes(query) || !matchesRights;
        if (!entry.hidden) shown += 1;
    }
    for (const {section, entries} of boroughGroups.values()) {
        section.hidden = !entries.some(({entry}) => !entry.hidden);
    }
    const credited = sourceEntries.filter(({documented}) => documented).length;
    sourceCount.textContent = `Showing ${shown} of ${sourceEntries.length} place entries. ${credited} photographs with source and reuse-rights information; creator names are included when identified. Representative photos are labeled by what they show.`;
}

sourceSearch.addEventListener("input", filterSources);
sourceRights.addEventListener("change", filterSources);
filterSources();

function revealSourceFromHash() {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    const source = sourceEntries.find(({entry}) => entry === target);
    if (source) {
        sourceSearch.value = "";
        sourceRights.value = "";
        filterSources();
        target.querySelector("details").open = true;
    }
    target.scrollIntoView({block: "start"});
}

window.addEventListener("hashchange", revealSourceFromHash);
revealSourceFromHash();
