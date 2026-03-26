import { Text, View } from 'react-native'

export default function Title({ text, color }) {
    return (
        <View style={{ alignItems: 'center', marginBottom: 30 }}>
            <Text
                style={{
                    color: color || '#0C2C55',
                    textAlign: 'center',
                    fontSize: 42,
                    fontWeight: '800',
                    letterSpacing: 2,
                }}
            >
                {text}
            </Text>
        </View>
    )
}
