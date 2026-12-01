import assert from 'node:assert/strict';
import test from 'node:test';
import {
  detectPlatformOs,
  detectPlatformProfile,
  getPlatformOsLabel,
} from './platform';

test('detectPlatformOs identifies Windows, macOS, Linux, iOS, iPadOS, and Android accurately', () => {
  assert.equal(
    detectPlatformOs({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      platform: 'Win32',
    }),
    'windows'
  );
  assert.equal(
    detectPlatformOs({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      platform: 'MacIntel',
      maxTouchPoints: 0,
    }),
    'macos'
  );
  assert.equal(
    detectPlatformOs({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 5,
    }),
    'ios'
  );
  assert.equal(
    detectPlatformOs({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)',
      platform: 'iPhone',
      maxTouchPoints: 5,
    }),
    'ios'
  );
  assert.equal(
    detectPlatformOs({
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/124.0',
      platform: 'Linux armv8l',
      maxTouchPoints: 5,
    }),
    'android'
  );
  assert.equal(
    detectPlatformOs({
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/124.0',
      platform: 'Linux x86_64',
      maxTouchPoints: 0,
    }),
    'linux'
  );
});

test('detectPlatformProfile supplies appropriate MIDI and haptic guidance per platform', () => {
  const iosProfile = detectPlatformProfile({
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)',
    platform: 'iPhone',
    maxTouchPoints: 5,
  });
  assert.equal(iosProfile.os, 'ios');
  assert.equal(iosProfile.isMobile, true);
  assert.equal(iosProfile.isApple, true);
  assert.equal(iosProfile.supportsWebMidi, false);
  assert.match(iosProfile.midiGuidance, /iOS Safari/i);

  const androidProfile = detectPlatformProfile({
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/124.0',
    platform: 'Linux armv8l',
    maxTouchPoints: 5,
    requestMIDIAccess: () => Promise.resolve(),
    vibrate: () => true,
  });
  assert.equal(androidProfile.os, 'android');
  assert.equal(androidProfile.supportsWebMidi, true);
  assert.equal(androidProfile.supportsVibration, true);
  assert.equal(getPlatformOsLabel(androidProfile.os), 'Android');
});
