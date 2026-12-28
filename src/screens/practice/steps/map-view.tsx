import { SymbolView } from 'expo-symbols';
import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Pressable, PanResponder, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as Label } from 'react-native-svg';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import type { Language } from '@/i18n/strings';
import { words as t } from '@/recipe/pay-home';
import { colors, fonts, radius } from '@/theme';

export const park = t('गुलाब पार्क', 'गुलाब उद्यान', 'Gulab Park');
export const station = t('नयन रेलवे स्टेशन', 'नयन रेल्वे स्टेशन', 'Nayan Railway Station');
export const market = t('फूल बाज़ार', 'फूल बाजार', 'Flower Market');
const stops = [
  { id: 'here', x: 120, y: 215, title: park },
  { id: 'station', x: 280, y: 135, title: station },
  { id: 'market', x: 100, y: 93, title: market },
];
// Five metres per map unit. Distances follow the street centre lines.
const routes = {
  walk: 'M120 215H280V135',
  car: 'M120 215V275H340V135H280',
  bus: 'M120 215H40V135H280',
};
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const pinch = (e: GestureResponderEvent) => {
  const [a, b] = e.nativeEvent.touches;
  return b ? Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) : 0;
};
const vertical = [-160, -94, -30, 40, 80, 120, 170, 224, 280, 340, 390, 450, 520, 580];
const horizontal = [-160, -100, -42, 14, 67, 93, 135, 173, 215, 275, 325, 390, 440, 510, 570];
const roads =
  vertical.map((x) => 'M' + x + ' -220V600').join(' ') +
  horizontal.map((y) => 'M-220 ' + y + 'H620').join(' ');
const main = 'M-220 135H620 M-220 275H620 M40 -220V600 M340 -220V600 M-120 480L80 325L390 325L610 190';
const city = 'M-120 -80Q185 -30 192 130T460 415T580 560';
export const Neighbourhood = memo(function Neighbourhood({ l }: { l: Language }) {
  return (
    <G>
      <Rect x={-220} y={-220} width={840} height={820} fill="#ebeae6" />
      {vertical.flatMap((x, i) =>
        horizontal.map((y, j) => (
          <Rect
            key={i + '-' + j}
            x={x + 7}
            y={y + 7}
            width={Math.max(3, (vertical[i + 1] ?? 620) - x - 14)}
            height={Math.max(3, (horizontal[j + 1] ?? 600) - y - 14)}
            fill={(i + j) % 4 ? '#e2e0dc' : '#f5e8d1'}
            rx={4}
          />
        )),
      )}
      <Rect x={49} y={178} width={108} height={88} rx={16} fill="#b9e4bd" />
      <Rect x={287} y={18} width={102} height={68} rx={14} fill="#c7ebc5" />
      <Rect x={-93} y={-40} width={130} height={105} rx={14} fill="#c7ebc5" />
      <Path
        d="M-20 242Q45 211 88 240T188 239L274 162Q304 141 354 165L460 205 M220 360L267 312Q289 291 320 314L402 372 M-30 20L105 87Q148 106 175 67L238 -10"
        fill="none"
        stroke="#fff"
        strokeWidth={5}
      />
      <Path
        d="M53 198Q75 172 115 192T146 235Q112 268 73 249T53 198Z"
        fill="none"
        stroke="#ebf8df"
        strokeWidth={3}
      />
      <Path d="M66 230Q55 246 92 248T100 227Q77 214 66 230Z" fill="#95d4ee" />
      <Path d={roads} stroke="white" strokeWidth={4} fill="none" />
      <Path d={city} stroke="#98d5f8" strokeWidth={29} fill="none" />
      <Path d={main} stroke="#d0cdbe" strokeWidth={12} fill="none" />
      <Path d={main} stroke="#fff7da" strokeWidth={10} fill="none" />
      <Path d="M120 -220V215H280V-220 M120 215V275" stroke="white" strokeWidth={7} fill="none" />
      <Path d="M80 -120L250 55L600 55" stroke="#a9adb0" strokeWidth={4} fill="none" />
      <Path d="M80 -120L250 55L600 55" stroke="white" strokeWidth={2} strokeDasharray="6 4" fill="none" />
      <G fontFamily={fonts.medium} fontSize={12} fill="#59646b" textAnchor="middle">
        <Label x={96} y={154}>
          {t('सदर रोड', 'सदर रोड', 'Sadar Road')[l]}
        </Label>
        <Label x={262} y={290}>
          {t('नेहरू मार्ग', 'नेहरू मार्ग', 'Nehru Marg')[l]}
        </Label>
        <Label x={286} y={41}>
          {t('शांति नगर', 'शांती नगर', 'SHANTI NAGAR')[l]}
        </Label>
        <Label x={98} y={315}>
          {t('सूरज नगर', 'सूर्य नगर', 'SURAJ NAGAR')[l]}
        </Label>
        <Label x={110} y={39}>
          {t('नगर भवन', 'नगर भवन', 'Town Hall')[l]}
        </Label>
        <Label x={362} y={201}>
          {t('डाकघर', 'पोस्ट', 'Post Office')[l]}
        </Label>
        <Label x={294} y={373}>
          {t('बस अड्डा', 'बस स्थानक', 'Bus stand')[l]}
        </Label>
        <Label x={56} y={392}>
          {t('अस्पताल', 'रुग्णालय', 'Hospital')[l]}
        </Label>
      </G>
    </G>
  );
});

