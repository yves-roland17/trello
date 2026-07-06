import { View, Text, TouchableOpacity } from "react-native";
type Props = {
    label: string;
    subtitle: string;
};
export default function RecentCard({ label, subtitle }: Props) {
    return (<TouchableOpacity className="bg-surface rounded-2xl overflow-hidden shadow-sm active:opacity-90" activeOpacity={0.85} style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.07,
            shadowRadius: 8,
            elevation: 3,
        }}>
      
      <View className="h-[90px] bg-sky overflow-hidden">
        
        <View className="absolute top-0 right-0 bottom-0 w-[55%] bg-emerald opacity-60 rounded-tl-[60px]"/>

        
        <View className="absolute bottom-2 left-3 flex-row gap-x-1.5">
          {[0, 1, 2].map((i) => (<View key={i} className="w-7 h-1.5 bg-white/30 rounded-full"/>))}
        </View>
      </View>

      
      <View className="flex-row items-center justify-between px-[14px] py-3">
        <View>
          <Text className="text-ink font-bold text-sm mb-[2px]">{label}</Text>
          <Text className="text-muted text-xs">{subtitle}</Text>
        </View>

        <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} className="p-1">
          <Text className="text-muted text-xl leading-[22px]">⋮</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>);
}
