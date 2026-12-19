"""Extract readable spoken text from local subtitle files. Python 3, standard library."""
import argparse
import html
import re
import sys
from pathlib import Path

def decode(data):
    encs = ['utf-16'] if data.startswith((b'\xff\xfe', b'\xfe\xff')) else ['utf-8-sig', 'gb18030']
    for enc in encs:
        try:
            return data.decode(enc)
        except UnicodeError:
            continue
    raise ValueError('无法识别编码，请先转为 UTF-8')

def cues(raw, typ):
    if typ in ('ass', 'ssa'):
        fields = None
        section = ''
        for line in raw.splitlines():
            line = line.strip()
            if line.startswith('['):
                section = line.lower()
            if section and section != '[events]':
                continue
            tag, sep, val = line.partition(':')
            if not sep:
                continue
            if tag.lower() == 'format':
                fields = [s.lower().strip() for s in val.split(',')]
            elif tag.lower() == 'dialogue':
                idx = fields.index('text') if fields and 'text' in fields else 9
                parts = val.split(',', idx)
                if len(parts) > idx:
                    yield re.sub(r'\{[^}]*\}', '',parts[idx]).replace(r'\N',' ').replace(r'\n',' ').replace(r'\h',' ')
        return
    clock = r'(?:\d+:)?\d{1,2}:\d{2}(?:[.,]\d+)?'
    timing = re.compile(r'^\s*'+clock+r'\s*-->\s*'+clock)
    lines = raw.splitlines()
    if typ not in ('srt','vtt') and not any(timing.match(x) for x in lines):
        yield from lines
        return
    buffer = []
    active = False
    for i,line in enumerate(lines + ['']):
        if timing.match(line) or not line.strip():
            if buffer:
                yield ' '.join(buffer)
                buffer = []
            active = bool(timing.match(line))
        elif active:
            if buffer and line.strip().isdigit() and i+1<len(lines) and timing.match(lines[i+1]):
                continue
            buffer.append(line.strip())

def extract(raw, typ):
    last = ''
    for cue in cues(raw,typ):
        line = html.unescape(re.sub(r'<(?:/?[a-zA-Z][^>]*|[0-9.:]+)>','',cue))
        line = ' '.join(line.split())
        if not line or line == last:
            continue
        if typ in ('srt', 'vtt') and len(last) >= 6 and line.startswith(last):
            yield line[len(last):].strip()
        else:
            yield line
        last = line

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input',type=Path)
    args=parser.parse_args()
    try:
        raw=decode(args.input.read_bytes())
        out='\n'.join(extract(raw,args.input.suffix.lower().strip('.')))
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    if not out.strip():
        parser.error('未提取到正文，请检查原始文件或字幕时间格式')
    sys.stdout.buffer.write((out+'\n').encode('utf-8'))
