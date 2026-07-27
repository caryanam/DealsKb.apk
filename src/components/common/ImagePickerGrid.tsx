// // // import React from 'react';
// // // import { View, Text, Image, StyleSheet, TouchableOpacity, Alert } from 'react-native';
// // // import { Ionicons } from '@expo/vector-icons';
// // // import * as ImagePickerExpo from 'expo-image-picker';
// // // import * as FileSystem from 'expo-file-system';
// // // import { Colors, Spacing, BorderRadius, FontSizes } from '../../constants/theme';
// // // import { MAX_PHOTOS } from '../../constants/config';

// // // interface ImagePickerGridProps {
// // //   images: string[];
// // //   onImagesChange: (images: string[]) => void;
// // //   maxImages?: number;
// // //   label?: string;
// // // }

// // // export const ImagePickerGrid: React.FC<ImagePickerGridProps> = ({
// // //   images,
// // //   onImagesChange,
// // //   maxImages = MAX_PHOTOS,
// // //   label = 'Photos',
// // // }) => {
// // //   const pickImage = async () => {
// // //     if (images.length >= maxImages) {
// // //       Alert.alert('Limit Reached', `Maximum ${maxImages} photos allowed.`);
// // //       return;
// // //     }

// // //     const result = await ImagePickerExpo.launchImageLibraryAsync({
// // //       mediaTypes: ['images'],
// // //       quality: 0.7,
// // //       allowsMultipleSelection: true,
// // //       selectionLimit: maxImages - images.length,
// // //     });

// // //     if (!result.canceled && result.assets) {
// // //       const newImages: string[] = [];
// // //       for (const asset of result.assets) {
// // //         try {
// // //           const base64 = await FileSystem.readAsStringAsync(asset.uri, {
// // //             encoding: FileSystem.EncodingType.Base64,
// // //           });
// // //           newImages.push(`data:image/jpeg;base64,${base64}`);
// // //         } catch {
// // //           newImages.push(asset.uri);
// // //         }
// // //       }
// // //       onImagesChange([...images, ...newImages].slice(0, maxImages));
// // //     }
// // //   };

// // //   const removeImage = (index: number) => {
// // //     const updated = images.filter((_, i) => i !== index);
// // //     onImagesChange(updated);
// // //   };

// // //   return (
// // //     <View style={styles.container}>
// // //       <Text style={styles.label}>{label} ({images.length}/{maxImages})</Text>
// // //       <View style={styles.grid}>
// // //         {images.map((uri, index) => (
// // //           <View key={index} style={styles.imageContainer}>
// // //             <Image source={{ uri }} style={styles.image} />
// // //             <TouchableOpacity style={styles.removeBtn} onPress={() => removeImage(index)}>
// // //               <Ionicons name="close-circle" size={22} color={Colors.error} />
// // //             </TouchableOpacity>
// // //           </View>
// // //         ))}
// // //         {images.length < maxImages && (
// // //           <TouchableOpacity style={styles.addBtn} onPress={pickImage} activeOpacity={0.7}>
// // //             <Ionicons name="camera-outline" size={28} color={Colors.primary} />
// // //             <Text style={styles.addText}>Add</Text>
// // //           </TouchableOpacity>
// // //         )}
// // //       </View>
// // //     </View>
// // //   );
// // // };

