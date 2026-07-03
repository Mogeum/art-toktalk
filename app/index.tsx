import { StatusBar } from 'expo-status-bar';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import Header from '@/src/components/Header';
import ArtCard from '@/app/art/component/ArtCard';
import { fetchArtworks, SortOption } from '@/src/feature/art/api';
import { Art } from '@/src/feature/art/models';

const FILTERS = ['전체', '인상주의', '바로크', '현대미술', '르네상스', '낭만주의'];
const SORTS: { label: string; value: SortOption }[] = [
  { label: '최신순', value: 'latest' },
  { label: '오래된순', value: 'oldest' },
];

export default function App() {
  const [artworks, setArtworks] = useState<Art[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('전체');
  const [activeSort, setActiveSort] = useState<SortOption>('latest');

  useEffect(() => {
    setLoading(true);
    const tagNames = activeFilter === '전체' ? [] : [activeFilter];
    fetchArtworks({ tagNames, sort: activeSort })
      .then(setArtworks)
      .finally(() => setLoading(false));
  }, [activeFilter, activeSort]);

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
          <View style={styles.sortRow}>
            {SORTS.map((s) => (
              <TouchableOpacity key={s.value} onPress={() => setActiveSort(s.value)}>
                <Text style={[styles.sortText, activeSort === s.value && styles.sortTextActive]}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color="#111111" />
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
  sortRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingBottom: 10 },
  sortText: { fontSize: 12, color: '#9CA3AF', fontWeight: '500' },
  sortTextActive: { color: '#111111', fontWeight: '700' },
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
});