type Props = {
  l: Language;
  onPick?: (id: string) => void;
  selected?: string;
  mode?: string;
  progress?: number;
  overview?: boolean;
};
export function MapView({ l, onPick, selected, mode, progress = 0, overview }: Props) {
  const [size, setSize] = useState({ w: 360, h: 340 });
  const [camera, setCamera] = useState({ x: 200, y: 175, z: 1 });
  const [pin, setPin] = useState<{ x: number; y: number }>();
  const [measure, setMeasure] = useState(false);

  const scale = Math.max(0.63, Math.min(size.w / 390, size.h / 310, 1.25)) * camera.z;
  // Reserve space for the floating search and direction cards.
  const inset = measure ? 0 : overview ? 22 : Math.min(58, Math.max(0, size.h / 2 - 51));
  const left = camera.x - size.w / scale / 2,
    top = camera.y - (size.h / 2 + inset) / scale;
  const position = (x: number, y: number) => ({ left: (x - left) * scale, top: (y - top) * scale });
  // Keep the same responder throughout a drag, even when a frame changes the camera.
  const latest = useRef({ camera, scale });
  useLayoutEffect(() => {
    latest.current = { camera, scale };
  }, [camera, scale]);
  const gesture = useMemo(() => {
    let origin = { x: 0, y: 0, z: 1, scale: 1, pinch: 0 };
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 5 || g.numberActiveTouches > 1,
      onPanResponderGrant: (e) => {
        origin = { ...latest.current.camera, scale: latest.current.scale, pinch: pinch(e) };
      },
      onPanResponderMove: (e, g) => {
        const a = origin,
          d = pinch(e);
        if (d && !a.pinch) a.pinch = d;
        setCamera({
          x: clamp(a.x - g.dx / a.scale, 0, 400),
          y: clamp(a.y - g.dy / a.scale, 0, 360),
          z: d ? clamp((a.z * d) / a.pinch, 0.85, 3) : a.z,
        });
      },
    });
  }, []);
  const route = mode === 'car' || mode === 'bus' ? mode : 'walk';
  const x = 120 + Math.min(160, progress * 240),
    y = 215 - Math.max(0, progress * 240 - 160);
  const origin = pin ?? stops[0];
  const metres = Math.round(Math.hypot(camera.x - origin.x, camera.y - origin.y) * 5);
  const ruler = t('दूरी नापें', 'अंतर मोजा', 'Measure distance')[l];
  const dropped = t('लगाया हुआ पिन', 'टाकलेली पिन', 'Dropped pin')[l];
  const away = t('पार्क से', 'उद्यानापासून', 'from park')[l];
  const gap = Math.round(Math.hypot(origin.x - 120, origin.y - 215) * 5);
  function resetPin() {
    setPin(undefined);
    setMeasure(false);
  }
  const control = (label: string, icon: string, fn: () => void) => (
    <Press label={label} style={styles.tool} onPress={fn}>
      <AppText variant="title" style={{ color: colors.pay }}>
        {icon}
      </AppText>
    </Press>
  );
  return (
    <View
      style={styles.canvas}
      onLayout={({ nativeEvent: { layout } }) => setSize({ w: layout.width, h: layout.height })}
      {...gesture.panHandlers}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={[left, top, size.w / scale, size.h / scale].join(' ')}
        pointerEvents="none"
      >
        <Neighbourhood l={l} />
        <G>
          <Path
            d="M-5 73L48 73L76 44L150 44 M250 197H305V235H390 M10 250H39 M138 277V334L171 360 M225 67V26H310"
            stroke="#fff"
            fill="none"
            strokeWidth={3}
          />
          <Path d="M-5 115H74 M242 95H344 M170 315H330" stroke="#fff" fill="none" strokeWidth={2} />
          {[
            [52, 123],
            [248, 259],
            [307, 63],
            [164, 330],
            [40, 310],
          ].map(([px, py], i) => (
            <G key={i} transform={'translate(' + px + ' ' + py + ')'}>
              <Circle
                r={8}
                fill={['#cf6331', '#71769a', '#368561', '#cf6331', '#b14d61'][i]}
                stroke="white"
                strokeWidth={1.5}
              />
              <Path
                d={
                  [
                    'M-3 -4V0H0V-4M-1.5 0V4M3 -4V4',
                    'M-4 -1H4V4H-4ZM-5 -2L0 -5L5 -2',
                    'M0 -5L-4 2H4ZM0 2V5',
                    'M-4 -3H2V2H-4ZM-4 4H4M2 -2H4V1H2',
                    'M0 -4V4M-4 0H4',
                  ][i]
                }
                stroke="white"
                strokeWidth={1.5}
                fill="none"
              />
            </G>
          ))}
        </G>
        {mode && (
          <>
            <Path
              d={routes[route]}
              stroke="#173e90"
              strokeWidth={route === 'walk' ? 0 : 9}
              strokeLinejoin="round"
              fill="none"
            />
            <Path
              d={routes[route]}
              stroke={route === 'walk' ? colors.pay : '#3886fb'}
              strokeLinecap="round"
              strokeDasharray={route === 'walk' ? '1 10' : undefined}
              strokeWidth={6}
              strokeLinejoin="round"
              fill="none"
            />
            {progress > 0 && (
              <Path d={'M120 215H' + x + 'V' + y} stroke="#a4b4c5" strokeWidth={7} fill="none" />
            )}
          </>
        )}
        {measure && (
          <Circle
            cx={origin.x}
            cy={origin.y}
            r={7 / scale}
            stroke={colors.ink}
            strokeWidth={2 / scale}
            fill="white"
          />
        )}
        {measure && (
          <Path
            d={'M' + origin.x + ' ' + origin.y + 'L' + camera.x + ' ' + camera.y}
            stroke={colors.ink}
            strokeWidth={2}
            strokeDasharray="4 4"
            fill="none"
          />
        )}
        <Circle cx={x} cy={y} r={20 / scale} fill="#2371ff" opacity={0.18} />
        <Circle cx={x} cy={y} r={9 / scale} fill="#1672ef" stroke="white" strokeWidth={3 / scale} />
        {progress > 0 && mode && (
          <Path
            d="M0 -15L11 12L0 7L-11 12Z"
            transform={`translate(${x} ${y}) rotate(${progress < 2 / 3 ? 90 : 0}) scale(${1 / scale})`}
            fill={colors.pay}
            stroke="white"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        )}
      </Svg>
      {onPick && !measure && (
        <Pressable
          accessible={false}
          style={StyleSheet.absoluteFill}
          delayLongPress={500}
          onPress={resetPin}
          onLongPress={({ nativeEvent: e }) => {
            setPin({ x: left + e.locationX / scale, y: top + e.locationY / scale });
          }}
        />
      )}
      {pin && !measure && (
        <View pointerEvents="none" style={[styles.marker, position(pin.x, pin.y)]}>
          <AppText style={[styles.label, styles.active]}>{dropped}</AppText>
          <View style={[styles.pin, { backgroundColor: '#c83831' }]} />
        </View>
      )}
      {stops.map((p) => {
        const active = selected === p.id;
        if (measure || (mode && p.id === 'market')) return null;
        const label = p.title[l];
        const content = (
          <>
            <AppText maxFontSizeMultiplier={1.2} style={[styles.label, active && styles.active]}>
              {label}
            </AppText>
            {p.id !== 'here' && (
              <View
                style={[
                  styles.pin,
                  { backgroundColor: active ? '#c83831' : p.id === 'market' ? '#b15521' : colors.pay },
                ]}
              />
            )}
          </>
        );
        const style = [styles.marker, position(p.x, p.y)];
        return onPick ? (
          <Press
            key={p.id}
            label={label}
            selected={active}
            style={style}
            onPress={() => {
              resetPin();
              onPick(p.id);
            }}
          >
            {content}
          </Press>
        ) : (
          <View pointerEvents="none" key={p.id} style={style}>
            {content}
          </View>
        );
      })}
      <>
        <View style={[styles.tools, overview && { bottom: 40 }]}>
          {measure &&
            control(t('पास देखें', 'जवळ पाहा', 'Zoom in')[l], '+', () =>
              setCamera({ ...camera, z: Math.min(3, camera.z * 1.35) }),
            )}
          {measure &&
            control(t('दूर देखें', 'दूर पाहा', 'Zoom out')[l], '−', () =>
              setCamera({ ...camera, z: Math.max(0.85, camera.z / 1.35) }),
            )}
          <Press
            label={t('मेरी जगह', 'माझी जागा', 'My location')[l]}
            style={styles.tool}
            onPress={() => setCamera({ x, y, z: 1.2 })}
          >
            <SymbolView
              aria-hidden
              name={{ ios: 'location.fill', android: 'my_location', web: 'my_location' }}
              size={24}
              tintColor={colors.pay}
            />
          </Press>
        </View>
        {pin && !measure && (
          <View style={[styles.pinCard, overview && { bottom: 96 }]}>
            <AppText variant="control">
              {gap} m · {away}
            </AppText>
            <Press label={t('हटाएँ', 'काढा', 'Remove pin')[l]} onPress={resetPin} style={styles.tool}>
              <AppText variant="lead">×</AppText>
            </Press>
          </View>
        )}
        {onPick && (pin || measure) && (
          <Press
            label={measure ? t('बंद करें', 'थांबवा', 'Close ruler')[l] : ruler}
            style={[styles.measure, overview && { bottom: 40 }]}
            onPress={() => {
              if (measure) resetPin();
              else {
                setMeasure(true);
                setCamera({ x: origin.x, y: origin.y, z: camera.z });
              }
            }}
          >
            <AppText variant="small" style={{ color: colors.pay }}>
              {measure ? '×  ' + metres + ' m · ' + t('नक्शा खिसकाएँ', 'नकाशा हलवा', 'Drag map')[l] : ruler}
            </AppText>
          </Press>
        )}
        {measure && (
          <View pointerEvents="none" style={styles.cross}>
            <AppText variant="title">⊕</AppText>
          </View>
        )}
      </>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#ebeae6',
    touchAction: 'none',
    userSelect: 'none',
  },
  marker: {
    position: 'absolute',
    width: 158,
    minHeight: 54,
    marginLeft: -79,
    marginTop: -47,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 23,
    paddingHorizontal: 6,
    borderRadius: 7,
    backgroundColor: '#ffffffef',
    color: colors.ink,
    overflow: 'hidden',
  },
  active: { backgroundColor: '#ae2b26', color: 'white' },
  pin: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderBottomRightRadius: 1,
    transform: [{ rotate: '45deg' }],
    borderWidth: 3,
    borderColor: 'white',
  },
  tools: { position: 'absolute', right: 8, bottom: 10, gap: 4 },
  tool: {
    width: 48,
    height: 48,
    backgroundColor: 'white',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 5px #24364840',
  },
  pinCard: {
    position: 'absolute',
    left: 10,
    bottom: 68,
    backgroundColor: 'white',
    borderRadius: 24,
    paddingLeft: 14,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  measure: {
    position: 'absolute',
    left: 10,
    bottom: 12,
    paddingHorizontal: 14,
    minHeight: 44,
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 24,
  },
  cross: { position: 'absolute', top: '50%', left: '50%', marginTop: -17, marginLeft: -13 },
});
