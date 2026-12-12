import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Bell,
  CheckCircle,
  MessageCircle,
  Package,
  TrendingUp,
} from 'lucide-react-native';
import { AppBadge, AppCard, AppHeader } from '../components/ui';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

export default function NotificationsScreen({ navigation }: Props) {
  const { notifications, markAllNotificationsRead, t } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'bid':
        return <TrendingUp size={20} color={colors.blue600} />;
      case 'accepted':
        return <CheckCircle size={20} color={colors.green600} />;
      case 'pickup':
        return <Package size={20} color={colors.orange600} />;
      case 'message':
        return <MessageCircle size={20} color={colors.purple600} />;
      default:
        return <Bell size={20} color={colors.gray600} />;
    }
  };

  const formatTimestamp = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const minutes = Math.max(1, Math.floor(diff / 60000));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={t('notifications')}
        subtitle={`${unreadCount} unread`}
        onBack={() => navigation.goBack()}
        rightSlot={
          unreadCount > 0 ? (
            <TouchableOpacity onPress={() => void markAllNotificationsRead()}>
              <Text style={styles.markRead}>{t('markAllRead')}</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {notifications.length === 0 ? (
          <AppCard style={styles.emptyCard}>
            <Bell size={40} color={colors.gray400} />
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptySub}>
              Bids, deal updates, and pickup reminders will appear here
            </Text>
          </AppCard>
        ) : (
          notifications.map((notif) => (
            <AppCard
              key={notif.id}
              style={
                !notif.read
                  ? { ...styles.card, ...styles.unreadCard }
                  : styles.card
              }
            >
              <View style={styles.row}>
                <View style={styles.iconCircle}>{getIcon(notif.type)}</View>
                <View style={styles.body}>
                  <View style={styles.titleRow}>
                    <Text style={styles.title}>{notif.title}</Text>
                    {!notif.read ? (
                      <AppBadge label="New" variant="greenSolid" />
                    ) : null}
                  </View>
                  <Text style={styles.message}>{notif.message}</Text>
                  <Text style={styles.time}>
                    {formatTimestamp(notif.timestamp)}
                  </Text>
                </View>
              </View>
            </AppCard>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  markRead: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  scroll: {
    padding: 20,
    gap: 12,
  },
  emptyCard: {
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray700,
    marginTop: 6,
  },
  emptySub: {
    fontSize: 13,
    color: colors.gray500,
    textAlign: 'center',
  },
  card: {
    padding: 14,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: colors.green600,
    backgroundColor: colors.green50,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray900,
    flex: 1,
  },
  message: {
    fontSize: 13,
    color: colors.gray600,
    lineHeight: 19,
    marginBottom: 6,
  },
  time: {
    fontSize: 12,
    color: colors.gray500,
  },
});
