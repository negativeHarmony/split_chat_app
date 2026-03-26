import { Image, View } from 'react-native'
import utils from '../core/utils'

function thumbnail({ url, size }) {
    return (
        <View
            style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                overflow: 'hidden',
                backgroundColor: '#296374',
            }}
        >
            <Image
                source={
                    utils.thumbnail(url) ||
                    require('../../assets/profile_main.png')
                }
                style={{
                    width: size,
                    height: size,
                }}
            />
        </View>
    )
}

export default thumbnail
