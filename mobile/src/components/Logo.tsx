import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export function Logo({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 512 512">
      <Rect width="512" height="512" rx="112" fill="#0E4D55"/>
      <G>
      <Rect x="116" y="130" width="280" height="280" rx="56" fill="none" stroke="#F3EFE6" strokeWidth="21"/>
      <Path d="M116 186 a56 56 0 0 1 56 -56 h168 a56 56 0 0 1 56 56 v33.6 h-280 z" fill="#F3EFE6"/>
      <Rect x="189.5" y="104.8" width="21" height="56" rx="10.5" fill="#F3EFE6"/>
      <Rect x="301.5" y="104.8" width="21" height="56" rx="10.5" fill="#F3EFE6"/>
      <Circle cx="177.6" cy="278.4" r="12.5" fill="#F3EFE6" opacity={0.85}/>
      <Circle cx="256" cy="278.4" r="12.5" fill="#F3EFE6" opacity={0.85}/>
      <Path d="M306.6 250.6 L362.2 306.2" stroke="#F7A072" strokeWidth="24.1" strokeLinecap="round"/>
      <Path d="M362.2 250.6 L306.6 306.2" stroke="#F7A072" strokeWidth="24.1" strokeLinecap="round"/>
      <Circle cx="177.6" cy="345.6" r="12.5" fill="#F3EFE6" opacity={0.85}/>
      <Circle cx="256" cy="345.6" r="12.5" fill="#F3EFE6" opacity={0.85}/>
      <Circle cx="334.4" cy="345.6" r="12.5" fill="#F3EFE6" opacity={0.85}/>
      </G>
    </Svg>
  );
}
