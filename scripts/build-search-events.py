"""Regenerate the local search index after editing curated events.html cards."""
from html.parser import HTMLParser
from pathlib import Path
import json, re
root = Path(__file__).resolve().parent.parent
class Cards(HTMLParser):
    def __init__(self):
        super().__init__(); self.cards=[]; self.card=None; self.tag=None
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag == 'article' and 'event-card' in a.get('class','').split():
            self.card={'borough':a.get('data-event-boroughs','').replace('|', ', '), 'name':'', 'location':'', 'date':'', 'end':a.get('data-event-end','')}
        if not self.card: return
        if tag == 'h3': self.tag='name'
        elif tag == 'p' and 'event-location' in a.get('class','').split(): self.tag='location'
        elif tag == 'time' and not self.card['date']: self.card['date']=a.get('datetime','')
    def handle_data(self, data):
        if self.card and self.tag: self.card[self.tag] += data.strip()
    def handle_endtag(self, tag):
        if tag in ('h3','p'): self.tag=None
        if tag == 'article' and self.card:
            self.card['id']=re.sub(r'[^a-z0-9]+','-',self.card['name'].lower()).strip('-')
            self.cards.append(self.card); self.card=None
p=Cards(); p.feed((root/'events.html').read_text())
(root/'search-events.js').write_text('// Generated from curated events.html cards.\nwindow.BTMSearchEvents = '+json.dumps(p.cards, ensure_ascii=False, indent=2)+';\n')
