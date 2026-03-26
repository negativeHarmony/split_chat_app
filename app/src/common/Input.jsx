import { View, Text, TextInput } from 'react-native'

function Input({ title, value, error, setValue, setError, secureTextEntry = false }) {
    return (
        <View>
            <Text
                style={{
                    color: error ? '#E74C3C' : '#629FAD',
                    marginVertical: 6,
                    paddingLeft: 16,
                    fontSize: 13,
                    fontWeight: '600',
                    letterSpacing: 0.3,
                }}
            >
                {error ? error : title}
            </Text>
            <TextInput
                autoCapitalize="none"
                autoComplete="off"
                secureTextEntry={secureTextEntry}
                style={{
                    backgroundColor: '#F5F7FA',
                    borderWidth: 1.5,
                    borderColor: error ? '#E74C3C' : '#E8EFF5',
                    borderRadius: 14,
                    height: 52,
                    paddingHorizontal: 20,
                    fontSize: 16,
                    color: '#0C2C55',
                }}
                placeholderTextColor="#A0B4C8"
                value={value}
                onChangeText={(text) => {
                    setValue(text)
                    if (error) {
                        setError('')
                    }
                }}
            />
        </View>
    )
}

export default Input
