import { SafeAreaView, Text, ActivityIndicator, View, FlatList, TouchableOpacity } from 'react-native'
import Cell from '../common/Cell'
import Empty from '../common/Empty'
import useGlobal from '../core/global'
import Thumbnail from '../common/Thumbnail'
import utils from '../core/utils'

function FriendRow({ navigation, item }) {
    return (
        <TouchableOpacity
            onPress={() => navigation.navigate('Messages', item)}
            activeOpacity={0.6}
        >
            <Cell>
                <Thumbnail url={item.friend.thumbnail} size={52} />
                <View
                    style={{
                        paddingHorizontal: 14,
                        flex: 1,
                    }}
                >
                    <View
                        style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 4,
                        }}
                    >
                        <Text
                            style={{
                                fontWeight: '700',
                                color: '#0C2C55',
                                fontSize: 15,
                            }}
                        >
                            {item.friend.username}
                        </Text>
                        <Text
                            style={{
                                color: '#A0B4C8',
                                fontSize: 12,
                                fontWeight: '500',
                            }}
                        >
                            {utils.formatTime(item.updated)}
                        </Text>
                    </View>
                    <Text
                        style={{
                            color: '#8E9BAA',
                            fontSize: 13,
                        }}
                        numberOfLines={1}
                    >
                        {item.preview || 'Start a conversation'}
                    </Text>
                </View>
            </Cell>
        </TouchableOpacity>
    )
}

export default function FriendsScreen({ navigation }) {
    const friendsList = useGlobal(state => state.friendsList)

    if (friendsList === null) {
        return (
            <View style={{ flex: 1, backgroundColor: '#F8F9FB', justifyContent: 'center' }}>
                <ActivityIndicator size="small" color="#629FAD" />
            </View>
        )
    }

    if (friendsList.length === 0) {
        return (
            <View style={{ flex: 1, backgroundColor: '#F8F9FB' }}>
                <Empty icon="comment-dots" message="No conversations yet" />
            </View>
        )
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#F8F9FB' }}>
            <FlatList
                data={friendsList}
                renderItem={({ item }) => (
                    <FriendRow navigation={navigation} item={item} />
                )}
                keyExtractor={(item) => item.friend.username}
                contentContainerStyle={{ paddingTop: 4 }}
            />
        </View>
    )
}
