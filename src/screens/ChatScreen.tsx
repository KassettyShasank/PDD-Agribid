import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Mic, Phone, Send, Video } from 'lucide-react-native';
import { AppAvatar } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { api, ChatMessageDto } from '../services/api';
import { colors, radii, shadows } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

export default function ChatScreen({ navigation, route }: Props) {
  const { user } = useApp();
  const currentUserId = user?.id || '1';
  const partnerId = route.params?.dealerId || '5';
  const cropId = route.params?.cropId;

  const [partnerName, setPartnerName] = useState(
    route.params?.dealerName || 'User'
  );
  const [partnerMobile, setPartnerMobile] = useState<string | undefined>(
    undefined
  );
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessageDto[]>([]);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    void api
      .getChat(currentUserId, partnerId)
      .then((res) => {
        if (res.partnerName) setPartnerName(res.partnerName);
        if (res.partnerMobile) setPartnerMobile(res.partnerMobile);
        setMessages(res.messages || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [currentUserId, partnerId]);

  const handleSend = async () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    setMessage('');
    try {
      const res = await api.sendChat({
        senderId: currentUserId,
        receiverId: partnerId,
        cropId,
        text: trimmed,
      });
      if (res.message) {
        setMessages((prev) => [...prev, res.message]);
      }
    } catch {
      setMessage(trimmed);
    }
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View
        style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 8 }]}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerBtn}
        >
          <ArrowLeft size={22} color={colors.white} />
        </TouchableOpacity>
        <AppAvatar
          label={partnerName}
          size={40}
          backgroundColor={colors.green500}
        />
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {partnerName}
          </Text>
          <Text style={styles.headerStatus}>Online</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            if (partnerMobile) {
              void Linking.openURL(`tel:${partnerMobile}`);
            } else {
              Alert.alert('Unavailable', 'Phone number is not available.');
            }
          }}
          style={styles.headerBtn}
        >
          <Phone size={20} color={colors.white} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerBtn}>
          <Video size={20} color={colors.white} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.green600} />
        </View>
      ) : (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.messagesList}
        >
          {messages.length === 0 ? (
            <Text style={styles.emptyChat}>
              No messages yet. Say hello to start negotiating!
            </Text>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === currentUserId;
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.msgRow,
                    isMe ? styles.msgRowEnd : styles.msgRowStart,
                  ]}
                >
                  <View
                    style={[
                      styles.bubble,
                      shadows.sm,
                      isMe ? styles.bubbleFarmer : styles.bubbleDealer,
                    ]}
                  >
                    <Text
                      style={[
                        styles.msgText,
                        { color: isMe ? colors.white : colors.gray900 },
                      ]}
                    >
                      {msg.text}
                    </Text>
                    <Text
                      style={[
                        styles.msgTime,
                        { color: isMe ? colors.green100 : colors.gray500 },
                      ]}
                    >
                      {formatTime(msg.timestamp)}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}

      {/* Input Bar */}
      <View
        style={[
          styles.inputBar,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <TouchableOpacity style={styles.micBtn}>
          <Mic size={20} color={colors.gray600} />
        </TouchableOpacity>
        <TextInput
          placeholder="Type a message..."
          placeholderTextColor={colors.gray400}
          value={message}
          onChangeText={setMessage}
          onSubmitEditing={() => void handleSend()}
          style={styles.textInput}
        />
        <TouchableOpacity
          onPress={() => void handleSend()}
          style={styles.sendBtn}
          activeOpacity={0.85}
        >
          <Send size={18} color={colors.white} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  flex: { flex: 1 },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    backgroundColor: colors.green600,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 10,
  },
  headerBtn: {
    padding: 8,
    borderRadius: radii.sm,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  headerStatus: {
    fontSize: 12,
    color: colors.green100,
  },
  messagesList: {
    padding: 16,
    gap: 12,
  },
  emptyChat: {
    textAlign: 'center',
    color: colors.gray500,
    fontSize: 14,
    marginTop: 32,
  },
  msgRow: {
    flexDirection: 'row',
  },
  msgRowEnd: {
    justifyContent: 'flex-end',
  },
  msgRowStart: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: radii.lg,
  },
  bubbleFarmer: {
    backgroundColor: colors.green600,
    borderTopRightRadius: 4,
  },
  bubbleDealer: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 4,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 20,
  },
  msgTime: {
    fontSize: 11,
    marginTop: 4,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  micBtn: {
    padding: 10,
    borderRadius: radii.full,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#F3F3F5',
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.gray900,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.green600,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
