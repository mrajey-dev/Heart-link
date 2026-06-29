<template>
  <div class="chat-window">
    <!-- Header -->
    <div class="chat-header">
      <button class="back-btn" @click="$router.back()">
        <i class="fas fa-arrow-left"></i>
      </button>
      <div class="user-info" @click="goToProfile">
        <img :src="imageUrl(user.profile_photo)" alt="Profile" class="chat-user-avatar" />
        <div class="user-details">
          <h3>{{ user.first_name }} {{ user.last_name }}</h3>
          <span class="online-status" v-if="user.is_online">● Online</span>
          <span class="online-status offline" v-else>○ Offline</span>
        </div>
      </div>
      <button class="menu-btn">
        <i class="fas fa-ellipsis-v"></i>
      </button>
    </div>

    <!-- Messages Area -->
    <div class="messages-area" ref="messagesArea">
      <div v-if="loading" class="loading-messages">
        <div class="spinner"></div>
        <p>Loading messages...</p>
      </div>
      <div v-else class="messages-container">
        <div 
          v-for="(message, index) in messages" 
          :key="message.id || index"
          :class="['message', message.sender_id === currentUserId ? 'sent' : 'received']"
        >
          <div class="message-bubble">
            <p>{{ message.message }}</p>
            <span class="message-time">{{ formatTime(message.created_at) }}</span>
            <span v-if="message.sender_id === currentUserId" class="message-status">
              <i class="fas fa-check" v-if="!message.is_read"></i>
              <i class="fas fa-check-double" v-else></i>
            </span>
          </div>
        </div>
        <div ref="bottomOfChat" class="chat-bottom"></div>
      </div>
    </div>

    <!-- Message Input -->
    <div class="message-input-container">
      <div class="input-wrapper">
        <button class="attach-btn">
          <i class="fas fa-paperclip"></i>
        </button>
        <input 
          type="text" 
          v-model="newMessage" 
          @keyup.enter="sendMessage"
          placeholder="Type a message..."
          class="message-input"
        />
        <button class="send-btn" @click="sendMessage" :disabled="!newMessage.trim()">
          <i class="fas fa-paper-plane"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios"

