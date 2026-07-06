import { useState, useCallback } from "react";
import { getWorkspaces, createWorkspace, updateWorkspace, deleteWorkspace, } from "@/services/api";
import type { Workspace, CreateWorkspacePayload, UpdateWorkspacePayload } from "@/types/trello";
export function useWorkspaces() {
    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fetchWorkspaces = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getWorkspaces();
            setWorkspaces(data);
        }
        catch (e: any) {
            setError(e.message ?? "Erreur inconnue");
        }
        finally {
            setLoading(false);
        }
    }, []);
    const addWorkspace = useCallback(async (payload: CreateWorkspacePayload) => {
        setError(null);
        try {
            const created = await createWorkspace(payload);
            setWorkspaces((prev) => [...prev, created]);
            return created;
        }
        catch (e: any) {
            setError(e.message ?? "Erreur lors de la création");
            throw e;
        }
    }, []);
    const editWorkspace = useCallback(async (workspaceId: string, payload: UpdateWorkspacePayload) => {
        setError(null);
        try {
            const updated = await updateWorkspace(workspaceId, payload);
            setWorkspaces((prev) => prev.map((ws) => (ws.id === workspaceId ? { ...ws, ...updated } : ws)));
            return updated;
        }
        catch (e: any) {
            setError(e.message ?? "Erreur lors de la modification");
            throw e;
        }
    }, []);
    const removeWorkspace = useCallback(async (workspaceId: string) => {
        setError(null);
        try {
            await deleteWorkspace(workspaceId);
            setWorkspaces((prev) => prev.filter((ws) => ws.id !== workspaceId));
        }
        catch (e: any) {
            setError(e.message ?? "Erreur lors de la suppression");
            throw e;
        }
    }, []);
    return {
        workspaces,
        loading,
        error,
        fetchWorkspaces,
        addWorkspace,
        editWorkspace,
        removeWorkspace,
    };
}
