import { View, Text, TouchableOpacity } from "react-native";
type Props = {
    initial: string;
    label: string;
    boards: number;
    colorClass: string;
    isLast?: boolean;
};
export default function WorkspaceRow({ initial, label, boards, colorClass, isLast, }: Props) {
    return (<>
      <TouchableOpacity className="flex-row items-center px-4 py-[14px] active:bg-gray-50" activeOpacity={0.7}>
        
        <View className={`w-[42px] h-[42px] rounded-[10px] items-center justify-center mr-[14px] ${colorClass}`}>
          <Text className="text-white font-bold text-base">{initial}</Text>
        </View>

        
        <View className="flex-1">
          <Text className="text-ink font-semibold text-[15px] mb-[2px]">
            {label}
          </Text>
          <Text className="text-muted text-xs">{boards} boards</Text>
        </View>

        
        <Text className="text-[#C7CCD8] text-xl font-light">›</Text>
      </TouchableOpacity>

      
      {!isLast && (<View className="h-px bg-border ml-[72px]"/>)}
    </>);
}
