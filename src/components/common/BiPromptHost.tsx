import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors } from '../../constants/theme';
import { identityRemote as idApi } from '../../services/backendApi';
import { setBiPromptListener } from '../../services/biPrompt';

/** Ecra do numero do BI. Montado uma vez na raiz da app; aberto por openBiPrompt() / ensureBiRegistered(). */
export default function BiPromptHost() {
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [last3, setLast3] = useState<string | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    setBiPromptListener((resolve) => {
      resolver.current = resolve;
      setValue('');
      setError('');
      setLast3(null);
      setVisible(true);
      idApi.me().then((st) => { if (st.registered) setLast3(st.last3 ?? ''); }).catch(() => {});
    });
    return () => setBiPromptListener(null);
  }, []);

  const finish = (ok: boolean) => {
    setVisible(false);
    const r = resolver.current;
    resolver.current = null;
    r?.(ok);
  };

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await idApi.set(value);
      finish(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const disabled = busy || value.length !== 14;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => finish(false)}>
      <KeyboardAvoidingView style={s.back} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.card}>
          <Text style={s.title}>O teu BI</Text>
          {last3 !== null ? (
            <>
              <Text style={s.p}>O teu BI ja esta registado (termina em {last3}).</Text>
              <TouchableOpacity style={s.btn} onPress={() => finish(true)}>
                <Text style={s.btnText}>Fechar</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={s.p}>
                Para a seguranca de todos, cada BI so pode estar ligado a uma conta. Escreve o numero tal como esta no documento (ex.: 000123456LA041). Nao guardamos o numero, apenas uma impressao digital irreversivel.
              </Text>
              <TextInput
                style={s.input}
                value={value}
                onChangeText={(t) => setValue(t.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 14))}
                autoCapitalize="characters"
                autoCorrect={false}
                placeholder="000123456LA041"
                placeholderTextColor={colors.textMuted}
              />
              {error ? <Text style={s.err}>{error}</Text> : null}
              <TouchableOpacity style={[s.btn, disabled && { opacity: 0.5 }]} disabled={disabled} onPress={submit}>
                {busy ? <ActivityIndicator color={colors.textInverse} /> : <Text style={s.btnText}>Guardar</Text>}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => finish(false)}>
                <Text style={s.cancel}>Agora nao</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 20 },
  title: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', marginBottom: 8 },
  p: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginBottom: 12 },
  input: { borderWidth: 1, borderColor: colors.textMuted, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, color: colors.textPrimary, fontSize: 16, letterSpacing: 1 },
  err: { color: colors.danger, fontSize: 13, marginTop: 8 },
  btn: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 14 },
  btnText: { color: colors.textInverse, fontWeight: '700', fontSize: 15 },
  cancel: { color: colors.textMuted, textAlign: 'center', marginTop: 12, fontSize: 14 },
});