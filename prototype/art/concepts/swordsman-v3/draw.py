"""Author the swordsman on a native 32px grid; enlarge only the preview."""
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
PALETTE = {
    'edge': '#39303f', 'steel_dark': '#626779', 'steel': '#98a6ad',
    'steel_light': '#d6d9c7', 'ivory': '#fff0c8', 'skin_dark': '#b87444',
    'skin': '#e5ad6c', 'skin_light': '#ffd395', 'hair': '#704631',
    'blue_dark': '#354966', 'blue': '#507da0', 'blue_light': '#82b1bd',
    'leather_dark': '#624338', 'leather': '#96613e', 'leather_light': '#c38c56',
    'gold_dark': '#aa773f', 'gold': '#e2b85f',
}
im = Image.new('RGBA', (32, 32))
d = ImageDraw.Draw(im)
def poly(points, color): d.polygon(points, fill=PALETTE[color])
def box(bounds, color): d.rectangle(bounds, fill=PALETTE[color])

# Sword behind the fist: broad, straight, with a stable one-pixel edge.
poly([(26,7),(28,9),(28,18),(25,20),(24,18),(25,9)], 'edge')
poly([(26,9),(27,10),(27,18),(25,19),(25,12)], 'steel')
box((26,10,26,17),'ivory')
box((24,20,26,23),'edge')
box((25,20,25,22),'leather')
box((23,18,28,19),'gold_dark')
box((23,18,27,18),'gold')

# Short feet and separated legs; both soles land on the same row.
box((12,24,15,28),'edge'); box((18,24,21,28),'edge')
box((12,25,14,27),'steel_dark'); box((18,25,20,27),'steel')
poly([(11,28),(15,28),(16,29),(16,30),(10,30),(10,29)],'edge')
poly([(18,28),(21,28),(23,29),(23,30),(18,30)],'edge')
box((11,28,14,29),'leather'); box((19,28,21,29),'leather')
box((11,28,13,28),'leather_light'); box((19,28,20,28),'leather_light')

# Compact tunic, shoulder plates and breastplate.
poly([(12,15),(20,15),(23,17),(24,22),(22,25),(11,25),(9,22),(9,18)],'edge')
poly([(12,17),(20,17),(21,23),(20,26),(17,26),(17,24),(14,26),(11,25)],'blue_dark')
box((13,18,19,23),'blue'); box((14,20,16,24),'blue_light')
poly([(12,16),(15,16),(16,18),(14,20),(11,19),(10,18)],'steel_dark')
poly([(11,17),(14,17),(14,18),(12,19),(10,18)],'steel_light')
poly([(19,16),(21,16),(23,18),(22,20),(19,19)],'steel_dark')
poly([(19,17),(21,17),(22,18),(19,18)],'steel_light')
poly([(14,18),(18,18),(19,20),(18,22),(15,22),(13,20)],'steel_dark')
poly([(14,18),(17,18),(18,20),(16,21),(14,20)],'steel')
box((14,18,16,18),'steel_light')
box((12,23,21,24),'leather_dark'); box((13,23,20,23),'leather')
box((16,23,17,24),'gold'); box((17,23,17,23),'leather_dark')
poly([(22,20),(24,20),(25,21),(25,23),(23,24),(21,22)],'edge')
box((23,20,24,22),'skin'); box((23,20,23,21),'skin_light')

# Shield: readable single emblem, continuous stepped perimeter.
poly([(7,17),(11,18),(12,19),(12,24),(10,27),(8,28),(5,25),(4,20),(5,18)],'edge')
poly([(7,18),(10,19),(11,20),(11,24),(9,26),(8,27),(6,24),(5,20)],'steel_light')
poly([(7,19),(10,20),(10,24),(8,26),(7,24),(6,20)],'blue_dark')
poly([(7,19),(9,20),(9,24),(8,25),(7,23),(6,20)],'blue')
box((7,20,7,22),'blue_light')
box((8,21,8,23),'gold'); box((7,22,9,22),'gold')

# Head is deliberately large, with a curved dome and open face.
poly([(13,2),(18,2),(18,3),(20,3),(22,5),(23,8),(23,12),(22,14),(20,16),(13,16),(10,13),(9,9),(10,5)],'edge')
poly([(13,3),(18,3),(21,5),(22,8),(22,10),(11,10),(10,8),(11,5)],'steel_dark')
poly([(13,3),(17,3),(20,5),(21,8),(11,8),(11,6)],'steel')
poly([(13,4),(16,4),(16,5),(13,5),(12,7),(11,7),(11,6)],'steel_light')
box((14,3,16,3),'steel_light')
poly([(17,3),(18,4),(19,7),(18,8),(17,7)],'steel_light')
box((11,8,21,9),'steel_light'); box((12,8,20,8),'ivory')
box((12,9,12,9),'gold_dark'); box((20,9,20,9),'gold_dark')
poly([(13,10),(21,10),(21,13),(19,15),(14,15),(12,13)],'skin_dark')
poly([(13,10),(20,10),(20,13),(18,14),(14,14),(13,13)],'skin')
box((14,10,18,10),'skin_light'); box((14,12,15,12),'skin_light')
# One-pixel eyes separated by a clean nose; no tiny high-res facial marks.
box((14,11,14,11),'edge'); box((19,11,19,11),'edge')
box((17,12,18,12),'skin_dark'); box((17,12,17,12),'skin_light')
box((15,14,18,14),'hair')
# Cheek guards frame the face rather than cutting across the eyes.
poly([(10,9),(12,9),(12,13),(13,14),(12,15),(10,13)],'steel_dark')
box((10,10,10,12),'steel_light'); box((11,13,11,13),'steel')
poly([(22,9),(22,13),(21,15),(20,15),(21,12),(21,10)],'steel_dark')
box((22,10,22,12),'steel')

im.save(HERE / 'idle-right.png')
im.resize((384,384),Image.Resampling.NEAREST).save(HERE / 'preview.png')
