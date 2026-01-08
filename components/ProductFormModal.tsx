import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { Product } from '../types';
import ImagePickerComponent from './ImagePicker';

interface ProductFormModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onSubmit: (product: Omit<Product, 'id'>) => void;
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({ visible, product, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState(''); // Disamakan dengan image_url
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState('0'); // Tambahkan state untuk stock

  useEffect(() => {
    if (visible) {
      if (product) {
        setName(product.name);
        setCategory(product.category);
        setPrice(product.price.toString());
        setImageUrl(product.image_url); // Perbaikan: gunakan image_url
        setDescription(product.description);
        setStock(product.stock?.toString() || '0');
      } else {
        setName('');
        setCategory('');
        setPrice('');
        setImageUrl('');
        setDescription('');
        setStock('0');
      }
    }
  }, [visible, product]);

  const handleSubmit = () => {
    // Validasi input
    if (!name || !category || !price || !imageUrl || !description) {
      Alert.alert('Error', 'Semua field harus diisi termasuk foto.');
      return;
    }

    // Buat objek sesuai dengan tipe Omit<Product, 'id'>
    const productData: Omit<Product, 'id'> = {
      name,
      category,
      price: parseFloat(price),
      image_url: imageUrl, // Gunakan key image_url
      description,
      stock: parseInt(stock) || 0, // Pastikan stock terkirim sebagai angka
    };

    onSubmit(productData);
    // Kita tidak perlu memanggil onClose() di sini jika di index.tsx sudah ditangani setelah await sukses
  };

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <ScrollView style={{ width: '100%' }} showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>{product ? 'Edit Produk' : 'Tambah Produk Baru'}</Text>
            
            {/* Image Picker */}
            <ImagePickerComponent imageUri={imageUrl} onImagePicked={setImageUrl} />
            
            <Text style={styles.label}>Informasi Produk</Text>
            <TextInput style={styles.input} placeholder="Nama Produk (ex: iPhone 15)" value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="Kategori (ex: Electronics)" value={category} onChangeText={setCategory} />
            
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.label}>Harga</Text>
                <TextInput style={styles.input} placeholder="Rp" value={price} onChangeText={setPrice} keyboardType="numeric" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Stok</Text>
                <TextInput style={styles.input} placeholder="0" value={stock} onChangeText={setStock} keyboardType="numeric" />
              </View>
            </View>
            
            <Text style={styles.label}>Deskripsi</Text>
            <TextInput 
              style={[styles.input, styles.textArea]} 
              placeholder="Tulis deskripsi produk..." 
              value={description} 
              onChangeText={setDescription} 
              multiline 
            />

            <View style={styles.buttonContainer}>
              <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onClose}>
                <Text style={styles.buttonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.submitButton]} onPress={handleSubmit}>
                <Text style={styles.buttonText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalView: { 
    width: '90%', 
    maxHeight: '85%',
    backgroundColor: 'white', 
    borderRadius: 20, 
    padding: 25, 
    alignItems: 'center', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.25, 
    shadowRadius: 4, 
    elevation: 5 
  },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  label: { alignSelf: 'flex-start', fontSize: 14, fontWeight: '600', color: '#8E8E93', marginBottom: 5, marginLeft: 2 },
  input: { borderWidth: 1, borderColor: '#E5E5E7', padding: 12, fontSize: 16, borderRadius: 10, marginBottom: 15, width: '100%', backgroundColor: '#F5F5F7' },
  textArea: { height: 100, textAlignVertical: 'top' },
  row: { flexDirection: 'row', width: '100%' },
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 10 },
  button: { padding: 15, borderRadius: 12, width: '48%' },
  submitButton: { backgroundColor: '#007AFF' },
  cancelButton: { backgroundColor: '#8E8E93' },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: 'bold', fontSize: 16 },
});

export default ProductFormModal;