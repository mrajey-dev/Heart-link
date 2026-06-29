<template>
  <div class="chat-popup-page">
    <div v-if="error" class="error-container">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ff4d6d" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <h3>{{ errorMessage }}</h3>
      <button @click="goBack" class="back-btn">Go Back</button>
    </div>
    <ChatPopup 
      v-else-if="person && canChat"
      :key="person.id"
      :person="person" 
      :showChat="true" 
      :userId="loggedInUserId" 
      :canChat="canChat" 
      @close="closeChatPopup" 
      @openProfile="handleOpenProfile"
    />
    <!-- No loader - chat will appear instantly when ready -->
  </div>
</template>

<script>
import axios from "axios"
import ChatPopup from '@/components/ChatPopup.vue'

export default {
  name: "ChatPopupPage",
  components: { ChatPopup },
  
  data() {
    return {
      person: null,
      error: false,
      errorMessage: "",
      loggedInUserId: 0,
      matchStatus: null,
      canChat: false
    }
  },
  
  async mounted() {
    this.loggedInUserId = Number(localStorage.getItem("user_id")) || 0
    const userId = this.$route.params.id
    
    if (!userId) {
      this.showError("Invalid user")
      return
    }
    
    await this.fetchUserAndCheckMatch(userId)
  },
  
  methods: {
    async fetchUserAndCheckMatch(userId) {
      try {
        // Fetch user details
        const userRes = await axios.get(
          `https://companion.ajaywatpade.in/api/users/${userId}`,
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        )
        
        if (!userRes.data.success || !userRes.data.user) {
          this.showError("User not found")
          return
        }
        
        const user = userRes.data.user
        
        // Ensure all required fields are present with proper defaults
        this.person = {
          id: user.id,
          first_name: user.first_name || 'User',
          profile_photo: user.profile_photo ? `https://companion.ajaywatpade.in/${user.profile_photo}` : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
          photo_gallery: Array.isArray(user.photo_gallery) && user.photo_gallery.length 
            ? user.photo_gallery.map(img => `https://companion.ajaywatpade.in/${img}`)
            : ['https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400'],
          verified_badge: user.verified_badge || 0,
          last_active_at: user.last_active_at || new Date().toISOString(),
          status: user.status || 'Active',
          city: user.city || 'Unknown',
          dob: user.dob || null,
          habits: user.habits || [],
          followers_count: user.followers_count || 0,
          following_count: user.following_count || 0,
          subtitle: user.subtitle || 'Looking for connections'
        }
        
        // Check match status
        const matchRes = await axios.post(
          "https://companion.ajaywatpade.in/api/match-status",
          { user_id: userId },
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        )
        
        this.matchStatus = matchRes.data.status === 'accepted' ? 'matched' : (matchRes.data.status ?? null)
        this.canChat = this.matchStatus === 'matched'
        
        if (!this.canChat) {
          this.showError(`You need to be connected with ${this.person.first_name} to chat`)
          return
        }
        
        // Chat will appear immediately when person is set
        // No loading state to remove
        
      } catch (error) {
        console.error("Error fetching user:", error)
        this.showError("Failed to load chat. Please try again.")
      }
    },
    
    showError(message) {
      this.error = true
      this.errorMessage = message
    },
    
    closeChatPopup() {
      this.$router.back()
    },
    
    goBack() {
      this.$router.back()
    },
    
    handleOpenProfile(user) {
      // If user clicks on profile from chat, navigate to details page
      this.$router.push(`/details/${user.id}`)
    }
  }
}
</script>

<style scoped>
.chat-popup-page {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  /* background: #000; */
  z-index: 1000;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
  padding: 20px;
}

.error-container svg {
  margin-bottom: 20px;
}

.error-container h3 {
  margin-bottom: 20px;
  font-size: 18px;
  font-weight: 500;
}

.back-btn {
  background: white;
  color: #764ba2;
  border: none;
  padding: 12px 24px;
  border-radius: 30px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.back-btn:hover {
  transform: scale(1.05);
}
</style>