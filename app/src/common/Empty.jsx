const { View, Text } = require('react-native')
const { FontAwesomeIcon } = require('@fortawesome/react-native-fontawesome')

function Empty({ icon, message, centered = true }) {
    return (
        <View
            style={{
                flex: 1,
                justifyContent: centered ? 'center' : 'flex-start',
                alignItems: 'center',
                paddingVertical: 120,
            }}
        >
            <View
                style={{
                    width: 80,
                    height: 80,
                    borderRadius: 40,
                    backgroundColor: '#E8EFF5',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 20,
                }}
            >
                <FontAwesomeIcon icon={icon} color="#629FAD" size={36} />
            </View>
            <Text
                style={{
                    color: '#8E9BAA',
                    fontSize: 15,
                    fontWeight: '500',
                    letterSpacing: 0.3,
                }}
            >
                {message}
            </Text>
        </View>
    )
}

export default Empty
