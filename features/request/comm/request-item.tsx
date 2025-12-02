// features/request/comm/request-item.tsx
import { View, Text, StyleSheet } from 'react-native';
import RequestType from '@/features/request/type/request';

export default function RequestItem({
  id,
  request_code,
  notes,
  status,
  request_date,
}: RequestType) {
  // Cấu hình trạng thái + màu sắc (chuẩn, đẹp, dễ mở rộng)
  const statusConfig: Record<string, { label: string; bg: string; color: string }> = {
    pending: { label: 'Chờ duyệt', bg: '#FFF7ED', color: '#C2410C' },        // cam
    approved: { label: 'Đã duyệt', bg: '#F0FDF4', color: '#15803D' },        // xanh lá
    rejected: { label: 'Từ chối', bg: '#FEF2F2', color: '#DC2626' },         // đỏ
  };

  const currentStatus = status?.toLowerCase() || 'cancelled';
  const statusInfo = statusConfig[currentStatus] || statusConfig.cancelled;

  return (
    <View style={styles.container}>
      {/* Status Badge */}
      <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
        <Text style={[styles.statusText, { color: statusInfo.color }]}>
          {statusInfo.label}
        </Text>
      </View>

      {/* Mã yêu cầu */}
      <Text style={styles.code}>{request_code}</Text>

      {/* Ghi chú */}
      <Text style={styles.notes} numberOfLines={2} ellipsizeMode="tail">
        {notes || 'Không có ghi chú'}
      </Text>

      {/* Ngày tạo */}
      <Text style={styles.date}>
        {request_date}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  code: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  notes: {
    fontSize: 14.5,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 8,
  },
  date: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
});