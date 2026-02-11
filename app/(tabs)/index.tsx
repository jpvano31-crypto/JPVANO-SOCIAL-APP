import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  Image,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { Heart, MessageCircle, Share2, Bookmark } from "lucide-react-native";
import { useColors } from "@/hooks/use-colors";

interface Post {
  id: number;
  userId: number;
  type: string;
  mediaUrls: string[];
  caption: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  user?: {
    username: string;
    profilePhoto: string;
  };
}

export default function FeedScreen() {
  const { user } = useAuth();
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);

  const { data: feedData, isLoading, refetch } = trpc.posts.getFeed.useQuery({
    limit: 20,
    offset: 0,
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch().finally(() => setRefreshing(false));
  }, [refetch]);

  const likeMutation = trpc.likes.like.useMutation();
  const unlikeMutation = trpc.likes.unlike.useMutation();
  const { data: likedPosts } = trpc.likes.hasLiked.useQuery({ postId: 1 });

  const handleLike = async (postId: number) => {
    try {
      await likeMutation.mutateAsync({ postId });
      refetch();
    } catch (error) {
      console.error("Erro ao curtir:", error);
    }
  };

  const renderPost = ({ item }: { item: Post }) => (
    <View className="bg-surface border-b border-border mb-4">
      {/* Header do Post */}
      <View className="flex-row items-center p-3 bg-background">
        <Image
          source={{ uri: item.user?.profilePhoto || "https://via.placeholder.com/40" }}
          className="w-10 h-10 rounded-full"
        />
        <View className="ml-3 flex-1">
          <Text className="text-sm font-semibold text-foreground">
            {item.user?.username || "Usuário"}
          </Text>
          <Text className="text-xs text-muted">
            {new Date(item.createdAt).toLocaleDateString("pt-BR")}
          </Text>
        </View>
        <Pressable className="p-2">
          <Text className="text-lg text-muted">⋮</Text>
        </Pressable>
      </View>

      {/* Imagem do Post */}
      {item.mediaUrls && item.mediaUrls.length > 0 && (
        <Image
          source={{ uri: item.mediaUrls[0] }}
          className="w-full aspect-square bg-muted"
        />
      )}

      {/* Ações */}
      <View className="flex-row justify-between px-3 py-2 bg-background">
        <Pressable
          onPress={() => handleLike(item.id)}
          className="flex-row items-center gap-1"
        >
          <Heart size={20} color={colors.primary} fill={colors.primary} />
          <Text className="text-xs text-foreground">{item.likesCount}</Text>
        </Pressable>

        <Pressable className="flex-row items-center gap-1">
          <MessageCircle size={20} color={colors.foreground} />
          <Text className="text-xs text-foreground">{item.commentsCount}</Text>
        </Pressable>

        <Pressable className="flex-row items-center gap-1">
          <Share2 size={20} color={colors.foreground} />
        </Pressable>

        <Pressable className="flex-row items-center gap-1">
          <Bookmark size={20} color={colors.foreground} />
        </Pressable>
      </View>

      {/* Legenda */}
      {item.caption && (
        <View className="px-3 py-2 bg-background">
          <Text className="text-sm text-foreground">
            <Text className="font-semibold">{item.user?.username} </Text>
            {item.caption}
          </Text>
        </View>
      )}
    </View>
  );

  if (isLoading && !feedData) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <View className="bg-background border-b border-border px-4 py-3">
        <Text className="text-2xl font-bold text-foreground">JPVano</Text>
      </View>

      <FlatList
        data={feedData || []}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderPost}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        scrollEnabled={true}
        nestedScrollEnabled={true}
      />
    </ScreenContainer>
  );
}
