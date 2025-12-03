// components/WarrantyPDFButton.tsx (phiên bản KHÔNG LỖI, SDK 54)
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import Feather from '@expo/vector-icons/Feather';

type WarrantyFileData = {
  file_name: string;
  file_type: string;
  file_size: string;
  download_url: string;
};

type Props = {
  data: WarrantyFileData;
};

export default function WarrantyPDFButton({ data }: Props) {
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);

  const downloadAndOpenPDF = async () => {
    const fileUri = `${FileSystem.documentDirectory}${data.file_name}`;
    setDownloading(true);
    setProgress(0);

    try {
      const downloadResumable = FileSystem.createDownloadResumable(
        data.download_url,
        fileUri,
        {},
        (downloadProgress) => {
          const p = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
          setProgress(p);
        }
      );


      const result = await downloadResumable.downloadAsync();

      if(result){
        const uri = result.uri;
        Alert.alert('Tải thành công!', 'Mở file phiếu bảo hành ngay?', [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Mở ngay',
          onPress: async () => {
            if (await Sharing.isAvailableAsync()) {
              await Sharing.shareAsync(uri);
            } else {
              Alert.alert('Lỗi', 'Không có ứng dụng xem PDF');
            }
          },
        },
      ]);
      }
    } catch (error: any) {
      Alert.alert('Lỗi tải file', error.message || 'Không thể tải file');
    } finally {
      setDownloading(false);
      setProgress(0);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Phiếu bảo hành</Text>

      <TouchableOpacity
        style={[styles.button, downloading && styles.buttonDisabled]}
        onPress={downloadAndOpenPDF}
        disabled={downloading}
      >
        {downloading ? (
          <View style={styles.progressContainer}>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {(progress * 100).toFixed(0)}%
            </Text>
          </View>
        ) : (
          <>
            <Feather name="download" size={22} color="#fff" />
            <Text style={styles.buttonText}>Tải phiếu bảo hành (PDF)</Text>
          </>
        )}
      </TouchableOpacity>

      <Text style={styles.fileInfo}>
        {data.file_name} • {data.file_size}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: '#e5e7eb', alignItems: 'center' },
  title: { fontSize: 17, fontWeight: '700', color: '#1f2937', marginBottom: 14 },
  button: { backgroundColor: '#007bff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, paddingHorizontal: 24, borderRadius: 14, gap: 12, minWidth: 280 },
  buttonDisabled: { opacity: 0.85 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  progressContainer: { alignItems: 'center' },
  progressBarBackground: { width: 160, height: 8, backgroundColor: '#007bff66', borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progressBarFill: { height: '100%', backgroundColor: '#fff', borderRadius: 4 },
  progressText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  fileInfo: { marginTop: 12, color: '#6b7280', fontSize: 13 },
});