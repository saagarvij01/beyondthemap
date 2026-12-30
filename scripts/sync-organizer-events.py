"""Refresh curated event schedules and their local search entries."""
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from html import escape, unescape
import json
from pathlib import Path
import re
import runpy
from urllib.parse import urlsplit
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parent.parent
MONTHS = ("January February March April May June July August September October November December").split()
MONTH = r"(?:" + "|".join(MONTHS + [month[:3] for month in MONTHS]) + r")\b"
YEAR = r"20\d{2}"
SEPARATOR = r"(?:through|to|[-–—])"
DATE_RANGE = re.compile(
    r"\b(" + MONTH + r") (\d{1,2})(?:,? (" + YEAR + r"))?\s*" + SEPARATOR +
    r"\s*(" + MONTH + r") (\d{1,2}),? (" + YEAR + r")\b", re.I
)
SAME_MONTH_RANGE = re.compile(
    r"\b(" + MONTH + r") (\d{1,2})\s*" + SEPARATOR + r"\s*(\d{1,2}),? (" + YEAR + r")\b", re.I
)
DAY_FIRST_RANGE = re.compile(
    r"\b(\d{1,2})\s*" + SEPARATOR + r"\s*(\d{1,2}) (" + MONTH + r") (" + YEAR + r")\b", re.I
)
SINGLE_DAY = re.compile(r"\b(" + MONTH + r") (\d{1,2}),? (" + YEAR + r")\b", re.I)
CARD = re.compile(r'^[ ]*<article id="event-([^"]+)"[^>]*>.*?</article>\r?\n', re.M | re.S)
FRIEZE_PROGRAMME = "https://www.frieze.com/fairs/frieze-new-york/f-invite/programme/in-the-city"


def plain_text(markup):
    return " ".join(unescape(re.sub(r"<[^>]+>", " ", markup)).split())


def element(markup, pattern):
    match = re.search(pattern, markup, re.I | re.S)
    if not match:
        raise ValueError("Could not find the schedule on the organizer page")
    return plain_text(match.group(1))


def calendar_day(month, day, year):
    number = next(i for i, name in enumerate(MONTHS, 1) if name.lower().startswith(month.lower()))
    return date(int(year), number, int(day))


def date_range(text):
    match = DATE_RANGE.search(text)
    if match:
        first_month, first_day, first_year, last_month, last_day, last_year = match.groups()
        start = calendar_day(first_month, first_day, first_year or last_year)
        end = calendar_day(last_month, last_day, last_year)
        if not first_year and start.month > end.month:
            start = start.replace(year=start.year - 1)
        return start, end
    match = SAME_MONTH_RANGE.search(text)
    if match:
        month, start, end, year = match.groups()
        return calendar_day(month, start, year), calendar_day(month, end, year)
    match = DAY_FIRST_RANGE.search(text)
    if match:
        start, end, month, year = match.groups()
        return calendar_day(month, start, year), calendar_day(month, end, year)
    match = SINGLE_DAY.search(text)
    if match:
        day = calendar_day(*match.groups())
        return day, day
    raise ValueError("Could not read a full event date")


def event_objects(value):
    if isinstance(value, list):
        for item in value:
            yield from event_objects(item)
    elif isinstance(value, dict):
        types = value.get("@type", [])
        if types == "Event" or isinstance(types, list) and "Event" in types:
            yield value
        yield from event_objects(value.get("@graph"))


