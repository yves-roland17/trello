import AsyncStorage from '@react-native-async-storage/async-storage';
import { getEnvVar } from '@/utils/env';
import { types_list } from '@/types/types_liste';

const BASE = "https://api.trello.com/1";

async function getAuthParams() {
  const KEY = getEnvVar("EXPO_PUBLIC_TRELLO_API_KEY");
  const token = await AsyncStorage.getItem("token") ?? "";
  
  if (!KEY || !token) {
    throw new Error("Clé API ou token manquant");
  }
  
  return { KEY, token };
}

export const createList = async (boardId: string, name: string) => {
  const { KEY, token } = await getAuthParams();
  const response = await fetch(`${BASE}/boards/${boardId}/lists?name=${name}&key=${KEY}&token=${token}`, { 
    method: "POST",
    headers: {
      "Accept": "application/json"
    }
  });
  return response.json();
};

export const get_Lists = async (boardId: string) => {
  const { KEY, token } = await getAuthParams();
  const rec = await fetch(`${BASE}/boards/${boardId}/lists?key=${KEY}&token=${token}`);
  return await rec.json();
};

export const update_list = async (listid: string, name: string) => {
  const { KEY, token } = await getAuthParams();
  const rec = await fetch(`${BASE}/lists/${listid}?key=${KEY}&token=${token}`, {
    method: "PUT",
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: `${name}`
    })
  });
  return rec.json();
};

export const get_cards = async (listId: string) => {
  const { KEY, token } = await getAuthParams();
  const rec = await fetch(`${BASE}/lists/${listId}/cards?key=${KEY}&token=${token}`);
  return await rec.json();
};
