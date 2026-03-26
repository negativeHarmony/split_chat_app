let EncryptedStorage
try{
    EncryptedStorage = require('react-native-encrypted-storage')
}catch(e){
    EncryptedStorage = null
}

import * as SecureStore from 'expo-secure-store'

const encryptedAvailable = !!EncryptedStorage

async function set(key, object){
    try{
        const value = typeof object == 'string' ? object: JSON.stringify(object)
        if (encryptedAvailable){
            await EncryptedStorage.setItem(key, value)
            return
        }
        await SecureStore.setItemAsync(key, value)
    }catch(error){
        console.log('secure.set:', error)
    }
}

async function get(key, object){
    try{
        if(encryptedAvailable){
        const data = await EncryptedStorage.getItem(key)
        if(data !== undefined){
            return JSON.parse(data)
        }
        }
        const data = await SecureStore.getItemAsync(key)
        if(data !== undefined){
            return JSON.parse(data)
        }
}catch(error){
    console.log('secure.get:', error)
}
}

async function remove(key){
    try{
        if(encryptedAvailable){
            await EncryptedStorage.removeItem(key)
            return
        }
        await SecureStore.deleteItemAsync(key)
    }catch(error){
        console.log('secure.remove:', error)
    }
}

async function wipe(){
    try{
        if(encryptedAvailable){
            await EncryptedStorage.clear()
            return
        }
        console.log('secure.wipe: not supported by expo-secure-store; remove keys individually')
    }catch(error){
        console.log('secure.wipe', error)
    }
}

export default {set, get, remove, wipe}