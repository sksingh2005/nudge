import { SymbolView } from 'expo-symbols';
import Svg, { Circle, Line } from 'react-native-svg';
import * as Location from 'expo-location';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Linking, Modal, PanResponder, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import type { Language } from '@/i18n/strings';
import { words as t } from '@/recipe/pay-home';
import { colors, layout, radius, spacing } from '@/theme';
import { distanceToCenter, project, tileSize, visibleTiles, type Fix } from './map-tiles';

const useLocation = t('मेरी जगह देखें', 'माझी जागा पाहा', 'Use my location');
const realPreview = t('असली जगह देखें', 'खरी जागा पाहा', 'Preview real location');
const leave = t('अभ्यास पर लौटें', 'सरावाकडे परत जा', 'Back to practice');
const privacy = t(
  'यहाँ आपकी असली जगह एक बार देखी जाएगी। आसपास का नक्शा लाने के लिए OpenStreetMap को इलाके का पता चलता है। आपकी जगह किसी संपर्क या साथी को नहीं भेजी जाती।',
  'इथे तुमची खरी जागा एकदाच पाहिली जाईल. नकाशा दाखवताना OpenStreetMap ला तुमचा परिसर कळतो. तुमची जागा संपर्कांना किंवा सोबत्याला पाठवली जात नाही.',
  'See your real position once. Loading streets tells OpenStreetMap which area you’re viewing. Your position stays out of the lessons, contacts and voice companion.',
);
const unavailable = t(
  'जगह नहीं मिली। अनुमति और लोकेशन सेटिंग जाँचें या अभ्यास पर लौटें।',
  'जागा सापडली नाही. परवानगी आणि लोकेशन सेटिंग तपासा किंवा सरावाकडे परत जा.',
  'Position unavailable. Check location access or return to practice.',
);
const loading = t('आपकी जगह खोज रहे हैं…', 'तुमची जागा शोधत आहोत…', 'Finding your position…');
const retry = t('फिर कोशिश करें', 'पुन्हा प्रयत्न करा', 'Try again');
const headers =
  process.env.EXPO_OS === 'web' ? undefined : { 'User-Agent': 'Nudge/1.0 (https://github.com/sksingh2005/nudge)' };

