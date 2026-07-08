import { StatusBar } from 'expo-status-bar';
import { ScrollView, View, Text, Image, TouchableOpacity, Pressable, StyleSheet, ActivityIndicator, Modal, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useEffect, useRef } from 'react';
import { useLocalSearchParams, router, useNavigation } from 'expo-router';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import { fetchArtwork } from '@/src/feature/art/api';
import { Art } from '@/src/feature/art/models';
import { HotSpot } from '@/src/feature/hotSpot/models';

function HotspotPin({ x, y, onPress }: { x: number; y: number; onPress: (e: any) => void }) {
  const bounce = useSharedValue(0);

  useEffect(() => {
    bounce.value = withRepeat(withTiming(-8, { duration: 600, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, []);

  const bounceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounce.value }],
  }));

  return (
    <TouchableOpacity
      style={[styles.hotspotBtn, { left: `${x * 100}%` as any, top: `${y * 100}%` as any }]}
      onPress={onPress}
    >
      <Animated.View style={bounceStyle}>
        <Ionicons name="chatbubble-ellipses" size={28} color="rgba(255,255,255,0.92)" />
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function ArtDetail() {
  const { id } = useLocalSearchParams();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [artwork, setArtwork] = useState<Art | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [imageRatio, setImageRatio] = useState<number>(1);
  const [selectedHotspot, setSelectedHotspot] = useState<HotSpot | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'hotspot' | 'comment'>('info');
  const [showUI, setShowUI] = useState(false);
  const [showFullImage, setShowFullImage] = useState(false);
  const lastTap = useRef(0);
  const doubleTapPending = useRef(false);

  // 더블탭: 첫 탭에서 타이머로 대기 후 단일탭 처리, 300ms 내 두번째 탭이면 전체화면
  const handleImagePress = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      // 더블탭 확정 — 단일탭 타이머 취소하고 전체화면 열기
      doubleTapPending.current = true;
      lastTap.current = 0; // 리셋해서 모달 닫기 탭이 재오픈 방지
      setShowFullImage(true);
    } else {
      lastTap.current = now;
      doubleTapPending.current = false;
      // 단일탭은 200ms 후 더블탭이 없을 때만 처리
      setTimeout(() => {
        if (!doubleTapPending.current) {
          setShowUI((prev) => !prev);
        }
      }, 200);
    }
  };

  const rawId = Array.isArray(id) ? id[0] : id;

  useEffect(() => {
    fetchArtwork(Number(rawId))
      .then((data) => {
        if (!data) {
          setError(true);
        } else {
          setArtwork(data);
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [rawId]);

  useEffect(() => {
    if (artwork) {
      Image.getSize(
        artwork.imageUrl,
        (width, height) => setImageRatio(width / height),
        () => {} // 에러 시 기본 비율(1) 유지
      );
    }
  }, [artwork]);

  const hotspots: HotSpot[] = artwork?.hotspots ?? [];

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color="#111111" />
      </View>
    );
  }

  if (error || !artwork) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', gap: 16 }]}>
        <Text style={{ fontSize: 16, color: '#6B7280' }}>작품을 불러올 수 없습니다.</Text>
        <Pressable
          onPress={() => {
            if (navigation.canGoBack()) navigation.goBack();
            else router.replace('/');
          }}
          style={{ paddingHorizontal: 24, paddingVertical: 12, backgroundColor: '#111', borderRadius: 10 }}
        >
          <Text style={{ color: '#fff', fontWeight: '600' }}>돌아가기</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {showUI && (
        <View style={[styles.detailHeader, { paddingTop: insets.top }]}>
          <Pressable
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                router.replace('/');
              }
            }}
            style={styles.backButton}
          >
            <Text style={styles.backIcon}>←</Text>
          </Pressable>
          <Pressable style={styles.shareButton} onPress={() => Alert.alert('공유')}>
            <Text style={styles.shareIcon}>↗</Text>
          </Pressable>
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} bounces>
        <TouchableOpacity activeOpacity={1} onPress={handleImagePress} style={styles.imageContainer}>
          <Image
            source={{ uri: artwork.imageUrl }}
            style={[styles.detailImage, { aspectRatio: imageRatio }]}
            resizeMode="cover"
          />
          {showUI && <View style={styles.imageDim} />}
          {showUI &&
            hotspots.map((hotspot) => (
              <HotspotPin
                key={hotspot.id}
                x={hotspot.x}
                y={hotspot.y}
                onPress={(e) => {
                  e.stopPropagation();
                  setSelectedHotspot(hotspot);
                }}
              />
            ))}
        </TouchableOpacity>

        <View style={styles.detailInfo}>
          <Text style={styles.detailTitle}>{artwork.title}</Text>
          <Text style={styles.detailArtist}>{artwork.artist}</Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>연도</Text>
              <Text style={styles.metaValue}>{artwork.year}</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>재료</Text>
              <Text style={styles.metaValue}>{artwork.medium}</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>크기</Text>
              <Text style={styles.metaValue}>{artwork.dimensions}</Text>
            </View>
          </View>
          <View style={styles.locationRow}>
            <Text style={styles.locationLabel}>소장처</Text>
            <Text style={styles.locationValue}>{artwork.location}</Text>
          </View>
        </View>

        <View style={styles.tabRow}>
          {(['info', 'hotspot', 'comment'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'info' ? '작품 정보' : tab === 'hotspot' ? `핫스팟 (${hotspots.length})` : '댓글'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tabContent}>
          {activeTab === 'info' && <Text style={styles.description}>{artwork.description}</Text>}
          {activeTab === 'hotspot' && (
            <View>
              {hotspots.length === 0 ? (
                <Text style={styles.emptyText}>등록된 핫스팟이 없습니다.</Text>
              ) : (
                hotspots.map((h) => (
                  <TouchableOpacity key={h.id} style={styles.hotspotCard} onPress={() => setSelectedHotspot(h)}>
                    <View style={styles.hotspotCardIcon}>
                      <Text style={{ fontSize: 16 }}>❕</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.hotspotCardTitle}>{h.title}</Text>
                      <Text style={styles.hotspotCardSummary} numberOfLines={2}>
                        {h.summary}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}
          {activeTab === 'comment' && <Text style={styles.emptyText}>첫 번째 감상을 남겨보세요.</Text>}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {selectedHotspot && (
        <View style={styles.bottomSheetOverlay}>
          <TouchableOpacity style={styles.dimArea} onPress={() => setSelectedHotspot(null)} />
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>{selectedHotspot.title}</Text>
            <Text style={styles.sheetBody}>{selectedHotspot.summary}</Text>
            <TouchableOpacity style={styles.closeButton} onPress={() => setSelectedHotspot(null)}>
              <Text style={styles.closeText}>닫기</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <Modal visible={showFullImage} transparent animationType="fade">
        <TouchableOpacity
          style={styles.fullImageOverlay}
          activeOpacity={1}
          onPress={() => setShowFullImage(false)}
        >
          <Image
            source={{ uri: artwork.imageUrl }}
            style={styles.fullImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', maxWidth: '100%' },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: { padding: 6 },
  backIcon: { fontSize: 22, color: '#111111' },
  shareButton: { padding: 6 },
  shareIcon: { fontSize: 20, color: '#111111' },

  imageContainer: { position: 'relative', width: '100%' },
  detailImage: { width: '100%', height: 'auto', backgroundColor: '#F3F4F6' },
  hotspotBtn: {
    position: 'absolute',
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -18,
    marginTop: -18,
  },
  imageDim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },

  detailInfo: { padding: 20 },
  detailTitle: { fontSize: 24, fontWeight: '700', color: '#111111', marginBottom: 4 },
  detailArtist: { fontSize: 16, color: '#2563EB', fontWeight: '500', marginBottom: 20 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
  },
  metaItem: { flex: 1, alignItems: 'center' },
  metaLabel: { fontSize: 11, color: '#6B7280', marginBottom: 4 },
  metaValue: { fontSize: 13, fontWeight: '600', color: '#111111', textAlign: 'center' },
  metaDivider: { width: 1, height: 32, backgroundColor: '#E5E7EB' },
  locationRow: { flexDirection: 'row', gap: 8 },
  locationLabel: { fontSize: 13, color: '#6B7280' },
  locationValue: { fontSize: 13, color: '#111111', fontWeight: '500' },

  tabRow: { flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#F3F4F6' },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#111111' },
  tabText: { fontSize: 14, color: '#6B7280', fontWeight: '500' },
  tabTextActive: { color: '#111111', fontWeight: '700' },
  tabContent: { padding: 20 },
  description: { fontSize: 15, color: '#374151', lineHeight: 26 },
  emptyText: { fontSize: 14, color: '#9CA3AF', textAlign: 'center', paddingVertical: 40 },

  hotspotCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  hotspotCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hotspotCardTitle: { fontSize: 15, fontWeight: '600', color: '#111111', marginBottom: 4 },
  hotspotCardSummary: { fontSize: 13, color: '#6B7280', lineHeight: 20 },

  bottomSheetOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  dimArea: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  bottomSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: '#111111', marginBottom: 12 },
  sheetBody: { fontSize: 15, color: '#374151', lineHeight: 26, marginBottom: 24 },
  closeButton: { backgroundColor: '#111111', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  closeText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },

  fullImageOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: { width: '100%', height: '100%' },
});