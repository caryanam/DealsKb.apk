import * as ImagePickerExpo from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Alert } from 'react-native';

export const useImagePicker = () => {
  const pickImage = async (options?: { allowMultiple?: boolean; maxCount?: number }) => {
    const { status } = await ImagePickerExpo.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant gallery access to upload images.');
      return [];
    }

    const result = await ImagePickerExpo.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsMultipleSelection: options?.allowMultiple ?? true,
      selectionLimit: options?.maxCount ?? 8,
    });

    if (result.canceled || !result.assets) return [];

    const base64Images: string[] = [];
    for (const asset of result.assets) {
      try {
        const base64 = await FileSystem.readAsStringAsync(asset.uri, {
          encoding: 'base64',
        });
        base64Images.push(`data:image/jpeg;base64,${base64}`);
      } catch {
        base64Images.push(asset.uri);
      }
    }
    return base64Images;
  };

  const pickVideo = async () => {
    const { status } = await ImagePickerExpo.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant gallery access to upload video.');
      return null;
    }

    const result = await ImagePickerExpo.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      quality: 0.5,
    });

    if (result.canceled || !result.assets?.[0]) return null;

    const asset = result.assets[0];
    try {
      const base64 = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: 'base64',
      });
      return `data:video/mp4;base64,${base64}`;
    } catch {
      return asset.uri;
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePickerExpo.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera access.');
      return null;
    }

    const result = await ImagePickerExpo.launchCameraAsync({
      quality: 0.7,
    });

    if (result.canceled || !result.assets?.[0]) return null;

    try {
      const base64 = await FileSystem.readAsStringAsync(result.assets[0].uri, {
        encoding: 'base64',
      });
      return `data:image/jpeg;base64,${base64}`;
    } catch {
      return result.assets[0].uri;
    }
  };

  return { pickImage, pickVideo, takePhoto };
};
