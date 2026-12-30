const boroughFilter = document.getElementById("live-event-borough");
const dateView = document.getElementById("featured-date-view");
const dateInput = document.getElementById("featured-date");
const permitDisclosure = document.getElementById("permit-disclosure");
const permitList = document.getElementById("live-event-list");
const permitStatus = document.getElementById("live-event-status");
const refreshPermits = document.getElementById("live-event-refresh");
const morePermits = document.getElementById("live-event-more");
const datedCards = [...document.querySelectorAll(".event-card[data-event-end]")];
const seasonalCards = [...document.querySelectorAll(".seasonal-events .event-card")];
const permitPageSize = 12;
const permitRefreshMs = 15 * 60 * 1000;
const permitDateLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC", month: "short", day: "numeric", year: "numeric"
});
const permitCheckedLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
});
const publicEventTypes = [
    "Concert", "Farmers Market", "Parade", "Plaza Event", "Plaza Partner Event",
    "Open Culture", "Public Program/Exhibitions", "Single Block Festival", "Street Festival"
];
const featuredEventWords = ["festival", "parade", "concert", "holiday market", "street fair", "tree lighting"];
let permitGroups = null;
let permitWindow = null;
let permitCheckedAt = null;
let permitLoading = false;
let permitFailed = false;
let permitAtLimit = false;
let shownPermits = permitPageSize;

function addDays(day, count) {
    return new Date(tripDateValue(day) + count * millisecondsPerDay).toISOString().slice(0, 10);
}

function selectedDateRange(today) {
    if (dateView.value === "all") return {start: today, end: null};
    if (dateView.value === "today") return {start: today, end: today};
    if (dateView.value === "weekend") {
        const weekday = new Date(tripDateValue(today)).getUTCDay();
        const saturday = addDays(today, weekday === 0 ? -1 : (6 - weekday + 7) % 7);
        return {start: saturday < today ? today : saturday, end: addDays(saturday, 1)};
    }
    const chosen = dateInput.value;
    return Number.isFinite(tripDateValue(chosen)) && chosen >= today
        ? {start: chosen, end: chosen} : {invalid: true};
}

function boroughMatches(card) {
    return !boroughFilter.value || card.dataset.eventBoroughs.split("|").includes(boroughFilter.value);
}

function overlaps(start, end, range) {
    return !range.invalid && end >= range.start && (!range.end || start <= range.end);
}

function addFeaturedTripLinks(today, selectedDate) {
    for (const card of datedCards) {
        if (card.dataset.eventStatus) continue;
        const start = card.querySelector("time[datetime]")?.dateTime;
        const end = card.dataset.eventEnd;
        if (!Number.isFinite(tripDateValue(start)) || !Number.isFinite(tripDateValue(end)) ||
            end < today || end < start) continue;
        const links = card.querySelector(".event-links");
        const source = links.querySelector("a");
        if (!source) continue;
        const tripLink = tripEventLink({
            name: card.querySelector("h3").textContent,
            start, end,
            selectedDate: selectedDate && selectedDate >= start && selectedDate <= end ? selectedDate : "",
            location: card.querySelector(".event-location").textContent,
            borough: card.dataset.tripBorough,
            anchorId: card.dataset.tripAnchor,
            source: source.href
        });
        const existingLink = links.querySelector(".event-trip-link");
        if (existingLink) existingLink.href = tripLink.href;
        else links.append(tripLink);
    }
}

function renderCurated(today, range) {
    let datedCount = 0;
    for (const card of datedCards) {
        const start = card.querySelector("time[datetime]")?.dateTime;
        const end = card.dataset.eventEnd;
        const valid = !card.dataset.eventStatus && Number.isFinite(tripDateValue(start)) &&
            Number.isFinite(tripDateValue(end)) && end >= start;
        card.hidden = !valid || !boroughMatches(card) || !overlaps(start, end, range);
        if (!card.hidden) datedCount++;
    }
    const area = boroughFilter.value ? " in " + boroughFilter.value : " across the city";
    document.getElementById("featured-event-count").textContent =
        datedCount + " dated " + (datedCount === 1 ? "event" : "events") + area;
    const datedEmpty = document.getElementById("featured-event-empty");
    datedEmpty.hidden = datedCount > 0;
    datedEmpty.textContent = range.invalid
        ? "Choose a date today or later to see dated events."
        : "No dated events match these filters. Try another date or borough.";

    const localSeasonal = seasonalCards.filter(boroughMatches);
    const showSeasonal = dateView.value === "all";
    seasonalCards.forEach(card => { card.hidden = !showSeasonal || !boroughMatches(card); });
    const seasonalCount = showSeasonal ? localSeasonal.length : 0;
    document.getElementById("seasonal-event-count").textContent =
        seasonalCount + " seasonal " + (seasonalCount === 1 ? "listing" : "listings") + " shown" + area;
    const seasonalEmpty = document.getElementById("seasonal-event-empty");
    seasonalEmpty.hidden = seasonalCount > 0;
    seasonalEmpty.textContent = !showSeasonal && localSeasonal.length
        ? "Undated seasonal listings cannot be matched to a date. Choose All upcoming to see them."
        : "No seasonal listings match this borough.";
}

