// Cross-Device OS & Hardware Capability Detection (Windows, iOS, Android, macOS, Linux)

export type PlatformOs =
  | 'windows'
  | 'macos'
  | 'linux'
  | 'ios'
  | 'android'
  | 'unknown';

export interface PlatformProfile {
  readonly os: PlatformOs;
  readonly osLabel: string;
  readonly isMobile: boolean;
  readonly isApple: boolean;
  readonly isTouchDevice: boolean;
  readonly supportsWebMidi: boolean;
  readonly supportsVibration: boolean;
  readonly supportsStandalonePwa: boolean;
  readonly midiGuidance: string;
  readonly hapticGuidance: string;
}

export interface NavigatorLike {
  readonly userAgent?: string;
  readonly platform?: string;
  readonly maxTouchPoints?: number;
  readonly requestMIDIAccess?: unknown;
  readonly vibrate?: unknown;
}

export function detectPlatformOs(nav?: NavigatorLike): PlatformOs {
  if (!nav) return 'unknown';
  const ua = (nav.userAgent ?? '').toLowerCase();
  const platform = (nav.platform ?? '').toLowerCase();
  const maxTouch = nav.maxTouchPoints ?? 0;

  if (/android/.test(ua)) return 'android';
  // Detect iPhone, iPad, iPod, and iPadOS 13+ desktop Safari UA ('Macintosh' + touch points)
  if (/iphone|ipad|ipod/.test(ua) || (platform.includes('mac') && maxTouch > 1)) {
    return 'ios';
  }
  if (/win32|win64|windows|wow64/.test(ua) || platform.includes('win')) {
    return 'windows';
  }
  if (/macintosh|mac os x/.test(ua) || platform.includes('mac')) {
    return 'macos';
  }
  if (/linux|x11|cros/.test(ua) || platform.includes('linux')) {
    return 'linux';
  }
  return 'unknown';
}

export function getPlatformOsLabel(os: PlatformOs): string {
  switch (os) {
    case 'windows':
      return 'Windows';
    case 'macos':
      return 'macOS';
    case 'linux':
      return 'Linux';
    case 'ios':
      return 'iOS / iPadOS';
    case 'android':
      return 'Android';
    default:
      return 'Web';
  }
}

export function detectPlatformProfile(
  nav: NavigatorLike | undefined = typeof navigator !== 'undefined'
    ? navigator
    : undefined,
  win: { matchMedia?: (q: string) => { matches: boolean } } | undefined =
    typeof window !== 'undefined' ? window : undefined
): PlatformProfile {
  const os = detectPlatformOs(nav);
  const osLabel = getPlatformOsLabel(os);
  const isMobile = os === 'ios' || os === 'android';
  const isApple = os === 'ios' || os === 'macos';
  const hasCoarsePointer = Boolean(
    win?.matchMedia?.('(pointer: coarse)')?.matches
  );
  const isTouchDevice =
    isMobile || hasCoarsePointer || (nav?.maxTouchPoints ?? 0) > 0;

  const supportsWebMidi = Boolean(
    nav && typeof nav.requestMIDIAccess === 'function'
  );
  const supportsVibration = Boolean(nav && typeof nav.vibrate === 'function');
  const supportsStandalonePwa = Boolean(
    typeof window !== 'undefined' && 'serviceWorker' in navigator
  );

  let midiGuidance: string;
  if (supportsWebMidi) {
    midiGuidance = `Web MIDI ready on ${osLabel} — connect USB/Bluetooth MIDI controllers.`;
  } else if (os === 'ios') {
    midiGuidance =
      'iOS Safari does not expose Web MIDI. Tap 3D vertex orbs or chord notes to play live polyphonic audio.';
  } else {
    midiGuidance =
      'Web MIDI requires Chrome, Edge, or Opera on Windows, macOS, Linux, or Android.';
  }

  let hapticGuidance: string;
  if (supportsVibration) {
    hapticGuidance = 'Physical vibration haptics active on Tetrahedron & Octahedron jumps.';
  } else if (os === 'ios') {
    hapticGuidance =
      'Apple iOS Safari restricts web Vibration API; visual resonance pulse & audio transients stay active.';
  } else {
    hapticGuidance =
      'Vibration API unavailable on this desktop browser; visual resonance pulse stays active.';
  }

  return {
    os,
    osLabel,
    isMobile,
    isApple,
    isTouchDevice,
    supportsWebMidi,
    supportsVibration,
    supportsStandalonePwa,
    midiGuidance,
    hapticGuidance,
  };
}

export const DEFAULT_SERVER_PLATFORM_PROFILE: PlatformProfile = {
  os: 'unknown',
  osLabel: 'Web',
  isMobile: false,
  isApple: false,
  isTouchDevice: false,
  supportsWebMidi: false,
  supportsVibration: false,
  supportsStandalonePwa: false,
  midiGuidance:
    'Web MIDI requires Chrome, Edge, or Opera on Windows, macOS, Linux, or Android.',
  hapticGuidance:
    'Vibration API unavailable on this desktop browser; visual resonance pulse stays active.',
};