// // // const styles = StyleSheet.create({
// // //   container: {
// // //     marginBottom: Spacing.base,
// // //   },
// // //   label: {
// // //     fontSize: FontSizes.bodySmall,
// // //     fontWeight: '600',
// // //     color: Colors.text,
// // //     marginBottom: Spacing.sm,
// // //   },
// // //   grid: {
// // //     flexDirection: 'row',
// // //     flexWrap: 'wrap',
// // //     gap: Spacing.sm,
// // //   },
// // //   imageContainer: {
// // //     width: 90,
// // //     height: 90,
// // //     borderRadius: BorderRadius.md,
// // //     overflow: 'hidden',
// // //     position: 'relative',
// // //   },
// // //   image: {
// // //     width: '100%',
// // //     height: '100%',
// // //   },
// // //   removeBtn: {
// // //     position: 'absolute',
// // //     top: 2,
// // //     right: 2,
// // //     backgroundColor: '#fff',
// // //     borderRadius: 11,
// // //   },
// // //   addBtn: {
// // //     width: 90,
// // //     height: 90,
// // //     borderRadius: BorderRadius.md,
// // //     borderWidth: 2,
// // //     borderColor: Colors.primary,
// // //     borderStyle: 'dashed',
// // //     justifyContent: 'center',
// // //     alignItems: 'center',
// // //     backgroundColor: Colors.primaryLight,
// // //   },
// // //   addText: {
// // //     fontSize: FontSizes.caption,
// // //     color: Colors.primary,
// // //     fontWeight: '600',
// // //     marginTop: 2,
// // //   },
// // // });









// // import React from 'react';
// // import {
// //   Alert,
// //   Image,
// //   StyleSheet,
// //   Text,
// //   TouchableOpacity,
// //   View,
// // } from 'react-native';
// // import { Ionicons } from '@expo/vector-icons';

// // import {
// //   BorderRadius,
// //   Colors,
// //   FontSizes,
// //   Spacing,
// // } from '../../constants/theme';

// // import { useImagePicker } from '../../hooks/useImagePicker';

// // type ProductType = 'car' | 'bike' | 'mobile' | 'laptop';

// // type Props = {
// //   productType: ProductType;
// //   images: Record<string, string>;
// //   onImagesChange: (images: Record<string, string>) => void;
// // };

// // const PHOTO_SLOTS: Record<ProductType, string[]> = {
// //   car: [
// //     'Front image',
// //     'Back image',
// //     'Dashboard',
// //     'Seat',
// //     'Tyre',
// //     'Engine',
// //     'Speedometer',
// //     'Damage image',
// //   ],
// //   bike: [
// //     'Front image',
// //     'Back image',
// //     'Dashboard',
// //     'Seat',
// //     'Tyre',
// //     'Engine',
// //     'Speedometer',
// //     'Damage image',
// //   ],
// //   mobile: [
// //     'Front image',
// //     'Back image',
// //     'Specification image',
// //     'Damage image',
// //   ],
// //   laptop: [
// //     'Front image',
// //     'Back image',
// //     'Barcode image',
// //     'Specification image',
// //     'Damage image',
// //   ],
// // };

// // const REQUIRED_PHOTO_SLOTS: Record<ProductType, string[]> = {
// //   car: [
// //     'Front image',
// //     'Back image',
// //     'Dashboard',
// //     'Speedometer',
// //     'Engine',
// //   ],
// //   bike: [
// //     'Front image',
// //     'Back image',
// //     'Dashboard',
// //     'Speedometer',
// //     'Engine',
// //   ],
// //   mobile: [
// //     'Front image',
// //     'Back image',
// //     'Specification image',
// //   ],
// //   laptop: [
// //     'Front image',
// //     'Back image',
// //     'Barcode image',
// //     'Specification image',
// //   ],
// // };

// // export function ImagePickerGrid({
// //   productType,
// //   images,
// //   onImagesChange,
// // }: Props) {
// //   const {
// //     openCamera,
// //     openGallery,
// //   } = useImagePicker();

// //   const photoSlots = PHOTO_SLOTS[productType] || [];
// //   const requiredSlots = REQUIRED_PHOTO_SLOTS[productType] || [];

// //   const saveImage = (
// //     slot: string,
// //     uri: string | null
// //   ) => {
// //     if (!uri) {
// //       return;
// //     }

// //     onImagesChange({
// //       ...images,
// //       [slot]: uri,
// //     });
// //   };

