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
import Title from '../common/Title'
import Button from '../common/Button'

// Core imports
import useGlobal from '../core/global'
import { COGNITO_CONFIG, discovery, decodeJwtPayload } from '../core/cognito'

// Required for the auth session redirect to complete properly in Expo Go
WebBrowser.maybeCompleteAuthSession()

// Generate the redirect URI for this app
// In Expo Go this will be something like: exp://192.168.x.x:8081
// In a production build it will use the 'realtimechat' scheme
const redirectUri = AuthSession.makeRedirectUri({ scheme: 'realtimechat' })

export default function SignInScreen({ navigation }) {
    const login = useGlobal(state => state.login)

    // -------------------------------------------------------
    // PKCE + State OAuth2 Authorization Request
    // -------------------------------------------------------
    // useAuthRequest automatically:
    //   - Generates a random `state` parameter (CSRF protection)
    //   - Generates a random `code_verifier`
    //   - Derives the `code_challenge` = SHA256(code_verifier) (PKCE)
    //   - Sends code_challenge + code_challenge_method=S256 + state
    //     to the authorization endpoint
    // -------------------------------------------------------
    const [request, response, promptAsync] = AuthSession.useAuthRequest(
        {
            clientId: COGNITO_CONFIG.clientId,
            responseType: AuthSession.ResponseType.Code,
            redirectUri,
            scopes: COGNITO_CONFIG.scopes,
            usePKCE: true, // Enables PKCE: generates code_verifier & code_challenge
        },
        discovery
    )

    useLayoutEffect(() => {
        navigation.setOptions({ headerShown: false })
    }, [])

    // Log the redirect URI on mount so the user knows what to configure in Cognito
    useEffect(() => {
        console.log('============================================')
        console.log('=== COGNITO REDIRECT URI CONFIGURATION ===')
        console.log('============================================')
        console.log('Add this URI to your Cognito App Client')
        console.log('"Allowed callback URLs":')
        console.log(redirectUri)
        console.log('============================================')
    }, [])

    // Log PKCE details when the request is ready
    useEffect(() => {
        if (request) {
            console.log('=== PKCE + State Details (Authorization Request) ===')
            console.log('State:', request.state)
            console.log('Code Verifier:', request.codeVerifier)
            console.log('Code Challenge:', request.codeChallenge)
            console.log('Code Challenge Method:', request.codeChallengeMethod)
            console.log('Full Auth URL:', request.url)
            console.log('====================================================')
        }
    }, [request])

    // -------------------------------------------------------
    // Handle the authorization response
    // -------------------------------------------------------
    useEffect(() => {
        if (response?.type === 'success') {
            const { code, state } = response.params

            console.log('=== Authorization Response (from Cognito) ===')
            console.log('Authorization Code:', code)
            console.log('Returned State:', state)
            console.log('Original State:', request?.state)
            console.log('State Valid (CSRF check):', state === request?.state)
            console.log('==============================================')

            // Exchange the authorization code + code_verifier for JWT tokens
            // This is the second leg of the PKCE flow:
            //   POST /oauth2/token with:
            //     - grant_type=authorization_code
            //     - code=<authorization_code>
            //     - redirect_uri=<redirect_uri>
            //     - code_verifier=<original_code_verifier>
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
                    console.log('=======================================')
                    console.log('=== JWT TOKENS (from Cognito) ===')
                    console.log('=======================================')
                    console.log('Access Token:', tokenResponse.accessToken)
                    console.log('ID Token:', tokenResponse.idToken)
                    console.log('Refresh Token:', tokenResponse.refreshToken)
                    console.log('Token Type:', tokenResponse.tokenType)
                    console.log('Expires In (seconds):', tokenResponse.expiresIn)
                    console.log('=======================================')

                    // Decode the ID token to extract user info
                    const idPayload = decodeJwtPayload(tokenResponse.idToken)
                    console.log('=== Decoded ID Token Payload ===')
                    console.log(JSON.stringify(idPayload, null, 2))
                    console.log('================================')

                    // Decode the access token for inspection
                    const accessPayload = decodeJwtPayload(tokenResponse.accessToken)
                    console.log('=== Decoded Access Token Payload ===')
                    console.log(JSON.stringify(accessPayload, null, 2))
                    console.log('====================================')

                    // Build user object from ID token claims
                    const user = {
                        username: idPayload?.['cognito:username'] || idPayload?.preferred_username || idPayload?.email || '',
                        name: idPayload?.name || [idPayload?.given_name, idPayload?.family_name].filter(Boolean).join(' ') || '',
                        email: idPayload?.email || '',
                        sub: idPayload?.sub || '',
                    }

                    // Store tokens and log in
                    const tokens = {
                        accessToken: tokenResponse.accessToken,
                        idToken: tokenResponse.idToken,
                        refreshToken: tokenResponse.refreshToken,
                    }

                    login(tokens, user)
                })
                .catch(error => {
                    console.log('=== Token Exchange Error ===')
                    console.log('Error:', error)
                    console.log('Error message:', error?.message)
                    console.log('============================')
                })
        } else if (response?.type === 'error') {
            console.log('=== Authorization Error ===')
            console.log('Error:', response.error)
            console.log('===========================')
        } else if (response?.type === 'dismiss') {
            console.log('=== Auth flow dismissed by user ===')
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
                        <View style={{ alignItems: 'center', marginBottom: 60 }}>
                            <Text
                                style={{
                                    color: '#EDEDCE',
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
                                    fontSize: 14,
                                    fontWeight: '500',
                                    marginTop: 8,
                                    letterSpacing: 2,
                                }}
                            >
                                CONNECT  &middot;  CHAT  &middot;  SPLIT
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
                                    backgroundColor: '#629FAD',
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
                                    Sign In
                                </Text>
                            </TouchableOpacity>

                            {!request && (
                                <View style={{ alignItems: 'center', marginTop: 20 }}>
                                    <ActivityIndicator size="small" color="#629FAD" />
                                    <Text
                                        style={{
                                            color: '#629FAD',
                                            marginTop: 10,
                                            fontSize: 13,
                                            fontWeight: '500',
                                        }}
                                    >
                                        Preparing secure login...
                                    </Text>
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
                            Don't have an account?{' '}
                            <Text
                                style={{
                                    color: '#EDEDCE',
                                    fontWeight: '700',
                                }}
                                onPress={() => navigation.navigate('SignUp')}
                            >
                                Sign Up
                            </Text>
                        </Text>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    )
}
