import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";
import { Send } from "lucide-react-native";

interface Conversation {
  id: number;
  senderId: number;
  recipientId: number;
  content: string;
  createdAt: string;
}

export default function MessagesScreen() {
  const { user } = useAuth();
  const colors = useColors();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");

  const { data: conversations } = trpc.messages.getConversations.useQuery();
  const { data: currentConversation } = trpc.messages.getConversation.useQuery(
    { userId: selectedUserId || 0 },
    { enabled: !!selectedUserId }
  );

  const sendMessageMutation = trpc.messages.send.useMutation();

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedUserId) return;

    try {
      await sendMessageMutation.mutateAsync({
        recipientId: selectedUserId,
        content: messageText,
        mediaType: "text",
      });
      setMessageText("");
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error);
    }
  };

  if (selectedUserId) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScreenContainer className="p-0">
          {/* Header */}
          <View className="bg-background border-b border-border px-4 py-3 flex-row items-center">
            <Pressable onPress={() => setSelectedUserId(null)}>
              <Text className="text-lg text-primary">←</Text>
            </Pressable>
            <Text className="ml-3 text-lg font-bold text-foreground">
              Conversa
            </Text>
          </View>

          {/* Mensagens */}
          <FlatList
            data={currentConversation}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => {
              const isOwn = item.senderId === user?.id;
              return (
                <View
                  className={`px-4 py-2 flex-row ${
                    isOwn ? "justify-end" : "justify-start"
                  }`}
                >
                  <View
                    className={`max-w-xs rounded-2xl px-4 py-2 ${
                      isOwn
                        ? "bg-primary"
                        : "bg-surface"
                    }`}
                  >
                    <Text
                      className={`text-sm ${
                        isOwn
                          ? "text-background"
                          : "text-foreground"
                      }`}
                    >
                      {item.content}
                    </Text>
                  </View>
                </View>
              );
            }}
            inverted
            scrollEnabled={true}
          />

          {/* Input */}
          <View className="bg-background border-t border-border px-3 py-2 flex-row items-center gap-2">
            <TextInput
              placeholder="Mensagem..."
              placeholderTextColor={colors.muted}
              value={messageText}
              onChangeText={setMessageText}
              className="flex-1 bg-surface text-foreground p-3 rounded-full border border-border"
            />
            <Pressable
              onPress={handleSendMessage}
              className="bg-primary rounded-full p-3"
            >
              <Send size={20} color={colors.background} />
            </Pressable>
          </View>
        </ScreenContainer>
      </KeyboardAvoidingView>
    );
  }

  return (
    <ScreenContainer className="p-0">
      {/* Header */}
      <View className="bg-background border-b border-border px-4 py-3">
        <Text className="text-lg font-bold text-foreground">Mensagens</Text>
      </View>

      {/* Lista de Conversas */}
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const otherUserId =
            item.senderId === user?.id ? item.recipientId : item.senderId;
          return (
            <Pressable
              onPress={() => setSelectedUserId(otherUserId)}
              className="flex-row items-center p-3 bg-surface border-b border-border"
            >
              <Image
                source={{
                  uri: "https://via.placeholder.com/50",
                }}
                className="w-12 h-12 rounded-full"
              />
              <View className="ml-3 flex-1">
                <Text className="font-semibold text-foreground">
                  Usuário {otherUserId}
                </Text>
                <Text className="text-sm text-muted" numberOfLines={1}>
                  {item.content}
                </Text>
              </View>
              <Text className="text-xs text-muted">
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </Pressable>
          );
        }}
      />
    </ScreenContainer>
  );
}
