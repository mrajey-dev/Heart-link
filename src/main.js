import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

import '@fortawesome/fontawesome-free/css/all.css'

import axios from '@/axios'

import { PushNotifications } from '@capacitor/push-notifications'
import { LocalNotifications } from '@capacitor/local-notifications'
import { StatusBar, Style } from '@capacitor/status-bar'

const app = createApp(App)

const pinia = createPinia()

app.use(pinia)
app.use(router)

app.mount('#app')

/* =========================================
   STATUS BAR
========================================= */

const setupStatusBar = async () => {

  try {

    await StatusBar.setStyle({
      style: Style.Light
    })

    await StatusBar.setBackgroundColor({
      color: '#000000'
    })

  } catch (err) {

    console.log('StatusBar Error:', err)

  }

}

setupStatusBar()

/* =========================================
   PUSH NOTIFICATIONS SETUP
========================================= */

const initializePushNotifications = async () => {

  try {

    // Push notification permission
    const permission = await PushNotifications.requestPermissions()

    // Local notification permission
    await LocalNotifications.requestPermissions()

    if (permission.receive !== 'granted') {

      console.log('Notification permission denied')

      return

    }

    // Register with Firebase
    await PushNotifications.register()

    console.log('Push notification registered')

  } catch (error) {

    console.log('Push Init Error:', error)

  }

}

/* =========================================
   FCM TOKEN RECEIVED
========================================= */

PushNotifications.addListener(
  'registration',
  async (token) => {

    console.log('FCM Token:', token.value)

    try {

      // Save FCM token to Laravel backend
      await axios.post(
        '/api/save-fcm-token',
        {
          token: token.value
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
            Accept: 'application/json',
            'Content-Type': 'application/json'
          }
        }
      )

      console.log('FCM token saved successfully')

    } catch (error) {

      console.log('Token save error:', error)

    }

  }
)

/* =========================================
   REGISTRATION ERROR
========================================= */

PushNotifications.addListener(
  'registrationError',
  (error) => {

    console.log('Registration Error:', error)

  }
)

/* =========================================
   NOTIFICATION RECEIVED
========================================= */

PushNotifications.addListener(
  'pushNotificationReceived',
  async (notification) => {

    console.log('Push received:', notification)

    const data = notification.data || {}

    // Show notification manually when app OPEN
    await LocalNotifications.schedule({
      notifications: [
        {
          id: Date.now(),

          title: notification.title || 'HeartLink',

          body: notification.body || '',

          schedule: {
            at: new Date(Date.now() + 100)
          },

          sound: 'default',

          smallIcon: 'ic_notification',

          iconColor: '#E91E63',

          extra: data
        }
      ]
    })

  }
)

/* =========================================
   PUSH NOTIFICATION CLICKED
========================================= */

PushNotifications.addListener(
  'pushNotificationActionPerformed',
  (notification) => {

    console.log('Push notification clicked:', notification)

    const data = notification.notification.data || {}

    console.log('Push Data:', data)

    // CHAT NOTIFICATION - Direct to chat popup
    if (data.type === 'chat' && data.user_id) {
      // Navigate directly to chat popup page
      router.push(`/chatpopup/${data.user_id}`)
      return
    }

    // CONNECT REQUEST NOTIFICATION
    if (data.type === 'connect' && data.user_id) {
      router.push(`/details/${data.user_id}`)
      return
    }

    // MATCH NOTIFICATION
    if (data.type === 'match') {
      router.push('/matches')
      return
    }

    // Default fallback
    if (data.user_id) {
      router.push(`/details/${data.user_id}`)
    }

  }
)

/* =========================================
   LOCAL NOTIFICATION CLICKED
========================================= */

LocalNotifications.addListener(
  'localNotificationActionPerformed',
  (notification) => {

    console.log('Local notification clicked:', notification)

    const data = notification.notification.extra || {}

    console.log('Local Notification Data:', data)

    // CHAT NOTIFICATION - Direct to chat popup
    if (data.type === 'chat' && data.user_id) {
      // Navigate directly to chat popup page
      router.push(`/chatpopup/${data.user_id}`)
      return
    }

    // CONNECT REQUEST NOTIFICATION
    if (data.type === 'connect' && data.user_id) {
      router.push(`/details/${data.user_id}`)
      return
    }

    // MATCH NOTIFICATION
    if (data.type === 'match') {
      router.push('/matches')
      return
    }

    // Default fallback
    if (data.user_id) {
      router.push(`/details/${data.user_id}`)
    }

  }
)

/* =========================================
   START PUSH SETUP
========================================= */

initializePushNotifications()