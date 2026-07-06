import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Button, Platform, Text, View, TouchableOpacity } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { saveToken, getToken, removeToken } from "@/services/api";
import { TRELLO_API_KEY } from "@/constants/trello";

const TRELLO_AUTH_BASE = "https://trello.com/1";

function getRedirectUri() {
  if (Platform.OS === "web") {
    return `${window.location.origin}/auth`;
  }

  return Linking.createURL("auth");
}

function parseTokenFromUrl(url: string) {
  if (!url) return null;
  
  console.log("Parsing token from URL:", url);
  
 
  const hashIndex = url.indexOf("#");
  if (hashIndex >= 0) {
    const fragment = url.substring(hashIndex + 1);
    const params = new URLSearchParams(fragment);
    const token = params.get("token");
    if (token) {
      console.log("Token trouvé dans le fragment:", token);
      return token;
    }
  }
  
  
  const queryIndex = url.indexOf("?");
  if (queryIndex >= 0) {
    const queryString = url.substring(queryIndex + 1);
    const params = new URLSearchParams(queryString);
    const token = params.get("token");
    if (token) {
      console.log("Token trouvé dans la query:", token);
      return token;
    }
  }
  
  console.log("Aucun token trouvé dans l'URL");
  return null;
}

export default function AuthScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [authInProgress, setAuthInProgress] = useState(false);
  const [debugUrl, setDebugUrl] = useState<string>("");

  const handleUrl = useCallback(async ({ url }: { url: string }) => {
    console.log("Deep link reçu:", url);
    setDebugUrl(url);
    const token = parseTokenFromUrl(url);
    if (!token) {
      console.warn("Pas de token trouvé dans le deep link");
      return;
    }
    console.log("Sauvegarde du token:", token);
    await saveToken(token);
    console.log("Redirection vers workspaces...");
    router.replace("/(tabs)/workspaces");
  }, [router]);

  useEffect(() => {
    console.log("=== Enregistrement du listener de deep link ===");
    const listener = Linking.addEventListener("url", handleUrl);
    
   
    Linking.getInitialURL().then((url) => {
      console.log("URL initiale:", url);
      if (url) {
        handleUrl({ url });
      }
    });
    
    return () => {
      console.log("Suppression du listener de deep link");
      listener.remove();
    };
  }, [handleUrl]);

  useEffect(() => {
    const checkToken = async () => {
      setLoading(true);
      try {
        const storedToken = await getToken();
        if (storedToken) {
          console.log("Token trouvé, vérification...");
          router.replace("/(tabs)/workspaces");
        }
      }
      catch (e: any) {
        console.error("Erreur lors de la vérification du token:", e);
        await removeToken();
      }
      finally {
        setLoading(false);
      }
    };
    checkToken();
  }, [router]);

  const startTrelloAuth = async () => {
    console.log("Clé API:", TRELLO_API_KEY);
    if (!TRELLO_API_KEY) {
      Alert.alert("Clé Trello manquante", "Définissez EXPO_PUBLIC_TRELLO_API_KEY dans votre environnement.");
      return;
    }

    setAuthInProgress(true);
    try {
      const redirectUri = getRedirectUri();
      console.log("Redirect URI:", redirectUri);
      const authUrl = `${TRELLO_AUTH_BASE}/authorize?expiration=never&name=Trelloremix&scope=read,write&response_type=token&key=${TRELLO_API_KEY}&return_url=${encodeURIComponent(redirectUri)}&callback_method=fragment`;
      console.log("Auth URL:", authUrl);
      await WebBrowser.openBrowserAsync(authUrl);
    }
    catch (error: any) {
      Alert.alert("Erreur d'authentification", error.message ?? "Impossible d'ouvrir la page de connexion Trello.");
    }
    finally {
      setAuthInProgress(false);
    }
  };

  if (loading) {
    return (<View className="flex-1 items-center justify-center bg-white px-6">
      <ActivityIndicator size="large" color="#2563EB" />
      <Text className="mt-4 text-base text-gray-700">Vérification de l'authentification...</Text>
    </View>);
  }

  return (
    <View className="flex-1 items-center justify-between bg-slate-50 px-6 py-12">
      <View className="flex-1 justify-center items-center max-w-sm">
        <View className="w-16 h-16 bg-blue-600 rounded-2xl items-center justify-center mb-6 shadow-md shadow-blue-200">
          <View className="flex-row gap-1">
            <View className="w-3 h-8 bg-white rounded-sm opacity-60" />
            <View className="w-3 h-5 bg-white rounded-sm" />
          </View>
        </View>

        <Text className="text-3xl font-black text-slate-800 mb-3 text-center tracking-tight">
          Connexion Trelloremix
        </Text>
        
        <Text className="text-center text-base text-slate-500 leading-6 px-2">
          Connecte-toi à ton compte pour retrouver instantanément tes workspaces et tes boards.
        </Text>
      </View>
       <View className="w-full space-y-4">
        <TouchableOpacity
          onPress={startTrelloAuth}
          disabled={authInProgress}
          activeOpacity={0.8}
          className={`w-full py-4 rounded-2xl flex-row items-center justify-center shadow-lg ${
            authInProgress ? 'bg-blue-400' : 'bg-[#0079BF] shadow-blue-100'
          }`}
        >
          {authInProgress && <ActivityIndicator color="#ffffff" className="mr-3" />}
          <Text className="text-white text-base font-bold tracking-wide">
            {authInProgress ? "Ouverture de Trello..." : "Se connecter avec Trello"}
          </Text>
        </TouchableOpacity>
         {Platform.OS === 'web' && (
          <Text className="text-xs text-slate-400 text-center font-medium px-4 mt-2">
            La redirection fonctionne mieux depuis l'application mobile.
          </Text>
        )}

       
      </View>
    </View>
  );
}
