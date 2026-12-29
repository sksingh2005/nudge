import { View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop, SvgXml } from 'react-native-svg';
import { AppText } from '@/components/app-text';
import { PressLink } from '@/components/press-link';
import { useLanguage } from '@/i18n/language';
import { words } from '@/recipe/pay-home';
import { payTheme, spacing } from '@/theme';

const art = `<svg viewBox="0 0 160 146" >
<defs><linearGradient id="coin" x2="0" y2="1"><stop stop-color="#ffe791"/><stop offset="1" stop-color="#efac29"/></linearGradient><linearGradient id="screen" x2="0" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#ccdffa"/></linearGradient></defs>
<path fill="#fff4a1" d="M25 32l2 9 8 2-8 2-2 9-2-9-8-2 8-2zM145 63l2 10 9 2-9 2-2 10-2-10-9-2 9-2z"/>
<g fill="none" stroke="#ffe889" stroke-width="3.5" stroke-linecap="round"><path d="M129 16l4-10m3 16 9-7m-6 14 11 1m-26-18-1-7"/></g>
<g transform="rotate(-22 43 70)"><ellipse cx="43" cy="70" rx="15" ry="10" fill="#c88c2f"/><ellipse cx="43" cy="67" rx="15" ry="10" fill="url(#coin)" stroke="#ffe985" stroke-width="2"/></g>
<g fill="#f1a368"><path d="M36 146l17-53q2-10 20-22l42-17q31-10 19 10 10 7-1 14 10 9-2 15 5 11-14 14l-18 39Z"/></g>
<rect x="69" y="18" width="60" height="97" rx="9" fill="#78797c"/><rect x="69" y="18" width="56" height="96" rx="8" fill="#aaa"/><rect x="72" y="21" width="50" height="88" rx="6" fill="url(#screen)"/>
<path fill="#6285de" d="M83 58l14-8 14 8v2H83zm2 4h5v11h-5zm10 0h4v11h-4zm9 0h5v11h-5zm-21 13h28v3H83z"/>
<path fill="#df925f" d="M33 146l21-56 28-15q10-4 9 6-1 5-13 13 10 14-1 35l-5 17z"/>
<path fill="#ffdb76" d="M13 146q-11-16 11-37l-5-14q18-8 34 0l-8 14q20 19 11 37z"/><path d="M23 109q12 6 24 0" stroke="#cc8736" stroke-width="4" fill="none"/><text x="27" y="141" font-size="25" font-weight="bold" fill="#af722d">₹</text>
<g transform="rotate(26 66 42)"><ellipse cx="66" cy="42" rx="11" ry="8" fill="url(#coin)" stroke="#ffdb6d" stroke-width="2"/></g>
<path fill="#5484db" d="M95 125l28-15 28 15v4H95zm3 16h50v5H98z"/><path stroke="#91c2ff" stroke-width="7" d="M104 129v14m13-14v14m12-14v14m13-14v14"/>
</svg>
`;

export function PayBanner() {
  const lang = useLanguage() ?? 'hi';
  const { fontScale, width } = useWindowDimensions();
  const task = words('मीना को ₹500 भेजें', 'मीनाला ₹500 पाठवा', 'Send {amount} to Meena')[lang].replace('{amount}', '₹500');
  const start = words('अभ्यास शुरू करें', 'सराव सुरू करा', 'Start practice')[lang];
  return (
    <PressLink href="/practice/upi-mobile" label={task + ', ' + start}
      style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: payTheme.sky, minHeight: 130 }}>
      <Svg width="100%" height="100%" pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0 }}>
        <Defs>
          <LinearGradient id="skyFade" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={payTheme.sky} />
            <Stop offset="100%" stopColor="#e1efff" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#skyFade)" />
      </Svg>
      <View style={{ flex: 1, padding: spacing.lg }}>
        <AppText variant="lead" style={{ color: payTheme.text }}>{task}</AppText>
        <AppText style={{ color: payTheme.text }}>{words('मोबाइल नंबर से', 'मोबाइल नंबरने', 'Use her mobile number')[lang]}</AppText>
        <AppText variant="control" style={{ color: payTheme.link }}>{start} →</AppText>
      </View>
      {fontScale < 1.5 && width >= 350 && <View style={{ alignSelf: 'flex-end' }}><SvgXml width={128} height={126} xml={art} /></View>}
    </PressLink>
  );
}