export default {
  name: "ChatWindow",
  data() {
    return {
      user: null,
      messages: [],
      newMessage: '',
      loading: true,
      currentUserId: null,
      intervalId: null
    }
  },
  async mounted() {
    const userId = this.$route.params.id
    if (!userId) {
      this.$router.back()
      return
    }
    
    await this.loadUserData()
    await this.loadUserProfile(userId)
    await this.loadMessages(userId)
    
    // Auto-refresh messages every 3 seconds
    this.intervalId = setInterval(() => {
      this.loadMessages(userId)
    }, 3000)
  },
  beforeUnmount() {
    if (this.intervalId) clearInterval(this.intervalId)
  },
  methods: {
    loadUserData() {
      const storedUser = JSON.parse(localStorage.getItem("user"))
      if (storedUser) {
        this.currentUserId = storedUser.id
      }
    },
    
    async loadUserProfile(userId) {
      try {
        const token = localStorage.getItem("token")
        const response = await axios.get(`https://companion.ajaywatpade.in/api/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        this.user = response.data
      } catch (error) {
        console.error("Error loading user profile:", error)
      }
    },
    
    async loadMessages(userId) {
      try {
        const token = localStorage.getItem("token")
        const response = await axios.get(
          `https://companion.ajaywatpade.in/api/messages/conversation/${userId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        this.messages = response.data || []
        this.loading = false
        this.scrollToBottom()
      } catch (error) {
        console.error("Error loading messages:", error)
        this.loading = false
      }
    },
    
    async sendMessage() {
      if (!this.newMessage.trim()) return
      
      try {
        const token = localStorage.getItem("token")
        const response = await axios.post(
          `https://companion.ajaywatpade.in/api/messages/send/${this.user.id}`,
          { message: this.newMessage },
          { headers: { Authorization: `Bearer ${token}` } }
        )
        
        if (response.data) {
          this.messages.push(response.data)
          this.newMessage = ''
          this.scrollToBottom()
        }
      } catch (error) {
        console.error("Error sending message:", error)
        alert("Failed to send message. Please try again.")
      }
    },
    
    goToProfile() {
      this.$router.push(`/details/${this.user.id}`)
    },
    
    scrollToBottom() {
      setTimeout(() => {
        const container = this.$refs.messagesArea
        if (container) {
          container.scrollTop = container.scrollHeight
        }
      }, 100)
    },
    
    imageUrl(path) {
      if (!path) return "https://via.placeholder.com/200?text=No+Image"
      if (path.startsWith("http")) return path
      return `https://companion.ajaywatpade.in/dating-backend/public/storage/${path}`
    },
    
    formatTime(date) {
      if (!date) return ""
      const msgDate = new Date(date)
      return msgDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  }
}
</script>

<style scoped>
.chat-window {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(145deg, #fef5f7 0%, #fff0f3 100%);
}

/* Header */
.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-btn {
  background: none;
  border: none;
  font-size: 22px;
  cursor: pointer;
  color: #ff6b8b;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s;
  width: 40px;
  height: 40px;
}

.back-btn:hover {
  background: rgba(255, 107, 139, 0.1);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  flex: 1;
  padding: 0 12px;
}

.chat-user-avatar {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #ff6b8b;
}

.user-details h3 {
  font-size: 16px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 4px 0;
}

.online-status {
  font-size: 12px;
  color: #4caf50;
}

.online-status.offline {
  color: #999;
}

.menu-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #ff6b8b;
  padding: 8px;
  border-radius: 50%;
  width: 40px;
  height: 40px;
}

.menu-btn:hover {
  background: rgba(255, 107, 139, 0.1);
}

/* Messages Area */
.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  scroll-behavior: smooth;
}

.loading-messages {
  text-align: center;
  padding: 40px;
  color: #999;
}

.spinner {
  width: 40px;
  height: 40px;
  margin: 0 auto 10px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #ff6b8b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.messages-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message {
  display: flex;
  width: 100%;
}

.message.sent {
  justify-content: flex-end;
}

.message.received {
  justify-content: flex-start;
}

.message-bubble {
  max-width: 70%;
  padding: 10px 14px;
  border-radius: 20px;
  position: relative;
  word-wrap: break-word;
}

.message.sent .message-bubble {
  background: linear-gradient(135deg, #ff6b8b, #ff8c5a);
  color: white;
  border-bottom-right-radius: 4px;
}

.message.received .message-bubble {
  background: white;
  color: #1a1a2e;
  border-bottom-left-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.message-bubble p {
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
}

.message-time {
  font-size: 10px;
  opacity: 0.7;
  margin-left: 8px;
}

.message-status {
  margin-left: 4px;
  font-size: 10px;
}

.chat-bottom {
  height: 1px;
}

/* Message Input */
.message-input-container {
  padding: 16px 20px;
  background: white;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.input-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f5f5f5;
  border-radius: 30px;
  padding: 8px 16px;
}

.attach-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #999;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s;
}

.attach-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  color: #ff6b8b;
}

.message-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 15px;
  padding: 8px 0;
}

.message-input::placeholder {
  color: #bbb;
}

.send-btn {
  background: linear-gradient(135deg, #ff6b8b, #ff8c5a);
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.send-btn:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(255, 107, 139, 0.3);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 768px) {
  .chat-header {
    padding: 12px 16px;
  }
  
  .chat-user-avatar {
    width: 40px;
    height: 40px;
  }
  
  .user-details h3 {
    font-size: 15px;
  }
  
  .message-bubble {
    max-width: 85%;
  }
  
  .messages-area {
    padding: 16px;
  }
}
</style>