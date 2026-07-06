import { useState } from "react";
import { Alert, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useCards } from "@/hooks/useCards";
type OpenPanel = "details" | "role" | null;
const currentUser = {
    name: "Membre Trello",
    email: "",
    role: "User",
};
export default function ProfileScreen() {
    const { cards } = useCards();
    const [name, setName] = useState(currentUser.name);
    const [email, setEmail] = useState(currentUser.email ?? "");
    const [role, setRole] = useState(currentUser.role ?? "");
    const [draftName, setDraftName] = useState(currentUser.name);
    const [draftEmail, setDraftEmail] = useState(currentUser.email ?? "");
    const [draftRole, setDraftRole] = useState(currentUser.role ?? "");
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
    const togglePanel = (panel: Exclude<OpenPanel, null>) => {
        setOpenPanel((current) => (current === panel ? null : panel));
    };
    const openEditProfile = () => {
        setDraftName(name);
        setDraftEmail(email);
        setDraftRole(role);
        setIsEditingProfile(true);
    };
    const closeEditProfile = () => { setIsEditingProfile(false); };
    const handleSaveProfile = () => {
        setName(draftName);
        setEmail(draftEmail);
        setRole(draftRole);
        setIsEditingProfile(false);
        Alert.alert("Profil modifié", "Tes informations ont été modifiées ");
    };
    const handleLogout = () => {
        Alert.alert("Déconnexion", "Déconnexion effectuée ");
    };
    return (<>
      <ScrollView className="flex-1 bg-[#eef6f3]" contentContainerClassName="pb-8">
        <View className="px-6 pt-12">
          <Text className="text-center text-xl font-black text-slate-900">Profil</Text>
        </View>

        <View className="mt-8 items-center px-6">
          <View className="h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-emerald-50 shadow-sm">
            <Text className="text-4xl font-black text-[#0f766e]">{name.trim().slice(0, 1)}</Text>
          </View>

          <Text className="mt-4 text-2xl font-black text-slate-900">{name || "Utilisateur"}</Text>
          <Text className="mt-1 text-sm font-semibold text-slate-500">{email || "E-mail non renseigné "}</Text>

          <Pressable className="mt-5 w-48 rounded-full bg-[#0f766e] px-5 py-4" onPress={openEditProfile}>
            <Text className="text-center text-sm font-black text-white">Modifier le profil</Text>
          </Pressable>
        </View>

        <View className="mt-8 px-6">
          <View className="overflow-hidden rounded-lg bg-white shadow-sm">
            <MenuRow icon="DC" isActive={openPanel === "details"} label="Details des creations" onPress={() => togglePanel("details")}/>
            <Panel isOpen={openPanel === "details"}>
              <InfoLine label="Workspaces" value="1"/>
                <InfoLine label="Cartes" value={String(cards.length)}/>
              <InfoLine label="Boards" value="1"/>
            </Panel>

            <MenuRow icon="RU" isActive={openPanel === "role"} label="Role utilisateur" onPress={() => togglePanel("role")}/>
            <Panel isOpen={openPanel === "role"}>
              <InfoLine label="Role actuel" value={role || "non renseigné"}/>
            </Panel>

            <MenuRow icon="D" isDanger label="Déconnexion" onPress={handleLogout}/>
          </View>
        </View>
      </ScrollView>

      <Modal animationType="fade" onRequestClose={closeEditProfile} transparent visible={isEditingProfile}>
        <View className="flex-1 justify-center bg-black/40 px-6">
          <View className="rounded-lg bg-white p-5 shadow-sm">
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-black text-[#0f766e]">Modifier mes informations </Text>
              <Pressable className="h-9 w-9 items-center justify-center rounded-full bg-slate-100" onPress={closeEditProfile}>
                <Text className="text-base font-black text-slate-700">X</Text>
              </Pressable>
            </View>

            <View className="mt-5 gap-4">
              <Field label="Nom complet" onChangeText={setDraftName} value={draftName}/>
              <Field label="Email" keyboardType="email-address" onChangeText={setDraftEmail} value={draftEmail}/>
              <Field label="Role" onChangeText={setDraftRole} value={draftRole}/>
            </View>

            <View className="mt-5 flex-row gap-3">
              <SecondaryButton label="Annuler" onPress={closeEditProfile}/>
              <PrimaryButton label="Sauvegarder" onPress={handleSaveProfile}/>
            </View>
          </View>
        </View>
      </Modal>
    </>);
}
function MenuRow({ icon, isActive = false, isDanger = false, label, onPress, }: {
    icon: string;
    isActive?: boolean;
    isDanger?: boolean;
    label: string;
    onPress: () => void;
}) {
    return (<Pressable className="flex-row items-center border-b border-slate-100 px-5 py-5" onPress={onPress}>
      <View className={`mr-4 h-10 w-10 items-center justify-center rounded-full ${isDanger ? "bg-red-50" : "bg-emerald-50"}`}>
        <Text className={`text-base font-black ${isDanger ? "text-red-500" : "text-[#0f766e]"}`}>{icon}</Text>
      </View>
      <Text className={`flex-1 text-base font-bold ${isDanger ? "text-red-500" : "text-slate-800"}`}>{label}</Text>
      <Text className={`text-xl font-black ${isDanger ? "text-red-500" : "text-[#0f766e]"}`}>{isActive ? "v" : ">"}</Text>
    </Pressable>);
}
function Panel({ children, isOpen }: {
    children: React.ReactNode;
    isOpen: boolean;
}) {
    if (!isOpen)
        return null;
    return <View className="border-b border-slate-100 bg-slate-50 px-5 py-4">{children}</View>;
}
function Field({ keyboardType = "default", label, onChangeText, value, }: {
    keyboardType?: "default" | "email-address";
    label: string;
    onChangeText: (text: string) => void;
    value: string;
}) {
    return (<View>
      <Text className="mb-2 text-xs font-black uppercase text-slate-500">{label}</Text>
      <TextInput autoCapitalize={keyboardType === "email-address" ? "none" : "words"} className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-base font-semibold text-slate-900" keyboardType={keyboardType} onChangeText={onChangeText} placeholder={label} placeholderTextColor="#94a3b8" value={value}/>
    </View>);
}
function InfoLine({ label, value }: {
    label: string;
    value: string;
}) {
    return (<View className="flex-row items-center justify-between py-2">
      <Text className="text-sm font-semibold text-slate-500">{label}</Text>
      <Text className="text-sm font-black text-slate-900">{value}</Text>
    </View>);
}
function PrimaryButton({ label, onPress }: {
    label: string;
    onPress: () => void;
}) {
    return (<Pressable className="flex-1 rounded-lg bg-[#0f766e] px-5 py-4" onPress={onPress}>
      <Text className="text-center text-base font-black text-white">{label}</Text>
    </Pressable>);
}
function SecondaryButton({ label, onPress }: {
    label: string;
    onPress: () => void;
}) {
    return (<Pressable className="flex-1 rounded-lg border border-slate-200 bg-white px-5 py-4" onPress={onPress}>
      <Text className="text-center text-base font-black text-slate-700">{label}</Text>
    </Pressable>);
}
