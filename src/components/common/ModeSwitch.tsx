import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { AppMode } from '../../contexts/AppModeContext';

const TRACK_H = 40;
const KNOB = 46;
const RING = 62;
const WIDTH = 244;
const COLOR_TURISMO = '#2F5BEA';
const COLOR_MOBILIDADE = '#16A34A';
const ARROW_TOP = '#4ADE80';
const ARROW_BOTTOM = '#38BDF8';

interface ModeSwitchProps {
  mode: AppMode;
  onChange: (next: AppMode) => void;
  /** Logotipo do Angotour (PNG). Sem logotipo, mostra uma letra A. */
  logo?: ImageSourcePropType;
  width?: number;
}

/**
 * Botao Turismo <-> Mobilidade. A bolinha (logotipo) fica sempre na ponta do modo ativo e
 * desliza para o outro lado quando o modo muda. O anel com setas gira a cada toque.
 */
export default function ModeSwitch({ mode, onChange, logo, width = WIDTH }: ModeSwitchProps) {
  const progress = useRef(new Animated.Value(mode === 'mobilidade' ? 1 : 0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const lastMode = useRef<AppMode>(mode);

  const playSpin = () => {
    spin.setValue(0);
    Animated.timing(spin, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };

  useEffect(() => {
    if (lastMode.current === mode) return;
    lastMode.current = mode;
    Animated.timing(progress, {
      toValue: mode === 'mobilidade' ? 1 : 0,
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [mode, progress]);

  const request = (next: AppMode) => {
    if (next === mode) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    playSpin();
    onChange(next);
  };
  const toggle = () => request(mode === 'turismo' ? 'mobilidade' : 'turismo');

  const trackColor = progress.interpolate({ inputRange: [0, 1], outputRange: [COLOR_TURISMO, COLOR_MOBILIDADE] });
  const knobX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, width - RING] });
  const padLeft = progress.interpolate({ inputRange: [0, 1], outputRange: [RING - 4, 10] });
  const padRight = progress.interpolate({ inputRange: [0, 1], outputRange: [10, RING - 4] });
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const R = RING / 2;
  const rr = R - 1.5;
  const k = 0.7071;
  const activeTurismo = mode === 'turismo';
  const on = '#FFFFFF';
  const off = 'rgba(255,255,255,0.6)';

  return (
    <View style={{ width, height: RING, justifyContent: 'center' }}>
      <Animated.View style={[styles.track, { height: TRACK_H, borderRadius: TRACK_H / 2, top: (RING - TRACK_H) / 2, backgroundColor: trackColor }]}>
        <Animated.View style={[styles.labels, { paddingLeft: padLeft, paddingRight: padRight }]}>
          <Pressable
            style={styles.side}
            onPress={() => request('turismo')}
            accessibilityRole="button"
            accessibilityLabel="Turismo"
            accessibilityState={{ selected: activeTurismo }}
          >
            <Ionicons name="briefcase-outline" size={14} color={activeTurismo ? on : off} />
            <Text style={[styles.label, { color: activeTurismo ? on : off, fontWeight: activeTurismo ? '700' : '500' }]}>Turismo</Text>
          </Pressable>
          <Pressable
            style={styles.side}
            onPress={() => request('mobilidade')}
            accessibilityRole="button"
            accessibilityLabel="Mobilidade"
            accessibilityState={{ selected: !activeTurismo }}
          >
            <Ionicons name="car-outline" size={14} color={!activeTurismo ? on : off} />
            <Text style={[styles.label, { color: !activeTurismo ? on : off, fontWeight: !activeTurismo ? '700' : '500' }]}>Mobilidade</Text>
          </Pressable>
        </Animated.View>
      </Animated.View>

      <Animated.View style={[styles.knobWrap, { transform: [{ translateX: knobX }] }]}>
        <Animated.View style={[styles.ringBox, { transform: [{ rotate }] }]} pointerEvents="none">
          <View style={styles.ring} />
          <View style={[styles.head, { left: R + k * rr - 7, top: R - k * rr - 7, transform: [{ rotate: '45deg' }] }]}>
            <Ionicons name="caret-forward" size={14} color={ARROW_TOP} />
          </View>
          <View style={[styles.head, { left: R - k * rr - 7, top: R + k * rr - 7, transform: [{ rotate: '225deg' }] }]}>
            <Ionicons name="caret-forward" size={14} color={ARROW_BOTTOM} />
          </View>
        </Animated.View>
        <Pressable style={styles.knob} onPress={toggle} accessibilityRole="button" accessibilityLabel="Alternar entre Turismo e Mobilidade">
          {logo ? <Image source={logo} style={styles.logo} resizeMode="contain" /> : <Text style={styles.logoFallback}>A</Text>}
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  labels: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  side: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: '100%' },
  label: { marginLeft: 5, fontSize: 12 },
  knobWrap: { position: 'absolute', left: 0, top: 0, width: RING, height: RING, alignItems: 'center', justifyContent: 'center' },
  ringBox: { position: 'absolute', left: 0, top: 0, width: RING, height: RING },
  ring: {
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: 3,
    borderTopColor: ARROW_TOP,
    borderBottomColor: ARROW_BOTTOM,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  head: { position: 'absolute', width: 14, height: 14, alignItems: 'center', justifyContent: 'center' },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  logo: { width: KNOB - 10, height: KNOB - 10 },
  logoFallback: { fontSize: 22, fontWeight: '800', color: COLOR_MOBILIDADE },
});