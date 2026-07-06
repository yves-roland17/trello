import { useCallback, useEffect, useMemo, useState } from "react";
import { assignMember as assignMemberApi, createCard as createCardApi, deleteCard as deleteCardApi, getCardsFrom, getConfiguredMembers, isApiConfigured, removeMember, updateCard as updateCardApi, } from "@/services/card.service";
export type Card = {
    id: string;
    listId: string;
    title: string;
    description: string;
    labels: string[];
    memberIds: string[];
    dueDate?: string;
};
export type AppMember = {
    id: string;
    name: string;
    email?: string;
    role?: string;
};
export type CreateCardInput = {
    listId: string;
    title: string;
    description?: string;
    memberIds?: string[];
    labels?: string[];
    dueDate?: string;
};
export type UpdateCardInput = Partial<CreateCardInput>;
export function useCards(listId?: string) {
    const [cards, setCards] = useState<Card[]>([]);
    const [isLoading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const members = getConfiguredMembers();
    const isUsingApi = isApiConfigured();
    useEffect(() => {
        let isMounted = true;
        async function loadCards() {
            try {
                setLoading(true);
                setError(null);
                const loadedCards = await getCardsFrom(listId);
                if (isMounted) {
                    setCards(loadedCards);
                }
            }
            catch (loadError) {
                if (isMounted) {
                    setError(loadError instanceof Error ? loadError.message : "Impossible de charger les cartes.");
                    setCards([]);
                }
            }
            finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }
        loadCards();
        return () => {
            isMounted = false;
        };
    }, [listId]);
    const createCard = useCallback(async (input: CreateCardInput) => {
        const nextCard = await createCardApi(input);
        setCards((currentCards) => [nextCard, ...currentCards]);
        return nextCard;
    }, []);
    const updateCard = useCallback(async (cardId: string, input: UpdateCardInput) => {
        const nextCard = await updateCardApi(cardId, input);
        setCards((currentCards) => currentCards.map((card) => (card.id === cardId ? nextCard : card)));
        return nextCard;
    }, []);
    const deleteCard = useCallback(async (cardId: string) => {
        await deleteCardApi(cardId);
        setCards((currentCards) => currentCards.filter((card) => card.id !== cardId));
    }, []);
    const assignMember = useCallback(async (cardId: string, memberId: string) => {
        const currentCard = cards.find((card) => card.id === cardId);
        if (!currentCard)
            return undefined;
        const isAssigned = currentCard.memberIds.includes(memberId);
        const memberIds = isAssigned ? currentCard.memberIds.filter((id) => id !== memberId) : [...currentCard.memberIds, memberId];
        if (isAssigned) {
            await removeMember(cardId, memberId);
        }
        else {
            await assignMemberApi(cardId, memberId);
        }
        const nextCard = { ...currentCard, memberIds };
        setCards((currentCards) => currentCards.map((card) => (card.id === cardId ? nextCard : card)));
        return nextCard;
    }, [cards]);
    const getCardById = useCallback((cardId?: string) => {
        if (!cardId)
            return undefined;
        return cards.find((card) => card.id === cardId);
    }, [cards]);
    const filteredCards = useMemo(() => (listId ? cards.filter((card) => card.listId === listId) : cards), [cards, listId]);
    return { cards: filteredCards, members, createCard, updateCard, deleteCard, assignMember, getCardById, isLoading, error, isUsingApi, };
}
