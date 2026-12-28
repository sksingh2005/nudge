export type Fix = { latitude: number; longitude: number; accuracy: number | null };
export type Point = { x: number; y: number };
export const tileSize = 256;

// Web Mercator world pixels, with the origin at the north-west corner.
export function project({ latitude, longitude }: Fix, zoom: number) {
  const world = tileSize * 2 ** zoom;
  const angle = (Math.max(-85.05112878, Math.min(85.05112878, latitude)) * Math.PI) / 180;
  return {
    x: ((longitude + 180) / 360) * world,
    y: ((1 - Math.asinh(Math.tan(angle)) / Math.PI) / 2) * world,
    metresPerPixel: (40075016.686 * Math.cos(angle)) / world,
  };
}

export function visibleTiles(center: Point, zoom: number, width: number, height: number) {
  const count = 2 ** zoom;
  const left = Math.round(center.x - width / 2),
    top = Math.round(center.y - height / 2);
  const tiles = [];
  if (!width || !height) return [];
  for (let y = Math.max(0, Math.floor(top / tileSize)); y < Math.min(count, (top + height) / tileSize); y++) {
    for (let x = Math.floor(left / tileSize); x < (left + width) / tileSize; x++) {
      const column = ((x % count) + count) % count;
      tiles.push({
        left: x * tileSize - left,
        top: y * tileSize - top,
        uri: 'https://tile.openstreetmap.org/' + zoom + '/' + column + '/' + y + '.png',
      });
    }
  }
  return tiles;
}

// Great-circle distance from the fix to the crosshair, independent of zoom.
export function distanceToCenter(fix: Fix, offset: Point, zoom: number) {
  const world = tileSize * 2 ** zoom;
  const lat = (fix.latitude * Math.PI) / 180;
  const centerY = project(fix, zoom).y - offset.y;
  const otherLat = Math.atan(Math.sinh(Math.PI * (1 - (2 * centerY) / world)));
  const a =
    Math.sin((otherLat - lat) / 2) ** 2 +
    Math.cos(lat) * Math.cos(otherLat) * Math.sin((Math.PI * offset.x) / world) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.sqrt(Math.min(1, a)));
}
