import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";
import { Settings, Share2, MoreVertical } from "lucide-react-native";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<"posts" | "reels" | "saved">("posts");

  const { data: userProfile } = trpc.users.getProfile.useQuery();
  const { data: userPosts } = trpc.posts.getUserPosts.useQuery({
    userId: user?.id || 0,
  });
  const { data: followers } = trpc.followers.getFollowers.useQuery({
    userId: user?.id || 0,
  });
  const { data: following } = trpc.followers.getFollowing.useQuery({
    userId: user?.id || 0,
  });

  if (!userProfile) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="bg-background border-b border-border px-4 py-3 flex-row justify-between items-center">
          <Text className="text-lg font-bold text-foreground">
            {userProfile.username}
          </Text>
          <View className="flex-row gap-3">
            <Pressable className="p-2">
              <Share2 size={20} color={colors.foreground} />
            </Pressable>
            <Pressable className="p-2">
              <Settings size={20} color={colors.foreground} />
            </Pressable>
          </View>
        </View>

        {/* Foto de Perfil e Info */}
        <View className="bg-background px-4 py-4">
          <View className="flex-row gap-4 mb-4">
            <Image
              source={{
                uri: userProfile.profilePhoto || "https://via.placeholder.com/80",
              }}
              className="w-20 h-20 rounded-full bg-muted"
            />
            <View className="flex-1 justify-center">
              <View className="flex-row justify-around flex-1">
                <View className="items-center">
                  <Text className="text-lg font-bold text-foreground">
                    {userPosts?.length || 0}
                  </Text>
                  <Text className="text-xs text-muted">Posts</Text>
                </View>
                <View className="items-center">
                  <Text className="text-lg font-bold text-foreground">
                    {followers?.length || 0}
                  </Text>
                  <Text className="text-xs text-muted">Seguidores</Text>
                </View>
                <View className="items-center">
                  <Text className="text-lg font-bold text-foreground">
                    {following?.length || 0}
                  </Text>
                  <Text className="text-xs text-muted">Seguindo</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Bio */}
          <View>
            <Text className="font-semibold text-foreground">
              {userProfile.name}
            </Text>
            {userProfile.bio && (
              <Text className="text-sm text-muted mt-1">{userProfile.bio}</Text>
            )}
          </View>

          {/* Botões */}
          <View className="flex-row gap-2 mt-4">
            <Pressable className="flex-1 bg-primary rounded-lg py-2 items-center">
              <Text className="text-background font-semibold">Editar Perfil</Text>
            </Pressable>
            <Pressable className="flex-1 bg-surface rounded-lg py-2 items-center border border-border">
              <Text className="text-foreground font-semibold">Compartilhar</Text>
            </Pressable>
          </View>
        </View>

        {/* Abas */}
        <View className="flex-row bg-background border-b border-border">
          {["posts", "reels", "saved"].map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab as any)}
              className={`flex-1 py-3 items-center border-b-2 ${
                activeTab === tab
                  ? "border-primary"
                  : "border-transparent"
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  activeTab === tab
                    ? "text-primary"
                    : "text-muted"
                }`}
              >
                {tab.toUpperCase()}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Grid de Posts */}
        <View className="flex-row flex-wrap">
          {userPosts?.map((post) => (
            <Pressable
              key={post.id}
              className="w-1/3 aspect-square bg-muted m-0.5"
            >
              {post.mediaUrls && post.mediaUrls.length > 0 && (
                <Image
                  source={{ uri: post.mediaUrls[0] }}
                  className="w-full h-full"
                />
              )}
            </Pressable>
          ))}
        </View>

        {/* Botão Sair */}
        <Pressable
          onPress={logout}
          className="bg-error m-4 rounded-lg py-3 items-center"
        >
          <Text className="text-background font-semibold">Sair</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
