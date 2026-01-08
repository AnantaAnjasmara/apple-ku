import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, Text, FlatList, StyleSheet, TouchableOpacity, 
  Alert, ActivityIndicator, RefreshControl, TextInput 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useProductStore } from '../../stores/ProductStore'; 
import ProductCard from '../../components/ProductCard';
import ProductFormModal from '../../components/ProductFormModal';
import { Product } from '../../types';
import { uploadImage } from '../../lib/supabase';

export default function HomeScreen() {
  const { products, fetchProducts, isLoading, addProduct, updateProduct, deleteProduct } = useProductStore();
  
  const [isModalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // State untuk pencarian
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  // Logika Filter Produk berdasarkan Search Query
  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, products]);

  const openAddModal = () => {
    setEditingProduct(null);
    setModalVisible(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setTimeout(() => setEditingProduct(null), 300);
  };

  const handleSubmit = async (productData: Omit<Product, 'id'>) => {
    setIsSubmitting(true);
    try {
      let finalImageUrl = productData.image_url;
      if (finalImageUrl.startsWith('file://')) {
        finalImageUrl = await uploadImage(finalImageUrl);
      }
      const dataToSubmit = { ...productData, image_url: finalImageUrl };

      if (editingProduct) {
        await updateProduct(editingProduct.id, dataToSubmit);
        Alert.alert('Sukses', 'Produk berhasil diperbarui.');
      } else {
        await addProduct(dataToSubmit);
        Alert.alert('Sukses', 'Produk berhasil ditambahkan.');
      }
      await fetchProducts(); 
      closeModal();
    } catch (error: any) {
      Alert.alert('Gagal', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (productId: number, productName: string) => {
    Alert.alert('Hapus Produk', `Yakin ingin menghapus ${productName}?`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: async () => await deleteProduct(productId) },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header & Search Bar */}
      <View style={styles.headerSection}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Apple.ku</Text>
          <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
            <Ionicons name="add" size={26} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Search Input */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#8E8E93" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari produk atau kategori..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#8E8E93"
            clearButtonMode="while-editing"
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#8E8E93" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isSubmitting && (
        <View style={styles.overlayLoading}>
          <ActivityIndicator size="large" color="#007aff" />
          <Text style={styles.loadingText}>Memproses...</Text>
        </View>
      )}

      <FlatList
        data={filteredProducts}
        renderItem={({ item }) => (
          <ProductCard product={item} onEdit={openEditModal} onDelete={handleDelete} />
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchProducts} colors={['#007aff']} tintColor="#007aff" />
        }
        ListEmptyComponent={
          <View style={styles.centerContainer}>
            <Ionicons name="search-outline" size={60} color="#D1D1D6" />
            <Text style={styles.emptyText}>
              {searchQuery ? `Tidak ada hasil untuk "${searchQuery}"` : 'Belum ada produk.'}
            </Text>
          </View>
        }
      />

      <ProductFormModal
        visible={isModalVisible}
        onClose={closeModal}
        onSubmit={handleSubmit}
        product={editingProduct}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7' },
  headerSection: {
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e7',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  headerTitle: { fontSize: 34, fontWeight: 'bold', color: '#1d1d1f' },
  addButton: {
    backgroundColor: '#007aff',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 17, color: '#000' },
  listContainer: { paddingHorizontal: 10, paddingVertical: 15 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  overlayLoading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.8)',
    zIndex: 1000,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: { marginTop: 10, fontWeight: '500' },
  emptyText: { textAlign: 'center', marginTop: 15, color: '#8e8e93', fontSize: 16 },
});