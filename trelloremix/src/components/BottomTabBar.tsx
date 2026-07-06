import { View, Text, TouchableOpacity } from "react-native";
type Tab = "home" | "profil";
type Props = {
    active: Tab;
    onPress: (tab: Tab) => void;
};
export default function BottomTabBar({ active, onPress }: Props) {
    return (<View className="flex-row items-center bg-surface border-t border-border pt-2.5 pb-2" style={{
            boxShadow: "0px 2px 8px rgba(0,0,0,0.06)",
            elevation: 12,
        }}>
      
      <TouchableOpacity className="flex-1 items-center" onPress={() => onPress("home")} activeOpacity={0.8}>
        <Text className={`text-xl ${active === "home" ? "text-primary" : "text-muted"}`}>
          ⌂
        </Text>
        <Text className={`text-[11px] mt-0.5 font-medium ${active === "home" ? "text-primary font-bold" : "text-muted"}`}>
          Home
        </Text>
      </TouchableOpacity>

      
      <TouchableOpacity className="w-[52px] h-[52px] rounded-full bg-primary items-center justify-center -mb-4" activeOpacity={0.85} style={{
            shadowColor: "#4F6EF7",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.45,
            shadowRadius: 10,
            elevation: 8,
        }}>
        <Text className="text-white text-2xl font-light leading-7">+</Text>
      </TouchableOpacity>

      
      <TouchableOpacity className="flex-1 items-center" onPress={() => onPress("profil")} activeOpacity={0.8}>
        <Text className={`text-xl ${active === "profil" ? "text-primary" : "text-muted"}`}>
          👤
        </Text>
        <Text className={`text-[11px] mt-0.5 font-medium ${active === "profil" ? "text-primary font-bold" : "text-muted"}`}>
          Profil
        </Text>
      </TouchableOpacity>
    </View>);
}
