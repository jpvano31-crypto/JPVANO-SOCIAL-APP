import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";
import * as ImagePicker from "expo-image-picker";
import { X, Image as ImageIcon, Video } from "lucide-react-native";

const FILTERS = [
  { name: "Normal", value: "normal" },
  { name: "Preto e Branco", value: "bw" },
  { name: "Sépia", value: "sepia" },
  { name: "Vintage", value: "vintage" },
];

export default function CreatePostScreen() {
  const { user } = useAuth();
  const colors = useColors();
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [selectedFilter, setSelectedFilter] = useState("normal");
  const [loading, setLoading] = useState(false);

  const createPostMutation = trpc.posts.create.useMutation();

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setMediaUrls([...mediaUrls, result.assets[0].uri]);
    }
  };

  const pickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setMediaUrls([...mediaUrls, result.assets[0].uri]);
    }
  };

  const handlePost = async () => {
    if (mediaUrls.length === 0) {
      Alert.alert("Erro", "Selecione pelo menos uma imagem ou vídeo");
      return;
    }

    setLoading(true);
    try {
      await createPostMutation.mutateAsync({
        type: mediaUrls.length > 1 ? "carousel" : "photo",
        mediaUrls,
        caption,
        hashtags,
        country: "BR",
      });

      Alert.alert("Sucesso", "Post criado com sucesso!");
      setMediaUrls([]);
      setCaption("");
      setHashtags([]);
    } catch (error) {
      Alert.alert("Erro", "Falha ao criar post");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="bg-background border-b border-border px-4 py-3 flex-row justify-between items-center">
          <Text className="text-lg font-bold text-foreground">Criar Post</Text>
          <Pressable>
            <X size={24} color={colors.foreground} />
          </Pressable>
        </View>

        {/* Seleção de Mídia */}
        <View className="bg-surface m-4 rounded-lg p-4">
          <Text className="text-sm font-semibold text-foreground mb-3">
            Selecione Mídia
          </Text>
          <View className="flex-row gap-2">
            <Pressable
              onPress={pickImage}
              className="flex-1 bg-primary rounded-lg py-3 items-center flex-row justify-center gap-2"
            >
              <ImageIcon size={20} color={colors.background} />
              <Text className="text-background font-semibold">Foto</Text>
            </Pressable>
            <Pressable
              onPress={pickVideo}
              className="flex-1 bg-primary rounded-lg py-3 items-center flex-row justify-center gap-2"
            >
              <Video size={20} color={colors.background} />
              <Text className="text-background font-semibold">Vídeo</Text>
            </Pressable>
          </View>
        </View>

        {/* Preview de Mídia */}
        {mediaUrls.length > 0 && (
          <View className="bg-surface m-4 rounded-lg p-4">
            <Text className="text-sm font-semibold text-foreground mb-3">
              Preview ({mediaUrls.length})
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {mediaUrls.map((url, index) => (
                <View key={index} className="mr-2 relative">
                  <Image
                    source={{ uri: url }}
                    className="w-24 h-24 rounded-lg"
                  />
                  <Pressable
                    onPress={() =>
                      setMediaUrls(mediaUrls.filter((_, i) => i !== index))
                    }
                    className="absolute top-1 right-1 bg-error rounded-full p-1"
                  >
                    <X size={16} color={colors.background} />
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Filtros */}
        <View className="bg-surface m-4 rounded-lg p-4">
          <Text className="text-sm font-semibold text-foreground mb-3">
            Filtros
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {FILTERS.map((filter) => (
              <Pressable
                key={filter.value}
                onPress={() => setSelectedFilter(filter.value)}
                className={`mr-2 px-4 py-2 rounded-full ${
                  selectedFilter === filter.value
                    ? "bg-primary"
                    : "bg-border"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    selectedFilter === filter.value
                      ? "text-background"
                      : "text-foreground"
                  }`}
                >
                  {filter.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Legenda */}
        <View className="bg-surface m-4 rounded-lg p-4">
          <Text className="text-sm font-semibold text-foreground mb-2">
            Legenda
          </Text>
          <TextInput
            placeholder="Adicione uma legenda..."
            placeholderTextColor={colors.muted}
            value={caption}
            onChangeText={setCaption}
            multiline
            numberOfLines={4}
            className="bg-background text-foreground p-3 rounded-lg border border-border"
            style={{ textAlignVertical: "top" }}
          />
        </View>

        {/* Hashtags */}
        <View className="bg-surface m-4 rounded-lg p-4">
          <Text className="text-sm font-semibold text-foreground mb-2">
            Hashtags
          </Text>
          <TextInput
            placeholder="Digite hashtags separadas por espaço (#viagem #foto)"
            placeholderTextColor={colors.muted}
            value={hashtags.join(" ")}
            onChangeText={(text) =>
              setHashtags(text.split(" ").filter((h) => h.length > 0))
            }
            className="bg-background text-foreground p-3 rounded-lg border border-border"
          />
        </View>

        {/* Botão Postar */}
        <Pressable
          onPress={handlePost}
          disabled={loading}
          className="bg-primary m-4 rounded-lg py-3 items-center"
        >
          {loading ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <Text className="text-background font-bold text-base">Postar</Text>
          )}
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
