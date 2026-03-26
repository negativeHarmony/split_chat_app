import { create } from 'zustand'
import secure from '../core/secure'
import api, { baseURL } from './api'
import {
    decodeJwtPayload,
    isTokenExpired,
    refreshTokens,
} from '../core/cognito'

//-----------------------
// socket recieve message handlers
//-----------------------

function responseFriendList(set, get, friendList){
    set({ friendsList: friendList })
}

function responseFriendNew(set, get, friend){
    const friendsList = [friend, ...get().friendsList]
    set({ friendsList: friendsList })
}

function responseMessageList(set, get, data){
    set({ messagesList: [...get().messagesList, ...data.messages] })
    set({ messagesNext: data.next })
    set({ messagesUsername: data.friend.username })
}

function getPreviewText(message) {
    if (message.message_type === 'image') return '📷 Photo'
    if (message.message_type === 'audio') return '🎤 Voice note'
    return message.text
}

function responseMessageSend(set, get, data){
    const username = data.friend.username
    const friendsList = [...get().friendsList]
    const friendIndex = friendsList.findIndex(
        item => item.friend.username === username
    ) 
    if(friendIndex >= 0){
        const item = friendsList[friendIndex]
        item.preview = getPreviewText(data.message)
        item.updated = data.message.created
        friendsList.splice(friendIndex, 1)
        friendsList.unshift(item)
        set({ friendsList: friendsList })
    }

    //if the message data does not belong to this friend then
    //dont update the messsage list, as a fresh message list will
    //be loaded the next time the user opens the correct chat window
    if(username !== get().messagesUsername){
        return
    }
    const messagesList = [data.message, ...get().messagesList]
    set({ messagesList: messagesList })
    set({ messagesTyping: null })
}

function responseMessageType(set, get, data){
    if(data.username !== get().messagesUsername) return
    set({ messagesTyping: new Date() })

} 

function responseRequestAccept(set, get, connection){
    const user = get().user
    //if i was the one who accepted the request, remove request from request list
    if(user.username === connection.reciever.username){
        const requestList = [...get().requestList]
        const requestIndex = requestList.findIndex(
            request => request.sender.username === connection.sender.username
        )
        if(requestIndex >= 0){
            requestList.splice(requestIndex, 1)
            set({ requestList: requestList })
        }
    }
    //if the correspoonding user is contained within the search list update the state of the search list item
    const sl = get().searchList
    if(sl === null){
        return
    }
    const searchList = [...sl]
    let searchIndex = -1
    //if the user accepted
    if(user.username === connection.reciever.username){
        searchIndex = searchList.findIndex(
            user => user.username === connection.sender.username
        )
    //if the other user accepted
    }else {
         searchIndex = searchList.findIndex(
             item => item.username === connection.reciever.username
         )
     }
    if (searchIndex >= 0){
        searchList[searchIndex].status = 'connected'
        set({ searchList: searchList })
    }
    
}

function responseRequestConnect(set, get, connection){
    const user = get().user
    //if i was the one that made the connect request
    // update the search list row
    if(user.username === connection.sender.username){
        const searchList = [...get().searchList]
        const searchIndex = searchList.findIndex(
            item => item.username === connection.reciever.username
        )
        if(searchIndex >= 0){
            searchList[searchIndex].status = 'pending-them'
            set({ searchList: searchList })
        }
        //if they were the one that sent the connect
        //request, add request to requests list
    }
    else{
        const requestList = [...get().requestList]
        const requestIndex = requestList.findIndex(
            request => request.username === connection.sender.username
        )
        if(requestIndex === -1){
            requestList.unshift(connection)
            set({ requestList: requestList })
        }
    }
}

function responseRequestList(set, get, requestList){
    set({ requestList: requestList })
}

function responseThumbnail(set, get, data){
    const user = get().user
    // Append a timestamp to bust the image cache (same URL, new file)
    const thumbnail = data.thumbnail ? `${data.thumbnail}?t=${Date.now()}` : data.thumbnail
    set({ user: { ...user, thumbnail } })
}

function responseSearch(set, get, data){
    set({ searchList: data })
}