def museum_schedule(markup, source):
    for block in re.findall(r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', markup, re.I | re.S):
        try:
            objects = json.loads(block)
        except ValueError:
            continue
        for event in event_objects(objects):
            if event.get("url", "").rstrip("/") != source.rstrip("/"):
                continue
            status = event.get("eventStatus", "").rsplit("/", 1)[-1]
            if status in ("EventCancelled", "EventPostponed"):
                return None, None, status, None
            start = event["startDate"]
            end = event.get("endDate") or start
            times = []
            for stamp in (start, end):
                if len(stamp) >= 16:
                    time = datetime.strptime(stamp[11:16], "%H:%M")
                    times.append(time.strftime("%I:%M %p").lstrip("0"))
            access = "–".join(dict.fromkeys(times))
            offer = event.get("offers")
            if isinstance(offer, dict) and offer.get("priceCurrency") == "USD":
                price = re.fullmatch(r"(\d+(?:\.\d{2})?)(?:\s*[-–]\s*(\d+(?:\.\d{2})?))?", str(offer.get("price")))
                if price:
                    prices = [amount for amount in price.groups() if amount is not None]
                    cost = "Free admission" if prices == ["0"] or prices == ["0.00"] else "–".join("$" + amount for amount in prices)
                    access = " · ".join(filter(None, [access, cost]))
            return date.fromisoformat(start[:10]), date.fromisoformat(end[:10]), "", access or "Check organizer for hours and prices"
    raise ValueError("Could not match the museum’s structured event data to this page")


def page_schedule(event_id, markup, source):
    if urlsplit(source).hostname == "www.statenislandmuseum.org":
        return museum_schedule(markup, source)
    if event_id in ("holiday-train-show", "the-orchid-show"):
        schedule = element(markup, r'<div\b[^>]*class="[^"]*\bevent-details\b[^"]*"[^>]*>\s*<p\b[^>]*>(.*?)</p>')
    elif event_id == "winter-jazzfest-brooklyn-marathon":
        schedule = element(markup, r"<h1\b[^>]*>((?:(?!</?h1\b).)*Brooklyn\s+marathon.*?)</h1>")
    elif event_id == "td-five-boro-bike-tour":
        schedule = element(markup, r'<span\b[^>]*class="[^"]*\bhero-subheading\b[^"]*"[^>]*>(.*?)</span>')
    elif event_id == "frieze-new-york":
        article = re.search(r"<(?:main|article)\b[^>]*>(.*?)</(?:main|article)>", markup, re.I | re.S)
        body = plain_text(article.group(1) if article else markup)
        for heading in re.finditer(r"Frieze New York\s+(?:returns to The Shed from\s+)?", body, re.I):
            published = body[heading.end():heading.end() + 80]
            if any(pattern.match(published) for pattern in (DATE_RANGE, SAME_MONTH_RANGE, DAY_FIRST_RANGE)):
                start, end = date_range(published)
                return start, end, "", None
        raise ValueError("Could not find Frieze New York’s published dates")
    elif event_id == "queens-night-market":
        schedule = element(markup, r'<div\b[^>]*class="[^"]*\bnext-market\b[^"]*"[^>]*>(.*?)</div>')
        if not SINGLE_DAY.search(schedule) and not DATE_RANGE.search(schedule) and not SAME_MONTH_RANGE.search(schedule):
            month = re.search(r"\b(" + MONTH + r")\s+(?:['’](\d{2})|(" + YEAR + r"))\b", schedule, re.I)
            if month:
                name, short_year, year = month.groups()
                return None, None, "", "Expected {} {} · exact dates pending".format(name.title(), year or "20" + short_year)
            if re.search(r"coming soon|to be announced|check back|see you", schedule, re.I):
                return None, None, "", "Seasonal · confirm dates with the organizer"
            raise ValueError("Could not read the next night market announcement")
    else:
        raise ValueError("No schedule reader is configured for this event")
    start, end = date_range(schedule)
    return start, end, "", None


def download(source):
    request = Request(source, headers={"User-Agent": "BeyondTheMap-EventCalendar/1.0"})
    with urlopen(request, timeout=20) as response:
        if urlsplit(response.geturl()).hostname != urlsplit(source).hostname:
            raise ValueError("Unexpected redirect to a different host")
        return response.read(3_000_000).decode(response.headers.get_content_charset() or "utf-8", errors="replace")


def read_schedule(event_id, card):
    match = re.search(r'<a\b[^>]*href="(https://[^"]+)"[^>]*>Official event details', card)
    if not match:
        raise ValueError("Could not find the official organizer link")
    source = unescape(match[1])
    sources = [source, FRIEZE_PROGRAMME] if event_id == "frieze-new-york" else [source]
    for url in sources:
        try:
            return page_schedule(event_id, download(url), url)
        except (OSError, ValueError, KeyError, TypeError) as error:
            last_error = error
    raise last_error


def time_tag(day):
    label = "{:%b} {}, {}".format(day, day.day, day.year)
    return '<time datetime="{}">{}</time>'.format(day.isoformat(), label)


def update_card(event_id, card, schedule):
    start, end, status, detail = schedule
    opening, rest = card.split(">", 1)
    opening = re.sub(r' data-event-status="[^"]+" hidden', "", opening)
    if status:
        return opening + ' data-event-status="{}" hidden>'.format(status) + rest
    opening = re.sub(r' data-event-end="[^"]+"', "", opening)
    if start:
        if end < start:
            raise ValueError("Organizer end date precedes the start date")
        opening += ' data-event-end="{}"'.format(end.isoformat())
        label = time_tag(start) if start == end else "{} – {}".format(time_tag(start), time_tag(end))
    else:
        label = escape(detail)
    rest = re.sub(r'(<p class="section-label">).*?(</p>)', lambda m: m[1] + label + m[2], rest, count=1)
    if detail and event_id != "queens-night-market":
        rest = re.sub(r'(<p class="event-access">).*?(</p>)', lambda m: m[1] + escape(detail) + m[2], rest, count=1)
    return opening + ">" + rest


def refresh_card(match):
    event_id, original = match[1], match[0]
    try:
        updated = update_card(event_id, original, read_schedule(event_id, original))
    except (OSError, ValueError, KeyError, TypeError) as error:
        print("::warning::{}: {}; retaining the last saved listing".format(event_id, error))
        return original, False
    print("Checked {}".format(event_id))
    return updated, True


def sync():
    path = ROOT / "events.html"
    page = path.read_text(encoding="utf-8")
    matches = list(CARD.finditer(page))
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(refresh_card, matches))
    if not any(success for _, success in results):
        raise SystemExit("No organizer schedules could be refreshed")
    for match, (card, _) in reversed(list(zip(matches, results))):
        page = page[:match.start()] + card + page[match.end():]
    market = next((match[0] for match in CARD.finditer(page) if match[1] == "queens-night-market"), None)
    if market:
        grid = "dated-event-grid" if ' data-event-end="' in market else "seasonal-event-grid"
        marker = '<div class="event-grid" id="{}">\n'.format(grid)
        if market not in page.split(marker, 1)[1].split("</section>", 1)[0]:
            page = page.replace(market, "", 1).replace(marker, marker + market, 1)
    build_index = runpy.run_path(str(ROOT / "scripts" / "build-search-events.py"))["build_index"]
    index = build_index(page)
    path.write_text(page, encoding="utf-8")
    (ROOT / "search-events.js").write_text(index, encoding="utf-8")


if __name__ == "__main__":
    sync()
