import {
    SafeAreaView,
    Text,
    View,
    KeyboardAvoidingView,
    ActivityIndicator,
    TouchableOpacity,
} from 'react-native'
import { useLayoutEffect, useEffect } from 'react'
import * as AuthSession from 'expo-auth-session'
import * as WebBrowser from 'expo-web-browser'

// Common imports
import Button from '../common/Button'

// Core imports
import useGlobal from '../core/global'
import { COGNITO_CONFIG, discovery, decodeJwtPayload } from '../core/cognito'

// Required for the auth session redirect to complete properly in Expo Go
WebBrowser.maybeCompleteAuthSession()

// Use the same redirect URI as SignIn
const redirectUri = AuthSession.makeRedirectUri({ scheme: 'realtimechat' })

export default function SignUpScreen({ navigation }) {
    const login = useGlobal(state => state.login)

    // Same PKCE + State flow as SignIn
    // Cognito's hosted UI includes a "Sign up" link on the login page
    const [request, response, promptAsync] = AuthSession.useAuthRequest(
        {
            clientId: COGNITO_CONFIG.clientId,
            responseType: AuthSession.ResponseType.Code,
            redirectUri,
            scopes: COGNITO_CONFIG.scopes,
            usePKCE: true,
        },
        discovery
    )

    useLayoutEffect(() => {
        navigation.setOptions({ headerShown: false })
    }, [])

    // Handle the authorization response (same flow as SignIn)
    useEffect(() => {
        if (response?.type === 'success') {
            const { code } = response.params

            AuthSession.exchangeCodeAsync(
                {
                    clientId: COGNITO_CONFIG.clientId,
                    code,
                    redirectUri,
                    extraParams: {
                        code_verifier: request.codeVerifier,
                    },
                },
                discovery
            )
                .then(tokenResponse => {
                    console.log('=== JWT TOKENS (SignUp flow) ===')
                    console.log('Access Token:', tokenResponse.accessToken)
                    console.log('ID Token:', tokenResponse.idToken)
                    console.log('Refresh Token:', tokenResponse.refreshToken)
                    console.log('================================')

                    const idPayload = decodeJwtPayload(tokenResponse.idToken)

                    const user = {
                        username: idPayload?.['cognito:username'] || idPayload?.preferred_username || idPayload?.email || '',
                        name: idPayload?.name || [idPayload?.given_name, idPayload?.family_name].filter(Boolean).join(' ') || '',
                        email: idPayload?.email || '',
                        sub: idPayload?.sub || '',
                    }

                    const tokens = {
                        accessToken: tokenResponse.accessToken,
                        idToken: tokenResponse.idToken,
                        refreshToken: tokenResponse.refreshToken,
                    }

                    login(tokens, user)
                })
                .catch(error => {
                    console.log('=== Token Exchange Error (SignUp) ===')
                    console.log('Error:', error)
                    console.log('=====================================')
                })
        }
    }, [response])

    return (
        <View style={{ flex: 1, backgroundColor: '#0C2C55' }}>
            <SafeAreaView style={{ flex: 1 }}>
                <KeyboardAvoidingView behavior="height" style={{ flex: 1 }}>
                    <View
                        style={{
                            flex: 1,
                            justifyContent: 'center',
                            paddingHorizontal: 32,
                        }}
                    >
                        <View style={{ alignItems: 'center', marginBottom: 50 }}>
                            <Text
                                style={{
                                    color: '#EDEDCE',
                                    fontSize: 36,
                                    fontWeight: '800',
                                    letterSpacing: 2,
                                    marginBottom: 12,
                                }}
                            >
                                Create Account
                            </Text>
                            <Text
                                style={{
                                    textAlign: 'center',
                                    color: '#629FAD',
                                    fontSize: 15,
                                    fontWeight: '400',
                                    lineHeight: 22,
                                    paddingHorizontal: 10,
                                }}
                            >
                                Join Split and start connecting{'\n'}with your friends.
                            </Text>
                        </View>

                        <View
                            style={{
                                backgroundColor: 'rgba(255,255,255,0.08)',
                                borderRadius: 24,
                                padding: 28,
                                borderWidth: 1,
                                borderColor: 'rgba(255,255,255,0.1)',
                            }}
                        >
                            <TouchableOpacity
                                style={{
                                    backgroundColor: '#EDEDCE',
                                    height: 54,
                                    borderRadius: 16,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                                onPress={() => promptAsync()}
                                disabled={!request}
                                activeOpacity={0.7}
                            >
                                <Text
                                    style={{
                                        color: '#0C2C55',
                                        fontSize: 16,
                                        fontWeight: '700',
                                        letterSpacing: 0.5,
                                    }}
                                >
                                    Create Account
                                </Text>
                            </TouchableOpacity>

                            {!request && (
                                <View style={{ alignItems: 'center', marginTop: 20 }}>
                                    <ActivityIndicator size="small" color="#629FAD" />
                                </View>
                            )}
                        </View>

                        <Text
                            style={{
                                textAlign: 'center',
                                marginTop: 36,
                                color: 'rgba(237,237,206,0.6)',
                                fontSize: 14,
                            }}
                        >
                            Already have an account?{' '}
                            <Text
                                style={{
                                    color: '#EDEDCE',
                                    fontWeight: '700',
                                }}
                                onPress={() => navigation.goBack()}
                            >
                                Sign In
                            </Text>
                        </Text>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    )
}
