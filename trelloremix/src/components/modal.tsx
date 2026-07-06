import { View, Text, TouchableOpacity } from "react-native";
import { useWindowDimensions } from "react-native";
import Animated, { FadeIn, FadeOut, SlideInDown } from "react-native-reanimated";
export default function ModalUI() {
    const { width } = useWindowDimensions();
    const modalWidth = width >= 700 ? width * 0.5 : width * 0.9;
    return (<Animated.View entering={FadeIn} exiting={FadeOut} className="absolute inset-0 bg-black/60 justify-center items-center px-4">
      <Animated.View entering={SlideInDown.springify()} style={{ width: modalWidth }} className="bg-white rounded-2xl p-6 shadow-lg">

        
        <Text className="text-lg font-bold text-gray-900 mb-2">
          Création
        </Text>

        <Text className="text-sm text-gray-500 mb-4">
          Formulaire responsive basé sur largeur écran
        </Text>

        
        <View className="bg-gray-100 h-12 rounded-xl mb-3"/>
        <View className="bg-gray-100 h-24 rounded-xl mb-5"/>

        
        <TouchableOpacity className="bg-blue-600 py-3 rounded-xl">
          <Text className="text-white text-center font-semibold">
            Valider
          </Text>
        </TouchableOpacity>

      </Animated.View>
    </Animated.View>);
}
