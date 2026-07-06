import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { getToken } from "@/services/api";
import '../../style.css'
export default function Index() {
    const router = useRouter();
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const checkToken = async () => {
            const token = await getToken();
            if (token) {
                router.replace("/(tabs)/workspaces");
            }
            else {
                router.replace("/auth" as any);
            }
            setChecking(false);
        };
        checkToken();
    }, [router]);

    if (checking) {
        return (<View className="flex-1 items-center justify-center bg-white px-6">
          <ActivityIndicator size="large" color="#2563EB" />
          <Text className="mt-4 text-base text-gray-700">Préparation de l'application...</Text>
        </View>);
    }

    return null;
}
