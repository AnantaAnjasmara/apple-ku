import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bzfxaupfukhfyhubfjgh.supabase.co';
const supabaseAnonKey = 'sb_publishable_wq0MDUBZM07sHNCwgPkKpw_gkcVmGt5';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});


export const uploadImage = async (uri: string) => {
  try {
   
    const ext = uri.split('.').pop();
    const fileName = `${Date.now()}.${ext}`;
    const filePath = `${fileName}`;

    // Ubah URI menjadi FormData agar bisa diupload
    const formData = new FormData();
    formData.append('file', {
      uri,
      name: fileName,
      type: `image/${ext}`,
    } as any);

    // Proses Upload ke Bucket 'product-images'
    const { data, error } = await supabase.storage
      .from('product-images')
      .upload(filePath, formData);

    if (error) throw error;

    // Ambil Public URL setelah berhasil upload
    const { data: publicUrlData } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};