function eventFeedUrl(today) {
    const endExclusive = addDays(today, 30);
    const allowedTypes = publicEventTypes.map(type => "'" + type + "'").join(",");
    const nameChecks = featuredEventWords.map(word => "lower(event_name) like '%" + word + "%'").join(" or ");
    const url = new URL("https://data.cityofnewyork.us/resource/tvpp-9vvx.json");
    url.search = new URLSearchParams({
        $select: "event_id,event_name,event_type,event_borough,event_location,start_date_time,end_date_time",
        $where: "end_date_time >= '" + today + "T00:00:00' and start_date_time < '" + endExclusive +
            "T00:00:00' and (event_type in (" + allowedTypes +
            ") or (event_type in ('Special Event','Street Event') and (" + nameChecks + ")))",
        $order: "start_date_time,event_id",
        $limit: "5000"
    });
    return url;
}

function normalizeBorough(borough) {
    return borough === "Bronx" ? "The Bronx" : borough;
}

function groupPermits(rows) {
    const groups = new Map();
    for (const row of rows) {
        if (typeof row?.event_name !== "string" || typeof row.event_borough !== "string" ||
            typeof row.event_type !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(row.start_date_time) ||
            !/^\d{4}-\d{2}-\d{2}T/.test(row.end_date_time)) continue;
        const start = row.start_date_time.slice(0, 10);
        const end = row.end_date_time.slice(0, 10);
        const borough = normalizeBorough(row.event_borough);
        if (!Number.isFinite(tripDateValue(start)) || !Number.isFinite(tripDateValue(end)) ||
            end < start || !tripEventBoroughs.includes(borough) || !row.event_name.trim()) continue;
        const location = typeof row.event_location === "string" ? row.event_location.trim() : "";
        const key = [row.event_name.trim().toLowerCase(), borough, location.toLowerCase(), row.event_type].join("|");
        if (!groups.has(key)) groups.set(key, {
            name: row.event_name.trim(), borough, location, type: row.event_type, windows: []
        });
        const windows = groups.get(key).windows;
        // Keep separate windows separate: a gap is not an approved permit period.
        if (!windows.some(window => window.start === start && window.end === end)) windows.push({start, end});
    }
    return [...groups.values()].map(group => ({
        ...group, windows: group.windows.sort((a, b) => a.start.localeCompare(b.start))
    })).sort((a, b) => a.windows[0].start.localeCompare(b.windows[0].start) || a.name.localeCompare(b.name));
}

