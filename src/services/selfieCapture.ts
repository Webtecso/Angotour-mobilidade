import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { selfieChecksApi } from './api';
import { ensureBiRegistered } from './biPrompt';

/**
 * Selfie de seguranca antes de pedir a viagem. So pede se a anterior expirou (de noite vale 3 min).
 * Mostra um desafio aleatorio (ex.: "levanta dois dedos") para dificultar foto de foto.
 * Devolve true se ja ha selfie valida ou se ficou registada.
 */
export async function captureSecuritySelfie(): Promise<boolean> {
  if (!(await ensureBiRegistered())) return false;
  try {
    const s = await selfieChecksApi.status();
    if (s.valid) return true;
  } catch {
    // sem resposta: pede a selfie na mesma
  }
  let challenge: { token: string; text: string };
  try {
    challenge = await selfieChecksApi.challenge();
  } catch (e) {
    Alert.alert('Selfie', 'Nao foi possivel preparar a selfie. ' + (e as Error).message);
    return false;
  }
  return new Promise((resolve) => {
    Alert.alert(
      'Selfie de seguranca',
      'Tira uma selfie: ' + challenge.text + '.\n\nA imagem fica guardada com acesso restrito durante um prazo limitado e so a equipa de seguranca a pode consultar, se houver uma ocorrencia.',
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
        {
          text: 'Abrir camara',
          onPress: async () => {
            try {
              const perm = await ImagePicker.requestCameraPermissionsAsync();
              if (!perm.granted) {
                Alert.alert('Camara', 'Sem acesso a camara nao e possivel pedir a viagem. Ativa-o nas definicoes do telemovel.');
                resolve(false);
                return;
              }
              const result = await ImagePicker.launchCameraAsync({ cameraType: ImagePicker.CameraType.front, quality: 0.5, base64: true });
              const base64 = result.canceled ? undefined : result.assets?.[0]?.base64;
              if (!base64) { resolve(false); return; }
              await selfieChecksApi.submit(base64, challenge.token);
              resolve(true);
            } catch (e) {
              Alert.alert('Selfie', (e as Error).message);
              resolve(false);
            }
          },
        },
      ],
      { cancelable: false },
    );
  });
}