// //   const showImageOptions = (slot: string) => {
// //     Alert.alert(
// //       'Add Product Photo',
// //       'Photo कुठून add करायचा आहे?',
// //       [
// //         {
// //           text: 'Live Camera',
// //           onPress: async () => {
// //             const uri = await openCamera();
// //             saveImage(slot, uri);
// //           },
// //         },
// //         {
// //           text: 'Gallery',
// //           onPress: async () => {
// //             const uri = await openGallery();
// //             saveImage(slot, uri);
// //           },
// //         },
// //         {
// //           text: 'Cancel',
// //           style: 'cancel',
// //         },
// //       ]
// //     );
// //   };

// //   const removeImage = (slot: string) => {
// //     const updatedImages = { ...images };

// //     delete updatedImages[slot];

// //     onImagesChange(updatedImages);
// //   };

// //   return (
// //     <View>
// //       <Text style={styles.sectionTitle}>
// //         Product Photos
// //       </Text>

// //       <Text style={styles.description}>
// //         Camera मधून live photo घ्या किंवा gallery मधून photo निवडा.
// //       </Text>

// //       <View style={styles.grid}>
// //         {photoSlots.map((slot) => {
// //           const imageUri = images[slot];
// //           const required = requiredSlots.includes(slot);

// //           return (
// //             <View
// //               key={slot}
// //               style={styles.photoCard}
// //             >
// //               <View style={styles.labelRow}>
// //                 <Ionicons
// //                   name="camera-outline"
// //                   size={20}
// //                   color={Colors.primary}
// //                 />

// //                 <Text
// //                   numberOfLines={2}
// //                   style={styles.photoLabel}
// //                 >
// //                   {slot}

// //                   {required && (
// //                     <Text style={styles.required}>
// //                       {' '}*
// //                     </Text>
// //                   )}
// //                 </Text>
// //               </View>

// //               {(slot === 'Front image' ||
// //                 slot === 'Back image') && (
// //                 <Text style={styles.note}>
// //                   Number plate hide करा.
// //                 </Text>
// //               )}

// //               {imageUri ? (
// //                 <View style={styles.previewWrapper}>
// //                   <Image
// //                     source={{ uri: imageUri }}
// //                     style={styles.preview}
// //                   />

// //                   <TouchableOpacity
// //                     style={styles.removeButton}
// //                     onPress={() =>
// //                       removeImage(slot)
// //                     }
// //                   >
// //                     <Ionicons
// //                       name="close"
// //                       size={17}
// //                       color="#FFFFFF"
// //                     />
// //                   </TouchableOpacity>

// //                   <TouchableOpacity
// //                     style={styles.replaceButton}
// //                     onPress={() =>
// //                       showImageOptions(slot)
// //                     }
// //                   >
// //                     <Ionicons
// //                       name="camera"
// //                       size={15}
// //                       color={Colors.primary}
// //                     />

// //                     <Text style={styles.replaceText}>
// //                       Replace
// //                     </Text>
// //                   </TouchableOpacity>
// //                 </View>
// //               ) : (
// //                 <TouchableOpacity
// //                   style={styles.uploadButton}
// //                   onPress={() =>
// //                     showImageOptions(slot)
// //                   }
// //                   activeOpacity={0.8}
// //                 >
// //                   <Ionicons
// //                     name="camera"
// //                     size={24}
// //                     color={Colors.primary}
// //                   />

// //                   <Text style={styles.uploadText}>
// //                     Camera / Gallery
// //                   </Text>
// //                 </TouchableOpacity>
// //               )}
// //             </View>
// //           );
// //         })}
// //       </View>
// //     </View>
// //   );
// // }

// // const styles = StyleSheet.create({
// //   sectionTitle: {
// //     fontSize: FontSizes.h4,
// //     fontWeight: '800',
// //     color: Colors.text,
// //   },

// //   description: {
// //     marginTop: Spacing.xs,
// //     marginBottom: Spacing.base,
// //     fontSize: FontSizes.bodySmall,
// //     lineHeight: 19,
// //     color: Colors.textSecondary,
// //   },

// //   grid: {
// //     flexDirection: 'row',
// //     flexWrap: 'wrap',
// //     justifyContent: 'space-between',
// //     rowGap: Spacing.md,
// //   },

