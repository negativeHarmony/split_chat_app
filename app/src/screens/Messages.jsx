import {
    SafeAreaView,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    Keyboard,
    InputAccessoryView,
    Platform,
    FlatList,
    Animated,
    Easing,
    Image,
    Dimensions,
} from 'react-native'
import { useLayoutEffect, useState, useEffect, useRef } from 'react'
import * as ImagePicker from 'expo-image-picker'
import { Audio } from 'expo-av'
import * as FileSystem from 'expo-file-system/legacy'
import Thumbnail from '../common/Thumbnail'
import ImageViewer from '../common/ImageViewer'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import useGlobal from '../core/global'
import utils from '../core/utils'
import { baseURL } from '../core/api'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

const RECORDING_OPTIONS = {
    isMeteringEnabled: true,
    android: {
        extension: '.m4a',
        outputFormat: Audio.AndroidOutputFormat.MPEG_4,
        audioEncoder: Audio.AndroidAudioEncoder.AAC,
        sampleRate: 44100,
        numberOfChannels: 2,
        bitRate: 128000,
    },
    ios: {
        extension: '.m4a',
        outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
        audioQuality: Audio.IOSAudioQuality.HIGH,
        sampleRate: 44100,
        numberOfChannels: 2,
        bitRate: 128000,
    },
    web: {
        mimeType: 'audio/webm',
        bitsPerSecond: 128000,
    },
}

// ─────────────────────────────────────────────
// Message Header (top of chat)
// ─────────────────────────────────────────────

function MessageHeader({ friend, onPressAvatar }) {
    return (
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={onPressAvatar} activeOpacity={0.7}>
                <Thumbnail url={friend.thumbnail} size={34} />
            </TouchableOpacity>
            <View style={{ marginLeft: 12 }}>
                <Text
                    style={{
                        color: '#EDEDCE',
                        fontSize: 16,
                        fontWeight: '700',
                    }}
                >
                    {friend.username}
                </Text>
            </View>
        </View>
    )
}

// ─────────────────────────────────────────────
// Voice Note Playback
// ─────────────────────────────────────────────

function VoiceNotePlayer({ audioUrl, duration, isMe }) {
    const [sound, setSound] = useState(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [progress, setProgress] = useState(0)
    const [currentTime, setCurrentTime] = useState(0)

    useEffect(() => {
        return () => {
            if (sound) sound.unloadAsync()
        }
    }, [sound])

    const formatDuration = (seconds) => {
        if (!seconds) return '0:00'
        const m = Math.floor(seconds / 60)
        const s = Math.floor(seconds % 60)
        return `${m}:${s.toString().padStart(2, '0')}`
    }

    const onPlayPause = async () => {
        try {
            if (isPlaying && sound) {
                await sound.pauseAsync()
                setIsPlaying(false)
                return
            }

            if (sound) {
                await sound.playAsync()
                setIsPlaying(true)
                return
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: false,
                playsInSilentModeIOS: true,
            })

            const remoteUrl = `http://${baseURL}${audioUrl}`
            const filename = audioUrl.split('/').pop()
            const localUri = FileSystem.cacheDirectory + filename

            const fileInfo = await FileSystem.getInfoAsync(localUri)
            if (!fileInfo.exists) {
                console.log('Downloading audio:', remoteUrl)
                await FileSystem.downloadAsync(remoteUrl, localUri)
            }

            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: localUri },
                { shouldPlay: true },
                (status) => {
                    if (status.isLoaded) {
                        if (status.durationMillis > 0) {
                            setProgress(status.positionMillis / status.durationMillis)
                            setCurrentTime(status.positionMillis / 1000)
                        }
                        if (status.didJustFinish) {
                            setIsPlaying(false)
                            setProgress(0)
                            setCurrentTime(0)
                            setSound(null)
                        }
                    }
                }
            )
            setSound(newSound)
            setIsPlaying(true)
        } catch (err) {
            console.log('Audio playback error:', err)
        }
    }

    const bgColor = isMe ? 'rgba(255,255,255,0.15)' : 'rgba(12,44,85,0.08)'
    const accentColor = isMe ? '#EDEDCE' : '#0C2C55'
    const barBg = isMe ? 'rgba(255,255,255,0.25)' : 'rgba(12,44,85,0.15)'
    const barFill = isMe ? '#EDEDCE' : '#629FAD'

    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', minWidth: 180 }}>
            <TouchableOpacity
                onPress={onPlayPause}
                style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: bgColor,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 10,
                }}
                activeOpacity={0.7}
            >
                <FontAwesomeIcon
                    icon={isPlaying ? 'pause' : 'play'}
                    size={14}
                    color={accentColor}
                />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
                <View
                    style={{
                        height: 4,
                        backgroundColor: barBg,
                        borderRadius: 2,
                        marginBottom: 4,
                        overflow: 'hidden',
                    }}
                >
                    <View
                        style={{
                            height: 4,
                            backgroundColor: barFill,
                            borderRadius: 2,
                            width: `${progress * 100}%`,
                        }}
                    />
                </View>
                <Text style={{ color: accentColor, fontSize: 11, fontWeight: '500' }}>
                    {isPlaying
                        ? formatDuration(currentTime)
                        : formatDuration(duration)}
                </Text>
            </View>
        </View>
    )
}

