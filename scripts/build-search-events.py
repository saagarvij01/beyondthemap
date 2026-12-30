"""Regenerate the local search index after editing curated events.html cards."""
from html.parser import HTMLParser
from pathlib import Path
import json
root = Path(__file__).resolve().parent.parent
class Cards(HTMLParser):
    def __init__(self):
        super().__init__(); self.cards=[]; self.card=None; self.tag=None
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag == 'article' and 'event-card' in a.get('class','').split() and not a.get('data-event-status'):
            self.card={'borough':a.get('data-event-boroughs','').replace('|', ', '), 'name':'', 'location':'', 'date':'',
                       'end':a.get('data-event-end',''), 'id':a['id'][len('event-'):]}
        if not self.card: return
        if tag == 'h3': self.tag='name'
        elif tag == 'p' and 'event-location' in a.get('class','').split(): self.tag='location'
        elif tag == 'time' and not self.card['date']: self.card['date']=a.get('datetime','')
    def handle_data(self, data):
        if self.card and self.tag: self.card[self.tag] += data.strip()
    def handle_endtag(self, tag):
        if tag in ('h3','p'): self.tag=None
        if tag == 'article' and self.card:
            self.cards.append(self.card); self.card=None

def build_index(page):
    parser = Cards()
    parser.feed(page)
    return '// Generated from curated events.html cards.\nwindow.BTMSearchEvents = '+json.dumps(parser.cards, ensure_ascii=False, indent=2)+';\n'

if __name__ == '__main__':
    (root/'search-events.js').write_text(build_index((root/'events.html').read_text(encoding='utf-8')), encoding='utf-8')