// //   photoCard: {
// //     width: '48%',
// //     minHeight: 165,
// //     padding: Spacing.md,
// //     borderWidth: 1,
// //     borderColor: Colors.borderLight,
// //     borderRadius: BorderRadius.md,
// //     backgroundColor: Colors.surface,
// //   },

// //   labelRow: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     gap: Spacing.sm,
// //   },

// //   photoLabel: {
// //     flex: 1,
// //     fontSize: FontSizes.bodySmall,
// //     fontWeight: '800',
// //     lineHeight: 18,
// //     color: Colors.text,
// //   },

// //   required: {
// //     color: Colors.error,
// //   },

// //   note: {
// //     marginTop: Spacing.xs,
// //     fontSize: 10,
// //     fontWeight: '600',
// //     color: Colors.textSecondary,
// //   },

// //   uploadButton: {
// //     flex: 1,
// //     minHeight: 90,
// //     marginTop: Spacing.md,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     gap: Spacing.xs,
// //     borderWidth: 1,
// //     borderStyle: 'dashed',
// //     borderColor: Colors.primary,
// //     borderRadius: BorderRadius.md,
// //     backgroundColor: Colors.primaryLight,
// //   },

// //   uploadText: {
// //     paddingHorizontal: Spacing.xs,
// //     fontSize: 11,
// //     fontWeight: '800',
// //     textAlign: 'center',
// //     color: Colors.primary,
// //   },

// //   previewWrapper: {
// //     height: 100,
// //     marginTop: Spacing.md,
// //     overflow: 'hidden',
// //     borderWidth: 1,
// //     borderColor: Colors.borderLight,
// //     borderRadius: BorderRadius.md,
// //     backgroundColor: Colors.primaryLight,
// //   },

// //   preview: {
// //     width: '100%',
// //     height: '100%',
// //     resizeMode: 'cover',
// //   },

// //   removeButton: {
// //     position: 'absolute',
// //     top: 5,
// //     right: 5,
// //     width: 27,
// //     height: 27,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     borderRadius: 14,
// //     backgroundColor: Colors.error,
// //   },

// //   replaceButton: {
// //     position: 'absolute',
// //     left: 5,
// //     right: 5,
// //     bottom: 5,
// //     minHeight: 30,
// //     flexDirection: 'row',
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     gap: 5,
// //     borderRadius: BorderRadius.sm,
// //     backgroundColor: 'rgba(255,255,255,0.92)',
// //   },

// //   replaceText: {
// //     fontSize: 11,
// //     fontWeight: '800',
// //     color: Colors.primary,
// //   },
// // });




// import React from 'react';
// import {
//   View,
//   Text,
//   Image,
//   StyleSheet,
//   TouchableOpacity,
//   Alert,
// } from 'react-native';

// import { Ionicons } from '@expo/vector-icons';
// import * as ImagePickerExpo from 'expo-image-picker';
// import * as FileSystem from 'expo-file-system';

// import {
//   Colors,
//   Spacing,
//   BorderRadius,
//   FontSizes,
// } from '../../constants/theme';

// type ProductType = 'car' | 'bike' | 'mobile' | 'laptop';

// type PhotoSlotsState = Record<string, string>;

// interface ImagePickerGridProps {
//   productType: ProductType;
//   images: PhotoSlotsState;
//   onImagesChange: (images: PhotoSlotsState) => void;
// }

// const PHOTO_SLOTS: Record<ProductType, string[]> = {
//   car: [
//     'Front image',
//     'Back image',
//     'Dashboard',
//     'Speedometer',
//     'Engine',
//   ],

//   bike: [
//     'Front image',
//     'Back image',
//     'Dashboard',
//     'Speedometer',
//     'Engine',
//   ],

//   mobile: [
//     'Front image',
//     'Back image',
//     'Specification image',
//   ],

//   laptop: [
//     'Front image',
//     'Back image',
//     'Barcode image',
//     'Specification image',
//   ],
// };