const useGlobal = create((set, get) => ({

    //-----------------------
    // Initialization
    //-----------------------

    initialized: false,

    init: async () => {
        const tokens = await secure.get('tokens')
        if (tokens && tokens.accessToken) {
            try {
                let currentTokens = tokens

                // If the access token is expired, try to refresh it
                if (isTokenExpired(tokens.accessToken)) {
                    console.log('=== Stored access token expired — refreshing ===')

                    if (!tokens.refreshToken) {
                        console.log('=== No refresh token — need to re-login ===')
                        set({ initialized: true })
                        return
                    }

                    try {
                        const data = await refreshTokens(tokens.refreshToken)
                        currentTokens = {
                            accessToken: data.access_token,
                            idToken: data.id_token,
                            refreshToken: tokens.refreshToken, // same refresh token
                        }
                        await secure.set('tokens', currentTokens)
                        console.log('=== Tokens refreshed on init ===')
                    } catch (refreshError) {
                        // Refresh token is also expired — user must re-login
                        console.log('=== Refresh token expired — need to re-login ===')
                        console.log('Error:', refreshError.message)
                        await secure.remove('tokens')
                        set({ initialized: true })
                        return
                    }
                }

                // Extract user info from the (possibly refreshed) ID token
                const idPayload = decodeJwtPayload(currentTokens.idToken)
                const user = {
                    username: idPayload?.['cognito:username'] || idPayload?.preferred_username || idPayload?.email || '',
                    name: idPayload?.name || [idPayload?.given_name, idPayload?.family_name].filter(Boolean).join(' ') || '',
                    email: idPayload?.email || '',
                    sub: idPayload?.sub || '',
                }

                console.log('=== Session restored ===')
                console.log('User:', JSON.stringify(user, null, 2))

                set({
                    initialized: true,
                    authenticated: true,
                    user: user,
                    tokens: currentTokens,
                })

                // Fetch full profile from backend (includes thumbnail etc.)
                try {
                    const response = await api({
                        method: 'GET',
                        url: '/chat/me/',
                    })
                    const backendUser = response.data
                    set({
                        user: {
                            ...user,
                            thumbnail: backendUser.thumbnail,
                        },
                    })
                    console.log('=== Profile fetched from backend ===')
                } catch (err) {
                    console.log('=== Profile fetch failed (non-critical) ===')
                    console.log('Error:', err?.message || err)
                }

                return
            } catch (error) {
                console.log('useGlobal.init: error restoring session:', error)
            }
        }
        set({ initialized: true })
    },

    //-----------------------
    // Authentication
    //-----------------------

    authenticated: false,
    user: {},
    tokens: {},

    login: async (tokens, user) => {
        await secure.set('tokens', tokens)
        console.log('=== Login — Tokens Stored ===')

        set({
            authenticated: true,
            user: user,
            tokens: tokens,
        })

        // Sync user profile with the backend
        // Sends the raw (encoded) ID token — backend verifies & decodes it
        try {
            const response = await api({
                method: 'POST',
                url: '/chat/sync/',
                data: { id_token: tokens.idToken },
            })
            console.log('=== User synced with backend ===')
            console.log('Backend user:', JSON.stringify(response.data, null, 2))
        } catch (error) {
            console.log('=== Backend sync failed (non-critical) ===')
            console.log('Error:', error?.message || error)
        }
    },

    logout: () => {
        secure.remove('tokens')
        console.log('=== Logout — Tokens Cleared ===')
        set({
            authenticated: false,
            user: {},
            tokens: {},
        })
    },

    /**
     * Update tokens in state and secure storage (used by the API interceptor
     * after a transparent token refresh).
     */
    updateTokens: (newTokens) => {
        secure.set('tokens', newTokens)
        // Also refresh the user info from the new ID token
        const idPayload = decodeJwtPayload(newTokens.idToken)
        const user = {
            username: idPayload?.['cognito:username'] || idPayload?.preferred_username || idPayload?.email || '',
            name: idPayload?.name || [idPayload?.given_name, idPayload?.family_name].filter(Boolean).join(' ') || '',
            email: idPayload?.email || '',
            sub: idPayload?.sub || '',
        }
        set({
            tokens: newTokens,
            user: user,
        })
    },

    //-----------------------
    // Websocket
    //-----------------------
    socket: null,
    socketConnect: () => {
        const { tokens } = get()

        if (!tokens?.accessToken) {
            console.log('socketConnect: No access token available')
            return
        }

        const url = `ws://${baseURL}/chat/?token=${tokens.accessToken}`
        console.log('Connecting WebSocket:', url.substring(0, 80) + '...')

        const socket = new WebSocket(url)
        socket.onopen = () => {
            console.log('socket.onopen')

            socket.send(JSON.stringify({
                source: 'friend.list'
            }))

            socket.send(JSON.stringify({
                source: 'request.list'
            }))
        }
        socket.onmessage = (event) => {
            //console.log('socket.onmessage', event.data)
            const parsed = JSON.parse(event.data)
            console.log('onmessage', parsed)
            const responses = {
                'friend.list': responseFriendList,
                'friend.new': responseFriendNew,
                'message.list': responseMessageList,
                'message.send': responseMessageSend,
                'message.type': responseMessageType,
                'request.accept': responseRequestAccept,
                'request.list': responseRequestList,
                'request.connect': responseRequestConnect,
                'search': responseSearch,
                'thumbnail': responseThumbnail
            }
            const resp = responses[parsed.source]
            if(!resp){
                console.log('parsed.source"' + parsed.source + '" not found')
                return
            }
            //call response function
            resp(set, get, parsed.data)
        }
        socket.onclose = () => {
            console.log('socket.onclose')
        }
        socket.onerror = (error) => {
            console.log('socket.onerror', error.message)
        }
        set({ socket: socket })
    },

    socketClose: () => {
        const { socket } = get()
        if (socket) {
            socket.close()
        }
        set({ socket: null })
    },

    //-----------------------
    //  Thumbnail upload
    //-----------------------
    uploadThumbnail: (file) => {
        const socket = get().socket
        socket.send(JSON.stringify({
            source: 'thumbnail',
            base64: file.base64,
            filename: file.fileName,
        }))
    },

    //-----------------------
    // Search
    //-----------------------

    searchList: null,

    searchUsers: (query) => {
        if(query){
            const socket = get().socket
            socket.send(JSON.stringify({
                source: 'search',
                query: query
            }))            
        }
        else{
            set({ searchList: null })
        }
    },

    //-----------------------
    // Friends
    //-----------------------

    friendsList : null,
    requestAccept: (username) => {
        const socket = get().socket
        socket.send(JSON.stringify({
            source: 'request.accept',
            username: username
        }))
    },

    //-----------------------
    // Messages
    //-----------------------

    messagesList: [],
    messagesNext: null,
    messagesTyping: null,
    messagesUsername: null,

    messageList: (connectionId, page=0) => {
        if(page===0){
            set({ messagesList: [] })
            set({ messagesNext: null })
            set({ messagesUsername: null })
            set({ messagesTyping: null })
        }
        else{
            set({ messagesNext: null })          
        }
        const socket = get().socket
        socket.send(JSON.stringify({
            source: 'message.list',
            connectionId: connectionId,
            page: page
        }))
    },    

    messageSend: (connectionId, message) => {
        const socket = get().socket
        socket.send(JSON.stringify({
            source: 'message.send',
            connectionId: connectionId,
            type: 'text',
            message: message
        }))
    },

    messageSendImage: (connectionId, base64, filename) => {
        const socket = get().socket
        socket.send(JSON.stringify({
            source: 'message.send',
            connectionId: connectionId,
            type: 'image',
            base64: base64,
            filename: filename,
        }))
    },

    messageSendAudio: (connectionId, base64, filename, duration) => {
        const socket = get().socket
        socket.send(JSON.stringify({
            source: 'message.send',
            connectionId: connectionId,
            type: 'audio',
            base64: base64,
            filename: filename,
            duration: duration,
        }))
    },

    messageType: (username) => {
        const socket = get().socket
        socket.send(JSON.stringify({
            source: 'message.type',
            username: username
        }))
    },

    //-----------------------
    // requests
    //-----------------------

    requestList : null,
    requestAccept: (username) => {
        const socket = get().socket
        socket.send(JSON.stringify({
            source: 'request.accept',
            username: username
        }))
    },


    requestConnect: (username) => {
            const socket = get().socket
            socket.send(JSON.stringify({
                source: 'request.connect',
                username: username
            }))

    },
}))

export default useGlobal
