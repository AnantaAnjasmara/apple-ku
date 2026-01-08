import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, Alert, TouchableOpacity, ActivityIndicator, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useProductStore } from '../../../stores/ProductStore';
import { useCartStore } from '../../../stores/CartStore'; 
import ProductFormModal from '../../../components/ProductFormModal';
import { Product } from '../../../types';
import { uploadImage } from '../../../lib/supabase'; 

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { products, updateProduct, deleteProduct, fetchProducts } = useProductStore();
  const addItem = useCartStore((state) => state.addItem);
  
  const [isModalVisible, setModalVisible] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const product = products.find((p) => p.id === parseInt(id || '0', 10));

  const openEditModal = () => setModalVisible(true);
  const closeModal = () => setModalVisible(false);

  const handleShare = async () => {
    const url = Linking.createURL(`product/${id}`);
    try {
      await Share.share({
        message: `Cek ${product?.name} di Apple.ku!\nLink: ${url}`,
      });
    } catch (error) {
      Alert.alert("Error", "Gagal membagikan produk.");
    }
  };

  const handleUpdate = async (productData: Omit<Product, 'id'>) => {
    if (!product) return;
    setIsUpdating(true);
    try {
      let finalImageUrl = productData.image_url;

      if (finalImageUrl.startsWith('file://')) {
        finalImageUrl = await uploadImage(finalImageUrl);
      }

      const updatedData = { ...productData, image_url: finalImageUrl };
      await updateProduct(product.id, updatedData);
      await fetchProducts();
      
      Alert.alert('Sukses', 'Produk berhasil diperbarui.');
      closeModal();
    } catch (error: any) {
      Alert.alert('Gagal', error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = () => {
    if (product) {
      Alert.alert('Hapus Produk', `Apakah Anda yakin ingin menghapus ${product.name}?`, [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Hapus', 
          style: 'destructive', 
          onPress: async () => { 
            await deleteProduct(product.id); 
            router.back(); 
          } 
        },
      ]);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      addItem(product);
      Alert.alert("Berhasil!", `${product.name} telah ditambahkan ke keranjang.`, [
        { text: "Lanjutkan Belanja", style: "cancel" },
        { text: "Lihat Keranjang", onPress: () => router.push('/cart') }
      ]);
    }
  };

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Produk tidak ditemukan.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: '#007AFF', marginTop: 10 }}>Kembali ke Beranda</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="chevron-back" size={28} color="#007AFF" />
        </TouchableOpacity>
        <View style={{ flexDirection: 'row' }}>
          <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
            <Ionicons name="share-outline" size={24} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={openEditModal} style={styles.headerButton}>
            <Ionicons name="pencil-outline" size={24} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.headerButton}>
            <Ionicons name="trash-outline" size={24} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </View>

      {isUpdating && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      )}

      <ScrollView contentContainerStyle={styles.contentContainer}>
        <Image source={{ uri: product.image_url }} style={styles.image} />
        
        <View style={styles.detailsContainer}>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>Rp {product.price.toLocaleString('id-ID')}</Text>
          
          <View style={styles.divider} />
          
          <Text style={styles.descriptionTitle}>Deskripsi</Text>
          <Text style={styles.description}>{product.description}</Text>
          
          <View style={styles.stockInfo}>
            <Ionicons name="cube-outline" size={16} color="#8E8E93" />
            <Text style={styles.stockText}> Stok tersedia: {product.stock}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.addButton} onPress={handleAddToCart}>
          <Text style={styles.addButtonText}>Tambah ke Keranjang</Text>
        </TouchableOpacity>
      </View>

      <ProductFormModal
        visible={isModalVisible}
        product={product}
        onClose={closeModal}
        onSubmit={handleUpdate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingTop: 60, 
    paddingHorizontal: 16, 
    paddingBottom: 10, 
    backgroundColor: '#fff' 
  },
  headerButton: { padding: 8, marginLeft: 4 },
  contentContainer: { paddingBottom: 120 },
  image: { width: '100%', height: 350, resizeMode: 'contain', backgroundColor: '#f5f5f7' },
  detailsContainer: { padding: 24 },
  category: { fontSize: 14, color: '#8E8E93', textTransform: 'uppercase', fontWeight: '700', marginBottom: 8, letterSpacing: 1 },
  name: { fontSize: 32, fontWeight: 'bold', color: '#1D1D1F', marginBottom: 8 },
  price: { fontSize: 26, fontWeight: '700', color: '#007AFF', marginBottom: 20 },
  divider: { height: 1, backgroundColor: '#E5E5E7', marginBottom: 20 },
  descriptionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1D1D1F', marginBottom: 10 },
  description: { fontSize: 16, color: '#424245', lineHeight: 24, marginBottom: 20 },
  stockInfo: { flexDirection: 'row', alignItems: 'center' },
  stockText: { fontSize: 14, color: '#8E8E93' },
  footer: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    paddingHorizontal: 20, 
    paddingVertical: 25, 
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderTopWidth: 1, 
    borderTopColor: '#E5E5E7' 
  },
  addButton: { backgroundColor: '#007AFF', paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  addButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 18, color: '#8E8E93', fontWeight: '500' },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.7)', zIndex: 10, justifyContent: 'center', alignItems: 'center' }
});