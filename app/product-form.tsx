import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Colors, Spacing, FontSizes, BorderRadius } from "../src/constants/theme";
import { Button } from "../src/components/ui/Button";
import { Input } from "../src/components/ui/Input";
import { ImagePickerGrid } from "../src/components/common/ImagePickerGrid";
import { DocumentPickerField } from "../src/components/common/DocumentPicker";
import { productsApi } from "../src/api/products";
import { paymentsApi } from "../src/api/payments";
import { useToastStore } from "../src/store/toastStore";
import { useAuthStore } from "../src/store/authStore";
import { productSchema, ProductFormData } from "../src/utils/validation";
import {
  extractErrorMessage,
  isVehicleType,
  isGadgetType,
  normalizeRole,
} from "../src/utils/helpers";
import { PRODUCT_TYPES, CATEGORY_LABELS } from "../src/constants/config";
import { useImagePicker } from "../src/hooks/useImagePicker";
import type { CreateProductPayload } from "../src/types";

type ProductType = "car" | "bike" | "mobile" | "laptop";
type PhotoSlotsState = Record<string, string>;
type StringRecord = Record<string, string>;

const TITLE_PLACEHOLDERS: Record<ProductType, string> = {
  car: "e.g. Hyundai Creta 2020 – well maintained",
  bike: "e.g. Yamaha R15 2021 – minor scratches",
  mobile: "e.g. iPhone 13 128GB – good condition",
  laptop: "e.g. Dell Inspiron i5 – lightly used",
};

const SECTION_TITLES: Record<ProductType, string> = {
  car: "Car Details",
  bike: "Bike Details",
  mobile: "Mobile Details",
  laptop: "Laptop Details",
};

const CONDITIONS = ["Excellent", "Good", "Average", "Needs Repair"];
const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
const OWNERSHIP_OPTIONS = ["1st", "2nd", "3rd", "4th+"];
const YES_NO_OPTIONS = ["No", "Yes"];

const REQUIRED_PHOTO_SLOTS: Record<ProductType, string[]> = {
  car: ["Front image", "Back image", "Dashboard", "Speedometer", "Engine"],
  bike: ["Front image", "Back image", "Dashboard", "Speedometer", "Engine"],
  mobile: ["Front image", "Back image", "Specification image"],
  laptop: ["Front image", "Back image", "Barcode image", "Specification image"],
};

const getInitialSpecifications = (): StringRecord => ({
  year: "",
  km_driven: "",
  insurance_status: "",
  fuel_type: "Petrol",
  ownership: "1st",
  accidental: "No",
  processor: "",
  ram: "",
  storage: "",
  graphics: "",
  battery_backup: "",
  battery_health: "",
  imei_number: "",
  warranty_available: "No",
});

const buildSpecifications = (
  productType: ProductType,
  specifications: StringRecord
) => {
  const finalSpecifications: Record<string, any> = {
    warranty_available: specifications.warranty_available || "No",
  };

  if (isVehicleType(productType)) {
    Object.assign(finalSpecifications, {
      year: specifications.year || "",
      km_driven: specifications.km_driven || "",
      insurance_status: specifications.insurance_status || "",
      fuel_type: specifications.fuel_type || "Petrol",
      ownership: specifications.ownership || "1st",
      accidental: specifications.accidental || "No",
    });
  }

  if (productType === "laptop") {
    Object.assign(finalSpecifications, {
      processor: specifications.processor || "",
      ram: specifications.ram || "",
      storage: specifications.storage || "",
      graphics: specifications.graphics || "",
      battery_backup: specifications.battery_backup || "",
      battery_health: specifications.battery_health || "",
    });
  }

  if (productType === "mobile") {
    Object.assign(finalSpecifications, {
      ram: specifications.ram || "",
      storage: specifications.storage || "",
      imei_number: specifications.imei_number || "",
    });
  }

  return finalSpecifications;
};