function Streets({ fix, l }: { fix: Fix; l: Language }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(15);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [measuring, setMeasuring] = useState(false);
  const shift = { x: offset.x + drag.x, y: offset.y + drag.y };
  const metres = Math.round(distanceToCenter(fix, shift, zoom));
  const ruler = measuring
    ? t('नापना बंद करें', 'मोजणे थांबवा', 'Close ruler')[l]
    : t('दूरी नापें', 'अंतर मोजा', 'Measure distance')[l];
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  const { x, y, metresPerPixel } = project(fix, zoom);
  const pointer = useRef<{ x: number; y: number; id: number } | null>(null);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 5,
        onPanResponderMove: (_, g) => setDrag({ x: g.dx, y: g.dy }),
        onPanResponderRelease: (_, g) => {
          setOffset((o) => ({ x: o.x + g.dx, y: o.y + g.dy }));
          setDrag({ x: 0, y: 0 });
        },
        onPanResponderTerminate: () => setDrag({ x: 0, y: 0 }),
      }),
    [],
  );
  function changeZoom(delta: number) {
    setOffset({ x: offset.x * 2 ** delta, y: offset.y * 2 ** delta });
    setZoom(zoom + delta);
  }
  const tiles = visibleTiles({ x: x - offset.x, y: y - offset.y }, zoom, size.width, size.height);
  const accuracy = fix.accuracy === null ? 0 : Math.round(fix.accuracy);
  const r = Math.min(900, Math.max(18, accuracy / metresPerPixel));
  const tool = (label: string, icon: string, action: () => void, disabled = false) => (
    <Press label={label} disabled={disabled} onPress={action} style={s.tool}>
      <AppText variant="title" style={{ color: disabled ? colors.line : colors.pay }}>
        {icon}
      </AppText>
    </Press>
  );
  return (
    <>
      <View
        {...(process.env.EXPO_OS === 'web' ? {} : pan.panHandlers)}
        onLayout={({ nativeEvent: { layout } }) => setSize(layout)}
        style={s.map}
      >
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { transform: [{ translateX: drag.x }, { translateY: drag.y }] }]}
        >
          {tiles.map((tile) => (
            <Image
              key={tile.uri + '-' + reload}
              accessible={false}
              source={{ uri: tile.uri, headers }}
              onError={() => {
                setFailed(true);
                setMeasuring(false);
              }}
              style={{ position: 'absolute', width: tileSize, height: tileSize, top: tile.top, left: tile.left }}
            />
          ))}
          <View style={{ position: 'absolute', left: size.width / 2 + offset.x, top: size.height / 2 + offset.y }}>
            <View style={[s.halo, { left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: r }]} />
            <View style={s.dot} />
          </View>
        </View>
        {measuring && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Svg height="100%" width="100%">
              <Line
                x1={size.width / 2 + shift.x}
                y1={size.height / 2 + shift.y}
                x2={size.width / 2}
                y2={size.height / 2}
                stroke={colors.ink}
                strokeWidth={3}
                strokeDasharray="6 5"
              />
              <Circle
                cx={size.width / 2}
                cy={size.height / 2}
                r={7}
                fill="white"
                stroke={colors.ink}
                strokeWidth={3}
              />
            </Svg>
          </View>
        )}
        {process.env.EXPO_OS === 'web' && (
          <div
            style={{ position: 'absolute', inset: 0, touchAction: 'none', cursor: 'grab' }}
            onPointerDown={(e) => {
              if (!e.isPrimary) return;
              pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const a = pointer.current;
              if (a?.id === e.pointerId) setDrag({ x: e.clientX - a.x, y: e.clientY - a.y });
            }}
            onPointerUp={(e) => {
              const a = pointer.current;
              if (a?.id !== e.pointerId) return;
              const dx = e.clientX - a.x,
                dy = e.clientY - a.y;
              setOffset((o) => ({ x: o.x + dx, y: o.y + dy }));
              pointer.current = null;
              setDrag({ x: 0, y: 0 });
            }}
            onPointerCancel={() => {
              pointer.current = null;
              setDrag({ x: 0, y: 0 });
            }}
          />
        )}
        {!failed && (
          <Press label={ruler} onPress={() => setMeasuring(!measuring)} style={s.ruler}>
            <AppText variant="control" style={{ color: colors.pay }}>
              {ruler}
            </AppText>
            {measuring && (
              <AppText variant="small">
                {t('सीधी दूरी', 'सरळ अंतर', 'Straight line')[l]} ·{' '}
                {metres < 1000 ? metres + ' m' : (metres / 1000).toFixed(2) + ' km'}
              </AppText>
            )}
          </Press>
        )}
        <View style={s.tools}>
          {tool(t('पास देखें', 'जवळ पाहा', 'Zoom in')[l], '+', () => changeZoom(1), zoom >= 18)}
          {tool(t('दूर देखें', 'दूर पाहा', 'Zoom out')[l], '−', () => changeZoom(-1), zoom <= 12)}
          {tool(useLocation[l], '◎', () => setOffset({ x: 0, y: 0 }))}
        </View>
        <Press
          label="OpenStreetMap copyright"
          onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')}
          style={s.credit}
        >
          <AppText variant="small">© OpenStreetMap contributors</AppText>
        </Press>
      </View>
      {measuring && (
        <AppText style={{ paddingHorizontal: spacing.md }}>
          {
            t(
              'नक्शा खिसकाकर गोला मंज़िल पर रखें।',
              'नकाशा हलवून वर्तुळ हवे तिथे ठेवा.',
              'Drag the map to place the circle on your destination.',
            )[l]
          }
        </AppText>
      )}
      {failed && (
        <View style={s.pad}>
          <AppText>{t('नक्शा लोड नहीं हुआ।', 'नकाशा लोड झाला नाही.', 'Some streets could not load.')[l]}</AppText>
          <Button
            secondary
            label={retry[l]}
            onPress={() => {
              setFailed(false);
              setReload((n) => n + 1);
            }}
          />
        </View>
      )}
      <View style={s.pad}>
        <AppText variant="control">
          {t('असली जगह · शेयरिंग बंद', 'खरी जागा · शेअरिंग बंद', 'Real location · Sharing off')[l]}
          {accuracy ? '  ± ' + accuracy + ' m' : ''}
        </AppText>
      </View>
    </>
  );
}

