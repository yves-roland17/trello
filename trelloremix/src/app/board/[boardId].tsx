import { View, Text, ScrollView, Pressable, Modal, TextInput, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { createList } from "@/services/list.service";
import ListColumn from "@/components/ListColumn";
import { useLocalSearchParams } from "expo-router";
import { get_Lists } from "@/services/list.service";
import { types_list } from "@/types/types_liste";
export default function BoardScreen() {
    const { width } = useWindowDimensions();
    const [modalVisible, setModalVisible] = useState(false);
    const [nomListe, setNomListe] = useState("");
    const { boardId, boardName } = useLocalSearchParams<{
        boardId: string;
        boardName: string;
    }>();
    let [list, setList] = useState<types_list[]>([]);
    useEffect(() => {
        const fetchLists = async () => {
            list = await get_Lists(boardId);
            setList(list);
        };
        fetchLists();
         fetchLists();

    const interval = setInterval(fetchLists, 1000);

    return () => clearInterval(interval);
    }, [boardId]);
    return (<SafeAreaView className="flex-1 bg-gray-100">

    
      <View className="px-5 py-4 bg-white border-b border-gray-200 
                       flex-row items-center justify-between">
        <Pressable onPress={() => router.back()}>
          <Text className="text-blue-600 text-sm font-medium">← Retour</Text>
        </Pressable>
        <Text className="text-lg font-bold text-gray-900">{boardName}</Text>
        <Pressable onPress={() => setModalVisible(true)} className="bg-blue-600 px-3 py-1 rounded-lg">
          <Text className="text-white font-bold text-sm">+ Liste</Text>
        </Pressable>
      </View>

     
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 12, gap: 12 }}>
        {list.map((list, index) => (<Animated.View key={list.id} entering={FadeInDown.delay(index * 100)}>
            <ListColumn title={list.name} screenWidth={width} listId={list.id}/>
            
          </Animated.View>))}
      </ScrollView>

      
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        
        <Pressable className="flex-1 bg-black/50 justify-end" onPress={() => setModalVisible(false)}>
          
          <Pressable className="bg-white rounded-t-3xl px-6 pt-6 pb-10">

            
            <View className="w-12 h-1 bg-gray-300 rounded-full self-center mb-6"/>

            
            <Text className="text-xl font-bold text-gray-900 mb-1">
              Nouvelle liste
            </Text>
            <Text className="text-sm text-gray-400 mb-6">
              Ajouter une colonne à ce tableau
            </Text>

            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Nom de la liste
            </Text>
            <TextInput value={nomListe} onChangeText={setNomListe} placeholder="Ex : EN REVIEW, BLOQUÉ..." placeholderTextColor="#9CA3AF" autoFocus className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900 
                         text-base border border-gray-200 mb-6"/>

            
            <View className="flex-row gap-3">
              <Pressable onPress={() => {
            setModalVisible(false);
            setNomListe("");
        }} className="flex-1 py-3 rounded-xl border border-gray-200 
                           items-center">
                <Text className="text-gray-600 font-semibold">Annuler</Text>
              </Pressable>

              <Pressable onPress={async () => {
            if (nomListe.trim()) {
                await createList(boardId, nomListe);
                setModalVisible(false);
                setNomListe("");
            }
        }} className="flex-1 py-3 rounded-xl items-center" style={{
            backgroundColor: nomListe.trim() ? "#0652DD" : "#CBD5E1"
        }}>
                <Text className="text-white font-bold">Créer la liste</Text>
              </Pressable>
            </View>

          </Pressable>
        </Pressable>
      </Modal>

    </SafeAreaView>);
}
