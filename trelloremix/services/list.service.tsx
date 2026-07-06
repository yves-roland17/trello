import AsyncStorage from '@react-native-async-storage/async-storage';
const createList = async (name: string) => {
    const key = await AsyncStorage.getItem("trello_key");
    const token = await AsyncStorage.getItem("trello_token");
    await fetch(`https://api.trello.com/1/boards/${boardId}/lists?name=${name}&key=${key}&token=${token}`, { method: "POST" });
};
