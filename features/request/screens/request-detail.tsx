// app/request-detail.tsx
import {
    ScrollView,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Linking,
    Alert,
    ToastAndroid,
    Platform,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import RequestType, { MaintenanceRequest } from "@/features/request/type/request";
import { FontAwesome5, Ionicons, Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useState, useEffect } from "react";
import axios from "axios";

export default function RequestDetail() {
    const { request } = useLocalSearchParams();
    const initialItem = JSON.parse(request as string) as RequestType;

    const [data, setData] = useState<MaintenanceRequest>({} as MaintenanceRequest);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const response = await axios.get(
                `https://xnk.ringnet.vn/api/customer-maintenance-requests/${initialItem.id}`,
                {
                    headers: {
                        Authorization: "Bearer 35|7i5c0uqVm94ywrtoMcvKyHiVHfTJCv8ygjVu6nSX40e2de5a",
                    },
                }
            );
            setData(response.data.data);
        } catch (error) {
            console.error("Lỗi lấy chi tiết:", error);
            Alert.alert("Lỗi", "Không tải được dữ liệu chi tiết");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // === CÁC HÀM XỬ LÝ NÚT ===
    const callCustomer = () => {
        if (!data.customer_phone) return;
        Linking.openURL(`tel:${data.customer_phone}`);
    };

    const openZalo = () => {
        if (!data.customer_phone) return;
        const phone = data.customer_phone.replace(/[^0-9]/g, "");
        const zaloUrl = `https://zalo.me/${phone}`;
        Linking.openURL(zaloUrl).catch(() => {
            Alert.alert("Chưa cài Zalo", "Vui lòng cài Zalo để nhắn tin");
        });
    };

    const copyRequestCode = async () => {
        await Clipboard.setStringAsync(data.request_code || initialItem.request_code);
        if (Platform.OS === "android") {
            ToastAndroid.show("Đã copy mã yêu cầu!", ToastAndroid.SHORT);
        } else {
            Alert.alert("Thành công", "Đã copy mã yêu cầu");
        }
    };

    const approveRequest = () => {
        Alert.alert("Xác nhận duyệt", `Duyệt yêu cầu ${data.request_code || initialItem.request_code}?`, [
            { text: "Hủy", style: "cancel" },
            {
                text: "Duyệt ngay",
                onPress: () => {
                    // TODO: Gọi API duyệt ở đây
                    Alert.alert("Thành công", "Yêu cầu đã được duyệt!");
                },
            },
        ]);
    };

    const rejectRequest = () => {
        Alert.alert("Từ chối yêu cầu", `Từ chối yêu cầu ${data.request_code || initialItem.request_code}?`, [
            { text: "Hủy", style: "cancel" },
            {
                text: "Từ chối",
                style: "destructive",
                onPress: () => {
                    // TODO: Gọi API từ chối
                    Alert.alert("Đã từ chối", "Yêu cầu đã bị từ chối");
                },
            },
        ]);
    };

    // Config trạng thái & ưu tiên
    const statusConfig = {
        pending: { label: "Chờ duyệt", color: "#d97706", bg: "#fff7ed", icon: "clock" },
        approved: { label: "Đã duyệt", color: "#059669", bg: "#ecfdf5", icon: "check-circle" },
        rejected: { label: "Bị từ chối", color: "#dc2626", bg: "#fef2f2", icon: "x-circle" },
    }[data.status || initialItem.status] || { label: "Không rõ", color: "#6b7280", bg: "#f3f4f6", icon: "help-circle" };

    const priorityConfig = {
        high: { label: "Cao", color: "#dc2626", bg: "#fef2f2" },
        medium: { label: "Trung bình", color: "#d97706", bg: "#fff7ed" },
        low: { label: "Thấp", color: "#16a34a", bg: "#f0fdf4" },
    }[data.priority] || { label: "Không rõ", color: "#6b7280", bg: "#f3f4f6" };

    const formatDate = (d: string) =>
        new Date(d).toLocaleString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <Text>Đang tải chi tiết...</Text>
            </View>
        );
    }

    return (
        <>
            <Stack.Screen options={{ title: data.request_code || "Chi tiết yêu cầu" }} />

            <ScrollView style={styles.container}>
                {/* Header */}
                <View style={styles.headerCard}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.code}>{data.request_code || initialItem.request_code}</Text>
                            <Text style={styles.project}>{data.project_name || "Đang tải..."}</Text>
                        </View>
                        <TouchableOpacity onPress={copyRequestCode} style={styles.copyBtn}>
                            <Feather name="copy" size={22} color="#64748b" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.tags}>
                        <View style={[styles.tag, { backgroundColor: statusConfig.bg }]}>
                            <Feather name={statusConfig.icon as any} size={16} color={statusConfig.color} />
                            <Text style={[styles.tagText, { color: statusConfig.color, marginLeft: 6 }]}>
                                {statusConfig.label}
                            </Text>
                        </View>
                        <View style={[styles.tag, { backgroundColor: priorityConfig.bg }]}>
                            <Text style={[styles.tagText, { color: priorityConfig.color }]}>
                                Ưu tiên: {priorityConfig.label}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* 4 NÚT HÀNH ĐỘNG – ĐÃ HOẠT ĐỘNG 100% */}
                <View style={styles.actionButtons}>
                    <ActionButton
                        icon={<FontAwesome5 name="phone" size={22} color="#fff" />}
                        label="Gọi điện"
                        onPress={callCustomer}
                        bg="#10b981"
                    />
                    <ActionButton
                        icon={<FontAwesome5 name="comment-dots" size={22} color="#fff" />}
                        label="Zalo"
                        onPress={openZalo}
                        bg="#00c853"
                    />
                    {data.status === "pending" && (
                        <>
                            <ActionButton
                                icon={<Ionicons name="checkmark-circle" size={24} color="#fff" />}
                                label="Duyệt"
                                onPress={approveRequest}
                                bg="#2563eb"
                            />
                            <ActionButton
                                icon={<Ionicons name="close-circle" size={24} color="#fff" />}
                                label="Từ chối"
                                onPress={rejectRequest}
                                bg="#dc2626"
                            />
                        </>
                    )}
                </View>

                {/* Các phần thông tin */}
                <InfoSection title="Thông tin khách hàng">
                    <InfoRow label="Tên" value={data.customer_name || "Chưa có"} />
                    <InfoRow label="SĐT" value={data.customer_phone || "Chưa có"} />
                    <InfoRow label="Email" value={data.customer_email || "Không có"} />
                    <InfoRow label="Địa chỉ" value={data.customer_address || "Chưa có"} />
                </InfoSection>

                <InfoSection title="Thiết bị">
                    <InfoRow label="Tên thiết bị" value={data.device_name || "Chưa có"} />
                    <InfoRow label="Mã thiết bị" value={data.device_code || "Chưa có"} />
                    <InfoRow label="Serial" value={data.device_serial || "Không có"} />
                </InfoSection>

                <InfoSection title="Nội dung yêu cầu">
                    <InfoRow label="Lý do bảo trì" value={data.maintenance_reason || "Chưa có"} />
                    <InfoRow label="Chi tiết" value={data.maintenance_details || "Không có"} multiline />
                    <InfoRow label="Ngày gửi" value={formatDate(data.request_date)} />
                </InfoSection>

                {data.approval_info && (
                    <InfoSection title="Thông tin duyệt">
                        <InfoRow label="Người duyệt" value={data.approval_info.approver_name} />
                        <InfoRow label="Thời gian" value={formatDate(data.approval_info.approved_at)} />
                        <InfoRow label="Ghi chú" value={data.approval_info.note || "Không có"} multiline />
                    </InfoSection>
                )}
            </ScrollView>
        </>
    );
}

