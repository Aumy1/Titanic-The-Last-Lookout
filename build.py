"""Rebuild the offline game with Python 3."""
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parent
room = b64encode((root / 'stair-room.bin').read_bytes()).decode('ascii')
parts = [(root / 'voyage.html').read_text(), f'const ROOM_DATA="{room}";']
for name in ('exterior.js', 'ship-render.js', 'ship-map.js', 'cabin-rescue.js', 'ship-game.js'):
    parts.append((root / name).read_text())
parts.append('</script></html>')
(root / 'index.html').write_text('\n'.join(parts))
