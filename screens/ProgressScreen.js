import React, { useState, useRef, useEffect } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

export default function ProgressScreen({ route, navigation }) {
  const { learnedWords, words, wordsData, theme } = route.params;

  // Revision mode state and animation refs
  const [revisionMode, setRevisionMode] = useState(false);
  const [revisionIndex, setRevisionIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const currentRevisionWord = learnedWords[revisionIndex];

  // Flip the card
  const flipCard = () => {
    setIsFlipped(!isFlipped);
    Animated.spring(flipAnim, {
      toValue: isFlipped ? 0 : 1,
      friction: 6,
      tension: 8,
      useNativeDriver: true,
    }).start();
  };

  // Animate card transition for revision
  const animateCardTransition = (callback) => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -60,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      callback();
      slideAnim.setValue(60);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const nextRevisionWord = () => {
    if (revisionIndex < learnedWords.length - 1) {
      animateCardTransition(() => {
        setRevisionIndex(revisionIndex + 1);
        flipAnim.setValue(0);
        setIsFlipped(false);
      });
    } else {
      // End revision mode when all words have been revised
      setRevisionMode(false);
      setRevisionIndex(0);
      flipAnim.setValue(0);
      setIsFlipped(false);
    }
  };

  // Interpolations for flip animation
  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });
  const frontAnimatedStyle = { transform: [{ rotateY: frontInterpolate }] };
  const backAnimatedStyle = { transform: [{ rotateY: backInterpolate }] };
  const fadeSlideAnimStyle = { opacity: fadeAnim, transform: [{ translateX: slideAnim }] };

  if (revisionMode) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { backgroundColor: theme.cardBackground, borderBottomColor: theme.divider }]}>
          <Text style={[styles.title, { color: theme.primary }]}>Revision Mode</Text>
          <TouchableOpacity onPress={() => setRevisionMode(false)}>
            <Ionicons name="close" size={24} color={theme.primary} />
          </TouchableOpacity>
        </View>
        <View style={styles.revisionStats}>
          <Text style={[styles.statsText, { color: theme.primary }]}>
            Word {revisionIndex + 1} of {learnedWords.length}
          </Text>
        </View>
        <View style={styles.cardContainer}>
          <Animated.View style={[styles.cardWrapper, fadeSlideAnimStyle]}>
            {/* Front Side */}
            <Animated.View style={[styles.card, { backgroundColor: theme.cardBackground }, frontAnimatedStyle]}>
              <TouchableOpacity style={styles.cardContent} onPress={flipCard} activeOpacity={0.9}>
                <Text style={[styles.urduText, { color: theme.primary }]}>{currentRevisionWord?.urdu}</Text>
                <Text style={[styles.transliterationText, { color: theme.secondary }]}>{currentRevisionWord?.transliteration}</Text>
                {currentRevisionWord?.category && (
                  <Text style={[styles.cardCategoryText, { color: theme.tertiary }]}>{currentRevisionWord.category}</Text>
                )}
              </TouchableOpacity>
            </Animated.View>
            {/* Back Side */}
            <Animated.View style={[styles.card, styles.cardBack, { backgroundColor: theme.cardBackBackground }, backAnimatedStyle]}>
              <TouchableOpacity style={styles.cardContent} onPress={flipCard} activeOpacity={0.9}>
                <Text style={[styles.translationText, { color: theme.primary }]}>{currentRevisionWord?.translation}</Text>
                {isFlipped && (
                  <View style={styles.cardControls}>
                    <TouchableOpacity style={styles.cardButton} onPress={nextRevisionWord}>
                      <Ionicons name="arrow-forward-circle" size={40} color={theme.primary} />
                    </TouchableOpacity>
                  </View>
                )}
                {currentRevisionWord?.category && (
                  <Text style={[styles.cardCategoryText, { color: theme.tertiary }]}>{currentRevisionWord.category}</Text>
                )}
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </View>
        <StatusBar style="auto" />
      </View>
    );
  }

  // --- Progress View ---
  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.cardBackground, borderBottomColor: theme.divider }]}>
        <Text style={[styles.title, { color: theme.primary }]}>Learned Words</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={theme.primary} />
        </TouchableOpacity>
      </View>
      <View style={[styles.progressStats, { backgroundColor: theme.cardBackground, borderBottomColor: theme.divider }]}>
        <Text style={[styles.statsText, { color: theme.primary }]}>
          {learnedWords.length} of {words.length} words learned
        </Text>
      </View>
      {learnedWords.length > 0 ? (
        <>
          <View style={[styles.categoryTabs, { backgroundColor: theme.cardBackground, borderBottomColor: theme.divider }]}>
            {Array.from(new Set(learnedWords.map(word => word.category))).map((category, index) => (
              <View key={index} style={[styles.categoryBadge, { backgroundColor: theme.badgeBackground }]}>
                <Text style={[styles.categoryBadgeText, { color: theme.primary }]}>{category}</Text>
              </View>
            ))}
          </View>
          <View style={styles.progressList}>
            {learnedWords.map((word, index) => (
              <View key={index} style={[styles.progressItem, { backgroundColor: theme.cardBackground }]}>
                <View style={styles.progressItemContent}>
                  <Text style={[styles.progressUrduText, { color: theme.primary }]}>{word.urdu}</Text>
                  <Text style={[styles.progressTransliterationText, { color: theme.secondary }]}>{word.transliteration}</Text>
                  <Text style={[styles.progressTranslationText, { color: theme.primary }]}>{word.translation}</Text>
                </View>
                <Text style={[styles.itemCategory, { backgroundColor: theme.badgeBackground, color: theme.secondary }]}>
                  {word.category}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.progressFooter}>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: theme.buttonBackground }]}
              onPress={() => {
                // Start revision mode
                setRevisionMode(true);
                setRevisionIndex(0);
                flipAnim.setValue(0);
                setIsFlipped(false);
              }}
            >
              <Text style={[styles.buttonText, { color: theme.buttonText }]}>Revise Words</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="book-outline" size={64} color={theme.tertiary} />
          <Text style={[styles.emptyStateText, { color: theme.primary }]}>No words learned yet</Text>
          <Text style={[styles.emptyStateSubText, { color: theme.secondary }]}>
            Flip cards and mark words as learned
          </Text>
        </View>
      )}
      <StatusBar style="auto" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
  title: { fontSize: 24, fontWeight: 'bold' },
  progressStats: { padding: 20, borderBottomWidth: 1 },
  statsText: { fontSize: 16, marginBottom: 10 },
  categoryTabs: { flexDirection: 'row', flexWrap: 'wrap', padding: 10, borderBottomWidth: 1 },
  categoryBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, margin: 4 },
  categoryBadgeText: { fontSize: 14, fontWeight: '500' },
  progressList: { padding: 20 },
  progressItem: { padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 1.41 },
  progressItemContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 },
  progressUrduText: { fontSize: 22, fontWeight: 'bold', flex: 1 },
  progressTransliterationText: { fontSize: 14, flex: 1, textAlign: 'center' },
  progressTranslationText: { fontSize: 16, flex: 1, textAlign: 'right' },
  itemCategory: { fontSize: 12, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  progressFooter: { padding: 20, alignItems: 'center' },

  // Revision mode styles
  revisionStats: { padding: 20, borderBottomWidth: 1 },

  cardContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  cardWrapper: { width: width - 40, height: 400, position: 'relative' },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backfaceVisibility: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  cardContent: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center' },
  cardBack: {},
  urduText: { fontSize: 64, fontWeight: 'bold', marginBottom: 10 },
  transliterationText: { fontSize: 24, marginBottom: 20 },
  translationText: { fontSize: 32, textAlign: 'center', marginBottom: 30 },
  cardCategoryText: { fontSize: 12, position: 'absolute', bottom: 10, textAlign: 'center' },
  cardControls: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', paddingVertical: 20 },
  cardButton: { padding: 10 },

  // Common button styles
  button: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  buttonText: { fontSize: 16, fontWeight: 'bold' },

  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  emptyStateText: { fontSize: 18, fontWeight: 'bold', marginTop: 20 },
  emptyStateSubText: { fontSize: 14, marginTop: 10, textAlign: 'center' },
});
