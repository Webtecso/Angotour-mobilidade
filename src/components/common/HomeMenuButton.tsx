import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeModeSwitch from './HomeModeSwitch';
import LegalModal from './LegalModal';
import { openBiPrompt } from '../../services/biPrompt';
import { useAuth } from '../../contexts/AuthContext';
import { colors, radius, spacing, typography } from '../../constants/theme';

const ITEMS: { icon: any; label: string; screen: string }[] = [
  { icon: 'car-outline', label: 'As minhas viagens', screen: 'TripsTab' },
  { icon: 'wallet-outline', label: 'Carteira', screen: 'WalletTab' },
  { icon: 'chatbubble-outline', label: 'Mensagens', screen: 'MessagesTab' },
  { icon: 'calendar-outline', label: 'Mobilidade mensal', screen: 'MonthlyRequest' },
  { icon: 'person-outline', label: 'Perfil', screen: 'ProfileTab' },
];

/** Icone de menu (hamburguer) do ecra inicial + painel lateral com o botao Turismo/Mobilidade no canto superior esquerdo. */
export default function HomeMenuButton() {
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [legal, setLegal] = useState(false);
  const firstName = (user?.fullName ?? '').trim().split(' ')[0];

  const go = (screen: string) => {
    setOpen(false);
    setTimeout(() => nav.navigate(screen as never), 200);
  };

  return (
    <>
      <TouchableOpacity style={styles.burger} onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel="Abrir menu">
        <Ionicons name="menu" size={26} color={colors.textInverse} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <View style={[styles.panel, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md }]}>
            <View style={styles.switchWrap}>
              <HomeModeSwitch />
            </View>

            <Text style={styles.hello}>Ola{firstName ? ', ' + firstName : ''}</Text>

            {ITEMS.map((it) => (
              <TouchableOpacity key={it.screen} style={styles.item} onPress={() => go(it.screen)}>
                <Ionicons name={it.icon} size={20} color={colors.primary} />
                <Text style={styles.itemText}>{it.label}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.item}
              onPress={() => {
                setOpen(false);
                setTimeout(() => { void openBiPrompt(); }, 300);
              }}
            >
              <Ionicons name="card-outline" size={20} color={colors.primary} />
              <Text style={styles.itemText}>O meu BI</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity
              style={styles.item}
              onPress={() => {
                setOpen(false);
                setTimeout(() => setLegal(true), 300);
              }}
            >
              <Ionicons name="document-text-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.itemText}>Termos e privacidade</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.item}
              onPress={() => {
                setOpen(false);
                void signOut();
              }}
            >
              <Ionicons name="log-out-outline" size={20} color={colors.danger} />
              <Text style={[styles.itemText, { color: colors.danger }]}>Terminar sessao</Text>
            </TouchableOpacity>
          </View>
          <Pressable style={styles.scrim} onPress={() => setOpen(false)} />
        </View>
      </Modal>

      <LegalModal visible={legal} onClose={() => setLegal(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  burger: {
    alignSelf: 'flex-start',
    padding: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  overlay: { flex: 1, flexDirection: 'row' },
  panel: { width: 292, backgroundColor: colors.surface, paddingHorizontal: spacing.md },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  switchWrap: { alignSelf: 'flex-start', marginBottom: spacing.md },
  hello: { ...typography.subtitle, color: colors.textPrimary, marginBottom: spacing.sm },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm + 2 },
  itemText: { ...typography.bodyMedium, color: colors.textPrimary, marginLeft: spacing.sm },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
});