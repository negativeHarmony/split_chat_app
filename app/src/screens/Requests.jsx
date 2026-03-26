import { ActivityIndicator, FlatList, SafeAreaView, Text, TouchableOpacity, View } from 'react-native'
import useGlobal from '../core/global'
import Empty from '../common/Empty'
import Cell from '../common/Cell'
import Thumbnail from '../common/Thumbnail'
import utils from '../core/utils'

function RequestAccept({ item }) {
    const requestAccept = useGlobal(state => state.requestAccept)
    return (
        <TouchableOpacity
            style={{
                backgroundColor: '#0C2C55',
                paddingHorizontal: 20,
                height: 38,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
            }}
            onPress={() => requestAccept(item.sender.username)}
            activeOpacity={0.7}
        >
            <Text
                style={{
                    color: '#EDEDCE',
                    fontWeight: '600',
                    fontSize: 13,
                    letterSpacing: 0.3,
                }}
            >
                Accept
            </Text>
        </TouchableOpacity>
    )
}

function RequestRow({ item }) {
    const message = item.message || 'Wants to connect'
    return (
        <Cell>
            <Thumbnail url={item.sender.thumbnail} size={52} />
            <View
                style={{
                    paddingHorizontal: 14,
                    flex: 1,
                }}
            >
                <Text
                    style={{
                        fontWeight: '700',
                        color: '#0C2C55',
                        fontSize: 15,
                        marginBottom: 3,
                    }}
                >
                    {item.sender.username}
                </Text>
                <Text
                    style={{
                        color: '#8E9BAA',
                        fontSize: 13,
                    }}
                >
                    {message}
                    <Text style={{ color: '#A0B4C8', fontSize: 12 }}>
                        {'  '}{utils.formatTime(item.created)}
                    </Text>
                </Text>
            </View>
            <RequestAccept item={item} />
        </Cell>
    )
}

export default function RequestsScreen() {
    const requestList = useGlobal(state => state.requestList)

    if (requestList === null) {
        return (
            <View style={{ flex: 1, backgroundColor: '#F8F9FB', justifyContent: 'center' }}>
                <ActivityIndicator size="small" color="#629FAD" />
            </View>
        )
    }

    if (requestList.length === 0) {
        return (
            <View style={{ flex: 1, backgroundColor: '#F8F9FB' }}>
                <Empty icon="bell" message="No requests yet" />
            </View>
        )
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#F8F9FB' }}>
            <FlatList
                data={requestList}
                renderItem={({ item }) => <RequestRow item={item} />}
                keyExtractor={(item) => item.sender.username}
                contentContainerStyle={{ paddingTop: 4 }}
            />
        </View>
    )
}
