import { identityRemote as idApi } from './backendApi';

type Listener = (resolve: (ok: boolean) => void) => void;
let listener: Listener | null = null;

export function setBiPromptListener(fn: Listener | null) {
  listener = fn;
}

/** Abre o ecra do BI (sempre). Resolve true se o BI ficou registado ou ja estava. */
export function openBiPrompt(): Promise<boolean> {
  return new Promise((resolve) => {
    if (listener) listener(resolve);
    else resolve(false);
  });
}

/** Se o servidor exige o BI e ainda nao esta registado, pede-o. true = pode continuar. Sem rede deixa continuar: o servidor decide. */
export async function ensureBiRegistered(): Promise<boolean> {
  try {
    const s = await idApi.me();
    if (s.registered || !s.required) return true;
  } catch {
    return true;
  }
  return openBiPrompt();
}