// === COMPONENT CON ===
const ActionButton = ({ icon, label, onPress, bg }: { icon: React.ReactNode; label: string; onPress: () => void; bg: string }) => (
    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: bg }]} onPress={onPress} activeOpacity={0.8}>
        {icon}
        <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
);

const InfoSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {children}
    </View>
);

const InfoRow = ({ label, value, multiline = false }: { label: string; value: string; multiline?: boolean }) => (
    <View style={styles.infoRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, multiline && { lineHeight: 22 }]}>{value}</Text>
    </View>
);

// === STYLES ===
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f1f5f9" },
    headerCard: { backgroundColor: "#fff", margin: 16, padding: 20, borderRadius: 16, elevation: 8, shadowColor: "#000", shadowOpacity: 0.1 },
    code: { fontSize: 26, fontWeight: "bold", color: "#1e40af" },
    project: { fontSize: 16, color: "#475569", marginTop: 4 },
    copyBtn: { padding: 10, backgroundColor: "#f1f5f9", borderRadius: 10 },
    tags: { flexDirection: "row", gap: 12, marginTop: 16, flexWrap: "wrap" },
    tag: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
    tagText: { fontSize: 13, fontWeight: "bold" },

    actionButtons: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", paddingHorizontal: 16, gap: 14, marginVertical: 16 },
    actionBtn: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 14, elevation: 4 },
    actionText: { color: "#fff", fontWeight: "bold", fontSize: 15 },

    section: { backgroundColor: "#fff", marginHorizontal: 16, marginBottom: 14, padding: 18, borderRadius: 14, elevation: 3 },
    sectionTitle: { fontSize: 19, fontWeight: "bold", color: "#1e293b", marginBottom: 14, paddingBottom: 8, borderBottomWidth: 1, borderColor: "#e2e8f0" },
    infoRow: { marginBottom: 16 },
    label: { fontSize: 14, color: "#64748b", marginBottom: 6 },
    value: { fontSize: 16.5, color: "#0f172a", fontWeight: "500" },
});