from pathlib import Path
from xml.sax.saxutils import escape
import re
from PIL import Image
from reportlab.lib.utils import ImageReader
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

root=Path(__file__).resolve().parents[1]
fontdir=Path('/System/Library/Fonts/Supplemental')
for name,file in [('Reader','Georgia.ttf'),('Body','Arial.ttf'),('BodyBold','Arial Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name,str(fontdir/file)))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='BodyBold',italic='Body',boldItalic='BodyBold')
ink='#1c392f';green='#355747';muted='#4d6255';clay='#91492e';line='#c5cdbf'
def col(x):return colors.HexColor(x)
styles={
    'body':ParagraphStyle('body',fontName='Body',fontSize=11.5,leading=17,textColor=col(ink)),
    'small':ParagraphStyle('small',fontName='Body',fontSize=10,leading=14.5,textColor=col(muted)),
    'head':ParagraphStyle('head',fontName='Reader',fontSize=20,leading=25,textColor=col(ink)),
    'title':ParagraphStyle('title',fontName='Reader',fontSize=34,leading=40,textColor=col(ink)),
    'intro':ParagraphStyle('intro',fontName='Body',fontSize=12,leading=18,textColor=col(muted)),
}
def inline(t):
    t=escape(t)
    t=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',r'<link href="\2" color="#2d5d43"><u>\1</u></link>',t)
    return re.sub(r'\*\*(.*?)\*\*',r'<b>\1</b>',t)
def para(t,x,y,w,kind='body'):
    p=Paragraph(inline(t),styles[kind]); _,h=p.wrap(w,1000);p.drawOn(c,x,y-h);return y-h

w,h=A4; left=48; width=w-2*left
c=canvas.Canvas(str(root/'docs/novice.pdf'), pagesize=A4)
c.setTitle('Try Termleaf in five minutes');c.setAuthor('Termleaf');c.setSubject('Student test guide and evidence checks')
pages=(root/'docs/novice.md').read_text().split('\n---\n')
for n,page in enumerate(pages,1):
    c.setFillColor(col('#fffef9'));c.rect(0,0,w,h,fill=1,stroke=0)
    c.drawImage(str(root/'brand/icon-128.png'),left,h-51,23,23,mask='auto')
    c.setFillColor(col(ink));c.setFont('Reader',15);c.drawString(left+33,h-45,'Termleaf')
    c.setFillColor(col(muted));c.setFont('Body',10);c.drawRightString(w-left,h-43,'Student test guide')
    c.setStrokeColor(col(line));c.line(left,h-63,w-left,h-63)
    y=h-83;firstbody=True
    for raw in page.strip().splitlines():
        t=raw.strip()
        if not t:continue
        if t.startswith('# '):
            y=para(t[2:],left,y,width,'title')-15
        elif t.startswith('!['):
            if '05-capture-panel' in t:
                tile_w=(width-14)/2;tile_h=191
                images=[('05-capture-panel.png',(0,255,720,821),'Chrome extension'),('06-emulator-offline.png',(45,1035,1045,1821),'Android emulator')]
                for idx,(filename,box,label) in enumerate(images):
                    x=left+idx*(tile_w+14)
                    im=Image.open(root/'evidence'/filename).convert('RGB').crop(box)
                    c.setFillColor(col(muted));c.setFont('BodyBold',9);c.drawString(x,y-9,label)
                    c.drawImage(ImageReader(im),x,y-16-tile_h,tile_w,tile_h)
                    c.setStrokeColor(col(line));c.rect(x,y-16-tile_h,tile_w,tile_h,stroke=1,fill=0)
                y-=tile_h+25
        elif t.startswith('## '):
            y-=8;y=para(t[3:],left,y,width,'head')-7
        elif t=='**Stop here until you have tried the task.**':
            y-=4;c.setFillColor(col('#e7ede1'));c.roundRect(left,y-30,width,30,5,stroke=0,fill=1);y=para(t,left+12,y-7,width-24)-10
        elif re.match(r'^\d+\. ',t):
            num,body=t.split('. ',1)
            c.setFillColor(col(clay));c.setFont('BodyBold',12);c.drawString(left,y-11,num+'.')
            y=para(body,left+21,y,width-21)-8
        elif '____' in t:
            label=re.split(r'_{2,}',t)
            pieces=[s.strip() for s in label if s.strip()]
            y-=4;xx=left
            for j,s in enumerate(pieces):
                sw=pdfmetrics.stringWidth(s,'Body',10); c.setFillColor(col(muted));c.setFont('Body',10);c.drawString(xx,y-10,s)
                end=(left+width*(j+1)/len(pieces))-5
                x0=xx+sw+8
                if end>x0:c.setStrokeColor(col(line));c.line(x0,y-11,end,y-11)
                xx=end+11
            y-=20
        else:
            y=para(t,left,y,width,'intro' if firstbody else 'body')-9
            firstbody=False
    print('Page',n,'last content y',y)
    assert y>49, f'Page {n} is too long'
    c.setStrokeColor(col(line));c.line(left,43,w-left,43)
    c.setFillColor(col(muted));c.setFont('Body',9)
    c.drawString(left,27,['First visit','Science answer guide','Offline handoff','Try a student activity','Come back to your work'][n-1])
    c.drawRightString(w-left,27,f'{n} / {len(pages)}')
    c.showPage()
c.save()

