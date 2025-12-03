// app/(tabs)/profile.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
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

  // === Đổi mật khẩu ===
  const [modalVisible, setModalVisible] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const response = await axios.get('https://xnk.ringnet.vn/api/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(response.data);
    } catch (error) {
      console.log('Lỗi đọc thông tin user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất khỏi tài khoản?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem('access_token');
            if (token) {
              await axios.post(
                'https://xnk.ringnet.vn/api/logout',
                new URLSearchParams({ access_token: token }).toString(),
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                  },
                }
              );
            }
          } catch (error: any) {
            console.log('Lỗi logout:', error.response?.data || error.message);
          } finally {
            await AsyncStorage.removeItem('access_token');
            router.replace('/(auth)/login');
          }
        },
      },
    ]);
  };

  const validatePassword = () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ các trường');
      return false;
    }
    if (newPassword.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu mới phải có ít nhất 6 ký tự');
      return false;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
      return false;
    }
    return true;
  };

  const handleChangePassword = async () => {
    if (!validatePassword()) return;

    setChanging(true);
    try {
      const token = await AsyncStorage.getItem('access_token');

      await axios.put(
        'https://xnk.ringnet.vn/api/user/change-password',
        {
          current_password: oldPassword,
          new_password: newPassword,
          new_password_confirmation: confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      Alert.alert('Thành công', 'Đổi mật khẩu thành công!', [
        { text: 'OK', onPress: () => setModalVisible(false) },
      ]);

      // Reset form
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      const msg =
        error.response?.data?.errors?.new_password[0] ||
        error.response?.data?.errors?.new_password_confirmation[0] ||
        'Đổi mật khẩu thất bại';
      Alert.alert('Lỗi', msg);
    } finally {
      setChanging(false);
    }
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

      <ScrollView contentContainerStyle={styles.body}>
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Image
              source={{
                uri:
                  user?.avatar_url ||
                  'https://via.placeholder.com/150?text=User',
              }}
              style={{ width: 110, height: 110, borderRadius: 55 }}
              resizeMode="cover"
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

        {/* Nút đổi mật khẩu */}
        <TouchableOpacity
          style={styles.changePassButton}
          onPress={() => setModalVisible(true)}
        >
          <Feather name="key" size={22} color="#fff" />
          <Text style={styles.changePassText}>Đổi mật khẩu</Text>
        </TouchableOpacity>

        {/* Nút đăng xuất */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Feather name="log-out" size={22} color="#fff" />
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ==================== MODAL ĐỔI MẬT KHẨU ==================== */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Đổi mật khẩu</Text>
                <Pressable onPress={() => setModalVisible(false)}>
                  <Feather name="x" size={26} color="#333" />
                </Pressable>
              </View>

              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Feather name="lock" size={20} color="#666" style={{ marginRight: 10 }} />
                  <TextInput
                    style={styles.input}
                    placeholder="Mật khẩu cũ"
                    secureTextEntry={!showOld}
                    value={oldPassword}
                    onChangeText={setOldPassword}
                    autoCapitalize="none"
                  />
                  <Pressable onPress={() => setShowOld(!showOld)}>
                    <Feather
                      name={showOld ? 'eye' : 'eye-off'}
                      size={20}
                      color="#666"
                    />
                  </Pressable>
                </View>

                <View style={styles.inputWrapper}>
                  <Feather name="lock" size={20} color="#666" style={{ marginRight: 10 }} />
                  <TextInput
                    style={styles.input}
                    placeholder="Mật khẩu mới"
                    secureTextEntry={!showNew}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    autoCapitalize="none"
                  />
                  <Pressable onPress={() => setShowNew(!showNew)}>
                    <Feather
                      name={showNew ? 'eye' : 'eye-off'}
                      size={20}
                      color="#666"
                    />
                  </Pressable>
                </View>

                <View style={styles.inputWrapper}>
                  <Feather name="lock" size={20} color="#666" style={{ marginRight: 10 }} />
                  <TextInput
                    style={styles.input}
                    placeholder="Xác nhận mật khẩu mới"
                    secureTextEntry={!showConfirm}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    autoCapitalize="none"
                  />
                  <Pressable onPress={() => setShowConfirm(!showConfirm)}>
                    <Feather
                      name={showConfirm ? 'eye' : 'eye-off'}
                      size={20}
                      color="#666"
                    />
                  </Pressable>
                </View>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.cancelBtn]}
                  onPress={() => setModalVisible(false)}
                  disabled={changing}
                >
                  <Text style={styles.cancelText}>Hủy</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modalBtn,
                    styles.confirmBtn,
                    changing && { opacity: 0.7 },
                  ]}
                  onPress={handleChangePassword}
                  disabled={changing}
                >
                  {changing ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.confirmText}>Xác nhận</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

/* ------------------- STYLES ------------------- */
const styles = StyleSheet.create({
  // ... (giữ nguyên các style cũ của bạn)

  container: { flex: 1, backgroundColor: '#f5f7fa' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f7fa' },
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
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#1a1a1a' },
  body: { flexGrow: 1, alignItems: 'center', paddingTop: 30, paddingBottom: 40 },
  avatarContainer: { marginBottom: 24 },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#007bff',
    overflow: 'hidden',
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
    marginBottom: 30,
  },
  name: { fontSize: 24, fontWeight: '800', color: '#1a1a1a', marginBottom: 6 },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  infoText: { marginLeft: 12, fontSize: 16, color: '#444', flex: 1 },

  changePassButton: {
    flexDirection: 'row',
    backgroundColor: '#10b981',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    elevation: 4,
  },
  changePassText: { color: '#fff', fontSize: 18, fontWeight: '700' },

  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#ef4444',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
    elevation: 4,
  },
  logoutText: { color: '#fff', fontSize: 18, fontWeight: '700' },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: { fontSize: 22, fontWeight: '700', color: '#1a1a1a' },
  inputContainer: { marginBottom: 20 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
    height: 52,
  },
  input: { flex: 1, fontSize: 16, color: '#333' },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  cancelBtn: { backgroundColor: '#e5e7eb' },
  confirmBtn: { backgroundColor: '#3b82f6' },
  cancelText: { color: '#374151', fontWeight: '600', fontSize: 16 },
  confirmText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});