// export const ImagePickerGrid: React.FC<
//   ImagePickerGridProps
// > = ({
//   productType,
//   images,
//   onImagesChange,
// }) => {
//   const slots = PHOTO_SLOTS[productType] ?? [];

//   const selectedCount = slots.filter(
//     (slotName) => Boolean(images[slotName])
//   ).length;

//   const pickImage = async (slotName: string) => {
//     try {
//       const permissionResult =
//         await ImagePickerExpo.requestMediaLibraryPermissionsAsync();

//       if (!permissionResult.granted) {
//         Alert.alert(
//           'Permission Required',
//           'Please allow gallery permission to select product photos.'
//         );

//         return;
//       }

//       const result =
//         await ImagePickerExpo.launchImageLibraryAsync({
//           mediaTypes:
//             ImagePickerExpo.MediaTypeOptions.Images,
//           allowsEditing: false,
//           quality: 0.7,
//           allowsMultipleSelection: false,
//         });

//       if (result.canceled || !result.assets?.length) {
//         return;
//       }

//       const selectedAsset = result.assets[0];

//       let selectedImage = selectedAsset.uri;

//       try {
//         const base64 =
//           await FileSystem.readAsStringAsync(
//             selectedAsset.uri,
//             {
//               encoding:
//                 FileSystem.EncodingType.Base64,
//             }
//           );

//         const mimeType =
//           selectedAsset.mimeType || 'image/jpeg';

//         selectedImage =
//           `data:${mimeType};base64,${base64}`;
//       } catch (fileError) {
//         console.warn(
//           'Unable to convert image to Base64. Using URI instead.',
//           fileError
//         );
//       }

//       onImagesChange({
//         ...images,
//         [slotName]: selectedImage,
//       });
//     } catch (error) {
//       console.error('Image selection failed:', error);

//       Alert.alert(
//         'Image Error',
//         'Unable to select the image. Please try again.'
//       );
//     }
//   };

//   const removeImage = (slotName: string) => {
//     const updatedImages = {
//       ...images,
//     };

//     delete updatedImages[slotName];

//     onImagesChange(updatedImages);
//   };

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>
//         Product Photos *
//       </Text>

//       <Text style={styles.description}>
//         Add clear photos for every required angle.
//       </Text>

//       <Text style={styles.counter}>
//         {selectedCount}/{slots.length} photos added
//       </Text>

//       <View style={styles.grid}>
//         {slots.map((slotName) => {
//           const imageUri = images[slotName];

//           return (
//             <View
//               key={slotName}
//               style={styles.slotContainer}
//             >
//               {imageUri ? (
//                 <View style={styles.imageWrapper}>
//                   <Image
//                     source={{ uri: imageUri }}
//                     style={styles.image}
//                     resizeMode="cover"
//                   />

//                   <TouchableOpacity
//                     style={styles.removeButton}
//                     onPress={() =>
//                       removeImage(slotName)
//                     }
//                     activeOpacity={0.8}
//                   >
//                     <Ionicons
//                       name="close"
//                       size={18}
//                       color={Colors.textInverse}
//                     />
//                   </TouchableOpacity>

//                   <TouchableOpacity
//                     style={styles.replaceButton}
//                     onPress={() =>
//                       pickImage(slotName)
//                     }
//                     activeOpacity={0.8}
//                   >
//                     <Ionicons
//                       name="camera-outline"
//                       size={16}
//                       color={Colors.textInverse}
//                     />

//                     <Text
//                       style={styles.replaceButtonText}
//                     >
//                       Replace
//                     </Text>
//                   </TouchableOpacity>
//                 </View>
//               ) : (
//                 <TouchableOpacity
//                   style={styles.addButton}
//                   onPress={() =>
//                     pickImage(slotName)
//                   }
//                   activeOpacity={0.8}
//                 >
//                   <View style={styles.iconBox}>
//                     <Ionicons
//                       name="camera-outline"
//                       size={26}
//                       color={Colors.primary}
//                     />
//                   </View>

