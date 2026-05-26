import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { useApp } from '../../context/AppContext';
import { AIMessage } from '../../types';

const QUICK_QUESTIONS = [
  'كم سعرة استهلكت اليوم؟',
  'أعطني نصيحة غذائية',
  'ما هي فوائد الرياضة؟',
  'كيف أخسر الوزن بسرعة؟',
  'ماذا أشرب لفقدان الوزن؟',
  'تمرين لحرق الدهون',
];

export default function AICoachScreen() {
  const { state, sendAIMessage } = useApp();
  const { aiMessages, user } = state;

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const messages: AIMessage[] = [
    {
      id: 'welcome',
      role: 'assistant',
      content: `مرحباً ${user?.name || ''}! 👋\n\nأنا مدربك الذكي الشخصي في FitGuardian. يمكنني مساعدتك في:\n\n🍽️ تحليل تغذيتك\n💪 خطط التمارين\n💧 متابعة الماء\n⚖️ نصائح فقدان الوزن\n📊 تقارير الأداء\n\nاسألني أي شيء!`,
      timestamp: new Date().toISOString(),
    },
    ...aiMessages,
  ];

  useEffect(() => {
    const lastMsg = aiMessages[aiMessages.length - 1];
    if (lastMsg?.role === 'user') {
      setIsTyping(true);
    } else {
      setIsTyping(false);
    }
  }, [aiMessages]);

  const handleSend = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');
    await sendAIMessage(msg);
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const renderMessage = ({ item }: { item: AIMessage }) => {
    const isUser = item.role === 'user';

    return (
      <View
        style={[
          styles.messageContainer,
          isUser ? styles.userMessage : styles.assistantMessage,
        ]}
      >
        {!isUser && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>🤖</Text>
          </View>
        )}
        <View
          style={[
            styles.bubble,
            isUser ? styles.userBubble : styles.assistantBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isUser ? styles.userText : styles.assistantText,
            ]}
          >
            {item.content}
          </Text>
          <Text style={styles.messageTime}>
            {new Date(item.timestamp).toLocaleTimeString('ar', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.coachInfo}>
          <View style={styles.coachAvatar}>
            <Text style={styles.coachAvatarText}>🤖</Text>
          </View>
          <View>
            <Text style={styles.coachName}>مدرب FitGuardian</Text>
            <View style={styles.onlineStatus}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>متاح الآن</Text>
            </View>
          </View>
        </View>
        <View style={styles.headerStats}>
          <Text style={styles.headerStat}>
            🔥 {state.todayStats.caloriesConsumed} سعرة
          </Text>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        ListFooterComponent={
          isTyping ? (
            <View style={styles.typingIndicator}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>🤖</Text>
              </View>
              <View style={styles.assistantBubble}>
                <View style={styles.typingDots}>
                  {[0, 1, 2].map((i) => (
                    <View key={i} style={styles.typingDot} />
                  ))}
                </View>
              </View>
            </View>
          ) : null
        }
      />

      {/* Quick Questions */}
      <View style={styles.quickSection}>
        <FlatList
          horizontal
          data={QUICK_QUESTIONS}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.quickChip}
              onPress={() => handleSend(item)}
            >
              <Text style={styles.quickChipText}>{item}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.quickList}
        />
      </View>

      {/* Input */}
      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
          onPress={() => handleSend()}
          disabled={!input.trim()}
        >
          <Text style={styles.sendBtnIcon}>➤</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="اسأل مدربك..."
          placeholderTextColor={Colors.textMuted}
          value={input}
          onChangeText={setInput}
          multiline
          textAlign="right"
          onSubmitEditing={() => handleSend()}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 55,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.darkBorder,
    backgroundColor: Colors.darkCard,
  },
  coachInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  coachAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.accent + '30',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  coachAvatarText: { fontSize: 22 },
  coachName: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
  onlineStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  onlineText: {
    color: Colors.success,
    fontSize: Typography.xs,
  },
  headerStats: {},
  headerStat: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
  },
  messagesList: {
    padding: 16,
    gap: 12,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 8,
    gap: 8,
  },
  userMessage: {
    justifyContent: 'flex-end',
  },
  assistantMessage: {
    justifyContent: 'flex-start',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.accent + '30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16 },
  bubble: {
    maxWidth: '78%',
    borderRadius: 18,
    padding: 12,
  },
  userBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: Colors.darkCard,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  messageText: {
    fontSize: Typography.sm,
    lineHeight: 22,
    textAlign: 'right',
  },
  userText: { color: '#FFF' },
  assistantText: { color: Colors.textPrimary },
  messageTime: {
    fontSize: Typography.xs,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
    textAlign: 'right',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 4,
  },
  typingDots: {
    flexDirection: 'row',
    gap: 4,
    padding: 12,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.textSecondary,
  },
  quickSection: {
    borderTopWidth: 1,
    borderTopColor: Colors.darkBorder,
    paddingVertical: 8,
  },
  quickList: {
    paddingHorizontal: 12,
    gap: 8,
  },
  quickChip: {
    backgroundColor: Colors.darkCard,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
  },
  quickChipText: {
    color: Colors.textSecondary,
    fontSize: Typography.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: Colors.darkBorder,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.darkCard,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: Colors.textPrimary,
    fontSize: Typography.base,
    borderWidth: 1,
    borderColor: Colors.darkBorder,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: Colors.darkElevated,
  },
  sendBtnIcon: {
    color: '#FFF',
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
});
