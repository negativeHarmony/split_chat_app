import { View } from 'react-native'

function Cell({ children }) {
    return (
        <View
            style={{
                paddingHorizontal: 20,
                paddingVertical: 14,
                flexDirection: 'row',
                alignItems: 'center',
                borderBottomWidth: 1,
                borderColor: '#E8EFF5',
                backgroundColor: '#FFFFFF',
            }}
        >
            {children}
        </View>
    )
}

export default Cell
