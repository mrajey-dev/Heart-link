<template>
  <div class="chat-list-page">
    <!-- Header -->
    <div class="chat-header">
      <button class="back-btn" @click="$router.back()">
        <i class="fas fa-arrow-left"></i>
      </button>
      <h2>Chats</h2>
      <button class="new-chat-btn" @click="showNewChat = true">
        <i class="fas fa-plus"></i>
      </button>
    </div>

    <!-- Search Bar -->
    <div class="search-container">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input 
          type="text" 
          v-model="searchQuery" 
          placeholder="Search chats..."
        />
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-container">
      <div v-for="i in 5" :key="i" class="skeleton-item">
        <div class="skeleton-avatar"></div>
        <div class="skeleton-info">
          <div class="skeleton-line"></div>
          <div class="skeleton-line short"></div>
        </div>
      </div>
    </div>

    <!-- Chat List -->
    <div v-else-if="filteredChats.length > 0" class="chat-list">
      <div 
        v-for="chat in filteredChats" 
        :key="chat.id"
        class="chat-item"
        @click="openChat(chat)"
      >
        <div class="chat-avatar">
          <img :src="imageUrl(chat.profile_photo)" :alt="chat.first_name" />
          <span v-if="chat.is_online" class="online-indicator"></span>
        </div>
        
        <div class="chat-info">
          <div class="chat-header-info">
            <h3>{{ chat.first_name }} {{ chat.last_name }}</h3>
            <span class="chat-time" v-if="chat.last_message_time">
              {{ formatTime(chat.last_message_time) }}
            </span>
          </div>
          
          <div class="chat-preview">
            <p class="last-message" :class="{ unread: getUnreadCount(chat.id) > 0 }">
              <span v-if="chat.last_message_sender === 'me'" class="message-status">
                <i class="fas fa-check-double"></i>
              </span>
              {{ chat.last_message || 'Start a conversation...' }}
            </p>
            <span v-if="getUnreadCount(chat.id) > 0" class="unread-badge">
              {{ getUnreadCount(chat.id) > 99 ? '99+' : getUnreadCount(chat.id) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <div class="empty-icon">💬</div>
      <h3>No messages yet</h3>
      <p>Start swiping to match with someone and begin chatting!</p>
      <button class="find-matches-btn" @click="$router.push('/home')">
        Find Matches →
      </button>
    </div>

    <!-- New Chat Modal -->
    <div v-if="showNewChat" class="modal-overlay" @click="showNewChat = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>New Chat</h3>
          <button class="close-modal" @click="showNewChat = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-search">
          <i class="fas fa-search"></i>
          <input 
            type="text" 
            v-model="newChatSearch" 
            placeholder="Search matches..."
          />
        </div>
        
        <div class="matches-list">
          <div 
            v-for="match in filteredMatches" 
            :key="match.id"
            class="match-item"
            @click="openChat(match)"
          >
            <img :src="imageUrl(match.profile_photo)" :alt="match.first_name" />
            <div class="match-info">
              <h4>{{ match.first_name }} {{ match.last_name }}</h4>
              <p>{{ match.last_message || 'Tap to start chatting' }}</p>
            </div>
          </div>
          
          <div v-if="filteredMatches.length === 0" class="no-matches">
            <p>No matches available</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Navigation -->
    <BottomNav 
      :activeNav="'chats'" 
      :userGender="userGender"
      :userProfilePhoto="userProfilePhoto"
    />
  </div>
</template>

<script>
import axios from "axios"
import BottomNav from "@/components/BottomNav.vue"

export default {
  name: "ChatList",
  components: {
    BottomNav
  },
  data() {
    return {
      chats: [],
      allMatches: [],
      searchQuery: '',
      newChatSearch: '',
      showNewChat: false,
      loading: true,
      unreadCounts: {},
      userGender: null,
      userProfilePhoto: "",
      currentUserId: null,
      currentUser: null,
      intervalId: null,
      isDataLoading: false // Prevent multiple simultaneous loads
    }
  },
  computed: {
    filteredChats() {
      if (!this.searchQuery) return this.chats
      const query = this.searchQuery.toLowerCase()
      return this.chats.filter(chat => 
        `${chat.first_name} ${chat.last_name}`.toLowerCase().includes(query)
      )
    },
    filteredMatches() {
      if (!this.newChatSearch) return this.allMatches
      const query = this.newChatSearch.toLowerCase()
      return this.allMatches.filter(match => 
        `${match.first_name} ${match.last_name}`.toLowerCase().includes(query)
      )
    }
  },
  async mounted() {
    await this.loadUserData()
    await this.loadChats()
    await this.fetchUnreadCounts()
    
    // Increase interval to 5 seconds for more responsive updates
    this.intervalId = setInterval(() => {
      if (!this.isDataLoading && !this.showNewChat) {
        this.refreshChats()
      }
    }, 5000) // Changed to 5 seconds
  },
  beforeUnmount() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  },
  methods: {
    loadUserData() {
      const storedUser = JSON.parse(localStorage.getItem("user"))
      if (storedUser) {
        this.userGender = storedUser.gender || null
        this.currentUserId = storedUser.id
        this.currentUser = storedUser
        this.userProfilePhoto = storedUser.profile_photo
          ? `https://companion.ajaywatpade.in/dating-backend/public/storage/${storedUser.profile_photo}`
          : "https://randomuser.me/api/portraits/women/68.jpg"
      } else {
        this.$router.push('/login')
      }
    },

    async refreshChats() {
      if (this.isDataLoading) return
      this.isDataLoading = true
      try {
        await this.loadChats()
        await this.fetchUnreadCounts()
      } catch (error) {
        console.error("Refresh error:", error)
      } finally {
        this.isDataLoading = false
      }
    },

    async loadChats() {
      if (!this.currentUserId) return
      
      try {
        const token = localStorage.getItem("token")
        if (!token) return

        const userRes = await axios.get("https://companion.ajaywatpade.in/api/me", {
          headers: { Authorization: `Bearer ${token}` }
        })
        const userGender = userRes.data.gender

        const res = await axios.get("https://companion.ajaywatpade.in/api/my-matches", {
          headers: { Authorization: `Bearer ${token}` }
        })

        let matches = res.data || []
        
        if (userGender === "male") {
          matches = matches.filter(match => match.gender === "female")
        } else if (userGender === "female") {
          matches = matches.filter(match => match.gender === "male")
        }
        
        this.allMatches = [...matches]
        
        const chatsWithMessages = []
        
        for (const match of matches) {
          try {
            const messagesRes = await axios.get(
              `https://companion.ajaywatpade.in/api/messages/conversation/${match.id}`,
              { headers: { Authorization: `Bearer ${token}` } }
            )
            
            const messages = messagesRes.data || []
            
            if (messages.length > 0) {
              const lastMessage = messages[messages.length - 1]
              match.last_message = lastMessage.message
              match.last_message_time = lastMessage.created_at
              match.last_message_sender = lastMessage.sender_id === this.currentUserId ? 'me' : 'them'
            } else {
              match.last_message = null
              match.last_message_time = null
              match.last_message_sender = null
            }
            
            chatsWithMessages.push(match)
          } catch (err) {
            console.error(`Error loading messages for match ${match.id}:`, err)
            // Still add the match even if messages fail to load
            match.last_message = null
            match.last_message_time = null
            match.last_message_sender = null
            chatsWithMessages.push(match)
          }
        }
        
        // ENHANCED SORTING: Always show latest chat first
        this.chats = chatsWithMessages.sort((a, b) => {
          // Convert to Date objects or use 0 if null
          const timeA = a.last_message_time ? new Date(a.last_message_time).getTime() : 0
          const timeB = b.last_message_time ? new Date(b.last_message_time).getTime() : 0
          
          // Sort by time (latest first)
          if (timeA !== timeB) {
            return timeB - timeA
          }
          
          // If times are equal, sort by ID (newer ID first)
          return b.id - a.id
        })
        
        console.log(`✅ Sorted ${this.chats.length} chats by latest message`)
        
      } catch (error) {
        console.error("Error loading chats:", error)
        this.chats = []
      } finally {
        this.loading = false
      }
    },
    
    async fetchUnreadCounts() {
      try {
        const token = localStorage.getItem("token")
        if (!token) return
        
        const res = await axios.get(
          "https://companion.ajaywatpade.in/api/messages/unread-counts",
          { headers: { Authorization: `Bearer ${token}` } }
        )
        this.unreadCounts = res.data || {}
      } catch (err) {
        console.error("Error fetching unread counts:", err)
        this.unreadCounts = {}
      }
    },
    
    getUnreadCount(userId) {
      return this.unreadCounts[userId] || 0
    },
    
    // MODIFIED: Directly open chat popup instead of details page
    openChat(user) {
      this.showNewChat = false
      // Navigate directly to chat popup page
      this.$router.push(`/chatpopup/${user.id}`)
    },
    
    imageUrl(path) { 
      if (!path) return "https://via.placeholder.com/200?text=No+Image"
      if (path.startsWith("http")) return path
      return `https://companion.ajaywatpade.in/dating-backend/public/storage/${path}`
    },
    
    formatTime(date) {
      if (!date) return ""
      const now = new Date()
      const msgDate = new Date(date)
      const diffMs = now - msgDate
      const diffMins = Math.floor(diffMs / 60000)
      const diffHours = Math.floor(diffMs / 3600000)
      const diffDays = Math.floor(diffMs / 86400000)
      
      if (diffMins < 1) return 'Just now'
      if (diffMins < 60) return `${diffMins}m`
      if (diffHours < 24) return `${diffHours}h`
      if (diffDays === 1) return 'Yesterday'
      if (diffDays < 7) return `${diffDays}d`
      
      return msgDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }
  }
}
</script>

<style scoped>
/* Keep all your existing styles exactly as they are */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.chat-list-page {
  min-height: 100vh;
  background: linear-gradient(145deg, #fef5f7 0%, #fff0f3 100%);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  padding-bottom: 80px;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 20px 12px;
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

.chat-header h2 {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
}

.new-chat-btn {
  background: linear-gradient(135deg, #ff6b8b, #ff8c5a);
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 18px;
  display: none;
}

.new-chat-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(255, 107, 139, 0.3);
}

.search-container {
  padding: 12px 16px;
  background: white;
}

.search-box {
  background: #f5f5f5;
  border-radius: 30px;
  padding: 12px 18px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-box:focus-within {
  background: white;
  box-shadow: 0 0 0 2px #ff6b8b20;
}

.search-box i {
  color: #999;
}

.search-box input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 15px;
}

.chat-list {
  padding: 8px 16px;
}

.chat-item {
  display: flex;
  gap: 14px;
  padding: 14px;
  background: white;
  border-radius: 20px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.chat-item:hover {
  transform: translateX(4px);
  background: #fff5f7;
}

.chat-avatar {
  position: relative;
  flex-shrink: 0;
}

.chat-avatar img {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #ff6b8b;
}

.online-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 14px;
  height: 14px;
  background: #4caf50;
  border-radius: 50%;
  border: 2px solid white;
  animation: pulse-green 1.5s infinite;
}

@keyframes pulse-green {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.chat-info {
  flex: 1;
  min-width: 0;
}

.chat-header-info {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 6px;
}

.chat-header-info h3 {
  font-size: 16px;
  font-weight: 700;
  color: #1a1a2e;
}

.chat-time {
  font-size: 11px;
  color: #999;
}

.chat-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.last-message {
  font-size: 13px;
  color: #888;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
}

.last-message.unread {
  color: #1a1a2e;
  font-weight: 500;
}

.message-status i {
  font-size: 12px;
  color: #bbb;
}

.unread-badge {
  background: #ff6b8b;
  color: white;
  font-size: 11px;
  font-weight: bold;
  padding: 3px 8px;
  border-radius: 30px;
  min-width: 22px;
  text-align: center;
}

.loading-container {
  padding: 16px;
}

.skeleton-item {
  display: flex;
  gap: 14px;
  padding: 14px;
  background: white;
  border-radius: 20px;
  margin-bottom: 10px;
}

.skeleton-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}

.skeleton-info {
  flex: 1;
}

.skeleton-line {
  height: 14px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  border-radius: 10px;
  margin-bottom: 10px;
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}

.skeleton-line.short {
  width: 60%;
}

@keyframes skeleton-pulse {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 72px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-state h3 {
  font-size: 22px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 10px;
}

.empty-state p {
  color: #888;
  margin-bottom: 28px;
}

.find-matches-btn {
  background: linear-gradient(135deg, #ff6b8b, #ff8c5a);
  border: none;
  padding: 12px 32px;
  border-radius: 40px;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 28px;
  width: 100%;
  max-width: 500px;
  max-height: 80vh;
  overflow: hidden;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(50px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
}

.close-modal {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
  padding: 8px;
  border-radius: 50%;
}

.modal-search {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.modal-search input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 15px;
}

.matches-list {
  max-height: 60vh;
  overflow-y: auto;
}

.match-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 20px;
  cursor: pointer;
}

.match-item:hover {
  background: #fef5f7;
}

.match-item img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.match-info h4 {
  font-size: 15px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 4px;
}

.match-info p {
  font-size: 12px;
  color: #999;
}

.no-matches {
  text-align: center;
  padding: 40px;
  color: #999;
}

@media (max-width: 768px) {
  .chat-header {
    padding: 16px;
    display: none;
  }
  
  .chat-header h2 {
    font-size: 20px;
  }
  
  .chat-avatar img {
    width: 48px;
    height: 48px;
  }
}
</style>