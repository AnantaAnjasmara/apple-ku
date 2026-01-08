import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import CartItem from '../../components/CartItem';
import { useCartStore } from '../../stores/CartStore';
import { useProductStore } from '../../stores/ProductStore';
import { useRouter } from 'expo-router';

export default function CartScreen() {
  const router = useRouter();
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCartStore();
  const { updateStock, fetchProducts } = useProductStore();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const totalPrice = getTotalPrice();

  const handleCheckout = async () => {
    if (items.length === 0) return;

    Alert.alert(
      'Konfirmasi Bayar',
      `Total belanja Anda Rp ${totalPrice.toLocaleString('id-ID')}. Lanjutkan pembayaran?`,
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Bayar Sekarang', 
          onPress: async () => {
            setIsProcessing(true);
            try {
              for (const item of items) {
                const newStock = item.stock - item.quantity;
                if (newStock < 0) {
                  throw new Error(`Stok ${item.name} tidak mencukupi.`);
                }
                await updateStock(item.id, newStock);
              }

            
              clearCart();
              await fetchProducts();

              Alert.alert('Sukses', 'Pembayaran berhasil!.');
            } catch (error: any) {
              Alert.alert('Gagal', error.message);
            } finally {
              setIsProcessing(false);
            }
          } 
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Keranjang Belanja</Text>
      
      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Keranjang Anda kosong.</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)')}>
            <Text style={{ color: '#007AFF', fontWeight: '600' }}>Mulai Belanja</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            renderItem={({ item }) => (
              <CartItem
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            )}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingBottom: 20 }}
          />

          <View style={styles.footer}>
            <View style={styles.priceRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>Rp {totalPrice.toLocaleString('id-ID')}</Text>
            </View>

            <TouchableOpacity 
              style={[styles.checkoutButton, isProcessing && { backgroundColor: '#ccc' }]} 
              onPress={handleCheckout}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.checkoutButtonText}>Checkout Sekarang</Text>
              )}
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7', paddingTop: 50 },
  header: { fontSize: 28, fontWeight: 'bold', paddingHorizontal: 20, marginBottom: 20, color: '#1d1d1f' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#8e8e93', marginBottom: 10 },
  footer: { 
    padding: 20, 
    backgroundColor: '#fff', 
    borderTopWidth: 1, 
    borderTopColor: '#e5e5e7',
    paddingBottom: 35 
  },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  totalLabel: { fontSize: 16, color: '#8e8e93' },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#1d1d1f' },
  checkoutButton: { backgroundColor: '#007AFF', paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  checkoutButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});