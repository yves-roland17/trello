import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCards } from "@/hooks/useCards";
const memberColors = ["rgb(15, 118, 110)", "rgb(17, 24, 39)", "rgb(220, 38, 38)"];
export default function CardDetailScreen() {
    const router = useRouter();
    const { cardId } = useLocalSearchParams<{
        cardId: string;
    }>();
    const { assignMember, getCardById, members, updateCard } = useCards();
    const card = getCardById(cardId);
    const assigned = members.filter((member) => card?.memberIds.includes(member.id));
    const [title, setTitle] = useState(card?.title ?? "");
    const [description, setDescription] = useState(card?.description ?? "");
    const [isMemberPickerOpen, setMemberPickerOpen] = useState(false);
    useEffect(() => {
        setTitle(card?.title ?? "");
        setDescription(card?.description ?? "");
    }, [card?.description, card?.title]);
    const handleSave = async () => {
        if (!card)
            return;
        try {
            await updateCard(card.id, { title, description });
            Alert.alert("Carte mise à jour", "Les changements ont été enregistrés.");
        }
        catch (saveError) {
            Alert.alert("Erreur", saveError instanceof Error ? saveError.message : "Impossible de mettre à jour la carte.");
        }
    };
    const handleToggleMember = async (memberId: string) => {
        if (!card)
            return;
        try {
            await assignMember(card.id, memberId);
        }
        catch (assignError) {
            Alert.alert("Erreur", assignError instanceof Error ? assignError.message : "Impossible de modifier les membres.");
        }
    };
    if (!card) {
        return (<SafeAreaView className="flex-1 bg-paper" edges={["top", "bottom"]}>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-base font-black text-ink">Carte introuvable</Text>
          <Pressable className="mt-5 rounded-lg bg-brand px-5 py-3" onPress={() => router.back()}>
            <Text className="font-black text-white">Retour</Text>
          </Pressable>
        </View>
      </SafeAreaView>);
    }
    return (<SafeAreaView className="flex-1 bg-paper" edges={["top", "bottom"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <ScrollView className="flex-1" contentContainerClassName="px-6 pb-8 pt-4">
          <View className="flex-row items-center">
            <Pressable className="flex-row items-center py-2" onPress={() => router.back()}>
              <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm">
                <Text className="text-xl font-black text-slate-600">{"<"}</Text>
              </View>
              <Text className="font-bold text-slate-600">Retour</Text>
            </Pressable>
          </View>

          <View className="mt-8">
            <TextInput className="text-3xl font-black leading-tight text-ink" onChangeText={setTitle} placeholder="Titre de la carte" placeholderTextColor="#94a3b8" value={title}/>
            <TextInput className="mt-4 min-h-20 text-base leading-6 text-slate-500" multiline onChangeText={setDescription} placeholder="Description..." placeholderTextColor="#94a3b8" textAlignVertical="top" value={description}/>
          </View>

          <View className="mt-6 h-px bg-slate-200"/>

          <View className="py-6">
            <View className="flex-row items-center">
              <Text className="mr-3 text-lg text-slate-500">=</Text>
              <Text className="text-base font-black text-ink">Liste</Text>
            </View>

            <View className="mt-4 self-start rounded-lg bg-white px-4 py-3 shadow-sm">
              <Text className="text-xs font-black uppercase text-brand">{card.listId}</Text>
            </View>
          </View>

          <View className="h-px bg-slate-200"/>

          <View className="py-6">
            <View className="flex-row items-center">
              <Text className="mr-3 text-lg text-slate-500">@</Text>
              <Text className="text-base font-black text-ink">Membres assignes</Text>
            </View>

            <View className="mt-5 flex-row flex-wrap items-center gap-3">
              {assigned.length > 0 ? (assigned.map((member, index) => (<View key={member.id} className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: memberColors[index % memberColors.length] }}>
                    <Text className="font-black text-white">{member.name.trim().charAt(0)}</Text>
                  </View>))) : (<Text className="text-sm font-semibold text-slate-400">Aucun membre</Text>)}

              <Pressable className="h-11 w-11 items-center justify-center rounded-full bg-slate-200" onPress={() => setMemberPickerOpen((current) => !current)}>
                <Text className="text-2xl font-light text-slate-600">+</Text>
              </Pressable>
            </View>

            <Pressable className="mt-5 flex-row items-center rounded-lg bg-white px-4 py-4 shadow-sm" onPress={() => setMemberPickerOpen((current) => !current)}>
              <Text className="mr-4 text-2xl font-light text-brand">+</Text>
              <Text className="font-black text-brand">Assigner un membre</Text>
            </Pressable>

            {isMemberPickerOpen ? (<View className="mt-4 gap-3">
                {members.map((member, index) => {
                const isAssigned = assigned.some((item) => item.id === member.id);
                return (<Pressable key={member.id} className="flex-row items-center justify-between rounded-lg bg-white px-4 py-4 shadow-sm" onPress={() => handleToggleMember(member.id)}>
                      <View className="flex-row items-center">
                        <View className="mr-3 h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: memberColors[index % memberColors.length] }}>
                          <Text className="font-black text-white">{member.name.trim().charAt(0)}</Text>
                        </View>
                        <Text className="font-black text-ink">{member.name}</Text>
                      </View>

                      <Text className={isAssigned ? "font-black text-brand" : "font-black text-slate-300"}>{isAssigned ? "Actif" : "Ajouter"}</Text>
                    </Pressable>);
            })}
              </View>) : null}
          </View>
        </ScrollView>

        <View className="px-6 pb-6 pt-4">
          <Pressable className="rounded-lg bg-green-700 px-6 py-4 shadow-sm" onPress={handleSave}>
            <Text className="text-center text-base font-black text-white">Sauvegarder</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>);
}
