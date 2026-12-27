"""Convert fixed building inscriptions into triangles. No fonts are embedded.

For an open build use --public --font-dir /path/to/downloaded/fonts.
The source URLs and font versions are noted in sources/inscriptions.md.
"""
import argparse
from functools import lru_cache
import json
import os
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
import mapbox_earcut as ear
import numpy as np
import shapely as sh

LABELS = [
    ('成都东软学院','brush',.12), ('精勤博学  学以致用','brush',.075),
    ('Neusoft','latin',.002), ('华天图书馆','brush',.07), ('華天圖書館','brush',.07),
    ('A1','latin',.04), ('A2','latin',.04), ('A7','latin',.053), ('C5','latin',.018),
    ('东软健康园','sans',.046), ('Neusoft Healthcare Park','latin',.012), ('15','latin',-.01),
] + [(text,'latin',.037) for text in ('F7','F8','F10','F16','F18')]
OPEN = {'brush':'MaShanZheng-Regular.ttf','traditional':'LXGWWenKaiTC-Bold.ttf','latin':'NotoSansSC[wght].ttf','sans':'NotoSansSC[wght].ttf'}
LOCAL = {'brush':'simkai.ttf','latin':'arialbd.ttf','sans':'simhei.ttf'}


class Pen(BasePen):
    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.paths = []

    def _moveTo(self, p):
        self.paths.append([p])

    def _lineTo(self, p):
        self.paths[-1].append(p)

    def _closePath(self):
        pass

    def _curveToOne(self, a, b, c):
        d = np.asarray(self._getCurrentPoint())
        for t in np.arange(1,5)*.25:
            s = 1-t
            self._lineTo(d*s**3+np.array(a)*3*s*s*t+np.array(b)*3*t*t*s+np.array(c)*t**3)

    def _qCurveToOne(self, a, b):
        d = np.asarray(self._getCurrentPoint())
        for t in np.arange(1,4)/3:
            self._lineTo(d*(1-t)**2+2*np.asarray(a)*t*(1-t)+np.asarray(b)*t*t)


def fill(paths, public):
    """Honor the winding of overlapping brush strokes and letter counters."""
    polygons = [sh.Polygon(path).buffer(0) for path in paths]
    if not public:
        return sh.symmetric_difference_all(polygons).simplify(.0024)
    # Intersecting contours in a variable font may have equal winding.
    # Union these strokes and preserve the holes with opposite winding.
    signs = [1 if sh.is_ccw(sh.LinearRing(path)) else -1 for path in paths]
    edges = sh.union_all([p.boundary for p in polygons])
    parts = sh.get_parts(sh.polygonize(sh.get_parts(edges)))
    solid = []
    for cell in parts:
        pt = cell.representative_point()
        if sum(s for s,p in zip(signs,polygons) if p.contains(pt)):
            solid.append(cell)
    return sh.union_all(solid).simplify(.002)


@lru_cache(None)
def load_font(path, weight):
    font = TTFont(path)
    glyphs = font.getGlyphSet(location={'wght':weight} if weight else None)
    return glyphs, font.getBestCmap(), font['head'].unitsPerEm


def inscription(text, family, gap, font_dir, public):
    if public and text == '華天圖書館':
        family = 'traditional'
    path = font_dir / (OPEN if public else LOCAL)[family]
    glyphs, cmap, em = load_font(path, 700 if public and family in ('sans','latin') else None)
    cur = 0
    triangles, outlines = [], []
    for char in text:
        if ord(char) not in cmap:
            raise ValueError('Missing glyph for '+char)
        glyph = glyphs[cmap[ord(char)]]
        pen = Pen(glyphs)
        glyph.draw(pen)
        paths = [[(x/em+cur,y/em) for x,y in path] for path in pen.paths if len(path)>=3]
        cur += glyph.width/em+gap
        if not paths:
            continue
        for pol in sh.get_parts(fill(paths,public)):
            if pol.is_empty or pol.geom_type!='Polygon':
                continue
            rings = [list(r.coords)[:-1] for r in [pol.exterior,*pol.interiors]]
            pts = np.vstack(rings)
            inds = ear.triangulate_float64(pts,np.cumsum(list(map(len,rings)),dtype='uint32'))
            triangles.extend(pts[inds].reshape((-1,3,2)).round(5).tolist())
            if text.startswith('F') or text in ('Neusoft','C5','东软健康园','Neusoft Healthcare Park','華天圖書館'):
                outlines.extend(rings)
    if not triangles:
        raise ValueError('No triangles for '+text)
    return dict(width=round(cur-gap,5),tris=triangles,edges=outlines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--public',action='store_true',help='Use Ma Shan Zheng, LXGW WenKai TC and Noto Sans SC')
    parser.add_argument('--font-dir',type=Path,default=os.getenv('NSU_FONT_DIR'))
    parser.add_argument('--output',type=Path)
    args = parser.parse_args()
    font_dir = args.font_dir or Path(os.getenv('WINDIR','.'))/'Fonts'
    missing = sorted({f for f in (OPEN if args.public else LOCAL).values() if not (font_dir/f).is_file()})
    if missing:
        parser.error('Set --font-dir to the directory containing '+', '.join(missing))
    dest = args.output or Path('sources')/('inscriptions.json' if args.public else 'signs.json')
    data = {text:inscription(text,name,gap,font_dir,args.public) for text,name,gap in LABELS}
    dest.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8')


if __name__ == '__main__':
    main()
