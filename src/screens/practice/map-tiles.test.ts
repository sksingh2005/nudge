import { distanceToCenter, project, visibleTiles } from './map-tiles';

test('the map centre is positioned in world pixels and zoom doubles the scale', () => {
  const fix = { latitude: 0, longitude: 0, accuracy: 5 };
  const a = project(fix, 12),
    b = project(fix, 13);
  expect(a.x).toBe(524288);
  expect(a.y).toBe(a.x);
  expect(b.metresPerPixel).toBeCloseTo(a.metresPerPixel / 2);
  expect(visibleTiles(a, 12, 256, 256)).toHaveLength(4);
});
test('only visible, bounded integer tile addresses leave the view', () => {
  const fix = { latitude: 28.61393, longitude: 77.20902, accuracy: 37 };
  const point = project(fix, 15);
  expect(visibleTiles(point, 15, 0, 0)).toEqual([]);
  for (const tile of visibleTiles(point, 15, 360, 500)) {
    expect(tile.uri).toMatch(/^https:\/\/tile\.openstreetmap\.org\/15\/\d+\/\d+\.png$/);
    expect(tile.left).toBeLessThan(360);
    expect(tile.top).toBeLessThan(500);
    expect(tile.left + 256).toBeGreaterThan(0);
    expect(tile.top + 256).toBeGreaterThan(0);
  }
  expect(visibleTiles({ x: 0, y: 0 }, 12, 100, 100).map((tile) => tile.uri)).toEqual([
    'https://tile.openstreetmap.org/12/4095/0.png',
    'https://tile.openstreetmap.org/12/0/0.png',
  ]);
});

test('ruler follows the crosshair and preserves its distance when zoom changes', () => {
  const fix = { latitude: 0, longitude: 0, accuracy: null };
  expect(distanceToCenter(fix, { x: 0, y: 0 }, 15)).toBe(0);
  const oneDegree = (256 * 2 ** 15) / 360;
  const metres = distanceToCenter(fix, { x: oneDegree, y: 0 }, 15);
  expect(metres).toBeCloseTo(111195, 0);
  expect(distanceToCenter(fix, { x: oneDegree * 2, y: 0 }, 16)).toBeCloseTo(metres);
});
