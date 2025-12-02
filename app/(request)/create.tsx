// app/(request)/create.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from 'expo-router';
import CustomDropdown from '@/components/CustomDropdown';

type ProjectType = 'project' | 'rental';
type Priority = 'low' | 'medium' | 'high' | 'urgent';

interface DropdownItem {
  label: string;
  value: string | number;
}

interface Profile {
  fullname: string;
  phone: string;
  email: string;
}

export default function CreateRequestScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Form states
  const [projectType, setProjectType] = useState<ProjectType>('project');
  const [projectId, setProjectId] = useState<number | null>(null);
  const [deviceId, setDeviceId] = useState<number | null>(null);
  const [selectedSerial, setSelectedSerial] = useState<string | null>(null);
  const [priority, setPriority] = useState<Priority>('medium');
  const [description, setDescription] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [requestDate, setRequestDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [profile, setProfile] = useState<Profile>({ fullname: '', phone: '', email: '' });

  // Data
  const [projects, setProjects] = useState<DropdownItem[]>([]);
  const [devices, setDevices] = useState<DropdownItem[]>([]);
  const [serials, setSerials] = useState<DropdownItem[]>([]);

  // Reset khi đổi loại hoặc dự án
  useEffect(() => {
    setProjectId(null);
    setDeviceId(null);
    setSelectedSerial(null);
    setDevices([]);
    setSerials([]);
  }, [projectType]);

  useEffect(() => {
    setDeviceId(null);
    setSelectedSerial(null);
    setSerials([]);
  }, [projectId]);

  // Load profile
  const loadProfile = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const { data } = await axios.get('https://xnk.ringnet.vn/api/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const { fullname = '', phone = '', email = '' } = data;
      setProfile({ fullname, phone, email });
    } catch (err) {
      console.log('Không tải được thông tin cá nhân');
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Fetch projects
  const fetchProjects = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const { data } = await axios.post(
        'https://xnk.ringnet.vn/api/maintenance-requests/projects-or-rentals',
        { project_type: projectType },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const formatted = (data.projects || []).map((p: any) => ({
        label: p.name || p.project_name || p.title || 'Không tên',
        value: p.id || p.project_id,
      }));
      setProjects(formatted);
    } catch {
      Alert.alert('Lỗi', 'Không tải được danh sách dự án');
    }
  }, [projectType]);

  // Fetch devices
  const fetchDevices = useCallback(async () => {
    if (!projectId) return setDevices([]);
    try {
      const token = await AsyncStorage.getItem('access_token');
      const { data } = await axios.post(
        'https://xnk.ringnet.vn/api/maintenance-requests/devices',
        { project_type: projectType, project_id: projectId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const formatted = (data.devices || []).map((d: any) => ({
        label: d.name || `Thiết bị ${d.device_id}`,
        value: d.device_id,
      }));
      setDevices(formatted);
    } catch (err) {
      console.log('Lỗi tải thiết bị:', err);
    }
  }, [projectType, projectId]);

  // Fetch serials
  const fetchSerials = useCallback(async () => {
    if (!deviceId) return setSerials([]);
    try {
      const token = await AsyncStorage.getItem('access_token');
      const { data } = await axios.post(
        'https://xnk.ringnet.vn/api/maintenance-requests/device-serials',
        { device_id: deviceId, project_type: projectType, project_id: projectId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const formatted = (data.serials || []).map((sn: string) => ({
        label: sn,
        value: sn,
      }));
      setSerials(formatted);
    } catch (err) {
      console.log('Lỗi tải serial:', err);
    }
  }, [projectType, projectId, deviceId]);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);
  useEffect(() => { fetchDevices(); }, [fetchDevices]);
  useEffect(() => { fetchSerials(); }, [fetchSerials]);

  // Format date
  const formatDate = useCallback((date: Date) => {
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    return `${d}/${m}/${date.getFullYear()}`;
  }, []);

  // Build payload
  const payload = useMemo(() => ({
    project_type: projectType,
    project_id: projectId,
    device_id: deviceId ? Number(deviceId) : null,
    serial_number: selectedSerial || null,
    priority,
    description: description.trim(),
    customer_name: profile.fullname.trim(),
    customer_phone: profile.phone.trim(),
    customer_email: profile.email.trim() || null,
    customer_address: customerAddress.trim() || null,
    request_date: formatDate(requestDate),
  }), [
    projectType, projectId, deviceId, selectedSerial, priority,
    description, profile, customerAddress, requestDate, formatDate
  ]);

  // Submit
  const handleSubmit = async () => {
    if (!projectId) return Alert.alert('Lỗi', 'Vui lòng chọn dự án');
    if (!deviceId) return Alert.alert('Lỗi', 'Vui lòng chọn thiết bị');
    if (!description.trim()) return Alert.alert('Lỗi', 'Vui lòng mô tả sự cố');
    if (!customerAddress.trim()) return Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ bảo trì');

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('access_token');
      await axios.post(
        'https://xnk.ringnet.vn/api/customer-maintenance-requests/create',
        payload,
        {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          timeout: 15000,
        }
      );

      Alert.alert('Thành công', 'Yêu cầu bảo trì đã được gửi!', [
        { text: 'OK', onPress: () => router.replace('/(tabs)/explore') },
      ]);
    } catch (err: any) {
      Alert.alert('Lỗi', err.response?.data?.message || 'Gửi yêu cầu thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ title: 'Tạo yêu cầu bảo trì' }} />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.form}>

          {/* Loại yêu cầu */}
          <Text style={styles.label}>Loại yêu cầu *</Text>
          <View style={styles.row}>
            {(['project', 'rental'] as const).map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.toggleBtn, projectType === type && styles.toggleActive]}
                onPress={() => setProjectType(type)}
              >
                <Text style={projectType === type ? styles.toggleTextActive : styles.toggleText}>
                  {type === 'project' ? 'Dự án' : 'Thuê thiết bị'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Dự án / Phiếu thuê */}
          <Text style={styles.label}>
            {projectType === 'project' ? 'Chọn dự án *' : 'Chọn phiếu thuê *'}
          </Text>
          <CustomDropdown data={projects} placeholder="Chọn..." value={projectId} onSelect={(item) => setProjectId(item.value as number)} search />

          {/* Thiết bị */}
          <Text style={styles.label}>Thiết bị *</Text>
          <CustomDropdown data={devices} placeholder="Chọn thiết bị..." value={deviceId} onSelect={(item) => setDeviceId(item.value as number)} search />

          {/* Serial */}
          {serials.length > 0 && (
            <>
              <Text style={styles.label}>Số Serial</Text>
              <CustomDropdown data={serials} placeholder="Chọn serial..." value={selectedSerial} onSelect={(item) => setSelectedSerial(item.value as string)} search />
            </>
          )}

          {/* Mô tả */}
          <Text style={styles.label}>Mô tả sự cố *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Mô tả chi tiết lỗi thiết bị..."
            multiline
            value={description}
            onChangeText={setDescription}
          />

          {/* Ưu tiên */}
          <Text style={styles.label}>Độ ưu tiên</Text>
          <View style={styles.priorityContainer}>
            {(['low', 'medium', 'high', 'urgent'] as const).map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.priorityBtn,
                  priority === p && styles.priorityActive,
                  p === 'urgent' && styles.urgent,
                ]}
                onPress={() => setPriority(p)}
              >
                <Text style={[styles.priorityText, priority === p && styles.priorityTextActive]}>
                  {p === 'low' ? 'Thấp' : p === 'medium' ? 'Bình thường' : p === 'high' ? 'Cao' : 'Khẩn cấp'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Thông tin khách hàng */}
          <Text style={styles.section}>Thông tin người yêu cầu</Text>

          <Text style={styles.label}>Họ tên</Text>
          <View style={styles.readonly}><Text style={styles.readonlyText}>{profile.fullname || 'Đang tải...'}</Text></View>

          <Text style={styles.label}>Số điện thoại</Text>
          <View style={styles.readonly}><Text style={styles.readonlyText}>{profile.phone || 'Đang tải...'}</Text></View>

          <Text style={styles.label}>Email</Text>
          <View style={styles.readonly}><Text style={styles.readonlyText}>{profile.email || 'Chưa có'}</Text></View>

          <Text style={styles.label}>Địa chỉ bảo trì *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Nhập địa chỉ cần bảo trì (công trường, nhà máy...)"
            multiline
            value={customerAddress}
            onChangeText={setCustomerAddress}
          />

          {/* Ngày yêu cầu */}
          <Text style={styles.label}>Ngày yêu cầu</Text>
          <TouchableOpacity style={styles.dateBtn} onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateText}>{formatDate(requestDate)}</Text>
            <Feather name="calendar" size={20} color="#007bff" />
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={requestDate}
              mode="date"
              onChange={(e, date) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (date) setRequestDate(date);
              }}
            />
          )}

          {/* Submit */}
          <TouchableOpacity style={[styles.submit, loading && styles.submitDisabled]} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Gửi yêu cầu bảo trì</Text>}
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  form: { padding: 20 },
  label: { fontSize: 16, fontWeight: '600', color: '#1f2937', marginTop: 16, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 12 },
  toggleBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: '#f3f4f6', alignItems: 'center' },
  toggleActive: { backgroundColor: '#3b82f6' },
  toggleText: { fontWeight: '600', color: '#6b7280' },
  toggleTextActive: { color: '#fff', fontWeight: '700' },
  input: { backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, borderWidth: 1, borderColor: '#e5e7eb' },
  textArea: { height: 100, textAlignVertical: 'top' },
  priorityContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',  
    gap: 10,
    justifyContent: 'flex-start',
  },
  priorityBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 30,
    backgroundColor: '#f3f4f6',
    minWidth: 80,         
    alignItems: 'center',
  },
  priorityActive: {
    backgroundColor: '#3b82f6',
  },
  urgent: {
    backgroundColor: '#dc2626',
  },
  priorityText: {
    fontWeight: '600',
    color: '#4b5563',
    fontSize: 14,
  },
  priorityTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  section: { fontSize: 18, fontWeight: 'bold', color: '#3b82f6', marginTop: 28, marginBottom: 12 },
  readonly: { backgroundColor: '#f3f4f6', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 16, borderWidth: 1, borderColor: '#e5e7eb' },
  readonlyText: { fontSize: 16, color: '#374151' },
  dateBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  dateText: { fontSize: 16, color: '#374151' },
  submit: { marginTop: 32, backgroundColor: '#3b82f6', paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  submitDisabled: { opacity: 0.7 },
  submitText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});