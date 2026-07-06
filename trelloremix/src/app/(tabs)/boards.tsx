import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput, StatusBar, } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useBoards } from "@/hooks/useBoards";
import type { Board } from "@/types/trello";
import { Href } from 'expo-router';
const BG_COLORS = [
    "#0079BF", "#D29034", "#519839", "#B04632",
    "#89609E", "#CD5A91", "#4BBF6B", "#00AECC",
];
interface BoardModalProps {
    visible: boolean;
    initial?: Board | null;
    onClose: () => void;
    onSubmit: (name: string, desc: string) => Promise<void>;
}
function BoardModal({ visible, initial, onClose, onSubmit }: BoardModalProps) {
    const [name, setName] = useState("");
    const [desc, setDesc] = useState("");
    const [saving, setSaving] = useState(false);
    useEffect(() => {
        if (visible) {
            setName(initial?.name ?? "");
            setDesc(initial?.desc ?? "");
        }
    }, [visible, initial]);
    const handleSubmit = async () => {
        if (!name.trim())
            return;
        setSaving(true);
        try {
            await onSubmit(name.trim(), desc.trim());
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
            {initial ? "Modifier le board" : "Nouveau board"}
          </Text>

          <Text className="text-sm font-semibold text-gray-600 mb-1">Nom *</Text>
          <TextInput className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900 mb-4" placeholder="Ex: Backlog produit" value={name} onChangeText={setName} autoFocus/>

          <Text className="text-sm font-semibold text-gray-600 mb-1">Description</Text>
          <TextInput className="border border-gray-200 rounded-xl px-4 py-3 text-gray-900 mb-6" placeholder="Optionnelle" value={desc} onChangeText={setDesc} multiline numberOfLines={3} textAlignVertical="top"/>

          <TouchableOpacity className="bg-blue-500 rounded-xl py-4 items-center mb-3" onPress={handleSubmit} disabled={saving || !name.trim()}>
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
interface BoardCardProps {
    board: Board;
    index: number;
    onPress: () => void;
    onEdit: () => void;
    onDelete: () => void;
}
function BoardCard({ board, index, onPress, onEdit, onDelete }: BoardCardProps) {
    const bgColor = board.prefs?.backgroundColor ?? BG_COLORS[index % BG_COLORS.length];
    const confirmDelete = () => Alert.alert("Supprimer le board", `Supprimer "${board.name}" ? Cette action est irréversible.`, [
        { text: "Annuler", style: "cancel" },
        { text: "Supprimer", style: "destructive", onPress: onDelete },
    ]);
    return (<TouchableOpacity className="rounded-2xl overflow-hidden mb-3 shadow-sm" onPress={onPress} activeOpacity={0.85}>
      
      <View className="h-16" style={{ backgroundColor: bgColor }}/>

      
      <View className="bg-white px-4 py-3 flex-row items-center">
        <View className="flex-1">
          <Text className="text-gray-900 font-bold text-base" numberOfLines={1}>
            {board.name}
          </Text>
          {board.desc ? (<Text className="text-gray-400 text-xs mt-0.5" numberOfLines={1}>
              {board.desc}
            </Text>) : null}
        </View>

        <TouchableOpacity className="px-2 py-1 mr-1" onPress={onEdit} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text className="text-gray-400 text-xs font-bold">modifier</Text>
        </TouchableOpacity>
        <TouchableOpacity className="px-2 py-1" onPress={confirmDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text className="text-red-400 text-xs font-bold">supprimer</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>);
}
export default function BoardsScreen() {
    const router = useRouter();
    const { workspaceId, workspaceName } = useLocalSearchParams<{
        workspaceId: string;
        workspaceName: string;
    }>();
    const { boards, loading, error, fetchBoards, addBoard, editBoard, removeBoard } = useBoards(workspaceId);
    const [modalVisible, setModalVisible] = useState(false);
    const [editTarget, setEditTarget] = useState<Board | null>(null);
    useEffect(() => {
        fetchBoards();
    }, [workspaceId]);
    const openCreate = () => {
        setEditTarget(null);
        setModalVisible(true);
    };
    const openEdit = (board: Board) => {
        setEditTarget(board);
        setModalVisible(true);
    };
    const handleSubmit = async (name: string, desc: string) => {
        if (editTarget) {
            await editBoard(editTarget.id, { name, desc });
        }
        else {
            await addBoard(name, desc);
        }
    };
    const handleDelete = async (board: Board) => {
        try {
            await removeBoard(board.id);
        }
        catch (e: any) {
            Alert.alert("Erreur", e.message);
        }
    };
    return (<View className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content"/>

      
      <View className="bg-white px-5 pt-12 pb-4 shadow-sm flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-3 p-1">
          <Text className="text-blue-500 text-lg font-semibold">‹ Retour</Text>
        </TouchableOpacity>
        <Text className="text-xl font-extrabold text-gray-900 flex-1" numberOfLines={1}>
          {workspaceName ?? "Boards"}
        </Text>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="px-4 py-4 pb-10">
        
        {loading && <ActivityIndicator size="large" color="#3B82F6" className="mt-10"/>}

        
        {!loading && error && (<View className="items-center mt-10">
            <Text className="text-red-400 text-center mb-3">{error}</Text>
            <TouchableOpacity onPress={() => fetchBoards()}>
              <Text className="text-blue-500 font-semibold">Réessayer</Text>
            </TouchableOpacity>
          </View>)}

        
        {!loading && !error && (<>
            {boards.length === 0 ? (<View className="items-center mt-10">
                <Text className="text-gray-400 text-sm">Aucun board dans ce workspace</Text>
              </View>) : (boards.map((board, index) => (<BoardCard key={board.id} board={board} index={index} onPress={() => router.push({
                    pathname: `/board/[boardId]` as any,
                    params: { boardId: board.id, boardName: board.name },
                })} onEdit={() => openEdit(board)} onDelete={() => handleDelete(board)}/>)))}
          </>)}

        
        {!loading && !error && (<TouchableOpacity className="mt-2 py-4 items-center rounded-2xl border border-dashed border-blue-300 bg-blue-50" onPress={openCreate}>
            <Text className="text-blue-500 font-semibold text-sm">+ Nouveau Board</Text>
          </TouchableOpacity>)}
      </ScrollView>

      
      <BoardModal visible={modalVisible} initial={editTarget} onClose={() => setModalVisible(false)} onSubmit={handleSubmit}/>
    </View>);
}
