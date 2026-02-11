import React from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";
import { Heart, MessageCircle, UserPlus } from "lucide-react-native";

interface Notification {
  id: number;
  userId: number;
  type: "like" | "comment" | "follow" | "message" | "mention";
  relatedUserId: number | null;
  relatedPostId: number | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsScreen() {
  const { user } = useAuth();
  const colors = useColors();

  const { data: notifications, isLoading } = trpc.notifications.getAll.useQuery(
    { limit: 50 }
  );

  const markAsReadMutation = trpc.notifications.markAsRead.useMutation();

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await markAsReadMutation.mutateAsync({ id: notificationId });
    } catch (error) {
      console.error("Erro ao marcar como lido:", error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "like":
        return <Heart size={20} color={colors.error} fill={colors.error} />;
      case "comment":
        return <MessageCircle size={20} color={colors.primary} />;
      case "follow":
        return <UserPlus size={20} color={colors.success} />;
      default:
        return <MessageCircle size={20} color={colors.primary} />;
    }
  };

  const getNotificationText = (notification: Notification) => {
    switch (notification.type) {
      case "like":
        return "curtiu seu post";
      case "comment":
        return "comentou em seu post";
      case "follow":
        return "começou a seguir você";
      case "message":
        return "enviou uma mensagem";
      case "mention":
        return "mencionou você";
      default:
        return "interagiu com você";
    }
  };

  if (isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      {/* Header */}
      <View className="bg-background border-b border-border px-4 py-3">
        <Text className="text-lg font-bold text-foreground">Notificações</Text>
      </View>

      {/* Lista de Notificações */}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => handleMarkAsRead(item.id)}
            className={`flex-row items-center p-3 border-b border-border ${
              item.isRead ? "bg-background" : "bg-surface"
            }`}
          >
            <Image
              source={{
                uri: "https://via.placeholder.com/40",
              }}
              className="w-10 h-10 rounded-full"
            />

            <View className="ml-3 flex-1">
              <View className="flex-row items-center gap-1">
                {getNotificationIcon(item.type)}
                <Text className="text-sm text-foreground font-semibold">
                  Usuário {item.relatedUserId}
                </Text>
              </View>
              <Text className="text-sm text-muted mt-1">
                {getNotificationText(item)}
              </Text>
              <Text className="text-xs text-muted mt-1">
                {new Date(item.createdAt).toLocaleDateString("pt-BR")}
              </Text>
            </View>

            {!item.isRead && (
              <View className="w-2 h-2 rounded-full bg-primary" />
            )}
          </Pressable>
        )}
        ListEmptyComponent={
          <View className="items-center justify-center py-12">
            <Text className="text-muted">Nenhuma notificação</Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}
