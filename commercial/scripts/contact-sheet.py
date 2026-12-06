from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
for variant in ('commercial', 'mobile', 'admin'):
    frames = sorted((root / 'evidence' / 'frames').glob(f'{variant}-*.png'))
    sheet = Image.new('RGB', (1440, ((len(frames) + 2) // 3) * 300), '#e6e8ef')
    draw = ImageDraw.Draw(sheet)
    for index, frame in enumerate(frames):
        image = Image.open(frame).convert('RGB').resize((480, 270))
        x, y = (index % 3) * 480, (index // 3) * 300
        sheet.paste(image, (x, y))
        draw.text((x + 12, y + 277), frame.stem, fill='#111827')
    sheet.save(root / 'evidence' / f'{variant}-contact-sheet.jpg', quality=92)
