import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LanguageSelectionScreen from './screens/LanguageSelectionScreen';
import FlashcardsScreen from './screens/FlashcardsScreen';
import ProgressScreen from './screens/ProgressScreen';
import ProfileScreen from './screens/ProfileScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="LanguageSelection" screenOptions={{ headerShown: false }}>
        
        {/* Language Selection Screen */}
        <Stack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />

        {/* Main App Screens */}
        <Stack.Screen name="Flashcards" component={FlashcardsScreen} />
        <Stack.Screen name="Progress" component={ProgressScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
