import React, { useState, useRef, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Color themes
const lightTheme = {
  primary: '#000000',
  secondary: '#555555',
  tertiary: '#888888',
  background: '#f5f5f5',
  cardBackground: '#ffffff',
  cardBackBackground: '#f0f0f0',
  cardShadow: '#000000',
  buttonBackground: '#333333',
  buttonText: '#ffffff',
  progressFill: '#333333',
  progressBackground: '#e0e0e0',
  badgeBackground: '#eeeeee',
  divider: '#dddddd',
};

const darkTheme = {
  primary: '#ffffff',
  secondary: '#cccccc',
  tertiary: '#999999',
  background: '#121212',
  cardBackground: '#1e1e1e',
  cardBackBackground: '#2d2d2d',
  cardShadow: '#000000',
  buttonBackground: '#555555',
  buttonText: '#ffffff',
  progressFill: '#888888',
  progressBackground: '#333333',
  badgeBackground: '#333333',
  divider: '#333333',
};

// Helper function to shuffle an array
const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export default function FlashcardsScreen({ route, navigation }) {
  const { language } = route.params;

  // Load the correct words data based on selected language
  let wordsData;
  if (language === 'English') {
    wordsData = require('../words_english.json');
  } else if (language === 'Hindi') {
    wordsData = require('../words_hindi.json');
  } else if (language === 'Urdu') {
    wordsData = require('../words_urdu.json');
  } else {
    wordsData = require('../words_english.json');
  }
  
  // Process words from categories and create a flat array
  const processWords = () => {
    const allWords = [];
    wordsData.categories.forEach(category => {
      category.words.forEach(word => {
        allWords.push({ ...word, category: category.name });
      });
    });
    return shuffleArray(allWords);
  };

  const [words, setWords] = useState(processWords());
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [learnedWords, setLearnedWords] = useState([]);
  const [revisionMode, setRevisionMode] = useState(false);
  const [revisionIndex, setRevisionIndex] = useState(0);
  const [allWordsLearned, setAllWordsLearned] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  const theme = isDarkMode ? darkTheme : lightTheme;
  
  const flipAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (learnedWords.length === words.length && words.length > 0) {
      setAllWordsLearned(true);
    } else {
      setAllWordsLearned(false);
    }
  }, [learnedWords, words]);

  const flipCard = () => {
    setIsFlipped(!isFlipped);
    Animated.spring(flipAnim, {
      toValue: isFlipped ? 0 : 1,
      friction: 6,
      tension: 8,
      useNativeDriver: true,
    }).start();
  };

  const findNextUnlearnedWord = () => {
    if (learnedWords.length === words.length) return currentWordIndex;
    let nextIndex = (currentWordIndex + 1) % words.length;
    const startIndex = nextIndex;
    while (learnedWords.some(word => word.urdu === words[nextIndex].urdu)) {
      nextIndex = (nextIndex + 1) % words.length;
      if (nextIndex === startIndex) break;
    }
    return nextIndex;
  };

  const animateCardTransition = (callback) => {
    setIsTransitioning(true);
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
      ]).start(() => setIsTransitioning(false));
    });
  };

  const nextWord = () => {
    if (isTransitioning) return;
    const nextIndex = findNextUnlearnedWord();
    animateCardTransition(() => {
      setCurrentWordIndex(nextIndex);
      flipAnim.setValue(0);
      setIsFlipped(false);
    });
  };

  const markAsLearned = () => {
    if (isTransitioning) return;
    const currentWord = words[currentWordIndex];
    animateCardTransition(() => {
      if (!learnedWords.some(word => word.urdu === currentWord.urdu)) {
        setLearnedWords([...learnedWords, currentWord]);
      }
      const nextIndex = findNextUnlearnedWord();
      setCurrentWordIndex(nextIndex);
      flipAnim.setValue(0);
      setIsFlipped(false);
    });
  };

  const startRevision = () => {
    if (learnedWords.length > 0) {
      const shuffledLearned = shuffleArray([...learnedWords]);
      setLearnedWords(shuffledLearned);
      setRevisionMode(true);
      setRevisionIndex(0);
      flipAnim.setValue(0);
      setIsFlipped(false);
      fadeAnim.setValue(1);
      slideAnim.setValue(0);
      setIsTransitioning(false);
    }
  };

  const nextRevisionWord = () => {
    if (isTransitioning) return;
    if (revisionIndex < learnedWords.length - 1) {
      animateCardTransition(() => {
        setRevisionIndex(revisionIndex + 1);
        flipAnim.setValue(0);
        setIsFlipped(false);
      });
    } else {
      fadeAnim.setValue(1);
      slideAnim.setValue(0);
      setRevisionMode(false);
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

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

  const currentWord = words[currentWordIndex];
  const currentRevisionWord = learnedWords[revisionIndex];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={styles.languageHeader}>Language: {language}</Text>
      <View style={styles.cardContainer}>
        {allWordsLearned ? (
          <View style={styles.completedContainer}>
            <Ionicons name="checkmark-circle" size={80} color={theme.primary} />
            <Text style={[styles.completedTitle, { color: theme.primary }]}>Congratulations!</Text>
            <Text style={[styles.completedText, { color: theme.secondary }]}>
              You've learned all the words
            </Text>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: theme.buttonBackground }]}
              onPress={() =>
                navigation.navigate('Progress', { learnedWords, words, wordsData, theme })
              }
            >
              <Text style={[styles.buttonText, { color: theme.buttonText }]}>
                View Your Progress
              </Text>
            </TouchableOpacity>
          </View>
        ) : revisionMode ? (
          // Revision mode view
          <View style={styles.cardContainer}>
            <Text style={[styles.title, { color: theme.primary }]}>Revision Mode</Text>
            <Animated.View style={[styles.cardWrapper, fadeSlideAnimStyle]}>
              <Animated.View style={[styles.card, { backgroundColor: theme.cardBackground }, frontAnimatedStyle]}>
                <TouchableOpacity style={styles.cardContent} onPress={flipCard} activeOpacity={0.9}>
                  <Text style={[styles.urduText, { color: theme.primary }]}>{currentRevisionWord?.urdu}</Text>
                  <Text style={[styles.transliterationText, { color: theme.secondary }]}>
                    {currentRevisionWord?.transliteration}
                  </Text>
                  {currentRevisionWord?.category && (
                    <Text style={[styles.cardCategoryText, { color: theme.tertiary }]}>
                      {currentRevisionWord.category}
                    </Text>
                  )}
                </TouchableOpacity>
              </Animated.View>
              <Animated.View style={[styles.card, styles.cardBack, { backgroundColor: theme.cardBackBackground }, backAnimatedStyle]}>
                <TouchableOpacity style={styles.cardContent} onPress={flipCard} activeOpacity={0.9}>
                  <Text style={[styles.translationText, { color: theme.primary }]}>
                    {currentRevisionWord?.translation}
                  </Text>
                  {isFlipped && (
                    <View style={styles.cardControls}>
                      <TouchableOpacity style={styles.cardButton} onPress={nextRevisionWord}>
                        <Ionicons name="arrow-forward-circle" size={40} color={theme.primary} />
                      </TouchableOpacity>
                    </View>
                  )}
                  {currentRevisionWord?.category && (
                    <Text style={[styles.cardCategoryText, { color: theme.tertiary }]}>
                      {currentRevisionWord.category}
                    </Text>
                  )}
                </TouchableOpacity>
              </Animated.View>
            </Animated.View>
          </View>
        ) : (
          <Animated.View style={[styles.cardWrapper, fadeSlideAnimStyle]}>
            <Animated.View style={[styles.card, { backgroundColor: theme.cardBackground }, frontAnimatedStyle]}>
              <TouchableOpacity style={styles.cardContent} onPress={flipCard} activeOpacity={0.9}>
                <Text style={[styles.urduText, { color: theme.primary }]}>{currentWord?.urdu}</Text>
                <Text style={[styles.transliterationText, { color: theme.secondary }]}>
                  {currentWord?.transliteration}
                </Text>
                {currentWord?.category && (
                  <Text style={[styles.cardCategoryText, { color: theme.tertiary }]}>
                    {currentWord.category}
                  </Text>
                )}
              </TouchableOpacity>
            </Animated.View>
            <Animated.View style={[styles.card, styles.cardBack, { backgroundColor: theme.cardBackBackground }, backAnimatedStyle]}>
              <TouchableOpacity style={styles.cardContent} onPress={flipCard} activeOpacity={0.9}>
                <Text style={[styles.translationText, { color: theme.primary }]}>
                  {currentWord?.translation}
                </Text>
                {isFlipped && (
                  <View style={styles.cardControls}>
                    <TouchableOpacity style={styles.cardButton} onPress={markAsLearned}>
                      <Ionicons name="checkmark-circle" size={40} color={theme.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cardButton} onPress={nextWord}>
                      <Ionicons name="arrow-forward-circle" size={40} color={theme.primary} />
                    </TouchableOpacity>
                  </View>
                )}
                {currentWord?.category && (
                  <Text style={[styles.cardCategoryText, { color: theme.tertiary }]}>
                    {currentWord.category}
                  </Text>
                )}
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        )}
      </View>
      <View style={[styles.bottomNav, { backgroundColor: theme.cardBackground, borderTopColor: theme.divider }]}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() =>
            navigation.navigate('Progress', { learnedWords, words, wordsData, theme })
          }
        >
          <Ionicons name="stats-chart" size={24} color={theme.primary} />
          <Text style={[styles.navText, { color: theme.primary }]}>Progress</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() =>
            navigation.navigate('Profile', { learnedWords, words, wordsData, theme, isDarkMode })
          }
        >
          <Ionicons name="person" size={24} color={theme.primary} />
          <Text style={[styles.navText, { color: theme.primary }]}>Profile</Text>
        </TouchableOpacity>
      </View>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  languageHeader: { fontSize: 18, textAlign: 'center', marginTop: 40, color: '#333' },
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
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', padding: 15, borderTopWidth: 1 },
  navButton: { alignItems: 'center' },
  navText: { fontSize: 12, marginTop: 4 },
  completedContainer: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  completedTitle: { fontSize: 24, fontWeight: 'bold', marginTop: 20 },
  completedText: { fontSize: 16, marginTop: 10, marginBottom: 30, textAlign: 'center' },
  button: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  buttonText: { fontSize: 16, fontWeight: 'bold' },
  title: { fontSize: 24, fontWeight: 'bold' },
});
