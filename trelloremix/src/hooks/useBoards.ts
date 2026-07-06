import { useState, useCallback } from "react";
import { getWorkspaceBoards, createBoard, updateBoard, deleteBoard, archiveBoard, } from "@/services/api";
import type { Board, CreateBoardPayload, UpdateBoardPayload } from "@/types/trello";
export function useBoards(workspaceId?: string) {
    const [boards, setBoards] = useState<Board[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fetchBoards = useCallback(async (wsId?: string) => {
        const id = wsId ?? workspaceId;
        if (!id)
            return;
        setLoading(true);
        setError(null);
        try {
            const data = await getWorkspaceBoards(id);
            setBoards(data.filter((b) => !b.closed));
        }
        catch (e: any) {
            setError(e.message ?? "Erreur inconnue");
        }
        finally {
            setLoading(false);
        }
    }, [workspaceId]);
    const addBoard = useCallback(async (name: string, desc?: string) => {
        setError(null);
        try {
            const payload: CreateBoardPayload = {
                name,
                desc,
                idOrganization: workspaceId,
                defaultLists: false,
            };
            const created = await createBoard(payload);
            setBoards((prev) => [...prev, created]);
            return created;
        }
        catch (e: any) {
            setError(e.message ?? "Erreur lors de la création");
            throw e;
        }
    }, [workspaceId]);
    const editBoard = useCallback(async (boardId: string, payload: UpdateBoardPayload) => {
        setError(null);
        try {
            const updated = await updateBoard(boardId, payload);
            setBoards((prev) => prev.map((b) => (b.id === boardId ? { ...b, ...updated } : b)));
            return updated;
        }
        catch (e: any) {
            setError(e.message ?? "Erreur lors de la modification");
            throw e;
        }
    }, []);
    const closeBoard = useCallback(async (boardId: string) => {
        setError(null);
        try {
            await archiveBoard(boardId);
            setBoards((prev) => prev.filter((b) => b.id !== boardId));
        }
        catch (e: any) {
            setError(e.message ?? "Erreur lors de l'archivage");
            throw e;
        }
    }, []);
    const removeBoard = useCallback(async (boardId: string) => {
        setError(null);
        try {
            await deleteBoard(boardId);
            setBoards((prev) => prev.filter((b) => b.id !== boardId));
        }
        catch (e: any) {
            setError(e.message ?? "Erreur lors de la suppression");
            throw e;
        }
    }, []);
    return {
        boards,
        loading,
        error,
        fetchBoards,
        addBoard,
        editBoard,
        closeBoard,
        removeBoard,
    };
}
