import { StatusBar } from 'expo-status-bar'
import { Text, View, SafeAreaView, Animated } from 'react-native'
import { useEffect, useLayoutEffect } from 'react'

export default function SplashScreen({ navigation }) {
    const translateY = new Animated.Value(0)
    const opacity = new Animated.Value(0)
    const duration = 800

    useLayoutEffect(() => {
        navigation.setOptions({ headerShown: false })
    }, [])

    useEffect(() => {
        Animated.timing(opacity, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
        }).start()

        Animated.loop(
            Animated.sequence([
                Animated.timing(translateY, {
                    toValue: 12,
                    duration: duration,
                    useNativeDriver: true,
                }),
                Animated.timing(translateY, {
                    toValue: 0,
                    duration: duration,
                    useNativeDriver: true,
                }),
            ])
        ).start()
    }, [])

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: '#0C2C55',
            }}
        >
            <SafeAreaView
                style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <StatusBar style="light" />
                <Animated.View
                    style={{
                        transform: [{ translateY }],
                        opacity: opacity,
                        alignItems: 'center',
                    }}
                >
                    <Text
                        style={{
                            color: '#EDEDCE',
                            textAlign: 'center',
                            fontSize: 52,
                            fontWeight: '800',
                            letterSpacing: 4,
                        }}
                    >
                        Split
                    </Text>
                    <Text
                        style={{
                            color: '#629FAD',
                            fontSize: 13,
                            fontWeight: '500',
                            marginTop: 10,
                            letterSpacing: 3,
                        }}
                    >
                        LOADING...
                    </Text>
                </Animated.View>
            </SafeAreaView>
        </View>
    )
}
