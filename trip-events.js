const tripEventClock = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit"
});
const tripEventBoroughs = ["Manhattan", "Brooklyn", "Queens", "The Bronx", "Staten Island"];
const tripEventDateLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric"
});
const millisecondsPerDay = 24 * 60 * 60 * 1000;
// Organizer hosts used by the dated event cards in events.html. Update this
// list when adding a new organizer so shared links cannot impersonate one.
const tripOrganizerHosts = new Set([
    "www.nybg.org", "www.winterjazzfest.com", "www.statenislandmuseum.org",
    "www.bike.nyc", "www.frieze.com"
]);

function newYorkDay(date) {
    const parts = Object.fromEntries(tripEventClock.formatToParts(date).map(({type, value}) => [type, value]));
    return [parts.year, parts.month, parts.day].join("-");
}

function tripDateValue(day) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return NaN;
    const value = new Date(day + "T00:00:00Z");
    return !Number.isNaN(+value) && value.toISOString().slice(0, 10) === day ? +value : NaN;
}

function readTripEvent(search, today = newYorkDay(new Date())) {
    try {
        const raw = new URLSearchParams(search).get("event");
        if (!raw || raw.length > 4096) return null;
        const event = JSON.parse(raw);
        if (!event || typeof event.name !== "string" || !event.name.trim() ||
            !Number.isFinite(tripDateValue(event.start)) || !Number.isFinite(tripDateValue(event.end)) ||
            event.end < event.start || event.end < today || event.permitted === true) return null;
        const source = new URL(event.source);
        if (source.protocol !== "https:" || source.username || source.password ||
            source.port || !tripOrganizerHosts.has(source.hostname)) return null;
        const start = event.start < today ? today : event.start;
        const selectedDate = Number.isFinite(tripDateValue(event.selectedDate)) &&
            event.selectedDate >= start && event.selectedDate <= event.end ? event.selectedDate : "";
        return {
            name: event.name.trim().slice(0, 160),
            start,
            end: event.end,
            selectedDate,
            location: typeof event.location === "string" ? event.location.slice(0, 420) : "",
            borough: tripEventBoroughs.includes(event.borough) ? event.borough : "",
            anchorId: typeof event.anchorId === "string" ? event.anchorId.slice(0, 80) : "",
            source: source.href,
            permitted: event.permitted === true
        };
    } catch {
        return null;
    }
}

function tripEventLink(event) {
    const link = document.createElement("a");
    const query = new URLSearchParams({event: JSON.stringify(event)});
    link.href = "planner.html?" + query.toString() + "#planner-form";
    link.className = "learn-more event-trip-link";
    link.textContent = "Add to my trip";
    link.setAttribute("aria-label", "Add " + event.name + " to my trip");
    return link;
}
