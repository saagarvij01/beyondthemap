const sourceList = document.getElementById("source-list");
const sourceSearch = document.getElementById("source-search");
const sourceRights = document.getElementById("source-rights");
const sourceBorough = document.getElementById("source-borough");
const sourceCategory = document.getElementById("source-category");
const sourceKind = document.getElementById("source-kind");
const sourceTopic = document.getElementById("source-topic");
const sourceCount = document.getElementById("source-count");
const sourceEmpty = document.getElementById("source-empty");
const sourceReset = document.getElementById("source-reset");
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
            byline.append(" · " + (details.changes || "Resized and converted to WebP"));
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
        const venueLabel = place.websiteLabel || (place.status === "closed" ? "Venue history" : place.website.includes("openstreetmap.org/search") ? "Area map reference" : "Venue or operator source");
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
        checked.textContent = "Listing links are starting points. Check current hours, menus, admission and access with the operator before traveling.";
        const disclosure = document.createElement("details");
        const summary = document.createElement("summary");
        summary.append(document.createTextNode(place.name), byline);
        const content = document.createElement("div");
        content.className = "source-entry-content";
        const listingHeading = document.createElement("h4");
        listingHeading.textContent = "Listing reference";
        const listingLinks = document.createElement("div");
        listingLinks.className = "credit-links";
        if (!documented) {
            const reason = document.createElement("p");
            reason.textContent = window.NYC_PLACE_PHOTO_FALLBACKS?.[place.id] || "No verified reusable place photo is available.";
            reason.className = "source-fallback-note";
            content.append(reason);
        }
        for (const link of links.querySelectorAll("a")) {
            if (link.textContent === "Original photo and attribution" || link.textContent === "License details") continue;
            listingLinks.append(link);
        }
        content.append(listingHeading, listingLinks, checked);
        if (documented) {
            const photoHeading = document.createElement("h4");
            photoHeading.textContent = "Photo and reuse rights";
            const photoLinks = document.createElement("div");
            photoLinks.className = "credit-links";
            for (const link of links.querySelectorAll("a")) {
                if (link.textContent === "Original photo and attribution" || link.textContent === "License details") photoLinks.append(link);
            }
            content.append(photoHeading, photoLinks);
        }
        if (place.research?.length) {
            const heading = document.createElement("h4");
            heading.textContent = "Claim-specific research";
            const claims = document.createElement("ul");
            claims.className = "source-research-claims";
            for (const reference of place.research) {
                const claim = document.createElement("li");
                claim.append(reference.claim + " ", sourceLink(reference.url, reference.publisher));
                if (reference.reviewedAt) claim.append(` · Claim checked ${reference.reviewedAt}`);
                if (reference.category || reference.changeRate || reference.uncertainty) {
                    const note = document.createElement("small");
                    note.className = "source-review-note";
                    note.textContent = [reference.category && `Topic: ${reference.category}`,
                        reference.changeRate === "changes" ? "May change" : reference.changeRate === "stable" ? "Stable claim" : "",
                        reference.uncertainty].filter(Boolean).join(" · ");
                    claim.append(note);
                }
                claims.append(claim);
            }
            content.append(heading, claims);
        }
        disclosure.append(summary, content);
        entry.append(disclosure);
        return {
            entry,
            borough: place.borough,
            category: place.category,
            documented,
            representative: Boolean(image?.representative),
            hasResearch: Boolean(place.research?.length),
            topics: new Set((place.research || []).map(reference => reference.category).filter(Boolean)),
            searchText: [place.name, place.borough, place.neighborhood, place.category, place.type, details.credit, details.license,
                details.publisher, image?.title, image?.source,
                ...(place.research || []).flatMap(reference => [reference.claim, reference.publisher, reference.category,
                    reference.changeRate, reference.uncertainty, reference.url])].join(" ").toLowerCase()
        };
    });

const categoryLabels = new Map([
    ["parks", "Parks"], ["sights", "Landmarks & sights"], ["museums", "Museums"],
    ["shopping", "Shopping"], ["markets", "Markets"], ["food", "Food"], ["stay", "Hotels"]
]);
for (const category of [...new Set(sourceEntries.map(item => item.category).filter(Boolean))].sort()) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = categoryLabels.get(category) || category.replace(/\b\w/g, letter => letter.toUpperCase());
    sourceCategory.append(option);
}
for (const topic of [...new Set(sourceEntries.flatMap(item => [...item.topics]))].sort()) {
    const option = document.createElement("option");
    option.value = topic;
    option.textContent = topic.charAt(0).toUpperCase() + topic.slice(1);
    sourceTopic.append(option);
}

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
    const borough = sourceBorough.value;
    const category = sourceCategory.value;
    const kind = sourceKind.value;
    let shown = 0;
    for (const {entry, searchText, representative, documented, borough:entryBorough, category:entryCategory, hasResearch, topics} of sourceEntries) {
        const matchesRights = !sourceRights.value ||
            (sourceRights.value === "illustration" && !documented) ||
            (sourceRights.value === "area" && documented && representative) ||
            (sourceRights.value === "place" && documented && !representative);
        const matchesKind = !kind ||
            (kind === "listing") ||
            (kind === "claims" && hasResearch) ||
            (kind === "photo" && documented);
        entry.hidden = !searchText.includes(query) || !matchesRights || !matchesKind ||
            (borough && borough !== entryBorough) || (category && category !== entryCategory) ||
            (sourceTopic.value && !topics.has(sourceTopic.value));
        if (!entry.hidden) shown += 1;
    }
    for (const {section, entries} of boroughGroups.values()) {
        section.hidden = !entries.some(({entry}) => !entry.hidden);
    }
    const credited = sourceEntries.filter(({documented}) => documented).length;
    sourceCount.textContent = `Showing ${shown} of ${sourceEntries.length} place records. ${sourceEntries.filter(item => item.hasResearch).length} records include at least one claim-specific citation; that does not cover every visitor claim. ${credited} photos have source and reuse-rights information.`;
    sourceEmpty.hidden = shown !== 0;
}

sourceSearch.addEventListener("input", filterSources);
sourceRights.addEventListener("change", filterSources);
sourceBorough.addEventListener("change", filterSources);
sourceCategory.addEventListener("change", filterSources);
sourceKind.addEventListener("change", filterSources);
sourceTopic.addEventListener("change", filterSources);
sourceReset.addEventListener("click", () => {
    sourceSearch.value = "";
    sourceBorough.value = "";
    sourceCategory.value = "";
    sourceKind.value = "";
    sourceTopic.value = "";
    sourceRights.value = "";
    filterSources();
    sourceSearch.focus();
});
filterSources();

function revealSourceFromHash() {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    const source = sourceEntries.find(({entry}) => entry === target);
    if (source) {
        sourceSearch.value = "";
        sourceRights.value = "";
        sourceBorough.value = "";
        sourceCategory.value = "";
        sourceKind.value = "";
        sourceTopic.value = "";
        filterSources();
        target.querySelector("details").open = true;
    }
    target.scrollIntoView({block: "start"});
}

window.addEventListener("hashchange", revealSourceFromHash);
revealSourceFromHash();
