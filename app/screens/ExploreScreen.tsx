import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  TextInput,
  ScrollView,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";
import { Search } from "lucide-react-native";

export default function ExploreScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"trending" | "users" | "hashtags">(
    "trending"
  );

  const { data: trendingPosts } = trpc.posts.getTrending.useQuery({
    limit: 30,
  });
  const { data: searchResults } = trpc.users.searchUsers.useQuery({
    query: searchQuery,
  });

  const renderTrendingGrid = () => (
    <View className="flex-row flex-wrap">
      {trendingPosts?.map((post) => (
        <Pressable
          key={post.id}
          className="w-1/3 aspect-square bg-muted m-0.5 relative"
        >
          {post.mediaUrls && post.mediaUrls.length > 0 && (
            <Image
              source={{ uri: post.mediaUrls[0] }}
              className="w-full h-full"
            />
          )}
          <View className="absolute inset-0 bg-black/0 hover:bg-black/30 flex-row items-center justify-center gap-2">
            <Text className="text-white font-semibold text-xs">
              ❤️ {post.likesCount}
            </Text>
            <Text className="text-white font-semibold text-xs">
              💬 {post.commentsCount}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );

  const renderUsersList = () => (
    <FlatList
      data={searchResults}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <Pressable className="flex-row items-center p-3 bg-surface border-b border-border">
          <Image
            source={{
              uri: item.profilePhoto || "https://via.placeholder.com/40",
            }}
            className="w-12 h-12 rounded-full"
          />
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-foreground">
              {item.username}
            </Text>
            <Text className="text-xs text-muted">{item.name}</Text>
          </View>
          <Pressable className="bg-primary rounded-full px-4 py-1">
            <Text className="text-background text-xs font-semibold">
              Seguir
            </Text>
          </Pressable>
        </Pressable>
      )}
      scrollEnabled={false}
    />
  );

  return (
    <ScreenContainer className="p-0">
      <ScrollView className="flex-1">
        {/* Header com Busca */}
        <View className="bg-background border-b border-border p-4">
          <View className="flex-row items-center bg-surface rounded-full px-3 py-2 border border-border">
            <Search size={20} color={colors.muted} />
            <TextInput
              placeholder="Pesquisar..."
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              className="flex-1 ml-2 text-foreground"
            />
          </View>
        </View>

        {/* Abas */}
        <View className="flex-row bg-background border-b border-border">
          {["trending", "users", "hashtags"].map((tab) => (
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

        {/* Conteúdo */}
        {activeTab === "trending" && renderTrendingGrid()}
        {activeTab === "users" && renderUsersList()}
        {activeTab === "hashtags" && (
          <View className="p-4">
            <Text className="text-center text-muted">
              Hashtags em breve...
            </Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