export default function ProductFormScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const showToast = useToastStore((state) => state.showToast);
  const { pickVideo } = useImagePicker();

  const [photoSlots, setPhotoSlots] = useState<PhotoSlotsState>({});
  const [video, setVideo] = useState("");
  const [documents, setDocuments] = useState<StringRecord>({});
  const [specifications, setSpecifications] = useState<StringRecord>(
    getInitialSpecifications()
  );
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: "",
      product_type: "car",
      brand: "",
      model: "",
      condition: "Good",
      description: "",
      product_price: 0,
      expected_price: 0,
    },
  });

  const productType = watch("product_type") as ProductType;

  const handleProductTypeChange = (type: ProductType) => {
    setValue("product_type", type, { shouldValidate: true });
    setValue("brand", "");
    setValue("model", "");
    setValue("condition", "Good");
    setPhotoSlots({});
    setDocuments({});
    setVideo("");
    setSpecifications(getInitialSpecifications());
  };

  const updateSpecification = (key: string, value: string) => {
    setSpecifications((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const titlePlaceholder =
    TITLE_PLACEHOLDERS[productType] ?? "Enter product title";

  const validateRequiredPhotos = () => {
    const requiredSlots = REQUIRED_PHOTO_SLOTS[productType] ?? [];
    const missingSlot = requiredSlots.find((slotName) => !photoSlots[slotName]);
    if (missingSlot) {
      showToast(`${missingSlot} is required`, "warning");
      return false;
    }
    return true;
  };

  const validateSpecifications = () => {
    if (isVehicleType(productType)) {
      if (!specifications.ownership) {
        showToast("Please select ownership", "warning");
        return false;
      }
      if (!specifications.accidental) {
        showToast("Please select accidental status", "warning");
        return false;
      }
      if (!documents.rc_copy || !documents.insurance_copy) {
        showToast("RC Copy and Insurance Copy are required", "warning");
        return false;
      }
    }
    if (productType === "laptop" || productType === "mobile") {
      if (!specifications.ram?.trim() || !specifications.storage?.trim()) {
        showToast("RAM and Storage are required", "warning");
        return false;
      }
    }
    if (!documents.aadhaar_card || !documents.pan_card) {
      showToast("Aadhaar Card and PAN Card are required", "warning");
      return false;
    }
    return true;
  };

  const submitProductListing = async (payload: CreateProductPayload) => {
    setLoading(true);
    try {
      const response = await productsApi.createProduct(payload);
      const createdProduct = (response.data as any)?.data ?? response.data;
      const listingId = createdProduct?.product_id || createdProduct?.id;

      showToast("Listing created! Opening payment checkout...", "success");

      if (listingId) {
        try {
          const payRes = await paymentsApi.createCCAvenuePayment({
            payment_type: 'SELLER_LISTING',
            listing_id: String(listingId),
          });
          const d = payRes.data;
          if (d?.order_id && d?.gateway_url && d?.enc_request) {
            router.replace({
              pathname: '/payment/checkout',
              params: {
                orderId: d.order_id,
                gatewayUrl: d.gateway_url,
                encRequest: d.enc_request,
                accessCode: d.access_code,
                merchantId: d.merchant_id,
                planName: `${(payload.product_type || 'Product').toUpperCase()} Listing Fee`,
              },
            });
            return;
          }
        } catch (payErr) {
          console.warn('Listing fee checkout redirect failed:', payErr);
        }
      }

      const role = normalizeRole(user?.role);
      if (role === "dealer") {
        router.replace("/(dealer)/listings");
      } else {
        router.replace("/(seller)/listings");
      }
    } catch (error) {
      showToast(extractErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ProductFormData) => {
    const photos = Object.values(photoSlots).filter(Boolean);

    if (!validateRequiredPhotos()) return;

    if (photos.length === 0) {
      showToast("Add at least one product photo", "warning");
      return;
    }

    if (!video) {
      showToast("Video walkthrough is required", "warning");
      return;
    }

    if (!validateSpecifications()) return;

    const finalSpecifications = buildSpecifications(productType, specifications);

    const payload = {
      ...data,
      product_type: productType,
      title: data.title.trim(),
      brand: data.brand.trim(),
      model: data.model.trim(),
      description: data.description?.trim() || "",
      product_price: Number(data.product_price),
      expected_price: Number(data.expected_price),
      photos,
      video,
      documents,
      specifications: finalSpecifications,
    };

    await submitProductListing(payload);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerIcon}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={23} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Create Listing</Text>
          <Text style={styles.headerSubtitle}>Add your product details</Text>
        </View>
        <View style={styles.headerIconPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Category Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitleNoMargin}>Category</Text>
          <Text style={styles.sectionDescription}>
            Select the product category you want to sell.
          </Text>
          <Controller
            control={control}
            name="product_type"
            render={({ field: { value } }) => (
              <View style={styles.typeRow}>
                {PRODUCT_TYPES.map((item, index) => {
                  const type = item as ProductType;
                  const selected = value === type;
                  return (
                    <TouchableOpacity
                      key={`${type}-${index}`}
                      style={[
                        styles.typeButton,
                        selected && styles.typeButtonActive,
                      ]}
                      onPress={() => handleProductTypeChange(type)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.typeButtonText,
                          selected && styles.typeButtonTextActive,
                        ]}
                      >
                        {CATEGORY_LABELS[type]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          />
        </View>

        {/* Basic Details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitleNoMargin}>Basic Details</Text>
          <Text style={styles.sectionDescription}>
            Enter your product title, brand and model.
          </Text>

          <Controller
            control={control}
            name="title"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Title *"
                placeholder={titlePlaceholder}
                value={value}
                onChangeText={onChange}
                error={errors.title?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="brand"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Brand *"
                placeholder={
                  productType === "car"
                    ? "e.g. Honda"
                    : productType === "bike"
                      ? "e.g. Yamaha"
                      : productType === "mobile"
                        ? "e.g. Apple"
                        : "e.g. Dell"
                }
                value={value}
                onChangeText={onChange}
                error={errors.brand?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="model"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Model *"
                placeholder={
                  productType === "car"
                    ? "e.g. City"
                    : productType === "bike"
                      ? "e.g. R15"
                      : productType === "mobile"
                        ? "e.g. iPhone 13"
                        : "e.g. Inspiron 15"
                }
                value={value}
                onChangeText={onChange}
                error={errors.model?.message}
              />
            )}
          />
        </View>

        {/* Specifications */}
        <View style={styles.card}>
          <Text style={styles.sectionTitleNoMargin}>
            {SECTION_TITLES[productType]}
          </Text>
          <Text style={styles.sectionDescription}>
            Enter category-specific product specifications.
          </Text>

          {isVehicleType(productType) && (
            <>
              <Input
                label="Manufacturing Year"
                placeholder="e.g. 2020"
                keyboardType="number-pad"
                value={specifications.year || ""}
                onChangeText={(value) =>
                  updateSpecification("year", value.replace(/[^0-9]/g, ""))
                }
              />

              <Input
                label="Kilometer Driven"
                placeholder="e.g. 45000"
                keyboardType="number-pad"
                value={specifications.km_driven || ""}
                onChangeText={(value) =>
                  updateSpecification("km_driven", value.replace(/[^0-9]/g, ""))
                }
              />

              <Input
                label="Insurance Details"
                placeholder="e.g. Valid till March 2027"
                value={specifications.insurance_status || ""}
                onChangeText={(value) =>
                  updateSpecification("insurance_status", value)
                }
              />

              <OptionGroup
                label="Fuel Type"
                options={FUEL_TYPES}
                value={specifications.fuel_type || "Petrol"}
                onChange={(value) => updateSpecification("fuel_type", value)}
              />

              <OptionGroup
                label="Ownership *"
                options={OWNERSHIP_OPTIONS}
                value={specifications.ownership || "1st"}
                onChange={(value) => updateSpecification("ownership", value)}
              />

              <SegmentedControl
                label="Accidental *"
                options={YES_NO_OPTIONS}
                value={specifications.accidental || "No"}
                onChange={(value) => updateSpecification("accidental", value)}
              />
            </>
          )}

          {productType === "laptop" && (
            <>
              <Input
                label="Processor"
                placeholder="e.g. Intel i5 / Ryzen 5"
                value={specifications.processor || ""}
                onChangeText={(value) =>
                  updateSpecification("processor", value)
                }
              />

              <Input
                label="RAM *"
                placeholder="e.g. 8GB"
                value={specifications.ram || ""}
                onChangeText={(value) => updateSpecification("ram", value)}
              />

              <Input
                label="Storage *"
                placeholder="e.g. 512GB SSD"
                value={specifications.storage || ""}
                onChangeText={(value) => updateSpecification("storage", value)}
              />

              <Input
                label="Graphics Card"
                placeholder="e.g. NVIDIA GTX / Intel Iris"
                value={specifications.graphics || ""}
                onChangeText={(value) => updateSpecification("graphics", value)}
              />

              <Input
                label="Battery Backup"
                placeholder="e.g. 3-4 hours"
                value={specifications.battery_backup || ""}
                onChangeText={(value) =>
                  updateSpecification("battery_backup", value)
                }
              />

              <Input
                label="Battery Health"
                placeholder="e.g. Good / 85%"
                value={specifications.battery_health || ""}
                onChangeText={(value) =>
                  updateSpecification("battery_health", value)
                }
              />
            </>
          )}

          {productType === "mobile" && (
            <>
              <Input
                label="RAM *"
                placeholder="e.g. 6GB"
                value={specifications.ram || ""}
                onChangeText={(value) => updateSpecification("ram", value)}
              />

              <Input
                label="Storage *"
                placeholder="e.g. 128GB"
                value={specifications.storage || ""}
                onChangeText={(value) => updateSpecification("storage", value)}
              />

              <Input
                label="IMEI Number"
                placeholder="Enter IMEI number"
                keyboardType="number-pad"
                value={specifications.imei_number || ""}
                onChangeText={(value) =>
                  updateSpecification(
                    "imei_number",
                    value.replace(/[^0-9]/g, "")
                  )
                }
              />
            </>
          )}

          {isGadgetType(productType) && (
            <>
              <Controller
                control={control}
                name="condition"
                render={({ field: { onChange, value } }) => (
                  <OptionGroup
                    label="Condition *"
                    options={CONDITIONS}
                    value={value}
                    onChange={onChange}
                  />
                )}
              />

              <SegmentedControl
                label="Warranty Available?"
                options={YES_NO_OPTIONS}
                value={specifications.warranty_available || "No"}
                onChange={(value) =>
                  updateSpecification("warranty_available", value)
                }
              />
            </>
          )}

          {isVehicleType(productType) && (
            <Controller
              control={control}
              name="condition"
              render={({ field: { onChange, value } }) => (
                <OptionGroup
                  label="Vehicle Condition"
                  options={CONDITIONS}
                  value={value}
                  onChange={onChange}
                />
              )}
            />
          )}
        </View>

        {/* Price and Description */}
        <View style={styles.card}>
          <Text style={styles.sectionTitleNoMargin}>Price & Description</Text>
          <Text style={styles.sectionDescription}>
            Enter the original price and your expected selling price.
          </Text>

          <Controller
            control={control}
            name="product_price"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Product Price (₹) *"
                placeholder="e.g. 500000"
                keyboardType="number-pad"
                value={value ? String(value) : ""}
                onChangeText={(text) =>
                  onChange(Number(text.replace(/[^0-9]/g, "")) || 0)
                }
                error={errors.product_price?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="expected_price"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Expected Price (₹) *"
                placeholder="e.g. 450000"
                keyboardType="number-pad"
                value={value ? String(value) : ""}
                onChangeText={(text) =>
                  onChange(Number(text.replace(/[^0-9]/g, "")) || 0)
                }
                error={errors.expected_price?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Description"
                placeholder="Write product condition, features and reason for selling..."
                multiline
                numberOfLines={5}
                value={value}
                onChangeText={onChange}
                error={errors.description?.message}
              />
            )}
          />
        </View>

        {/* Product Photos */}
        <View style={styles.card}>
          <ImagePickerGrid
            productType={productType}
            images={photoSlots}
            onImagesChange={setPhotoSlots}
          />
        </View>

        {/* Documents */}
        <View style={styles.card}>
          {isVehicleType(productType) && (
            <>
              <Text style={styles.sectionTitleNoMargin}>Admin Documents</Text>
              <Text style={styles.sectionDescription}>
                These documents are required only for admin verification.
              </Text>

              <DocumentPickerField
                label="RC Copy"
                value={documents.rc_copy}
                onPick={(value) =>
                  setDocuments((current) => ({
                    ...current,
                    rc_copy: value,
                  }))
                }
                required
              />

              <DocumentPickerField
                label="Insurance Copy"
                value={documents.insurance_copy}
                onPick={(value) =>
                  setDocuments((current) => ({
                    ...current,
                    insurance_copy: value,
                  }))
                }
                required
              />
              <View style={{ height: Spacing.base }} />
            </>
          )}

          <Text style={styles.sectionTitleNoMargin}>KYC Documents *</Text>
          <Text style={styles.sectionDescription}>
            These documents are required for identity verification.
          </Text>

          <DocumentPickerField
            label="Aadhaar Card"
            value={documents.aadhaar_card}
            onPick={(value) =>
              setDocuments((current) => ({
                ...current,
                aadhaar_card: value,
              }))
            }
            required
          />

          <DocumentPickerField
            label="PAN Card"
            value={documents.pan_card}
            onPick={(value) =>
              setDocuments((current) => ({
                ...current,
                pan_card: value,
              }))
            }
            required
          />
        </View>

        {/* Video */}
        <View style={styles.card}>
          <Text style={styles.sectionTitleNoMargin}>Video Walkthrough *</Text>
          <Text style={styles.sectionDescription}>
            Upload a clear product video between 10 and 15 seconds.
          </Text>

          <TouchableOpacity
            style={[styles.videoButton, video && styles.videoButtonDone]}
            onPress={async () => {
              const selectedVideo = await pickVideo();
              if (selectedVideo) {
                setVideo(selectedVideo);
              }
            }}
            activeOpacity={0.8}
          >
            <View
              style={[styles.videoIconBox, video && styles.videoIconBoxDone]}
            >
              <Ionicons
                name={video ? "checkmark" : "videocam-outline"}
                size={25}
                color={video ? Colors.success : Colors.primary}
              />
            </View>

            <View style={styles.videoTextContainer}>
              <Text
                style={[
                  styles.videoButtonTitle,
                  video && styles.videoButtonTitleDone,
                ]}
              >
                {video
                  ? "Video added successfully"
                  : "Select video walkthrough"}
              </Text>
              <Text style={styles.videoButtonSubtitle}>
                {video
                  ? "Tap here to replace the video"
                  : "Maximum video length: 15 seconds"}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>

          {video ? (
            <TouchableOpacity
              style={styles.removeVideoButton}
              onPress={() => setVideo("")}
            >
              <Ionicons name="trash-outline" size={17} color={Colors.error} />
              <Text style={styles.removeVideoText}>Remove video</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Submit Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <View style={styles.submitButtonWrapper}>
            <Button
              title="Submit for Approval"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              size="lg"
            />
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

type OptionGroupProps = {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
};

function OptionGroup({ label, options, value, onChange }: OptionGroupProps) {
  return (
    <View style={styles.optionSection}>
      <Text style={styles.optionLabel}>{label}</Text>
      <View style={styles.optionRow}>
        {options.map((option, index) => {
          const selected = value === option;
          return (
            <TouchableOpacity
              key={`${option}-${index}`}
              style={[
                styles.optionButton,
                selected && styles.optionButtonActive,
              ]}
              onPress={() => onChange(option)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  selected && styles.optionButtonTextActive,
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

type SegmentedControlProps = {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
};

function SegmentedControl({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps) {
  return (
    <View style={styles.optionSection}>
      <Text style={styles.optionLabel}>{label}</Text>
      <View style={styles.segmentedRow}>
        {options.map((option, index) => {
          const selected = value === option;
          return (
            <TouchableOpacity
              key={`${option}-${index}`}
              style={[
                styles.segmentedButton,
                selected && styles.segmentedButtonActive,
              ]}
              onPress={() => onChange(option)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.segmentedButtonText,
                  selected && styles.segmentedButtonTextActive,
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerIcon: {
    width: 42,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primaryLight,
  },
  headerIconPlaceholder: {
    width: 42,
    height: 42,
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
  },
  headerTitle: {
    fontSize: FontSizes.h4,
    fontWeight: "800",
    color: Colors.text,
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  container: {
    padding: Spacing.base,
  },
  card: {
    marginBottom: Spacing.base,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionTitleNoMargin: {
    fontSize: FontSizes.h4,
    fontWeight: "800",
    color: Colors.text,
  },
  sectionDescription: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.base,
    fontSize: FontSizes.bodySmall,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  typeButton: {
    minHeight: 43,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
  },
  typeButtonActive: {
    borderColor: Colors.darkButton,
    backgroundColor: Colors.darkButton,
  },
  typeButtonText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: "800",
    color: Colors.text,
  },
  typeButtonTextActive: {
    color: Colors.textInverse,
  },
  optionSection: {
    marginBottom: Spacing.base,
  },
  optionLabel: {
    marginBottom: Spacing.sm,
    fontSize: FontSizes.bodySmall,
    fontWeight: "700",
    color: Colors.text,
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  optionButton: {
    minHeight: 42,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
  },
  optionButtonActive: {
    borderColor: Colors.darkButton,
    backgroundColor: Colors.darkButton,
  },
  optionButtonText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: "700",
    color: Colors.text,
  },
  optionButtonTextActive: {
    color: Colors.textInverse,
  },
  segmentedRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  segmentedButton: {
    flex: 1,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
  },
  segmentedButtonActive: {
    borderColor: Colors.darkButton,
    backgroundColor: Colors.darkButton,
  },
  segmentedButtonText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: "800",
    color: Colors.text,
  },
  segmentedButtonTextActive: {
    color: Colors.textInverse,
  },
  videoButton: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: Colors.primary,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryLight,
  },
  videoButtonDone: {
    borderStyle: "solid",
    borderColor: Colors.success,
    backgroundColor: Colors.successLight,
  },
  videoIconBox: {
    width: 46,
    height: 46,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
  },
  videoIconBoxDone: {
    backgroundColor: Colors.surface,
  },
  videoTextContainer: {
    flex: 1,
  },
  videoButtonTitle: {
    fontSize: FontSizes.bodySmall,
    fontWeight: "800",
    color: Colors.primary,
  },
  videoButtonTitleDone: {
    color: Colors.success,
  },
  videoButtonSubtitle: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  removeVideoButton: {
    marginTop: Spacing.md,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  removeVideoText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: "700",
    color: Colors.error,
  },
  actionContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  cancelButton: {
    minWidth: 105,
    minHeight: 52,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
  },
  cancelButtonText: {
    fontSize: FontSizes.body,
    fontWeight: "800",
    color: Colors.text,
  },
  submitButtonWrapper: {
    flex: 1,
  },
  bottomSpace: {
    height: 40,
  },
});