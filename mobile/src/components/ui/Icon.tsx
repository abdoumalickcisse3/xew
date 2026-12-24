import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '@/theme';

// Les icônes du prototype Figma, dessinées dans un carré de 24.
const PATHS = {
  mic: <><Path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z" /><Path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>,
  play: <><Circle cx="12" cy="12" r="9" /><Path d="M10 8.5l5 3.5-5 3.5z" /></>,
  key: <><Rect x="3" y="6" width="18" height="12" rx="2" /><Path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8" /></>,
  pin: <><Path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" /><Circle cx="12" cy="9" r="2.5" /></>,
  send: <Path d="M4 12l16-8-6 16-2.5-6.5z" />,
  share: <><Circle cx="6" cy="12" r="2.5" /><Circle cx="17" cy="6" r="2.5" /><Circle cx="17" cy="18" r="2.5" /><Path d="M8.2 10.8l6.6-3.6M8.2 13.2l6.6 3.6" /></>,
  back: <Path d="M15 5l-7 7 7 7" />,
  next: <Path d="M9 5l7 7-7 7" />,
  image: <><Rect x="3" y="4" width="18" height="16" rx="2" /><Circle cx="9" cy="10" r="2" /><Path d="M21 16l-5-5-9 9" /></>,
  home: <><Path d="M4 11l8-7 8 7v9H4z" /><Path d="M10 20v-5h4v5" /></>,
  cal: <><Rect x="3" y="5" width="18" height="16" rx="3" /><Path d="M3 10h18M8 3v4M16 3v4" /></>,
  user: <><Circle cx="12" cy="8" r="4" /><Path d="M4 21a8 8 0 0 1 16 0" /></>,
  ring: <><Circle cx="9" cy="14" r="5.5" /><Circle cx="15" cy="14" r="5.5" /><Path d="M10 5l2-2 2 2" /></>,
  baby: <><Circle cx="12" cy="13" r="7" /><Path d="M9.5 12h.01M14.5 12h.01M10 16c1.2.8 2.8.8 4 0M12 6c0-2 2-2 2-2" /></>,
  cake: <><Rect x="4" y="11" width="16" height="9" rx="2" /><Path d="M4 15c2 1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0M12 7v4M12 4v.01" /></>,
  star: <Path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  speaker: <><Path d="M4 9h4l5-4v14l-5-4H4z" /><Path d="M16.5 8.5a5 5 0 0 1 0 7" /></>,
  check: <Path d="M5 12.5l4.5 4.5L19 7.5" />,
  plus: <Path d="M12 5v14M5 12h14" />,
  bell: <><Path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><Path d="M10 21h4" /></>,
  lock: <><Rect x="5" y="11" width="14" height="10" rx="2" /><Path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  sparkle: <><Path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><Path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>,
  close: <Path d="M6 6l12 12M18 6L6 18" />,
  globe: <><Circle cx="12" cy="12" r="9" /><Path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  page: <><Rect x="5" y="3" width="14" height="18" rx="2" /><Path d="M9 8h6M9 12h6M9 16h4" /></>,
  users: <><Circle cx="9" cy="8" r="3.5" /><Path d="M3 20a6 6 0 0 1 12 0M16 4.8a3.5 3.5 0 0 1 0 6.4M17.5 14.5A6 6 0 0 1 21 20" /></>,
  heart: <Path d="M12 20s-7.5-4.6-7.5-10.2A4 4 0 0 1 12 7.6a4 4 0 0 1 7.5 2.2C19.5 15.4 12 20 12 20z" />,
  pause: <Path d="M9 6v12M15 6v12" />,
  link: <><Path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1" /><Path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" /></>,
  download: <Path d="M12 4v11M7 11l5 5 5-5M5 20h14" />,
  whatsapp: <><Path d="M4 20l1.3-4A8 8 0 1 1 8 19z" /><Path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.4-1.8-1.2-2.2-2.2l1-1-1-2z" /></>,
};

export type IconName = keyof typeof PATHS;

type Props = { name: IconName; size?: number; weight?: number; color?: string };

export function Icon({ name, size = 24, weight = 1.8, color = colors.petrole }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name]}
    </Svg>
  );
}
