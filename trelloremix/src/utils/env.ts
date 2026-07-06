import Constants from "expo-constants";

const extra = (Constants.expoConfig?.extra ?? Constants.manifest?.extra ?? {}) as Record<string, string | undefined>;

export function getEnvVar(name: string): string {
  return process.env[name] ?? extra[name] ?? "";
}

export function getEnvVarOrThrow(name: string): string {
  const value = getEnvVar(name);
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}