// The fix never enters a lesson action, route, persistence layer or voice context.
function LocationDialog({ l, close }: { l: Language; close: () => void }) {
  const [state, setState] = useState<'intro' | 'waiting' | 'error' | Fix>('intro');
  const generation = useRef(0);
  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );
  async function locate() {
    const request = ++generation.current;
    setState('waiting');
    const timer = setTimeout(() => {
      if (request === generation.current) {
        generation.current++;
        setState('error');
      }
    }, 20000);
    try {
      if (process.env.EXPO_OS === 'web') {
        // The web permission helper would request a second fix.
        const { coords } = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 18000,
            maximumAge: 0,
            enableHighAccuracy: false,
          }),
        );
        if (request === generation.current)
          setState({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy });
        return;
      }
      const permission = await Location.requestForegroundPermissionsAsync();
      if (request !== generation.current) return;
      if (!permission.granted) {
        setState('error');
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      if (request === generation.current)
        setState({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy });
    } catch {
      if (request === generation.current) setState('error');
    } finally {
      clearTimeout(timer);
    }
  }
  return (
    <Modal visible onRequestClose={close} animationType="fade">
      <SafeAreaView style={s.screen}>
        {typeof state === 'object' ? (
          <Streets l={l} fix={state} />
        ) : (
          <ScrollView contentContainerStyle={s.explain}>
            <AppText variant="title">{useLocation[l]}</AppText>
            <AppText>{privacy[l]}</AppText>
            {state === 'waiting' ? (
              <AppText accessibilityLiveRegion="polite">{loading[l]}</AppText>
            ) : (
              <>
                {state === 'error' && <AppText accessibilityLiveRegion="polite">{unavailable[l]}</AppText>}
                <Button
                  label={state === 'error' ? retry[l] : t('एक बार दिखाएँ', 'एकदा दाखवा', 'Show once')[l]}
                  onPress={locate}
                />
              </>
            )}
          </ScrollView>
        )}
        <View style={s.pad}>
          <Button secondary label={leave[l]} onPress={close} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export function NearbyMap({ language }: { language: Language }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Press label={realPreview[language]} onPress={() => setOpen(true)} style={s.location}>
        <SymbolView
          aria-hidden
          name={{ ios: 'location.fill', android: 'my_location', web: 'my_location' }}
          tintColor={colors.pay}
          size={22}
        />
        <AppText variant="control" style={{ color: colors.pay }}>
          {realPreview[language]}
        </AppText>
      </Press>
      {open && <LocationDialog l={language} close={() => setOpen(false)} />}
    </>
  );
}

const s = StyleSheet.create({
  location: {
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.full,
    minHeight: layout.touch,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    boxShadow: '0 2px 8px #17302b30',
  },
  screen: { flex: 1, backgroundColor: colors.card },
  explain: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.lg },
  map: { flex: 1, overflow: 'hidden', backgroundColor: colors.page, touchAction: 'none', userSelect: 'none' },
  pad: { padding: spacing.md, gap: spacing.sm },
  ruler: {
    position: 'absolute',
    top: spacing.md,
    alignSelf: 'center',
    borderRadius: radius.tile,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    minHeight: layout.touch,
    alignItems: 'center',
    boxShadow: '0 1px 6px #0003',
  },
  tools: { position: 'absolute', right: spacing.md, bottom: 48, gap: spacing.sm },
  tool: {
    width: layout.touch,
    height: layout.touch,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    boxShadow: '0 1px 6px #0003',
  },
  credit: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.sm,
  },
  halo: { position: 'absolute', backgroundColor: '#287cef30', borderColor: colors.payHill, borderWidth: 1 },
  dot: {
    position: 'absolute',
    top: -11,
    left: -11,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 3,
    borderColor: colors.card,
    backgroundColor: colors.pay,
  },
});
