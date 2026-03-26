import { TouchableOpacity, Text, ActivityIndicator } from 'react-native'

function Button({ title, onPress, disabled = false, variant = 'primary' }) {
    const isPrimary = variant === 'primary'

    return (
        <TouchableOpacity
            style={{
                backgroundColor: disabled
                    ? '#A0B4C8'
                    : isPrimary
                    ? '#0C2C55'
                    : 'transparent',
                height: 54,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 16,
                borderWidth: isPrimary ? 0 : 1.5,
                borderColor: '#0C2C55',
            }}
            onPress={onPress}
            disabled={disabled}
            activeOpacity={0.7}
        >
            <Text
                style={{
                    color: isPrimary ? '#EDEDCE' : '#0C2C55',
                    fontSize: 16,
                    fontWeight: '700',
                    letterSpacing: 0.5,
                }}
            >
                {title}
            </Text>
        </TouchableOpacity>
    )
}

export default Button