//                   <Text style={styles.slotLabel}>
//                     {slotName}
//                   </Text>

//                   <Text style={styles.requiredText}>
//                     Required
//                   </Text>
//                 </TouchableOpacity>
//               )}
//             </View>
//           );
//         })}
//       </View>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     width: '100%',
//   },

//   title: {
//     fontSize: FontSizes.h4,
//     fontWeight: '800',
//     color: Colors.text,
//   },

//   description: {
//     marginTop: Spacing.xs,
//     fontSize: FontSizes.bodySmall,
//     lineHeight: 19,
//     color: Colors.textSecondary,
//   },

//   counter: {
//     marginTop: Spacing.sm,
//     marginBottom: Spacing.md,
//     fontSize: FontSizes.caption,
//     fontWeight: '700',
//     color: Colors.primary,
//   },

//   grid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: Spacing.sm,
//   },

//   slotContainer: {
//     width: '48%',
//     minHeight: 150,
//   },

//   addButton: {
//     flex: 1,
//     minHeight: 150,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: Spacing.md,
//     borderWidth: 1.5,
//     borderStyle: 'dashed',
//     borderColor: Colors.primary,
//     borderRadius: BorderRadius.md,
//     backgroundColor: Colors.primaryLight,
//   },

//   iconBox: {
//     width: 46,
//     height: 46,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderRadius: BorderRadius.full,
//     backgroundColor: Colors.surface,
//   },

//   slotLabel: {
//     marginTop: Spacing.sm,
//     textAlign: 'center',
//     fontSize: FontSizes.bodySmall,
//     fontWeight: '700',
//     color: Colors.text,
//   },

//   requiredText: {
//     marginTop: Spacing.xs,
//     fontSize: FontSizes.caption,
//     fontWeight: '600',
//     color: Colors.error,
//   },

//   imageWrapper: {
//     flex: 1,
//     minHeight: 150,
//     borderRadius: BorderRadius.md,
//     overflow: 'hidden',
//     backgroundColor: Colors.borderLight,
//   },

//   image: {
//     width: '100%',
//     height: '100%',
//     minHeight: 150,
//   },

//   removeButton: {
//     position: 'absolute',
//     top: Spacing.xs,
//     right: Spacing.xs,
//     width: 30,
//     height: 30,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderRadius: BorderRadius.full,
//     backgroundColor: 'rgba(239, 68, 68, 0.9)',
//   },

//   replaceButton: {
//     position: 'absolute',
//     right: Spacing.xs,
//     bottom: Spacing.xs,
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: Spacing.xs,
//     paddingHorizontal: Spacing.sm,
//     paddingVertical: Spacing.xs,
//     borderRadius: BorderRadius.full,
//     backgroundColor: 'rgba(15, 23, 42, 0.85)',
//   },

//   replaceButtonText: {
//     fontSize: FontSizes.caption,
//     fontWeight: '700',
//     color: Colors.textInverse,
//   },
// });


import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as ImagePickerExpo from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
} from '../../constants/theme';

type ProductType = 'car' | 'bike' | 'mobile' | 'laptop';

type PhotoSlotsState = Record<string, string>;

interface ImagePickerGridProps {
  productType: ProductType;
  images: PhotoSlotsState;
  onImagesChange: (images: PhotoSlotsState) => void;
}

const PHOTO_SLOTS: Record<ProductType, string[]> = {
  car: [
    'Front image',
    'Back image',
    'Dashboard',
    'Speedometer',
    'Engine',
  ],
  bike: [
    'Front image',
    'Back image',
    'Dashboard',
    'Speedometer',
    'Engine',
  ],
  mobile: [
    'Front image',
    'Back image',
    'Specification image',
  ],
  laptop: [
    'Front image',
    'Back image',
    'Barcode image',
    'Specification image',
  ],
};

