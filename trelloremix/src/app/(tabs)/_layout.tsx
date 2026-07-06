import { Stack } from "expo-router";
export default function TabsLayout() {
    return (<Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="workspaces"/>
      <Stack.Screen name="boards"/>
      <Stack.Screen name="board-detail"/>
    </Stack>);
}
