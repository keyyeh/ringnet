// app/(tabs)/warranty-search.tsx   hoặc app/warranty/search.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import axios from 'axios';
import WarrantyPDFButton from '@/components/WarrantyPDFButton';

type Device = {
  code: string;
  name: string;
  quantity: number;
  serial_numbers: string[];
  type: string;
};

type Warranty = {
  warranty_code: string;
  project_name: string;
  status: 'active' | 'expired' | 'inactive';
  activated_at: string;
  warranty_end_date: string;
  devices: Device[];
};

export default function WarrantySearchScreen() {
  const [searchText, setSearchText] = useState('');
  const [warranty, setWarranty] = useState<Warranty | null>(null);
  const [fileData, setFileData] = useState(null);

  useEffect(() => {
    fetchFileData();
  }, [warranty]);

  const fetchFileData = async () => {
    try {
      const res = await axios.get(`https://xnk.ringnet.vn/api/warranties/${warranty?.warranty_code}/export-pdf`, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="BaoHanh_${warranty?.warranty_code}.pdf`
        }
      });
      setFileData(res.data.data)
      console.log(warranty);
    } catch {
      console.log("Không lấy được dữ liệu bảo hành");
    }
  }

  const handleSearch = async () => {
    try {
      const res = await axios.get(`https://xnk.ringnet.vn/api/repairs/search-warranty?warranty_code=${searchText}`);
      setWarranty(res.data.warranty);
    } catch {
      alert('Không tìm thấy mã bảo hành')
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN');
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active':
        return { label: 'Đang hiệu lực', bg: '#F0FDF4', color: '#15803D' };
      case 'expired':
        return { label: 'Hết hạn', bg: '#FEF2F2', color: '#DC2626' };
      default:
        return { label: 'Không hoạt động', bg: '#F3F4F6', color: '#6B7280' };
    }
  };

  const statusInfo = warranty ? getStatusConfig(warranty.status) : null;

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Tra cứu bảo hành</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Feather name="search" size={20} color="#888" />
          <TextInput
            style={styles.searchInput}
            placeholder="Nhập mã bảo hành (VD: BH2025100006)"
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Feather name="x-circle" size={20} color="#888" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Feather name="arrow-right" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Kết quả */}
      <ScrollView style={styles.resultContainer} showsVerticalScrollIndicator={false}>
        {warranty ? (
          <View style={styles.card}>
            {/* Mã bảo hành + trạng thái */}
            <View style={styles.headerRow}>
              <Text style={styles.warrantyCode}>{warranty.warranty_code}</Text>
              {statusInfo && (
                <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
                  <Text style={[styles.statusText, { color: statusInfo.color }]}>
                    {statusInfo.label}
                  </Text>
                </View>
              )}
            </View>

            {/* Dự án */}
            <View style={styles.infoRow}>
              <Feather name="folder" size={18} color="#666" />
              <Text style={styles.infoText}>{warranty.project_name}</Text>
            </View>

            {/* Thời gian */}
            <View style={styles.dateRow}>
              <View style={styles.dateItem}>
                <Text style={styles.dateLabel}>Kích hoạt</Text>
                <Text style={styles.dateValue}>{formatDate(warranty.activated_at)}</Text>
              </View>
              <View style={styles.dateItem}>
                <Text style={styles.dateLabel}>Hết hạn</Text>
                <Text style={styles.dateValue}>{formatDate(warranty.warranty_end_date)}</Text>
              </View>
            </View>

            {/* Danh sách thiết bị */}
            <Text style={styles.sectionTitle}>Thiết bị bảo hành ({warranty.devices.length})</Text>
            {warranty.devices.map((device, index) => (
              <View key={index} style={styles.deviceCard}>
                <View style={styles.deviceHeader}>
                  <Text style={styles.deviceCode}>{device.code}</Text>
                  <Text style={styles.quantity}>x{device.quantity}</Text>
                </View>
                <Text style={styles.deviceName}>{device.name}</Text>
                <Text style={styles.serialTitle}>Serial:</Text>
                <Text style={styles.serialList}>
                  {device.serial_numbers.join(', ')}
                </Text>
              </View>
            ))}
          </View>
        ) : searchText.length > 0 ? (
          <View style={styles.emptyState}>
            <Feather name="alert-circle" size={64} color="#ddd" />
            <Text style={styles.emptyText}>Không tìm thấy mã bảo hành</Text>
            <Text style={styles.emptySub}>Vui lòng kiểm tra lại mã</Text>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Feather name="search" size={64} color="#ddd" />
            <Text style={styles.emptyText}>Nhập mã bảo hành để tra cứu</Text>
          </View>
        )}
        {fileData && (
          <WarrantyPDFButton data={fileData} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  title: { fontSize: 26, fontWeight: '800', color: '#1a1a1a' },
  searchSection: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 56,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16 },
  searchBtn: {
    width: 56,
    height: 56,
    backgroundColor: '#007bff',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultContainer: { flex: 1, padding: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  warrantyCode: { fontSize: 20, fontWeight: '800', color: '#111827' },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: { fontSize: 12, fontWeight: '700' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16, gap: 10 },
  infoText: { flex: 1, fontSize: 15, color: '#4b5563', lineHeight: 22 },
  dateRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  dateItem: { flex: 1 },
  dateLabel: { fontSize: 13, color: '#9ca3af' },
  dateValue: { fontSize: 15, fontWeight: '600', color: '#111827', marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12, color: '#1f2937' },
  deviceCard: {
    backgroundColor: '#f8fafc',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
  },
  deviceHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  deviceCode: { fontSize: 15, fontWeight: '700', color: '#1e40af' },
  quantity: { fontSize: 15, fontWeight: '700', color: '#007bff' },
  deviceName: { fontSize: 14, color: '#374151', marginBottom: 6 },
  serialTitle: { fontSize: 13, color: '#6b7280', marginTop: 8 },
  serialList: { fontSize: 13, color: '#4b5563', fontWeight: '500' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 18, color: '#9ca3af', marginTop: 16, fontWeight: '600' },
  emptySub: { fontSize: 14, color: '#9ca3af', marginTop: 8 },
});