import { SafeAreaView, Text, View, TextInput, FlatList, TouchableOpacity } from 'react-native'
import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import Thumbnail from '../common/Thumbnail'
import Empty from '../common/Empty'
import useGlobal from '../core/global'
import Cell from '../common/Cell'

function SearchButton({ user }) {
    const requestConnect = useGlobal(state => state.requestConnect)

    if (user.status == 'connected') {
        return (
            <View
                style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: '#E8F5EC',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <FontAwesomeIcon icon="circle-check" size={20} color="#2ECC71" />
            </View>
        )
    }

    const data = {}

    switch (user.status) {
        case 'no-connection':
            data.text = 'Connect'
            data.disabled = false
            data.onPress = () => requestConnect(user.username)
            data.bg = '#0C2C55'
            data.color = '#EDEDCE'
            break
        case 'pending-them':
            data.text = 'Pending'
            data.disabled = true
            data.onPress = () => {}
            data.bg = '#E8EFF5'
            data.color = '#8E9BAA'
            break
        case 'pending-me':
            data.text = 'Accept'
            data.disabled = false
            data.onPress = () => {}
            data.bg = '#296374'
            data.color = '#FFFFFF'
            break
        default:
            break
    }

    return (
        <TouchableOpacity
            style={{
                backgroundColor: data.bg,
                paddingHorizontal: 18,
                height: 36,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 12,
            }}
            disabled={data.disabled}
            onPress={data.onPress}
            activeOpacity={0.7}
        >
            <Text
                style={{
                    color: data.color,
                    fontWeight: '600',
                    fontSize: 13,
                    letterSpacing: 0.3,
                }}
            >
                {data.text}
            </Text>
        </TouchableOpacity>
    )
}

function SearchRow({ user }) {
    return (
        <Cell>
            <Thumbnail url={user.thumbnail} size={52} />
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
                    {user.name}
                </Text>
                <Text
                    style={{
                        color: '#629FAD',
                        fontSize: 13,
                        fontWeight: '500',
                    }}
                >
                    @{user.username}
                </Text>
            </View>
            <SearchButton user={user} />
        </Cell>
    )
}

export default function SearchScreen() {
    const [query, setQuery] = useState('')

    const searchList = useGlobal(state => state.searchList)
    const searchUsers = useGlobal(state => state.searchUsers)

    useEffect(() => {
        searchUsers(query)
    }, [query])

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FB' }}>
            <View
                style={{
                    backgroundColor: '#0C2C55',
                    paddingHorizontal: 20,
                    paddingTop: 16,
                    paddingBottom: 20,
                    borderBottomLeftRadius: 24,
                    borderBottomRightRadius: 24,
                }}
            >
                <Text
                    style={{
                        color: '#EDEDCE',
                        fontSize: 22,
                        fontWeight: '700',
                        marginBottom: 16,
                        letterSpacing: 0.3,
                    }}
                >
                    Search
                </Text>
                <View>
                    <TextInput
                        style={{
                            backgroundColor: 'rgba(255,255,255,0.12)',
                            height: 48,
                            borderRadius: 14,
                            paddingHorizontal: 16,
                            paddingLeft: 48,
                            fontSize: 15,
                            color: '#EDEDCE',
                        }}
                        value={query}
                        onChangeText={setQuery}
                        placeholder="Search people..."
                        placeholderTextColor="rgba(237,237,206,0.4)"
                    />
                    <FontAwesomeIcon
                        icon="magnifying-glass"
                        size={18}
                        color="#629FAD"
                        style={{
                            position: 'absolute',
                            left: 16,
                            top: 15,
                        }}
                    />
                </View>
            </View>

            {searchList === null ? (
                <Empty icon="magnifying-glass" message="Search for friends" centered={false} />
            ) : searchList.length === 0 ? (
                <Empty
                    icon="triangle-exclamation"
                    message={'No users found for "' + query + '"'}
                    centered={false}
                />
            ) : (
                <FlatList
                    data={searchList}
                    renderItem={({ item }) => <SearchRow user={item} />}
                    keyExtractor={(item) => item.username}
                    contentContainerStyle={{ paddingTop: 8 }}
                />
            )}
        </SafeAreaView>
    )
}
