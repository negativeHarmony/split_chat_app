import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, SafeAreaView, Animated} from 'react-native';
import { useEffect, React, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from './src/screens/Home';
import SplashScreen from './src/screens/Splash';
import SignInScreen from './src/screens/SignIn';
import SignUpScreen from './src/screens/SignUp';
import SearchScreen from './src/screens/Search';
import MessagesScreen from './src/screens/Messages';

import useGlobal from './src/core/global';

import './src/core/fontawesome'

const SplitTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#F8F9FB',
    card: '#0C2C55',
    text: '#0C2C55',
    border: '#E8EFF5',
    primary: '#629FAD',
  }
}

export default function App() {
  const Stack = createNativeStackNavigator();

  const initialized = useGlobal(state => state.initialized)
  const authenticated = useGlobal(state => state.authenticated)
  
  const init = useGlobal(state => state.init)

  useEffect(() => {
    init()
  }, [])

  return(
    <NavigationContainer theme={SplitTheme}>
      <StatusBar style='light'/>
      <Stack.Navigator>
        {!initialized ? (
        <>
          <Stack.Screen name="Splash" component={SplashScreen}/>
        </>
        ): !authenticated ? (
        <>
          <Stack.Screen name="SignIn" component={SignInScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
        </>
        ): (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Search" component={SearchScreen} />
          <Stack.Screen name="Messages" component={MessagesScreen}/> 
        </>
        )}

      </Stack.Navigator>
    </NavigationContainer>
  )
}
