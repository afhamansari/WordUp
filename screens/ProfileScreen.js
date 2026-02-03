import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen({ route, navigation }) {
  // Remove toggleTheme from destructuring
  const { learnedWords, words, wordsData, theme, isDarkMode } = route.params;
  const [darkMode, setDarkMode] = useState(isDarkMode);

  useEffect(() => {
    setDarkMode(isDarkMode);
  }, [isDarkMode]);

  // Local toggle (for demonstration)
  const handleToggleTheme = () => {
    setDarkMode(prev => !prev);
    // Here, you could call a global theme toggle if using a context.
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: darkMode ? '#121212' : theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.cardBackground, borderBottomColor: theme.divider }]}>
        <Text style={[styles.title, { color: theme.primary }]}>Profile</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={theme.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.profileContent}>
        <View style={[styles.profileAvatar, { backgroundColor: theme.badgeBackground }]}>
          <Ionicons name="person" size={80} color={theme.primary} />
        </View>
        <Text style={[styles.profileName, { color: theme.primary }]}>User</Text>

        <View style={styles.themeToggle}>
          <Ionicons name="sunny" size={24} color={theme.tertiary} />
          <Switch
            value={darkMode}
            onValueChange={handleToggleTheme}
            thumbColor={darkMode ? '#fff' : '#000'}
            trackColor={{ false: '#bbb', true: '#666' }}
          />
          <Ionicons name="moon" size={24} color={theme.tertiary} />
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statItem, { backgroundColor: theme.cardBackground }]}>
            <Text style={[styles.statNumber, { color: theme.primary }]}>{learnedWords.length}</Text>
            <Text style={[styles.statLabel, { color: theme.secondary }]}>Words Learned</Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: theme.cardBackground }]}>
            <Text style={[styles.statNumber, { color: theme.primary }]}>{Math.floor((learnedWords.length / words.length) * 100)}%</Text>
            <Text style={[styles.statLabel, { color: theme.secondary }]}>Completed</Text>
          </View>
        </View>

        <Text style={[styles.categoryHeader, { color: theme.primary }]}>Categories Progress</Text>
        <View style={styles.categoryProgress}>
          {wordsData.categories.map((category, index) => {
            const learnedInCategory = learnedWords.filter(word => word.category === category.name).length;
            const percentage = (learnedInCategory / category.words.length) * 100;
            return (
              <View key={index} style={[styles.categoryProgressItem, { backgroundColor: theme.cardBackground }]}>
                <Text style={[styles.categoryName, { color: theme.primary }]}>{category.name}</Text>
                <View style={[styles.categoryProgressBar, { backgroundColor: theme.progressBackground }]}>
                  <View style={[styles.categoryProgressFill, { width: `${percentage}%`, backgroundColor: theme.progressFill }]} />
                </View>
                <Text style={[styles.categoryProgressText, { color: theme.secondary }]}>
                  {learnedInCategory} / {category.words.length}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Change Language Button */}
        <TouchableOpacity 
          style={[styles.languageButton, { backgroundColor: theme.cardBackground, borderColor: theme.primary }]}
          onPress={() => navigation.navigate('LanguageSelection')}>
          <Ionicons name="globe" size={20} color={theme.primary} />
          <Text style={[styles.languageButtonText, { color: theme.primary }]}>Change Language</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
  title: { fontSize: 24, fontWeight: 'bold' },
  profileContent: { flex: 1, alignItems: 'center', padding: 30 },
  profileAvatar: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  profileName: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  themeToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: 100, marginBottom: 30 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginTop: 20 },
  statItem: { alignItems: 'center', padding: 20, borderRadius: 10, width: '45%', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 1.41 },
  statNumber: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  statLabel: { fontSize: 14 },
  categoryHeader: { fontSize: 18, fontWeight: 'bold', marginTop: 30, marginBottom: 15, alignSelf: 'flex-start' },
  categoryProgress: { width: '100%' },
  categoryProgressItem: { padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 1.41 },
  categoryName: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  categoryProgressBar: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  categoryProgressFill: { height: '100%' },
  categoryProgressText: { fontSize: 14, textAlign: 'right' },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 20,
    width: '80%',
  },
  languageButtonText: { fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});