export const ImagePickerGrid: React.FC<ImagePickerGridProps> = ({
  productType,
  images,
  onImagesChange,
}) => {
  const slots = PHOTO_SLOTS[productType] ?? [];

  const selectedCount = slots.filter(
    (slotName) => Boolean(images[slotName])
  ).length;

  const pickImage = async (slotName: string) => {
    try {
      const permissionResult =
        await ImagePickerExpo.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow gallery permission to select product photos.'
        );
        return;
      }

      const result = await ImagePickerExpo.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.7,
        allowsMultipleSelection: false,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const selectedAsset = result.assets[0];
      let selectedImage = selectedAsset.uri;

      try {
        const base64 = await FileSystem.readAsStringAsync(
          selectedAsset.uri,
          {
            encoding: FileSystem.EncodingType.Base64,
          }
        );

        const mimeType = selectedAsset.mimeType || 'image/jpeg';
        selectedImage = `data:${mimeType};base64,${base64}`;
      } catch (fileError) {
        console.warn(
          'Unable to convert image to Base64. Using URI instead.',
          fileError
        );
      }

      onImagesChange({
        ...images,
        [slotName]: selectedImage,
      });
    } catch (error) {
      console.error('Image selection failed:', error);

      Alert.alert(
        'Image Error',
        'Unable to select the image. Please try again.'
      );
    }
  };

  const removeImage = (slotName: string) => {
    const updatedImages = { ...images };
    delete updatedImages[slotName];
    onImagesChange(updatedImages);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Product Photos *</Text>

      <Text style={styles.description}>
        Add clear photos for every required angle.
      </Text>

      <Text style={styles.counter}>
        {selectedCount}/{slots.length} photos added
      </Text>

      <View style={styles.grid}>
        {slots.map((slotName) => {
          const imageUri = images[slotName];

          return (
            <View key={slotName} style={styles.slotContainer}>
              {imageUri ? (
                <View style={styles.imageWrapper}>
                  <Image
                    source={{ uri: imageUri }}
                    style={styles.image}
                    resizeMode="cover"
                  />

                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeImage(slotName)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name="close"
                      size={18}
                      color={Colors.textInverse}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.replaceButton}
                    onPress={() => pickImage(slotName)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name="camera-outline"
                      size={16}
                      color={Colors.textInverse}
                    />

                    <Text style={styles.replaceButtonText}>
                      Replace
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => pickImage(slotName)}
                  activeOpacity={0.8}
                >
                  <View style={styles.iconBox}>
                    <Ionicons
                      name="camera-outline"
                      size={26}
                      color={Colors.primary}
                    />
                  </View>

                  <Text style={styles.slotLabel}>{slotName}</Text>
                  <Text style={styles.requiredText}>Required</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  title: {
    fontSize: FontSizes.h4,
    fontWeight: '800',
    color: Colors.text,
  },
  description: {
    marginTop: Spacing.xs,
    fontSize: FontSizes.bodySmall,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  counter: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: Colors.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  slotContainer: {
    width: '48%',
    minHeight: 150,
  },
  addButton: {
    flex: 1,
    minHeight: 150,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryLight,
  },
  iconBox: {
    width: 46,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
  },
  slotLabel: {
    marginTop: Spacing.sm,
    textAlign: 'center',
    fontSize: FontSizes.bodySmall,
    fontWeight: '700',
    color: Colors.text,
  },
  requiredText: {
    marginTop: Spacing.xs,
    fontSize: FontSizes.caption,
    fontWeight: '600',
    color: Colors.error,
  },
  imageWrapper: {
    flex: 1,
    minHeight: 150,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    backgroundColor: Colors.borderLight,
  },
  image: {
    width: '100%',
    height: '100%',
    minHeight: 150,
  },
  removeButton: {
    position: 'absolute',
    top: Spacing.xs,
    right: Spacing.xs,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
  },
  replaceButton: {
    position: 'absolute',
    right: Spacing.xs,
    bottom: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
  },
  replaceButtonText: {
    fontSize: FontSizes.caption,
    fontWeight: '700',
    color: Colors.textInverse,
  },
});