// ─────────────────────────────────────────────
// Message Bubbles
// ─────────────────────────────────────────────

function MessageBubbleMe({ message, onImagePress }) {
    if (message.message_type === 'image' && message.image) {
        const imageSource = utils.thumbnail(message.image)
        return (
            <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 3 }}>
                <View style={{ flex: 1 }} />
                <TouchableOpacity onPress={() => onImagePress(imageSource)} activeOpacity={0.85}>
                    <Image
                        source={imageSource}
                        style={{
                            width: SCREEN_WIDTH * 0.6,
                            height: SCREEN_WIDTH * 0.6,
                            borderRadius: 18,
                            borderBottomRightRadius: 6,
                        }}
                        resizeMode="cover"
                    />
                </TouchableOpacity>
            </View>
        )
    }

    if (message.message_type === 'audio' && message.audio) {
        return (
            <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 3 }}>
                <View style={{ flex: 1 }} />
                <View
                    style={{
                        backgroundColor: '#0C2C55',
                        borderRadius: 20,
                        borderBottomRightRadius: 6,
                        maxWidth: '78%',
                        paddingHorizontal: 14,
                        paddingVertical: 12,
                    }}
                >
                    <VoiceNotePlayer
                        audioUrl={message.audio}
                        duration={message.audio_duration}
                        isMe={true}
                    />
                </View>
            </View>
        )
    }

    return (
        <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 3 }}>
            <View style={{ flex: 1 }} />
            <View
                style={{
                    backgroundColor: '#0C2C55',
                    borderRadius: 20,
                    borderBottomRightRadius: 6,
                    maxWidth: '78%',
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                }}
            >
                <Text style={{ color: '#EDEDCE', fontSize: 15, lineHeight: 21 }}>
                    {message.text}
                </Text>
            </View>
        </View>
    )
}

function MessageTypingAnimation({ offeset }) {
    const y = useRef(new Animated.Value(0)).current

    useEffect(() => {
        const total = 1000
        const bump = 200
        const animation = Animated.loop(
            Animated.sequence([
                Animated.delay(offeset * bump),
                Animated.timing(y, {
                    toValue: 1,
                    duration: bump,
                    easing: Easing.linear,
                    useNativeDriver: true,
                }),
                Animated.timing(y, {
                    toValue: 0,
                    duration: bump,
                    easing: Easing.linear,
                    useNativeDriver: true,
                }),
                Animated.delay(total - bump * 2 - bump * offeset),
            ])
        )
        animation.start()
        return () => animation.stop()
    }, [])

    const translateY = y.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -8],
    })

    return (
        <Animated.View
            style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: '#629FAD',
                marginHorizontal: 2,
                transform: [{ translateY }],
            }}
        />
    )
}

function MessageBubbleFriend({ message, friend, typing = false, onImagePress }) {
    const text = message?.text || ''

    const renderContent = () => {
        if (typing) {
            return (
                <View style={{ flexDirection: 'row', paddingVertical: 4 }}>
                    <MessageTypingAnimation offeset={0} />
                    <MessageTypingAnimation offeset={1} />
                    <MessageTypingAnimation offeset={2} />
                </View>
            )
        }

        if (message?.message_type === 'image' && message.image) {
            const imageSource = utils.thumbnail(message.image)
            return (
                <TouchableOpacity onPress={() => onImagePress(imageSource)} activeOpacity={0.85}>
                    <Image
                        source={imageSource}
                        style={{
                            width: SCREEN_WIDTH * 0.55,
                            height: SCREEN_WIDTH * 0.55,
                            borderRadius: 14,
                        }}
                        resizeMode="cover"
                    />
                </TouchableOpacity>
            )
        }

        if (message?.message_type === 'audio' && message.audio) {
            return (
                <VoiceNotePlayer
                    audioUrl={message.audio}
                    duration={message.audio_duration}
                    isMe={false}
                />
            )
        }

        return (
            <Text style={{ color: '#0C2C55', fontSize: 15, lineHeight: 21 }}>
                {text}
            </Text>
        )
    }

    const isImageOnly =
        !typing && message?.message_type === 'image' && message?.image

    return (
        <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 3 }}>
            <Thumbnail url={friend.thumbnail} size={36} />
            <View
                style={{
                    backgroundColor: isImageOnly ? 'transparent' : '#E8EFF5',
                    borderRadius: 20,
                    borderBottomLeftRadius: 6,
                    maxWidth: '78%',
                    paddingHorizontal: isImageOnly ? 8 : 16,
                    paddingVertical: isImageOnly ? 4 : 12,
                    marginLeft: 8,
                }}
            >
                {renderContent()}
            </View>
            <View style={{ flex: 1 }} />
        </View>
    )
}

