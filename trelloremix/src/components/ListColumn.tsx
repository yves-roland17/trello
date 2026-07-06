import { get_cards } from "@/services/list.service";
import { types_card } from "@/types/types_liste";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View, ScrollView, Pressable, Modal, TextInput, useWindowDimensions } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
type Props = {
    title: string;
    screenWidth: number;
    listId: string;
};
export default function ListColumn({ title, screenWidth, listId }: Props) {
    let [cards, setCards] = useState<types_card[]>([]);
    useEffect(() => {
        const fetchCards = async () => {
            cards = await get_cards(listId);
            setCards(cards);
        };
        fetchCards();
    }, []);
    const getColumnWidth = (width: number) => {
        if (width >= 900)
            return 320;
        if (width >= 600)
            return width * 0.45;
        return width * 0.8;
    };
    const columnWidth = getColumnWidth(screenWidth);
    return (<View style={{ width: columnWidth }} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
      
      <Text className="text-base font-bold text-gray-800 mb-4 flex justify-space-between items-center">
        {title} 
      </Text>
       <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
      {cards.map((card, index) => {
        return (
      <Pressable
        
        onPress={() => router.push({
          pathname: "/card/[cardId]",
          params: { cardId: card.id , cardName: card.name}, 
        })}
      >
        <Animated.View entering={FadeIn.duration(300)} className="bg-gray-100 p-3 rounded-xl mb-3">
        <Text className="text-gray-800 font-medium bg-gray-200 p-2 rounded">
          {card.name}
        </Text>
        <Text className="text-xs text-gray-500 mt-1">
          
        </Text>
      </Animated.View>
      </Pressable> )})}
        </ScrollView>
      <Animated.View entering={FadeIn.delay(120)} className="bg-gray-100 p-3 rounded-xl mb-3">
        <Text>Deuxième tâche</Text>
      </Animated.View>

      
      <TouchableOpacity className="mt-3  bg-blue-500 py-3 rounded-xl">
        <Text className="text-white text-center  font-semibold">
          + Ajouter une carte
        </Text>
      </TouchableOpacity>
    </View>);
}
