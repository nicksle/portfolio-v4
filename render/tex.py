from PIL import Image,ImageDraw,ImageFont
import glob
mono=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Mono' in f and 'Bold' in f][:1]; f=lambda s:ImageFont.truetype(mono[0],s)
T=[('PATIO 4',['2 CRISPY HALLOUMI','1 BURRATA','1 OLIVE MEDLEY','2 STUFFED DATES'],'11:18a'),('MAIN 1',['1 FRENCH FRIES','2 RAINBOW CARROTS','1 BRUSSELS SPROUTS'],'11:21a'),('BAR 2',['1 ALMOND CROISSANT','1 APRICOT DANISH'],'11:09a')]
for i,(a,b,c) in enumerate(T):
    im=Image.new('RGB',(608,1120),'#f7f4ec'); d=ImageDraw.Draw(im); d.text((44,60),a,font=f(78),fill='#1b1b1d'); d.text((44,160),c,font=f(38),fill='#55555a'); d.line((44,230,564,230),fill='#1b1b1d',width=4)
    for k,l in enumerate(b): d.text((44,270+k*84),l,font=f(44),fill='#1b1b1d')
    im.save(f'/home/claude/render/tex/ticket{i}.png')
