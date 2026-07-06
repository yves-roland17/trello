import { getEnvVar } from "@/utils/env";

export const TRELLO_API_KEY = getEnvVar("EXPO_PUBLIC_TRELLO_API_KEY");
export const BASE_URL = "https://api.trello.com/1";
console.log("API KEY:", TRELLO_API_KEY);
