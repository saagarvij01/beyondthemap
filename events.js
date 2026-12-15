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
const feedUpdatedLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
});
let cityEvents = [];
let shownEvents = calendarPageSize;
let feedUpdatedAt;
let feedCheckedAt;
let calendarLoading = false;
let calendarFailed = false;

function eventFeedUrl(today, borough) {
    const endDay = new Date(today + "T00:00:00Z");
    endDay.setUTCDate(endDay.getUTCDate() + 30);
    const allowedTypes = publicEventTypes.map(type => "'" + type + "'").join(",");
    const nameChecks = featuredEventWords.map(word => "lower(event_name) like '%" + word + "%'").join(" or ");
    const url = new URL(eventsFeed);
    const boroughClause = borough ? " and event_borough = '" + borough.replace(/'/g, "''") + "'" : "";
    url.search = new URLSearchParams({
        $select: "event_id,event_name,event_type,event_borough,event_location,start_date_time,end_date_time",
        $where: "end_date_time >= '" + today + "T00:00:00' and start_date_time < '" +
            endDay.toISOString().slice(0, 19) + "'" + boroughClause + " and (event_type in (" + allowedTypes +
            ") or (event_type in ('Special Event','Street Event') and (" + nameChecks + ")))",
        $order: "start_date_time,event_id",
        $limit: "5000"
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
    const permitLink = document.createElement("a");
    permitLink.className = "learn-more";
    permitLink.href = "https://nyceventpermits.nyc.gov/cems/findevents";
    permitLink.textContent = "Search city permits →";
    actions.append(permitLink);
    const caution = document.createElement("p");
    caution.className = "event-access";
    caution.textContent = "Permit window may include setup and breakdown. Confirm public dates with the organizer.";
    card.append(label, title, place, kind, caution, actions);
    return card;
}

function renderCityEvents() {
    const today = newYorkDay(new Date());
    const matching = cityEvents.filter(row => row.end_date_time.slice(0, 10) >= today &&
        (!boroughFilter.value || row.event_borough === boroughFilter.value));
    liveCalendar.replaceChildren(...matching.slice(0, shownEvents).map(createCityEvent));
    moreEvents.hidden = matching.length <= shownEvents;
    moreEvents.textContent = boroughFilter.value ? `Show all ${matching.length} permit groups in ${boroughFilter.options[boroughFilter.selectedIndex].text}` : "Show more permit groups";
    const updated = feedUpdatedAt ? " City data updated " + feedUpdatedLabel.format(feedUpdatedAt) + " ET." : "";
    const checked = feedCheckedAt ? " Checked " + feedUpdatedLabel.format(feedCheckedAt) + " ET." : "";
    const total = matching.length ? "Showing " + Math.min(shownEvents, matching.length) + " of " +
        matching.length + " permit groups." : "No upcoming permit groups match this view.";
    liveStatus.textContent = calendarFailed
        ? "The city feed is temporarily unavailable. " +
            (feedCheckedAt ? "Showing results from the last successful check." + checked + updated : "Featured events remain available above.")
        : total + checked + updated;
}

async function loadCityEvents() {
    if (calendarLoading) return;
    calendarLoading = true;
    refreshEvents.disabled = true;
    liveStatus.textContent = "Updating the city permit feed…";
    const today = newYorkDay(new Date());
    markPastFeaturedEvents(today);
    filterFeaturedEvents();
    const requestedBorough = boroughFilter.value;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    try {
        const response = await fetch(eventFeedUrl(today, requestedBorough), {signal: controller.signal, cache: "no-cache"});
        if (!response.ok) throw new Error("City event feed unavailable");
        const rows = await response.json();
        if (!Array.isArray(rows)) throw new Error("Unexpected city event data");
        const grouped = new Map();
        rows.forEach(row => {
            if (!row?.event_name || !row.event_borough || !row.event_type ||
                !/^\d{4}-\d{2}-\d{2}T/.test(row.start_date_time) ||
                !/^\d{4}-\d{2}-\d{2}T/.test(row.end_date_time)) return;
            const key = [row.event_name.trim().toLowerCase(), row.event_borough, (row.event_location || "").trim().toLowerCase()].join("|");
            const existing = grouped.get(key);
            if (!existing) grouped.set(key, {...row});
            else {
                if (row.start_date_time < existing.start_date_time) existing.start_date_time = row.start_date_time;
                if (row.end_date_time > existing.end_date_time) existing.end_date_time = row.end_date_time;
            }
        });
        cityEvents = [...grouped.values()].sort((a, b) => a.start_date_time.localeCompare(b.start_date_time));
        const modified = new Date(response.headers.get("Last-Modified") || "");
        feedUpdatedAt = Number.isNaN(modified.getTime()) ? null : modified;
        feedCheckedAt = new Date();
        calendarFailed = false;
    } catch {
        calendarFailed = true;
    } finally {
        clearTimeout(timeout);
        calendarLoading = false;
        refreshEvents.disabled = false;
        if (requestedBorough !== boroughFilter.value) loadCityEvents();
        else renderCityEvents();
    }
}

function filterFeaturedEvents() {
    const selected = boroughFilter.value === "Bronx" ? "The Bronx" : boroughFilter.value;
    const cards = [...document.querySelectorAll("#featured-events-title ~ .event-grid .event-card")];
    const dateView=document.getElementById('featured-date-view').value;
    const chosen=document.getElementById('featured-date').value;
    const today=newYorkDay(new Date());
    const parts=today.split('-').map(Number);
    const weekday=new Date(Date.UTC(parts[0],parts[1]-1,parts[2])).getUTCDay();
    const saturdayOffset=weekday===0 ? -1 : (6-weekday+7)%7;
    const saturday=new Date(Date.UTC(parts[0],parts[1]-1,parts[2]+saturdayOffset));
    const weekendStart=saturday.toISOString().slice(0,10);
    const sunday=new Date(saturday.getTime()+86400000).toISOString().slice(0,10);
    let visible = 0;
    cards.forEach(card => {
        const location = card.querySelector(".event-location")?.textContent || "";
        const times=[...card.querySelectorAll('time[datetime]')];
        const start=times[0]?.dateTime?.slice(0,10)||'';
        const end=card.dataset.eventEnd||start;
        const matchesDate=dateView==='today' ? start<=today&&end>=today
            : dateView==='weekend' ? start<=sunday&&end>=weekendStart
            : dateView==='date' ? !!chosen&&start<=chosen&&end>=chosen
            : !start || end>=today;
        card.hidden = !matchesDate || (!!selected && !location.includes(selected) && !location.includes("all five boroughs"));
        if (!card.hidden) visible += 1;
    });
    document.getElementById("featured-event-count").textContent = `${visible} featured ${visible === 1 ? "event" : "events"}${selected ? ` for ${selected}` : " across the city"}`;
    document.getElementById("featured-event-empty").hidden = visible > 0;
}

document.getElementById("live-event-controls").hidden = false;
addFeaturedTripLinks(newYorkDay(new Date()));
filterFeaturedEvents();
boroughFilter.addEventListener("change", () => {
    shownEvents = calendarPageSize;
    filterFeaturedEvents();
    loadCityEvents();
});
const dateViewControl=document.getElementById('featured-date-view');
const chosenDateControl=document.getElementById('featured-date');
dateViewControl.addEventListener('change',()=>{chosenDateControl.disabled=dateViewControl.value!=='date';filterFeaturedEvents();});
chosenDateControl.addEventListener('change',filterFeaturedEvents);
refreshEvents.addEventListener("click", loadCityEvents);
moreEvents.addEventListener("click", () => {
    const firstNew = shownEvents;
    shownEvents = boroughFilter.value ? cityEvents.length : shownEvents + calendarPageSize;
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
    if (!document.hidden && (!feedCheckedAt || Date.now() - feedCheckedAt.getTime() >= calendarRefreshInterval)) {
        loadCityEvents();
    }
});
loadCityEvents();