function makeNode(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

function formatPermitDay(day) {
    return permitDateLabel.format(new Date(tripDateValue(day)));
}

function createPermitCard(group, windows) {
    const card = makeNode("article", "event-card permit-card");
    const labels = windows.slice(0, 2).map(window => window.start === window.end
        ? formatPermitDay(window.start) : formatPermitDay(window.start) + " – " + formatPermitDay(window.end));
    if (windows.length > 2) labels.push("+" + (windows.length - 2) + " other windows");
    const location = group.location ? group.borough + " · " + group.location : group.borough;
    const link = makeNode("a", "learn-more", "Search city permits →");
    link.href = "https://nyceventpermits.nyc.gov/cems/findevents";
    card.append(
        makeNode("p", "section-label", "Permit window: " + labels.join("; ")),
        makeNode("h3", "", group.name),
        makeNode("p", "event-location", location),
        makeNode("p", "event-access", group.type),
        link
    );
    return card;
}

function renderPermits(today, range) {
    if (permitLoading) return;
    permitList.replaceChildren();
    morePermits.hidden = true;
    if (!permitGroups || !permitWindow) {
        permitStatus.textContent = permitFailed
            ? "The city permit feed is unavailable. Dated and seasonal listings remain available above."
            : "Open this section to load the city permit feed.";
        return;
    }
    const effective = {
        start: range.start && range.start > permitWindow.start ? range.start : permitWindow.start,
        end: range.end && range.end < permitWindow.end ? range.end : permitWindow.end,
        invalid: range.invalid
    };
    if (effective.start < today) effective.start = today;
    const matches = range.invalid || effective.start > effective.end ? [] : permitGroups
        .filter(group => !boroughFilter.value || group.borough === boroughFilter.value)
        .map(group => ({group, windows: group.windows.filter(window => overlaps(window.start, window.end, effective))}))
        .filter(item => item.windows.length);
    permitList.append(...matches.slice(0, shownPermits).map(({group, windows}) => createPermitCard(group, windows)));
    morePermits.hidden = matches.length <= shownPermits;
    morePermits.textContent = "Show more permit groups";
    const checked = " Last checked " + permitCheckedLabel.format(permitCheckedAt) + " ET.";
    const stale = permitFailed ? " Refresh failed; showing the last successful response." : "";
    const limit = permitAtLimit ? " The feed reached its 5,000-row limit; results may be incomplete." : "";
    const scope = boroughFilter.value ? " in " + boroughFilter.value : " across the city";
    let message;
    if (range.invalid) message = "Choose a date today or later to filter permit windows.";
    else if (effective.start > effective.end) message = "The selected date is outside the feed's 30-day window.";
    else if (!matches.length) message = "No returned permit groups match these filters" + scope + ".";
    else message = "Showing " + Math.min(shownPermits, matches.length) + " of " + matches.length +
        " returned permit groups" + scope + ".";
    permitStatus.textContent = message + checked + stale + limit;
}

async function loadPermits() {
    if (permitLoading) return;
    const today = newYorkDay(new Date());
    permitLoading = true;
    refreshPermits.setAttribute("aria-disabled", "true");
    permitList.setAttribute("aria-busy", "true");
    permitStatus.textContent = "Loading the city permit feed…";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    try {
        const response = await fetch(eventFeedUrl(today), {signal: controller.signal, cache: "no-cache"});
        if (!response.ok) throw new Error("City permit feed unavailable");
        const rows = await response.json();
        if (!Array.isArray(rows)) throw new Error("Unexpected city permit data");
        permitGroups = groupPermits(rows);
        permitWindow = {start: today, end: addDays(today, 29)};
        permitCheckedAt = new Date();
        permitAtLimit = rows.length >= 5000;
        permitFailed = false;
    } catch {
        permitFailed = true;
    } finally {
        clearTimeout(timeout);
        permitLoading = false;
        refreshPermits.removeAttribute("aria-disabled");
        permitList.removeAttribute("aria-busy");
        const now = newYorkDay(new Date());
        renderPermits(now, selectedDateRange(now));
    }
}

function updateFilters() {
    const today = newYorkDay(new Date());
    dateInput.min = today;
    dateInput.disabled = dateView.value !== "date";
    dateInput.closest("label").hidden = dateInput.disabled;
    if (!dateInput.disabled && !dateInput.value) dateInput.value = today;
    const range = selectedDateRange(today);
    addFeaturedTripLinks(today, dateView.value === "date" && !range.invalid ? dateInput.value : "");
    renderCurated(today, range);
    shownPermits = permitPageSize;
    if (permitDisclosure.open || permitGroups) renderPermits(today, range);
}

function ensurePermits() {
    const today = newYorkDay(new Date());
    if (!permitGroups || permitWindow?.start !== today || !permitCheckedAt ||
        Date.now() - permitCheckedAt.getTime() >= permitRefreshMs) loadPermits();
    else renderPermits(today, selectedDateRange(today));
}

document.getElementById("live-event-controls").hidden = false;
updateFilters();
boroughFilter.addEventListener("change", updateFilters);
dateView.addEventListener("change", updateFilters);
dateInput.addEventListener("change", updateFilters);
permitDisclosure.addEventListener("toggle", () => { if (permitDisclosure.open) ensurePermits(); });
refreshPermits.addEventListener("click", loadPermits);
morePermits.addEventListener("click", () => {
    const firstNew = shownPermits;
    shownPermits += permitPageSize;
    const today = newYorkDay(new Date());
    renderPermits(today, selectedDateRange(today));
    const title = permitList.children[firstNew]?.querySelector("h3");
    if (title) { title.tabIndex = -1; title.focus(); }
});
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        updateFilters();
        if (permitDisclosure.open) ensurePermits();
    }
});
