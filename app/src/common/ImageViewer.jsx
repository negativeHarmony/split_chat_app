import { Modal, View, Image, TouchableOpacity, Dimensions, StatusBar } from 'react-native'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'

const { width, height } = Dimensions.get('window')

export default function ImageViewer({ visible, imageSource, onClose }) {
    if (!imageSource) return null

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View
                style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.95)',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <TouchableOpacity
                    onPress={onClose}
                    style={{
                        position: 'absolute',
                        top: 60,
                        right: 20,
                        zIndex: 10,
                        width: 44,
                        height: 44,
                        borderRadius: 22,
                        backgroundColor: 'rgba(255,255,255,0.15)',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    activeOpacity={0.7}
                >
                    <FontAwesomeIcon icon="xmark" size={22} color="#FFFFFF" />
                </TouchableOpacity>

                <Image
                    source={imageSource}
                    style={{
                        width: width,
                        height: height * 0.7,
                    }}
                    resizeMode="contain"
                />
            </View>
        </Modal>
    )
}
