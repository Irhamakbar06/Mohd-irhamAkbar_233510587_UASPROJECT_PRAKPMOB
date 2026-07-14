import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, ActivityIndicator, TouchableOpacity, Share } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getProducts } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Product } from '../../types/product';
import Button from '../../components/Button';

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { toggleWishlist, isInWishlist } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProductDetail() {
      if (!id) return;
      try {
        setLoading(true);
        setError(null);
        const products = await getProducts();
        const found = products.find((p) => p.id.toString() === id.toString());
        if (found) {
          setProduct(found);
        } else {
          setError('Produk tidak ditemukan');
        }
      } catch (err) {
        console.error(err);
        setError('Gagal memuat detail produk');
      } finally {
        setLoading(false);
      }
    }
    loadProductDetail();
  }, [id]);

  const handleShare = async () => {
    if (!product) return;
    try {
      await Share.share({
        message: `Beli ${product.title} seharga $${product.price} di KampusMarket! Hubungi saya jika berminat.`,
      });
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#10b981" />
        <Text style={styles.loadingText}>Memuat detail barang...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="sad-outline" size={48} color="#ef4444" />
        <Text style={styles.errorText}>{error || 'Terjadi kesalahan'}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isFav = isInWishlist(product.id);
  const formattedPrice = `$${product.price.toLocaleString()}`;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.thumbnail || 'https://via.placeholder.com/300' }}
            style={styles.image}
            resizeMode="cover"
          />
          {/* Category Floating Tag */}
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{product.category.toUpperCase()}</Text>
          </View>
        </View>

        {/* Product Meta Section */}
        <View style={styles.detailsContainer}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formattedPrice}</Text>
            <View style={styles.actionIcons}>
              <TouchableOpacity style={styles.iconBtn} onPress={handleShare}>
                <Ionicons name="share-social-outline" size={22} color="#4b5563" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => toggleWishlist(product.id)}>
                <Ionicons
                  name={isFav ? 'heart' : 'heart-outline'}
                  size={24}
                  color={isFav ? '#ef4444' : '#4b5563'}
                />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.title}>{product.title}</Text>

          {/* Stats Bar */}
          <View style={styles.statsBar}>
            {product.rating && (
              <View style={styles.statItem}>
                <Ionicons name="star" size={16} color="#f59e0b" style={styles.statIcon} />
                <Text style={styles.statValue}>{product.rating.toFixed(1)} / 5.0</Text>
              </View>
            )}
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="cube-outline" size={16} color="#10b981" style={styles.statIcon} />
              <Text style={styles.statValue}>Stok: {product.stock ?? 5} unit</Text>
            </View>
            {product.brand && (
              <>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statLabelText}>Brand:</Text>
                  <Text style={styles.statValue} numberOfLines={1}>
                    {product.brand}
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Description Section */}
          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>Deskripsi Barang</Text>
          <Text style={styles.description}>{product.description}</Text>

          {/* Seller / Location Info simulation */}
          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>Informasi Penjual (Mahasiswa)</Text>
          <View style={styles.sellerContainer}>
            <View style={styles.sellerAvatar}>
              <Text style={styles.sellerAvatarText}>U</Text>
            </View>
            <View style={styles.sellerInfo}>
              <Text style={styles.sellerName}>UKM Koperasi Mahasiswa</Text>
              <Text style={styles.sellerUni}>Universitas Indonesia</Text>
            </View>
            <View style={styles.sellerVerified}>
              <Ionicons name="checkmark-circle" size={16} color="#10b981" />
              <Text style={styles.verifiedText}>Aktif</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.chatButton}
          onPress={() => alert('Fitur Chat Penjual akan segera hadir di KampusMarket!')}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={20} color="#10b981" />
          <Text style={styles.chatButtonText}>Chat</Text>
        </TouchableOpacity>
        <Button
          title="Hubungi Penjual (WhatsApp)"
          style={styles.buyButton}
          onPress={() => alert('Membuka WhatsApp untuk melakukan negosiasi barang bekas...')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  errorText: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: '#10b981',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  scrollContent: {
    paddingBottom: 100, // Padding for floating action bar
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 300,
    backgroundColor: '#f3f4f6',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.9)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  categoryText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  detailsContainer: {
    padding: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  price: {
    fontSize: 26,
    fontWeight: '900',
    color: '#111827',
  },
  actionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    lineHeight: 28,
    marginBottom: 16,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statIcon: {
    marginRight: 6,
  },
  statValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  statLabelText: {
    fontSize: 11,
    color: '#6b7280',
    marginRight: 4,
  },
  statDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#d1d5db',
    marginHorizontal: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 22,
  },
  sellerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 10,
  },
  sellerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#d1fae5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sellerAvatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#059669',
  },
  sellerInfo: {
    flex: 1,
  },
  sellerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  sellerUni: {
    fontSize: 12,
    color: '#6b7280',
  },
  sellerVerified: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedText: {
    fontSize: 11,
    color: '#065f46',
    fontWeight: '600',
    marginLeft: 2,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatButton: {
    height: 48,
    width: 70,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  chatButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10b981',
    marginTop: 2,
  },
  buyButton: {
    flex: 1,
  },
});
