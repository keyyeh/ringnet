// app/(tabs)/two.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Text,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import axios from 'axios';
import RequestType from '@/features/request/type/request';
import RequestItem from '@/features/request/comm/request-item';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function RequestListScreen() {
  const [data, setData] = useState<RequestType[]>([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  // ... (giữ nguyên fetchData, onRefresh, filteredData như cũ)

  const fetchData = async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    const token = await AsyncStorage.getItem('access_token');
    try {
      const response = await axios.get(
        'https://xnk.ringnet.vn/api/customer-maintenance-requests/all',
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );
      setData(response.data.data || []);
    } catch (error: any) {
      console.error('Lỗi lấy dữ liệu:', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setSearchText('');
    fetchData(true);
  }, []);

  const filteredData = data.filter(
    (item) =>
      item.request_code?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.notes?.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderItem = ({ item }: { item: RequestType }) => (
    <TouchableOpacity
      activeOpacity={0.75}
      style={styles.card}
      onPress={() =>
        router.push({
          pathname: '/(request)/detail',
          params: { request: JSON.stringify(item) },
        })
      }
    >
      <RequestItem {...item} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Yêu cầu bảo trì</Text>
      </View>

      {/* Search + Filter */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Feather name="search" size={20} color="#888" />
          <TextInput
            style={styles.input}
            placeholder="Tìm mã yêu cầu, ghi chú..."
            placeholderTextColor="#aaa"
            value={searchText}
            onChangeText={setSearchText}
            autoCorrect={false}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Feather name="x-circle" size={20} color="#888" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={styles.filterBtn}>
          <Feather name="filter" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Danh sách */}
      {loading && data.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007bff" />
        </View>
      ) : (
        <FlatList
          data={filteredData}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="inbox" size={80} color="#ddd" />
              <Text style={styles.emptyText}>
                {searchText ? 'Không tìm thấy kết quả' : 'Chưa có yêu cầu nào'}
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push({
          pathname: '/(request)/create',
          params: {
            title: 'Thêm yêu cầu bảo trì',
            mode: 'create',
          }
        })} 
        activeOpacity={0.8}
        
      >
        <Feather name="plus" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1a1a1a',
  },
  searchSection: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  filterBtn: {
    width: 52,
    height: 52,
    backgroundColor: '#007bff',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 90, // Đẩy nội dung lên để tránh bị che bởi nút +
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 14,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 120,
  },
  emptyText: {
    marginTop: 20,
    fontSize: 17,
    color: '#999',
    fontWeight: '500',
  },

  // NÚT + NỔI SIÊU ĐẸP
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007bff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});