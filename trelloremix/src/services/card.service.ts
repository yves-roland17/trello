import { getEnvVar } from "@/utils/env";
import type { AppMember, Card, CreateCardInput, UpdateCardInput } from "@/hooks/useCards";
const API_URL = "https://api.trello.com/1";
type ApiCard = {
    id: string;
    idList: string;
    name: string;
    desc?: string;
    labels?: {
        name?: string;
        color?: string;
    }[];
    idMembers?: string[];
    due?: string | null;
};
type Config = {
    apiKey: string;
    token: string;
    defaultListId: string;
    defaultMemberId?: string;
};
function getApiConfig(): Config | null {
    const apiKey = getEnvVar("EXPO_PUBLIC_TRELLO_API_KEY") || process.env.API_KEY || "";
    const token = getEnvVar("EXPO_PUBLIC_TRELLO_TOKEN") || process.env.TOKEN || "";
    const defaultListId = getEnvVar("EXPO_PUBLIC_TRELLO_DEFAULT_LIST_ID") || process.env.DEFAULT_LIST_ID || "";
    const defaultMemberId = getEnvVar("EXPO_PUBLIC_TRELLO_DEFAULT_MEMBER_ID") || process.env.DEFAULT_MEMBER_ID;
    if (!apiKey || !token || !defaultListId) {
        return null;
    }
    return { apiKey, token, defaultListId, defaultMemberId };
}
function toCard(apiCard: ApiCard): Card {
    return {
        id: apiCard.id,
        listId: apiCard.idList,
        title: apiCard.name,
        description: apiCard.desc || "",
        labels: apiCard.labels?.map((label) => label.name || label.color || "Label").filter(Boolean) ?? [],
        memberIds: apiCard.idMembers ?? [],
        dueDate: apiCard.due ?? undefined,
    };
}
async function apiRequest<T>(path: string, init?: RequestInit, params?: Record<string, string | undefined>) {
    const config = getApiConfig();
    if (!config) {
        throw new Error("Configuration API ");
    }
    const searchParams = new URLSearchParams({
        key: config.apiKey,
        token: config.token,
    });
    Object.entries(params ?? {}).forEach(([key, value]) => {
        if (value) {
            searchParams.set(key, value);
        }
    });
    const response = await fetch(`${API_URL}${path}?${searchParams.toString()}`, init);
    if (!response.ok) {
        const message = await response.text();
        throw new Error(`Erreur API ${response.status}: ${message}`);
    }
    if (response.status === 204) {
        return undefined as T;
    }
    return (await response.json()) as T;
}
export function isApiConfigured() {
    return Boolean(getApiConfig());
}
export function getConfiguredMembers(): AppMember[] {
    const config = getApiConfig();
    if (!config?.defaultMemberId) {
        return [];
    }
    return [
        {
            id: config.defaultMemberId,
            name: "Membre Trello",
            email: "",
            role: "User",
        },
    ];
}
export async function getCardsFrom(listId?: string) {
    const config = getApiConfig();
    const targetListId = listId || config?.defaultListId;
    if (!targetListId) {
        throw new Error("Aucune liste configurée pour charger les cartes");
    }
    const cards = await apiRequest<ApiCard[]>(`/lists/${targetListId}/cards`, undefined, {
        fields: "id,idList,name,desc,due",
        members: "true",
        member_fields: "fullName,username",
    });
    return cards.map(toCard);
}
export async function createCard(input: CreateCardInput) {
    const config = getApiConfig();
    const idList = input.listId || config?.defaultListId;
    if (!idList) {
        throw new Error("Aucun idList fourni pour créer la carte.");
    }
    const card = await apiRequest<ApiCard>("/cards", { method: "POST" }, {
        idList,
        name: input.title.trim(),
        desc: input.description?.trim(),
        due: input.dueDate,
    });
    if (input.memberIds?.length) {
        await Promise.all(input.memberIds.map((memberId) => assignMember(card.id, memberId)));
    }
    return { ...toCard(card),
        memberIds: input.memberIds ?? card.idMembers ?? [],
    };
}
export async function updateCard(cardId: string, input: UpdateCardInput) {
    const card = await apiRequest<ApiCard>(`/cards/${cardId}`, { method: "PUT" }, {
        idList: input.listId,
        name: input.title?.trim(),
        desc: input.description?.trim(),
        due: input.dueDate,
    });
    return toCard(card);
}
export async function deleteCard(cardId: string) {
    await apiRequest(`/cards/${cardId}`, { method: "DELETE" });
}
export async function assignMember(cardId: string, memberId: string) {
    await apiRequest(`/cards/${cardId}/idMembers`, { method: "POST" }, { value: memberId });
}
export async function removeMember(cardId: string, memberId: string) {
    await apiRequest(`/cards/${cardId}/idMembers/${memberId}`, { method: "DELETE" });
}
