function markPastFeaturedEvents(today) {
    for (const event of document.querySelectorAll("[data-event-end]")) {
        if (event.dataset.eventEnd >= today || event.dataset.past) continue;
        event.dataset.past = "true";
        event.querySelector(".event-trip-link")?.remove();
        event.querySelector(".section-label").prepend("Past event · ");
        event.parentElement.append(event);
    }
}

function addFeaturedTripLinks(today) {
    for (const card of document.querySelectorAll("[data-event-end]")) {
        if (card.dataset.eventEnd < today) continue;
        const links = card.querySelector(".event-links");
        links.append(tripEventLink({
            name: card.querySelector("h2").textContent,
            start: card.querySelector("time").dateTime,
            end: card.dataset.eventEnd,
            location: card.querySelector(".event-location").textContent,
            borough: card.dataset.tripBorough,
            anchorId: card.dataset.tripAnchor,
            source: links.querySelector("a").href
        }));
    }
}

const eventsFeed = "https://data.cityofnewyork.us/resource/tvpp-9vvx.json";
const publicEventTypes = [
    "Concert", "Farmers Market", "Parade", "Plaza Event", "Plaza Partner Event",
    "Open Culture", "Public Program/Exhibitions", "Single Block Festival", "Street Festival"
];
const featuredEventWords = ["festival", "parade", "concert", "holiday market", "street fair", "tree lighting"];
const liveCalendar = document.getElementById("live-event-list");
const liveStatus = document.getElementById("live-event-status");
const boroughFilter = document.getElementById("live-event-borough");
const refreshEvents = document.getElementById("live-event-refresh");
const moreEvents = document.getElementById("live-event-more");
const calendarPageSize = 12;
const calendarRefreshInterval = 15 * 60 * 1000;
const eventDateLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC", weekday: "short", month: "short", day: "numeric"
});
const checkedTimeLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
});
let cityEvents = [];
let shownEvents = calendarPageSize;
let checkedAt;
let calendarLoading = false;
let calendarFailed = false;

function eventFeedUrl(today) {
    const endDay = new Date(today + "T00:00:00Z");
    endDay.setUTCDate(endDay.getUTCDate() + 30);
    const allowedTypes = publicEventTypes.map(type => "'" + type + "'").join(",");
    const nameChecks = featuredEventWords.map(word => "lower(event_name) like '%" + word + "%'").join(" or ");
    const url = new URL(eventsFeed);
    url.search = new URLSearchParams({
        $select: "event_id,event_name,event_type,event_borough,event_location,start_date_time,end_date_time",
        $where: "end_date_time >= '" + today + "T00:00:00' and start_date_time < '" +
            endDay.toISOString().slice(0, 19) + "' and (event_type in (" + allowedTypes +
            ") or (event_type in ('Special Event','Street Event') and (" + nameChecks + ")))",
        $order: "start_date_time,event_id",
        $limit: "500"
    });
    return url;
}

function createCityEvent(row) {
    const card = document.createElement("article");
    card.className = "event-card";
    const label = document.createElement("p");
    label.className = "section-label";
    const start = row.start_date_time.slice(0, 10);
    const end = row.end_date_time.slice(0, 10);
    const days = start === end ? [start] : [start, end];
    for (const day of days) {
        const time = document.createElement("time");
        time.dateTime = day;
        time.textContent = eventDateLabel.format(new Date(day + "T00:00:00Z"));
        if (label.firstChild) label.append(" – ");
        label.append(time);
    }
    const title = document.createElement("h3");
    title.textContent = row.event_name;
    const place = document.createElement("p");
    place.className = "event-location";
    const borough = row.event_borough === "Bronx" ? "The Bronx" : row.event_borough;
    place.textContent = borough + (row.event_location ? " · " + row.event_location : "");
    const kind = document.createElement("p");
    kind.className = "event-access";
    kind.textContent = row.event_type;
    const actions = document.createElement("div");
    actions.className = "event-links";
    actions.append(tripEventLink({
        name: row.event_name, start, end, borough,
        location: place.textContent,
        source: "https://nyceventpermits.nyc.gov/cems/findevents",
        permitted: true
    }));
    card.append(label, title, place, kind, actions);
    return card;
}

function renderCityEvents() {
    const today = newYorkDay(new Date());
    const matching = cityEvents.filter(row => row.end_date_time.slice(0, 10) >= today &&
        (!boroughFilter.value || row.event_borough === boroughFilter.value));
    liveCalendar.replaceChildren(...matching.slice(0, shownEvents).map(createCityEvent));
    moreEvents.hidden = matching.length <= shownEvents;
    const checked = checkedAt ? " Checked " + checkedTimeLabel.format(checkedAt) + " ET." : "";
    const total = matching.length ? "Showing " + Math.min(shownEvents, matching.length) + " of " +
        matching.length + " city listings." : "No upcoming city listings match this view.";
    liveStatus.textContent = calendarFailed
        ? "The city feed is temporarily unavailable. " +
            (checkedAt ? "Showing results from the last successful check." + checked : "See featured events below.")
        : total + checked;
}

async function loadCityEvents() {
    if (calendarLoading) return;
    calendarLoading = true;
    refreshEvents.disabled = true;
    liveStatus.textContent = "Checking the city calendar…";
    const today = newYorkDay(new Date());
    markPastFeaturedEvents(today);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    try {
        const response = await fetch(eventFeedUrl(today), {signal: controller.signal, cache: "no-cache"});
        if (!response.ok) throw new Error("City event feed unavailable");
        const rows = await response.json();
        if (!Array.isArray(rows)) throw new Error("Unexpected city event data");
        const seen = new Set();
        cityEvents = rows.filter(row => {
            if (!row?.event_name || !row.event_borough || !row.event_type ||
                !/^\d{4}-\d{2}-\d{2}T/.test(row.start_date_time) ||
                !/^\d{4}-\d{2}-\d{2}T/.test(row.end_date_time)) return false;
            const key = [row.event_name, row.event_borough, row.start_date_time, row.end_date_time].join("|");
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
        checkedAt = new Date();
        calendarFailed = false;
    } catch {
        calendarFailed = true;
    } finally {
        clearTimeout(timeout);
        calendarLoading = false;
        refreshEvents.disabled = false;
        renderCityEvents();
    }
}

document.getElementById("live-event-controls").hidden = false;
addFeaturedTripLinks(newYorkDay(new Date()));
boroughFilter.addEventListener("change", () => {
    shownEvents = calendarPageSize;
    renderCityEvents();
});
refreshEvents.addEventListener("click", loadCityEvents);
moreEvents.addEventListener("click", () => {
    const firstNew = shownEvents;
    shownEvents += calendarPageSize;
    renderCityEvents();
    const title = liveCalendar.children[firstNew]?.querySelector("h3");
    if (title) {
        title.tabIndex = -1;
        title.focus();
    }
});
setInterval(() => {
    if (!document.hidden) loadCityEvents();
}, calendarRefreshInterval);
document.addEventListener("visibilitychange", () => {
    if (!document.hidden && (!checkedAt || Date.now() - checkedAt.getTime() >= calendarRefreshInterval)) {
        loadCityEvents();
    }
});
loadCityEvents();
