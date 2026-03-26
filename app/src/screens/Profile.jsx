import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { SafeAreaView, Text, Image, View, TouchableOpacity } from 'react-native'
import * as AuthSession from 'expo-auth-session'
import * as WebBrowser from 'expo-web-browser'
import useGlobal from '../core/global'
import { getCognitoLogoutUrl } from '../core/cognito'
import * as ImagePicker from 'expo-image-picker'

import utils from '../core/utils'
import Thumbnail from '../common/Thumbnail'
import ImageViewer from '../common/ImageViewer'

const redirectUri = AuthSession.makeRedirectUri({ scheme: 'realtimechat' })

function ProfileImage({ onViewImage }) {
    const uploadThumbnail = useGlobal(state => state.uploadThumbnail)
    const user = useGlobal(state => state.user)

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
            base64: true,
        })
        if (result.canceled) {
            console.log('canceled image selection')
            return
        }
        const file = result.assets[0]
        file.fileName = file.fileName || `profile_${Date.now()}.jpg`
        return file
    }

    return (
        <View style={{ marginBottom: 24 }}>
            <TouchableOpacity
                onPress={() => {
                    const imageSource = utils.thumbnail(user.thumbnail)
                    if (imageSource) onViewImage(imageSource)
                }}
                activeOpacity={0.8}
            >
                <View
                    style={{
                        shadowColor: '#0C2C55',
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.15,
                        shadowRadius: 20,
                        elevation: 10,
                    }}
                >
                    <Thumbnail url={user.thumbnail} size={140} />
                </View>
            </TouchableOpacity>
            <TouchableOpacity
                onPress={async () => {
                    let file = await pickImage()
                    uploadThumbnail(file)
                }}
                style={{
                    backgroundColor: '#629FAD',
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'absolute',
                    bottom: 4,
                    right: 4,
                    borderWidth: 3,
                    borderColor: '#F8F9FB',
                }}
                activeOpacity={0.7}
            >
                <FontAwesomeIcon icon="pencil" size={15} color="#FFFFFF" />
            </TouchableOpacity>
        </View>
    )
}

function ProfileLogout() {
    const logout = useGlobal(state => state.logout)

    const handleLogout = async () => {
        const logoutUrl = getCognitoLogoutUrl(redirectUri)
        console.log('=== Cognito Logout URL ===')
        console.log(logoutUrl)
        try {
            await WebBrowser.openAuthSessionAsync(logoutUrl, redirectUri)
        } catch (e) {
            console.log('Cognito logout browser error:', e)
        }
        logout()
    }

    return (
        <TouchableOpacity
            onPress={handleLogout}
            style={{
                flexDirection: 'row',
                height: 50,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 32,
                backgroundColor: 'transparent',
                borderWidth: 1.5,
                borderColor: '#E74C3C',
                marginTop: 40,
            }}
            activeOpacity={0.7}
        >
            <FontAwesomeIcon
                icon="right-from-bracket"
                size={18}
                color="#E74C3C"
                style={{ marginRight: 10 }}
            />
            <Text
                style={{
                    fontWeight: '600',
                    color: '#E74C3C',
                    fontSize: 15,
                    letterSpacing: 0.3,
                }}
            >
                Sign Out
            </Text>
        </TouchableOpacity>
    )
}

function ProfileInfoRow({ icon, label, value }) {
    return (
        <View
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 14,
                paddingHorizontal: 20,
                backgroundColor: '#FFFFFF',
                borderRadius: 14,
                marginBottom: 10,
            }}
        >
            <View
                style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    backgroundColor: '#E8EFF5',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 14,
                }}
            >
                <FontAwesomeIcon icon={icon} size={16} color="#629FAD" />
            </View>
            <View>
                <Text
                    style={{
                        color: '#8E9BAA',
                        fontSize: 12,
                        fontWeight: '500',
                        marginBottom: 2,
                    }}
                >
                    {label}
                </Text>
                <Text
                    style={{
                        color: '#0C2C55',
                        fontSize: 15,
                        fontWeight: '600',
                    }}
                >
                    {value}
                </Text>
            </View>
        </View>
    )
}

export default function ProfileScreen() {
    const user = useGlobal(state => state.user)
    const [viewerVisible, setViewerVisible] = useState(false)
    const [viewerImage, setViewerImage] = useState(null)

    const onViewImage = (imageSource) => {
        setViewerImage(imageSource)
        setViewerVisible(true)
    }

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: '#F8F9FB',
                alignItems: 'center',
                paddingTop: 40,
            }}
        >
            <ProfileImage onViewImage={onViewImage} />

            <Text
                style={{
                    color: '#0C2C55',
                    fontSize: 24,
                    fontWeight: '800',
                    marginBottom: 4,
                    letterSpacing: 0.3,
                }}
            >
                {user.name}
            </Text>

            <Text
                style={{
                    color: '#629FAD',
                    fontSize: 15,
                    fontWeight: '500',
                    marginBottom: 32,
                }}
            >
                @{user.username}
            </Text>

            <View style={{ width: '100%', paddingHorizontal: 24 }}>
                <ProfileInfoRow icon="at" label="Username" value={user.username} />
                <ProfileInfoRow icon="envelope" label="Email" value={user.email} />
            </View>

            <ProfileLogout />

            <ImageViewer
                visible={viewerVisible}
                imageSource={viewerImage}
                onClose={() => setViewerVisible(false)}
            />
        </View>
    )
}
