# يسوي صورة المعاينة og.jpg من بنر الأوفلاين حق Kick (تشتغل لحالها عن طريق GitHub Actions)
import io, json, urllib.request
from PIL import Image, ImageEnhance

H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept': 'application/json'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=30).read()

ch = json.loads(get('https://kick.com/api/v2/channels/1imood'))
src = (ch.get('offline_banner_image') or {}).get('src')
if src:
    im = Image.open(io.BytesIO(get(src))).convert('RGB')
    w, h = im.size
    out = im.crop((int(w * .25), int(h * .2667), int(w * .75), int(h * .7333))).resize((1200, 630), Image.LANCZOS)
    out = ImageEnhance.Contrast(out).enhance(1.1)
else:
    out = Image.new('RGB', (1200, 630), (8, 20, 29))
    pic = Image.open(io.BytesIO(get(ch['user']['profile_pic']))).convert('RGBA').resize((420, 420))
    out.paste(pic, (390, 105), pic)
out.save('og.jpg', quality=82, optimize=True, progressive=True)
print('og.jpg ok', out.size)
