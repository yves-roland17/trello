import { Text, View } from "react-native";
import { AppMember, Card } from "@/hooks/useCards";
const badgeColors = ["rgb(15, 118, 110)", "rgb(219, 39, 119)", "rgb(99, 102, 241)", "rgb(217, 119, 6)", "rgb(71, 85, 105)"];
export function CardItem({ card, members = [] }: {
    card: Card;
    members?: AppMember[];
}) {
    const label = card.labels[0] ?? "";
    const color = badgeColors[Math.abs(card.id.length + card.title.length) % badgeColors.length];
    const assignedMembers = members.filter((member) => card.memberIds.includes(member.id));
    return (<View className="rounded-lg border border-slate-200 bg-white p-4">
      <View className="flex-row items-start justify-between gap-3">
        <Text className="flex-1 text-base font-black text-ink">{card.title}</Text>

        {label ? (<View className="min-w-8 items-center rounded-full px-2 py-1" style={{ backgroundColor: color }}>
            <Text className="text-xs font-black text-white">{label}</Text>
          </View>) : null}
      </View>

      <Text className="mt-3 text-sm leading-5 text-slate-500" numberOfLines={3}>
        {card.description}
      </Text>

      <View className="mt-4 border-t border-slate-100 pt-3">
        <Text className="text-xs font-black uppercase text-slate-400">Membres</Text>
        <View className="mt-2 flex-row flex-wrap gap-2">
          {assignedMembers.length > 0 ? (assignedMembers.map((member) => (<Text key={member.id} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-ink">
                {member.name.split(" ")[0]}
              </Text>))) : (<Text className="text-xs font-semibold text-slate-400">Aucun membre</Text>)}
        </View>
      </View>
    </View>);
}