function MessageBubble({ index, message, friend, onImagePress }) {
    const [showTyping, setShowTyping] = useState(false)
    const messagesTyping = useGlobal(state => state.messagesTyping)

    useEffect(() => {
        if (index !== 0) return
        if (messagesTyping === null) {
            setShowTyping(false)
            return
        }
        setShowTyping(true)
        const check = setInterval(() => {
            const now = new Date()
            const ms = now - messagesTyping
            if (ms > 10000) setShowTyping(false)
        }, 1000)
        return () => clearInterval(check)
    }, [messagesTyping])

    if (index === 0) {
        if (showTyping) {
            return <MessageBubbleFriend typing={true} friend={friend} />
        }
        return null
    }

    return message.is_me ? (
        <MessageBubbleMe message={message} onImagePress={onImagePress} />
    ) : (
        <MessageBubbleFriend message={message} friend={friend} onImagePress={onImagePress} />
    )
}

// ─────────────────────────────────────────────
// Voice Recorder Button
// ─────────────────────────────────────────────

function VoiceRecordButton({ connectionId }) {
    const [recording, setRecording] = useState(null)
    const [recordingTime, setRecordingTime] = useState(0)
    const timerRef = useRef(null)
    const messageSendAudio = useGlobal(state => state.messageSendAudio)

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60)
        const s = seconds % 60
        return `${m}:${s.toString().padStart(2, '0')}`
    }

    const startRecording = async () => {
        try {
            const perm = await Audio.requestPermissionsAsync()
            if (perm.status !== 'granted') return

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            })

            const { recording: rec } = await Audio.Recording.createAsync(
                RECORDING_OPTIONS
            )
            setRecording(rec)
            setRecordingTime(0)
            timerRef.current = setInterval(() => {
                setRecordingTime((prev) => prev + 1)
            }, 1000)
        } catch (err) {
            console.log('Failed to start recording', err)
        }
    }

    const stopRecording = async () => {
        if (!recording) return
        clearInterval(timerRef.current)

        try {
            await recording.stopAndUnloadAsync()
            await Audio.setAudioModeAsync({ allowsRecordingIOS: false })

            const uri = recording.getURI()
            const duration = recordingTime

            const response = await fetch(uri)
            const blob = await response.blob()
            const reader = new FileReader()
            reader.onloadend = () => {
                const base64data = reader.result.split(',')[1]
                const filename = `voice_${Date.now()}.m4a`
                messageSendAudio(connectionId, base64data, filename, duration)
            }
            reader.readAsDataURL(blob)
        } catch (err) {
            console.log('Failed to stop recording', err)
        }

        setRecording(null)
        setRecordingTime(0)
    }

    if (recording) {
        return (
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    flex: 1,
                    paddingHorizontal: 12,
                }}
            >
                <View
                    style={{
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: '#E74C3C',
                        marginRight: 10,
                    }}
                />
                <Text
                    style={{
                        color: '#0C2C55',
                        fontSize: 15,
                        fontWeight: '600',
                        flex: 1,
                    }}
                >
                    Recording {formatTime(recordingTime)}
                </Text>
                <TouchableOpacity
                    onPress={stopRecording}
                    style={{
                        width: 44,
                        height: 44,
                        borderRadius: 22,
                        backgroundColor: '#E74C3C',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    activeOpacity={0.7}
                >
                    <FontAwesomeIcon icon="stop" size={16} color="#FFFFFF" />
                </TouchableOpacity>
            </View>
        )
    }

    return (
        <TouchableOpacity
            onPress={startRecording}
            style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: '#296374',
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: 6,
            }}
            activeOpacity={0.7}
        >
            <FontAwesomeIcon icon="microphone" size={18} color="#EDEDCE" />
        </TouchableOpacity>
    )
}

// ─────────────────────────────────────────────
// Message Input Bar
// ─────────────────────────────────────────────

