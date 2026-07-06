import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput, StatusBar, Image, } from "react-native";
import { Link, useRouter } from "expo-router";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { removeToken, getToken } from "@/services/api";
import type { Workspace } from "@/types/trello";
const COLORS = ["#3B82F6", "#8B5CF6", "#10B981", "#0EA5E9", "#F59E0B", "#EF4444", "#EC4899"];
interface WorkspaceModalProps {
    visible: boolean;
    initial?: Workspace | null;
    onClose: () => void;
    onSubmit: (displayName: string, desc: string) => Promise<void>;
}
function WorkspaceModal({ visible, initial, onClose, onSubmit }: WorkspaceModalProps) {
    const [displayName, setDisplayName] = useState("");
    const [desc, setDesc] = useState("");
    const [saving, setSaving] = useState(false);
    useEffect(() => {
        if (visible) {
            setDisplayName(initial?.displayName ?? "");
            setDesc(initial?.desc ?? "");
        }
    }, [visible, initial]);
    const handleSubmit = async () => {
        if (!displayName.trim())
            return;
        setSaving(true);
        try {
            await onSubmit(displayName.trim(), desc.trim());
            onClose();
        }
        catch {
        }
        finally {
            setSaving(false);
        }
    };
    return (<Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/40">
        <View className="bg-white rounded-t-3xl px-6 pt-6 pb-10">
          <Text className="text-xl font-bold text-gray-900 mb-5">
            {initial ? "Modifier le workspace" : "Nouveau workspace"}
          </Text>

          <Text className="text-sm font-semibold text-gray-600 mb-1">Nom *</Text>
          <TextInput className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900 mb-4" placeholder="Ex: Mon équipe" value={displayName} onChangeText={setDisplayName} autoFocus/>

          <Text className="text-sm font-semibold text-gray-600 mb-1">Description</Text>
          <TextInput className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900 mb-6" placeholder="Optionnelle" value={desc} onChangeText={setDesc} multiline numberOfLines={3} textAlignVertical="top"/>

          <TouchableOpacity className="bg-blue-500 rounded-xl py-4 items-center mb-3" onPress={handleSubmit} disabled={saving || !displayName.trim()}>
            {saving ? (<ActivityIndicator color="white"/>) : (<Text className="text-white font-bold text-base">
                {initial ? "Enregistrer" : "Créer"}
              </Text>)}
          </TouchableOpacity>

          <TouchableOpacity className="py-3 items-center" onPress={onClose} disabled={saving}>
            <Text className="text-gray-500 font-medium">Annuler</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>);
}
interface WorkspaceRowProps {
    ws: Workspace;
    index: number;
    onPress: () => void;
    onEdit: () => void;
    onDelete: () => void;
}
function WorkspaceRow({ ws, index, onPress, onEdit, onDelete }: WorkspaceRowProps) {
    const color = COLORS[index % COLORS.length];
    const initial = ws.displayName[0]?.toUpperCase() ?? "?";
    const confirmDelete = () => Alert.alert("Supprimer le workspace", `Supprimer "${ws.displayName}" ? Cette action est irréversible.`, [
        { text: "Annuler", style: "cancel" },
        { text: "Supprimer", style: "destructive", onPress: onDelete },
    ]);
    return (<TouchableOpacity className="flex-row items-center px-4 py-3 active:bg-gray-50" onPress={onPress}>
      
      <View className="w-11 h-11 rounded-xl items-center justify-center mr-4" style={{ backgroundColor: color }}>
        <Text className="text-white font-bold text-base">{initial}</Text>
      </View>

      
      <View className="flex-1">
        <Text className="text-gray-900 font-semibold text-[15px]" numberOfLines={1}>
          {ws.displayName}
        </Text>
        {ws.desc ? (<Text className="text-gray-400 text-xs mt-0.5" numberOfLines={1}>
            {ws.desc}
          </Text>) : null}
      </View>

      
      <TouchableOpacity className="px-2 py-1 mr-1" onPress={onEdit} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Text className="text-gray-400 text-xs">modifier</Text>
      </TouchableOpacity>
      <TouchableOpacity className="px-2 py-1" onPress={confirmDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Text className="text-red-400 text-xs">supprimer</Text>
      </TouchableOpacity>

      <Text className="text-gray-300 text ml-1">›</Text>
    </TouchableOpacity>);
}
export default function WorkspacesScreen() {
    const router = useRouter();
    const { workspaces, loading, error, fetchWorkspaces, addWorkspace, editWorkspace, removeWorkspace } = useWorkspaces();
    const [modalVisible, setModalVisible] = useState(false);
    const [editTarget, setEditTarget] = useState<Workspace | null>(null);
    useEffect(() => {
        fetchWorkspaces();
    }, []);

    useEffect(() => {
      if (!error)
        return;
      if (typeof error === "string" && error.includes("Not authenticated")) {
        (async () => {
          try {
            await removeToken();
          }
          catch (e) {
            console.error("Error removing token during unauth redirect", e);
          }
          router.replace("/auth");
        })();
      }
    }, [error, router]);
    const openCreate = () => {
        setEditTarget(null);
        setModalVisible(true);
    };
    const openEdit = (ws: Workspace) => {
        setEditTarget(ws);
        setModalVisible(true);
    };
    const handleSubmit = async (displayName: string, desc: string) => {
        if (editTarget) {
            await editWorkspace(editTarget.id, { displayName, desc });
        }
        else {
            await addWorkspace({ displayName, desc });
        }
    };
    const handleDelete = async (ws: Workspace) => {
        try {
            await removeWorkspace(ws.id);
        }
        catch (e: any) {
            Alert.alert("Erreur", e.message);
        }
    };
    return (<View className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content"/>

      
      <View className="bg-white px-5 pt-12 pb-4 shadow-sm">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-extrabold text-gray-900">Workspaces</Text>
          <View className="flex-row items-center space-x-3">
            <TouchableOpacity className="px-3 py-2 rounded-lg" onPress={() => router.push("/(tabs)/profile") }>
              <Text className="text-blue-500 font-medium">Profil</Text>
            </TouchableOpacity>
            <TouchableOpacity className="px-3 py-2 rounded-lg" onPress={() => {
                Alert.alert("Se déconnecter", "Voulez-vous vous déconnecter ?", [
                  { text: "Annuler", style: "cancel" },
                  { text: "Déconnexion", style: "destructive", onPress: async () => {
                      try {
                        console.log('[Workspaces] Logout requested');
                        await removeToken();
                        const post = await getToken();
                        console.log('[Workspaces] Token after removeToken():', post);
                        console.log('[Workspaces] Token removed, navigating to /auth');
                        router.replace("/auth");
                      } catch (e: any) {
                        console.error('[Workspaces] Logout error:', e);
                        Alert.alert("Erreur", e.message ?? "Impossible de se déconnecter");
                      }
                  } },
                ]);
            }}>
              <Text className="text-red-500 font-medium">Déconnexion</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="px-4 py-4 pb-10">
        
        {loading && <ActivityIndicator size="large" color="#3B82F6" className="mt-10"/>}

        
        {!loading && error && (<View className="items-center mt-10">
            <Text className="text-red-400 text-center mb-3">{error}</Text>
            <TouchableOpacity onPress={fetchWorkspaces}>
              <Text className="text-blue-500 font-semibold">Réessayer</Text>
            </TouchableOpacity>
          </View>)}

        
        {!loading && !error && (<View className="bg-white rounded-2xl overflow-hidden shadow-sm">
            {workspaces.length === 0 ? (<View className="py-10 items-center">
                <Text className="text-gray-400 text-sm">Aucun workspace pour l'instant</Text>
              </View>) : (workspaces.map((ws, index) => (<View key={ws.id}>
                  <WorkspaceRow ws={ws} index={index} onPress={() => router.push({
                    pathname: "/(tabs)/boards",
                    params: { workspaceId: ws.id, workspaceName: ws.displayName },
                })} onEdit={() => openEdit(ws)} onDelete={() => handleDelete(ws)}/>
                  {index < workspaces.length - 1 && (<View className="h-px bg-gray-100 ml-16"/>)}
                </View>)))}
          </View>)}

        
        <TouchableOpacity className="mt-3 py-4 items-center rounded-2xl border border-dashed border-blue-300 bg-blue-50" onPress={openCreate}>
          <Text className="text-blue-500 font-semibold text-sm">+ Nouveau Workspace</Text>
        </TouchableOpacity>
      </ScrollView>

      
      <WorkspaceModal visible={modalVisible} initial={editTarget} onClose={() => setModalVisible(false)} onSubmit={handleSubmit}/>
    </View>);
}
