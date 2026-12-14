/**
 * Lê uma variável de ambiente obrigatória. Chamar no momento do uso
 * (não no import) para que --dry-run e validações continuem sem segredos.
 */
export function requireEnv(name, env = process.env) {
  const value = (env[name] ?? '').trim();
  if (!value) {
    throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  }
  return value;
}