function MessageInput({ message, setMessage, onSend, onPickImage, connectionId }) {
    return (
        <View
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 10,
                paddingVertical: 10,
                backgroundColor: '#FFFFFF',
                borderTopWidth: 1,
                borderTopColor: '#E8EFF5',
            }}
        >
            <TouchableOpacity
                onPress={onPickImage}
                style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: '#F5F7FA',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 6,
                }}
                activeOpacity={0.7}
            >
                <FontAwesomeIcon icon="image" size={18} color="#629FAD" />
            </TouchableOpacity>

            <TextInput
                placeholder="Type a message..."
                placeholderTextColor="#A0B4C8"
                value={message}
                onChangeText={setMessage}
                style={{
                    flex: 1,
                    paddingHorizontal: 16,
                    borderRadius: 24,
                    backgroundColor: '#F5F7FA',
                    height: 44,
                    fontSize: 15,
                    color: '#0C2C55',
                    borderWidth: 1,
                    borderColor: '#E8EFF5',
                }}
            />

            {message.trim().length > 0 ? (
                <TouchableOpacity
                    onPress={onSend}
                    style={{
                        width: 44,
                        height: 44,
                        borderRadius: 22,
                        backgroundColor: '#0C2C55',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginLeft: 6,
                    }}
                    activeOpacity={0.7}
                >
                    <FontAwesomeIcon icon="paper-plane" size={16} color="#EDEDCE" />
                </TouchableOpacity>
            ) : (
                <VoiceRecordButton connectionId={connectionId} />
            )}
        </View>
    )
}

// ─────────────────────────────────────────────
// Main Screen
// ─────────────────────────────────────────────

export default function MessagesScreen({ navigation, route }) {
    const [message, setMessage] = useState('')
    const [viewerVisible, setViewerVisible] = useState(false)
    const [viewerImage, setViewerImage] = useState(null)

    const messagesList = useGlobal(state => state.messagesList)
    const messagesNext = useGlobal(state => state.messagesNext)
    const messageSend = useGlobal(state => state.messageSend)
    const messageSendImage = useGlobal(state => state.messageSendImage)
    const messageList = useGlobal(state => state.messageList)
    const messageType = useGlobal(state => state.messageType)

    const connectionId = route.params.id
    const friend = route.params.friend

    const onImagePress = (imageSource) => {
        setViewerImage(imageSource)
        setViewerVisible(true)
    }

    const onPressHeaderAvatar = () => {
        const imageSource = utils.thumbnail(friend.thumbnail)
        if (imageSource) {
            setViewerImage(imageSource)
            setViewerVisible(true)
        }
    }

    useLayoutEffect(() => {
        navigation.setOptions({
            headerTitle: () => (
                <MessageHeader
                    friend={friend}
                    onPressAvatar={onPressHeaderAvatar}
                />
            ),
            headerStyle: {
                backgroundColor: '#0C2C55',
                shadowColor: 'transparent',
                elevation: 0,
            },
            headerTintColor: '#EDEDCE',
        })
    }, [])

    useEffect(() => {
        messageList(connectionId)
    }, [])

    function onSend() {
        const cleaned = message.replace(/\s+/g, ' ').trim()
        if (cleaned.length === 0) return
        messageSend(connectionId, cleaned)
        setMessage('')
    }

    function onType(value) {
        setMessage(value)
        messageType(friend.username)
    }

    async function onPickImage() {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.7,
            base64: true,
        })
        if (result.canceled) return
        const file = result.assets[0]
        const filename = file.fileName || `chat_img_${Date.now()}.jpg`
        messageSendImage(connectionId, file.base64, filename)
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FB' }}>
            <View
                style={{
                    flex: 1,
                    marginBottom: Platform.OS === 'ios' ? 60 : 0,
                }}
            >
                <FlatList
                    automaticallyAdjustKeyboardInsets={true}
                    contentContainerStyle={{ paddingTop: 16, paddingBottom: 8 }}
                    data={[{ id: -1 }, ...messagesList]}
                    inverted={true}
                    keyExtractor={(item, index) => String(item.id ?? index)}
                    onEndReached={() => {
                        if (messagesNext) {
                            messageList(connectionId, messagesNext)
                        }
                    }}
                    renderItem={({ item, index }) => (
                        <MessageBubble
                            index={index}
                            message={item}
                            friend={friend}
                            onImagePress={onImagePress}
                        />
                    )}
                />
            </View>

            {Platform.OS === 'ios' ? (
                <InputAccessoryView>
                    <MessageInput
                        message={message}
                        setMessage={onType}
                        onSend={onSend}
                        onPickImage={onPickImage}
                        connectionId={connectionId}
                    />
                </InputAccessoryView>
            ) : (
                <MessageInput
                    message={message}
                    setMessage={onType}
                    onSend={onSend}
                    onPickImage={onPickImage}
                    connectionId={connectionId}
                />
            )}

            <ImageViewer
                visible={viewerVisible}
                imageSource={viewerImage}
                onClose={() => setViewerVisible(false)}
            />
        </SafeAreaView>
    )
}
