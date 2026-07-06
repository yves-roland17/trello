import AsyncStorage from "@react-native-async-storage/async-storage";
import { getEnvVar } from "@/utils/env";
import type { Workspace, Board, Card, CreateWorkspacePayload, UpdateWorkspacePayload, CreateBoardPayload, UpdateBoardPayload, } from "@/types/trello";
const BASE_URL = "https://api.trello.com/1";
const API_KEY = getEnvVar("EXPO_PUBLIC_TRELLO_API_KEY");

export const saveToken = (token: string) => AsyncStorage.setItem("token", token);
export const getToken = () => AsyncStorage.getItem("token");
export const removeToken = () => AsyncStorage.removeItem("token");
async function request<T>(path: string, options: RequestInit = {}, extraParams: Record<string, string> = {}): Promise<T> {
    const token = await getToken();
    if (!token) {
        throw new Error("Not authenticated: no token found");
    }
    const params = new URLSearchParams({
        key: API_KEY,
        token,
        ...extraParams,
    });
    const url = `${BASE_URL}${path}?${params.toString()}`;
    const res = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers ?? {}),
        },
    });
    if (!res.ok) {
        const text = await res.text();
        throw new Error(`Erreur ${res.status}: ${text}`);
    }
    const text = await res.text();
    if (!text) {
        return {} as T;
    }
    try {
        return JSON.parse(text);
    }
    catch (e: any) {
        console.error("Failed to parse response:", text);
        throw new Error(`Réponse invalide du serveur: ${text}`);
    }
}
export const getWorkspaces = (): Promise<Workspace[]> => request<Workspace[]>("/members/me/organizations");
export const getWorkspace = (workspaceId: string): Promise<Workspace> => request<Workspace>(`/organizations/${workspaceId}`);
export const createWorkspace = (payload: CreateWorkspacePayload): Promise<Workspace> => request<Workspace>("/organizations", {
    method: "POST",
    body: JSON.stringify(payload),
});
export const updateWorkspace = (workspaceId: string, payload: UpdateWorkspacePayload): Promise<Workspace> => request<Workspace>(`/organizations/${workspaceId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
});
export const deleteWorkspace = (workspaceId: string): Promise<void> => request<void>(`/organizations/${workspaceId}`, { method: "DELETE" });
export const getWorkspaceBoards = (workspaceId: string): Promise<Board[]> => request<Board[]>(`/organizations/${workspaceId}/boards`);
export const getBoard = (boardId: string): Promise<Board> => request<Board>(`/boards/${boardId}`);
export const createBoard = (payload: CreateBoardPayload): Promise<Board> => request<Board>("/boards", {
    method: "POST",
    body: JSON.stringify({ defaultLists: false, ...payload }),
});
export const updateBoard = (boardId: string, payload: UpdateBoardPayload): Promise<Board> => request<Board>(`/boards/${boardId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
});
export const deleteBoard = (boardId: string): Promise<void> => request<void>(`/boards/${boardId}`, { method: "DELETE" });
export const getListCards = (listId: string): Promise<Card[]> => request<Card[]>(`/lists/${listId}/cards`);
export const getCard = (cardId: string): Promise<Card> => request<Card>(`/cards/${cardId}`);
export const createCard = (listId: string, name: string, desc?: string): Promise<Card> => request<Card>("/cards", {
    method: "POST",
    body: JSON.stringify({ idList: listId, name, desc }),
});
export const updateCard = (cardId: string, fields: Partial<Card>): Promise<Card> => request<Card>(`/cards/${cardId}`, {
    method: "PUT",
    body: JSON.stringify(fields),
});
export const deleteCard = (cardId: string): Promise<void> => request<void>(`/cards/${cardId}`, { method: "DELETE" });
