import { StatusBar } from 'expo-status-bar';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import Header from '@/src/components/Header';
import ArtCard from '@/app/art/component/ArtCard';
import { fetchArtworks } from '@/src/feature/art/api';
import { Art } from '@/src/feature/art/models';

const FILTERS = ['전체', '인상주의', '바로크', '현대미술', '르네상스', '낭만주의'];
const ALL_FILTER = FILTERS[0];

export default function App() {
  const [artworks, setArtworks] = useState<Art[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState(ALL_FILTER);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const tagNames = activeFilter === ALL_FILTER ? [] : [activeFilter];
    fetchArtworks({ tagNames })
      .then(setArtworks)
      .catch(() => setError('작품을 불러오지 못했습니다. 다시 시도해주세요.'))
      .finally(() => setLoading(false));
  }, [activeFilter]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <Header />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.banner}>
          <Text style={styles.bannerLabel}>오늘의 추천</Text>
          <Text style={styles.bannerTitle}>빛과 색의 거장들</Text>
          <Text style={styles.bannerSub}>인상주의 화가들이 포착한 순간의 빛</Text>
        </View>
        <View style={styles.filterRow}>
          <FlatList
            data={FILTERS}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            style={styles.filterList}
            contentContainerStyle={styles.filterContent}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.filterChip, activeFilter === item && styles.filterChipActive]}
                onPress={() => setActiveFilter(item)}
              >
                <Text style={[styles.filterText, activeFilter === item && styles.filterTextActive]}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color="#111111" />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          artworks.map((artwork) => (
            <ArtCard key={artwork.id} artwork={artwork} />
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', overflow: 'hidden', maxWidth: '100%' },

  banner: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#F8F9FF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  bannerLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563EB',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  bannerTitle: { fontSize: 22, fontWeight: '700', color: '#111111', marginBottom: 4 },
  bannerSub: { fontSize: 13, color: '#6B7280' },

  filterRow: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  filterList: {},
  filterContent: { paddingHorizontal: 16, paddingVertical: 12 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  filterChipActive: { backgroundColor: '#111111' },
  filterText: { fontSize: 13, fontWeight: '500', color: '#6B7280' },
  filterTextActive: { color: '#FFFFFF' },
  errorText: { textAlign: 'center', marginTop: 40, color: '#DC2626', fontSize: 14 },
});
