import {SafeAreaView, Text, TouchableOpacity, View, Image} from 'react-native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useLayoutEffect, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';

import RequestsScreen from './Requests';
import ProfileScreen from './Profile';
import FriendsScreen from './Friends';

import useGlobal from '../core/global'
import Thumbnail from '../common/Thumbnail'

export default function HomeScreen({navigation}){
    const socketConnect = useGlobal(state => state.socketConnect)
    const socketClose = useGlobal(state => state.socketClose)
    const user = useGlobal(state => state.user)

    useLayoutEffect(()=>{
        navigation.setOptions({headerShown: false})
    })

    useEffect(() => {
        socketConnect()
        return () => {
            socketClose()
        }
    }, [])

    function onSearch(){
        navigation.navigate('Search')
    }
    const Tab = createBottomTabNavigator();

    return (
        <Tab.Navigator
            screenOptions={({ route, navigation }) => ({
                headerStyle: {
                    backgroundColor: '#0C2C55',
                    shadowColor: 'transparent',
                    elevation: 0,
                },
                headerTintColor: '#EDEDCE',
                headerTitleStyle: {
                    fontWeight: '700',
                    fontSize: 18,
                    letterSpacing: 0.5,
                },
                headerLeft: () => (
                    <View style={{ marginLeft: 18 }}>
                        <Thumbnail url={user.thumbnail} size={32} />
                    </View>
                ),
                headerRight: () => (
                    <TouchableOpacity
                        onPress={() => onSearch()}
                        style={{
                            marginRight: 18,
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            backgroundColor: 'rgba(255,255,255,0.1)',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <FontAwesomeIcon
                            icon="magnifying-glass"
                            size={18}
                            color="#EDEDCE"
                        />
                    </TouchableOpacity>
                ),
                tabBarIcon: ({ focused, color, size }) => {
                    const icons = {
                        Requests: 'bell',
                        Friends: 'comment-dots',
                        Profile: 'user',
                    }
                    const icon = icons[route.name]
                    return (
                        <View
                            style={{
                                width: 44,
                                height: 44,
                                borderRadius: 14,
                                backgroundColor: focused
                                    ? '#0C2C55'
                                    : 'transparent',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <FontAwesomeIcon
                                icon={icon}
                                size={22}
                                color={focused ? '#EDEDCE' : '#8E9BAA'}
                            />
                        </View>
                    )
                },
                tabBarActiveTintColor: '#0C2C55',
                tabBarInactiveTintColor: '#8E9BAA',
                tabBarShowLabel: false,
                tabBarStyle: {
                    backgroundColor: '#FFFFFF',
                    borderTopWidth: 1,
                    borderTopColor: '#E8EFF5',
                    height: 70,
                    paddingBottom: 10,
                    paddingTop: 6,
                },
            })}
        >
            <Tab.Screen name="Friends" component={FriendsScreen} />
            <Tab.Screen name="Requests" component={RequestsScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    )
}