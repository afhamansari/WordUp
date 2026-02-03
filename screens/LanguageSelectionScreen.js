import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function LanguageSelectionScreen({ navigation, route }) {
  const { theme, isDarkMode } = route.params || {}; // Get theme and dark mode state

  const languages = ['Hindi', 'English', 'Urdu'];

  const handleSelectLanguage = (language) => {
    navigation.navigate('Flashcards', { language });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme?.background || '#f5f5f5' }]}>
      
      {/* 🔹 Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color={theme?.primary || "#333"} />
      </TouchableOpacity>

      <Text style={[styles.headerText, { color: theme?.primary || '#333' }]}>Select Language</Text>

      <View style={styles.cardContainer}>
        {languages.map((language, index) => (
          <TouchableOpacity 
            key={index} 
            style={[
              styles.languageCard, 
              { backgroundColor: theme?.cardBackground || '#333', borderColor: theme?.divider || '#444' }
            ]} 
            onPress={() => handleSelectLanguage(language)}
            activeOpacity={0.8}
          >
            <Text style={[styles.languageText, { color: theme?.text || '#fff' }]}>{language}</Text>
            <Ionicons name="chevron-forward" size={24} color={theme?.text || "#fff"} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
  },
  headerText: {
    fontSize: 32,
    fontWeight: 'bold',
    alignSelf: 'center',
    marginBottom: 40,
  },
  cardContainer: {
    width: '100%',
  },
  languageCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 30,
    borderRadius: 20,
    marginBottom: 20,
    width: width - 40,
    alignSelf: 'center',
    borderWidth: 1, // Border to match theme
  },
  languageText: {
    fontSize: 24,
  },
});
