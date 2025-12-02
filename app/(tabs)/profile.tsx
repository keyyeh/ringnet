// app/(tabs)/profile.tsx   ← hoặc bạn đặt tên là profile/index.tsx cũng được
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import axios from 'axios';

type UserInfo = {
  fullname: string;
  phone: string;
  email: string;
  avatar_url: string;
};

export default function ProfileScreen() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const response = await axios.get("https://xnk.ringnet.vn/api/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });
      if (response.data) {
        setUser(response.data);
      }
    } catch (error) {
      console.log('Lỗi đọc thông tin user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc muốn đăng xuất khỏi tài khoản?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('access_token');
              if (!token) return;
              await axios.post(
                'https://xnk.ringnet.vn/api/logout',
                new URLSearchParams({
                  access_token: token,
                }).toString(),
                {
                  headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Accept': 'application/json',
                  },
                }
              );

              console.log('Đăng xuất thành công');
            } catch (error: any) {
              console.log('Lỗi logout:', error.response?.status, error.response?.data || error.message);
            } finally {
              await AsyncStorage.removeItem('access_token');
              router.replace('/(auth)/login');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hồ sơ cá nhân</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Body */}
      <View style={styles.body}>
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Image
              source={{ uri: user?.avatar_url }}
              style={{ width: 110, height: 110, borderRadius: 55 }}
            />
          </View>
        </View>

        {/* Thông tin */}
        <View style={styles.infoCard}>
          <Text style={styles.name}>{user?.fullname || 'Chưa có tên'}</Text>

          <View style={styles.infoRow}>
            <Feather name="mail" size={20} color="#666" />
            <Text style={styles.infoText}>{user?.email || '—'}</Text>
          </View>

          <View style={styles.infoRow}>
            <Feather name="phone" size={20} color="#666" />
            <Text style={styles.infoText}>{user?.phone || '—'}</Text>
          </View>
        </View>

        {/* Nút đăng xuất */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Feather name="log-out" size={22} color="#fff" />
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1a1a1a',
  },
  body: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 30,
  },
  avatarContainer: {
    marginBottom: 24,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#007bff',
  },
  infoCard: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    marginBottom: 40,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 6,
  },
  role: {
    fontSize: 16,
    color: '#007bff',
    fontWeight: '600',
    marginBottom: 24,
    textTransform: 'capitalize',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  infoText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#444',
    flex: 1,
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#ef4444',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
    elevation: 4,
    shadowColor: '#ef4444',
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  logoutText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});