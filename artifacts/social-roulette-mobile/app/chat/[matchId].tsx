import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useNavigation, router } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  useGetMessages,
  getGetMessagesQueryKey,
  useSendMessage,
  useGetTodayMatch,
  getGetTodayMatchQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

const CURRENT_USER_ID = 1;

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { matchId: rawMatchId } = useLocalSearchParams<{ matchId: string }>();
  const matchId = Number(rawMatchId);

  const [text, setText] = useState("");
  const listRef = useRef<FlatList>(null);

  const { data: match } = useGetTodayMatch({
    query: { queryKey: getGetTodayMatchQueryKey() },
  });

  const { data: messages = [], isLoading } = useGetMessages(matchId, {
    query: {
      queryKey: getGetMessagesQueryKey(matchId),
      enabled: !!matchId,
      refetchInterval: 3000,
    },
  });

  const sendMessage = useSendMessage({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMessagesQueryKey(matchId) });
        setText("");
      },
    },
  });

  useEffect(() => {
    if (match?.matchedUser?.name) {
      navigation.setOptions({ title: match.matchedUser.name });
    }
  }, [match, navigation]);

  const handleSend = async () => {
    if (!text.trim() || sendMessage.isPending) return;
    const content = text.trim();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMessage.mutate({
      matchId,
      data: { content, senderId: CURRENT_USER_ID },
    });
  };

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const reversedMessages = [...messages].reverse();

  const renderItem = ({ item }: { item: (typeof messages)[0] }) => {
    const isMe = item.senderId === CURRENT_USER_ID;
    return (
      <View style={[styles.msgRow, isMe ? styles.msgRight : styles.msgLeft]}>
        <View
          style={[
            styles.bubble,
            {
              backgroundColor: isMe ? colors.primary : colors.card,
              borderRadius: colors.radius * 1.5,
              borderBottomRightRadius: isMe ? 4 : colors.radius * 1.5,
              borderBottomLeftRadius: isMe ? colors.radius * 1.5 : 4,
              borderColor: isMe ? "transparent" : colors.border,
              borderWidth: isMe ? 0 : 1,
            },
          ]}
        >
          <Text style={[styles.bubbleText, { color: isMe ? colors.primaryForeground : colors.foreground }]}>
            {item.content}
          </Text>
          <Text
            style={[
              styles.bubbleTime,
              { color: isMe ? colors.primaryForeground + "90" : colors.mutedForeground },
            ]}
          >
            {new Date(item.sentAt).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <FlatList
        ref={listRef}
        data={reversedMessages}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        inverted={!!(messages && messages.length > 0)}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 12 },
        ]}
        style={{ flex: 1 }}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.centered}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Feather name="message-circle" size={40} color={colors.mutedForeground} style={{ opacity: 0.3 }} />
              <Text style={[styles.emptyTitle, { color: colors.mutedForeground }]}>Say hello!</Text>
              {match?.sharedInterests[0] && (
                <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
                  You both like {match.sharedInterests[0].emoji} {match.sharedInterests[0].name}.
                </Text>
              )}
            </View>
          )
        }
      />

      <View
        style={[
          styles.inputBar,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: bottomPad + 12,
          },
        ]}
      >
        <View
          style={[
            styles.inputWrap,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: 28,
            },
          ]}
        >
          <TextInput
            style={[styles.textInput, { color: colors.foreground }]}
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            maxLength={1000}
            returnKeyType="send"
            blurOnSubmit={false}
            onSubmitEditing={handleSend}
          />
          <Pressable
            onPress={handleSend}
            disabled={!text.trim() || sendMessage.isPending}
            style={({ pressed }) => [
              styles.sendBtn,
              {
                backgroundColor: text.trim() ? colors.primary : colors.muted,
                borderRadius: 22,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            {sendMessage.isPending ? (
              <ActivityIndicator color={colors.primaryForeground} size="small" />
            ) : (
              <Feather
                name="send"
                size={16}
                color={text.trim() ? colors.primaryForeground : colors.mutedForeground}
              />
            )}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 8,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  msgRow: {
    marginBottom: 4,
  },
  msgLeft: {
    alignItems: "flex-start",
  },
  msgRight: {
    alignItems: "flex-end",
  },
  bubble: {
    maxWidth: "78%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 2,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 22,
  },
  bubbleTime: {
    fontSize: 10,
    alignSelf: "flex-end",
  },
  inputBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    borderWidth: 1,
    paddingVertical: 6,
    paddingLeft: 16,
    paddingRight: 6,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    maxHeight: 100,
    paddingVertical: 6,
    lineHeight: 22,
  },
  sendBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
