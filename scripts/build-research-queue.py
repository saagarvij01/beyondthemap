"""Group the claim inventory and photo records for human review. No claims are verified here."""
import csv
import json
import os
import re
import subprocess
from collections import defaultdict, deque
from pathlib import Path

root = Path(__file__).resolve().parents[1]
with (root / "docs/audit/claim-review-inventory.csv").open(newline="") as f:
    claims = list(csv.DictReader(f))
js = """
const fs=require('fs'),vm=require('vm'),c=vm.createContext({window:{}});
for(const f of ['place-images.js','photo-credits.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
console.log(JSON.stringify([c.window.NYC_VERIFIED_PLACE_IMAGES,c.window.NYC_PHOTO_CREDITS]));
"""
images, credits = json.loads(subprocess.check_output(
    [os.environ.get("NODE", "node"), "-e", js], cwd=root, text=True))
categories = ["Accessibility", "Transportation", "Admission and reservations",
              "Venue operations", "History and culture", "Photo rights", "General descriptions"]
patterns = [
    r"wheelchair|accessib|step.free|elevator|accessible entrance|uneven terrain",
    r"ferry|subway|\bbus\b|train|transit|station|boarding|route|travel|minutes|\bmin\b",
    r"admission|ticket|reserv|price|cost|free|fare|paid|fee|booking",
    r"hours|open|closed|season|schedule|address|entrance|venue|service|availability",
    r"historic|history|\b18\d\d\b|\b19\d\d\b|culture|hip.hop|world.s fair|colonial|built|founded"
]
def classify(row):
    text = row["Field"] + " " + row["Text to review"]
    return next((categories[i] for i, pattern in enumerate(patterns)
                 if re.search(pattern, text, re.I)), "General descriptions")

groups = defaultdict(list)
for row in claims:
    category = classify(row)
    # Group only within a record and candidate source; a shared homepage is not proof.
    groups[(category, row["Record"], row["Candidate source"])].append(
        row["Field"] + ": " + row["Text to review"])
for ident, image in images.items():
    credit = credits.get(ident, {})
    groups[("Photo rights", "place:"+ident, image.get("source", ""))].append(
        "Subject: "+image.get("title", "")+"; creator: "+credit.get("credit", "Not recorded")+
        "; license: "+credit.get("license", "Not recorded")+" "+credit.get("licenseUrl", ""))

# Prominent archive image: its source and rights are separate from place photos.
groups[("Photo rights", "page:home-hero", "https://commons.wikimedia.org/wiki/File:Staten_Island_Ferry_1905.jpg")].append(
    "Whitehall terminal, circa 1905; Detroit Publishing Co., Library of Congress; public domain. Check file record and caption.")
rows = [{"Category": cat, "Record": record, "Candidate source": source,
         "Items": len(items), "Review text": "\n".join(items),
         "Status": "Needs human verification"}
        for (cat, record, source), items in groups.items()]
# Put visitor-critical route/venue records and the homepage image first.
focus = ["page:home-hero", "place:staten-island-ferry", "place:snug-harbor",
         "place:queens-museum", "place:federal-hall", "place:brooklyn-bridge",
         "place:new-york-botanical-garden", "place:bronx-museum-of-arts",
         "outing:staten-island", "outing:manhattan", "outing:brooklyn",
         "outing:queens", "outing:bronx", "page:boroughs.html"]
def rank(row):
    record = row["Record"]
    return (categories.index(row["Category"]), focus.index(record) if record in focus else len(focus),
            0 if record.startswith("place:") else 1, record, row["Candidate source"])
rows.sort(key=rank)
fields = list(rows[0])
def write(name, data):
    with (root / "docs/audit" / name).open("w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fields, lineterminator="\n")
        writer.writeheader()
        writer.writerows(data)
write("research-queue.csv", rows)
# Interleave the higher risk categories so one kind does not fill the shortlist.
buckets = {cat: deque(r for r in rows if r["Category"] == cat) for cat in categories}
priority = []
while len(priority) < 40 and any(buckets.values()):
    for cat in categories:
        if buckets[cat] and len(priority) < 40:
            priority.append(buckets[cat].popleft())
write("research-priorities.csv", priority)
print(f"{len(claims)} claim units, {len(images)} photo records, {len(rows)} groups, {len(priority)} priorities")
