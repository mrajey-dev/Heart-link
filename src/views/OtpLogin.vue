<template>

  <div class="container">

    <h2>OTP Login</h2>

    <input
      v-model="phone"
      placeholder="Enter Mobile Number"
    />

    <div id="recaptcha-container"></div>

    <button @click="sendOtp">
      Send OTP
    </button>

    <div v-if="showOtp">

      <input
        v-model="otp"
        placeholder="Enter OTP"
      />

      <button @click="verifyOtp">
        Verify OTP
      </button>

    </div>

  </div>

</template>

<script setup>

import { ref, onMounted } from 'vue'

import {
  RecaptchaVerifier,
  signInWithPhoneNumber
} from "firebase/auth";

import { auth } from '@/firebase'

const phone = ref('')
const otp = ref('')
const showOtp = ref(false)

let confirmationResult = null

onMounted(() => {

  window.recaptchaVerifier =
    new RecaptchaVerifier(
      auth,
      'recaptcha-container',
      {
        size: 'normal'
      }
    )

})

const sendOtp = async () => {

  try {

    const appVerifier =
      window.recaptchaVerifier

    confirmationResult =
      await signInWithPhoneNumber(
        auth,
        '+91' + phone.value,
        appVerifier
      )

    showOtp.value = true

    alert('OTP Sent')

  } catch (error) {

    console.log(error)

    alert(error.message)

  }

}

const verifyOtp = async () => {

  try {

    const result =
      await confirmationResult.confirm(
        otp.value
      )

    console.log(result.user)

    alert('Mobile Verified')

  } catch (error) {

    alert('Invalid OTP')

  }

}

</script>

<style>

.container{
  width:300px;
  margin:auto;
  padding:20px;
}

input{
  width:100%;
  padding:10px;
  margin-bottom:10px;
}

button{
  width:100%;
  padding:10px;
}

</style>