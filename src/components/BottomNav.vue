<template>
  <div class="bottom-nav">
    <div 
      class="nav-item" 
      :class="{ active: activeNav === 'home' }" 
      @click="navigateTo('/')"
    >
      <div class="icon-wrapper">
        <i class="fas fa-compass"></i>
      </div>
      <span class="nav-label">Discover</span>
    </div>
    
    <!-- Message Icon instead of Search -->
    <div 
      class="nav-item" 
      :class="{ active: activeNav === 'chats' }" 
      @click="navigateTo('/chats')"
    >
      <div class="icon-wrapper">
        <i class="fas fa-comment-dots"></i>
        <span v-if="totalUnreadCount > 0" class="notification-badge">
          {{ totalUnreadCount > 99 ? '99+' : totalUnreadCount }}
        </span>
      </div>
      <span class="nav-label">Messages</span>
    </div>
    
    <div 
      v-if="showPlansIcon" 
      class="nav-item center-btn" 
      @click="navigateTo('/myplans')"
    >
      <div class="icon-wrapper center-icon">
        <i class="fas fa-crown"></i>
      </div>
      <span class="nav-label center-label">Premium</span>
    </div>
    
    <div 
      class="nav-item notification-wrapper" 
      @click="navigateTo('/mymatches')"
    >
      <div class="icon-wrapper">
        <i
          class="fas fa-heart"
          :style="{
            color: activeNav === 'matches' ? '#ff2d55' : '#888'
          }"
        ></i>
        <!-- Notification Badge for matches -->
        <span
          v-if="matchesUnreadCount > 0"
          class="notification-badge"
        >
          {{ matchesUnreadCount > 99 ? '99+' : matchesUnreadCount }}
        </span>
      </div>
      <span class="nav-label">Matches</span>
    </div>
    
    <div 
      class="nav-item" 
      @click="navigateTo('/profile')"
    >
      <div class="icon-wrapper avatar-wrapper">
        <img :src="userProfilePhoto" class="nav-avatar" />
      </div>
      <span class="nav-label">Profile</span>
    </div>
  </div>
</template>

<script>
import axios from '@/axios'

export default {
  name: "BottomNav",
  props: {
    activeNav: {
      type: String,
      default: "home"
    },
    userGender: {
      type: String,
      default: null
    },
    userProfilePhoto: {
      type: String,
      default: "https://randomuser.me/api/portraits/women/68.jpg"
    }
  },
  data() {
    return {
      totalUnreadCount: 0,
      matchesUnreadCount: 0,
      currentUserId: null
    }
  },
  computed: {
    showPlansIcon() {
      const gender = (this.userGender || "").trim().toLowerCase()
      return gender !== "female"
    }
  },
  async mounted() {
    await this.getCurrentUser()
    this.fetchUnreadCounts()
    
    this.interval = setInterval(() => {
      this.fetchUnreadCounts()
    }, 5000)
  },
  beforeUnmount() {
    if (this.interval) clearInterval(this.interval)
  },
  methods: {
    async getCurrentUser() {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get('https://companion.ajaywatpade.in/api/me', {
          headers: { Authorization: `Bearer ${token}` }
        })
        this.currentUserId = response.data.id
      } catch (error) {
        console.error('Error getting current user:', error)
      }
    },
    
    async fetchUnreadCounts() {
      try {
        const token = localStorage.getItem('token')
        
        const response = await axios.get('/messages/unread-counts', {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000
        })
        
        let total = 0
        let matches = 0
        if (response.data && typeof response.data === 'object') {
          for (const key in response.data) {
            const count = Number(response.data[key]) || 0
            total += count
            // If this is a match notification (you can customize this logic)
            if (key.includes('match')) {
              matches += count
            }
          }
        }
        
        this.totalUnreadCount = total
        this.matchesUnreadCount = matches
        console.log('Total Unread Messages:', total)
        
      } catch (error) {
        if (error.response && error.response.status === 404) {
          console.log('Unread counts endpoint not available')
        } else {
          console.log('Unread count error:', error.message)
        }
        this.totalUnreadCount = 0
        this.matchesUnreadCount = 0
      }
    },
    
    navigateTo(route) {
      if (this.$route.path !== route) {
        this.$router.push(route)
      }
    }
  }
}
</script>

<style scoped>
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(20px);
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 8px 16px 12px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  z-index: 100;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.03);
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  padding: 4px 8px;
  border-radius: 30px;
}

.nav-item:active {
  transform: scale(0.95);
}

.icon-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.nav-item i {
  font-size: 20px;
  color: #888;
  transition: all 0.2s ease;
}

.nav-item.active .icon-wrapper {
  background: rgba(255, 95, 143, 0.1);
}

.nav-item.active i {
  color: #FF5F8F;
  transform: scale(1.05);
}

.nav-label {
  font-size: 11px;
  font-weight: 500;
  color: #888;
  transition: all 0.2s ease;
  letter-spacing: 0.3px;
}

.nav-item.active .nav-label {
  color: #FF5F8F;
  font-weight: 600;
}

/* Center Button - Premium */
.center-btn {
  /* background: linear-gradient(135deg, #FF5F8F 0%, #FF8A5F 100%); */
  margin-top: -16px;
  padding: 0;
  /* box-shadow: 0 6px 16px rgba(255, 95, 143, 0.35); */
  /* border: 2px solid white; */
}

.center-btn .icon-wrapper {
  width: 52px;
  height: 52px;
  background: transparent;
}

.center-btn i {
  font-size: 24px;
  color: #FFC107 !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.center-btn .center-label {
  color: #FF5F8F;
  font-weight: 700;
  font-size: 10px;
  margin-top: 2px;
  background: linear-gradient(135deg, #FF5F8F, #FF8A5F);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.center-btn.active {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(255, 95, 143, 0.45);
}

/* Avatar Styles */
.avatar-wrapper {
  width: 40px;
  height: 40px;
  padding: 0;
}

.nav-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid transparent;
  transition: all 0.2s ease;
}

.nav-item.active .nav-avatar {
  border-color: #FF5F8F;
  transform: scale(1.02);
}

/* Notification Badge */
.notification-wrapper {
  position: relative;
}

.notification-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: linear-gradient(135deg, #ff2d55, #ff4757);
  color: white;
  min-width: 18px;
  height: 18px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  padding: 0 5px;
  z-index: 10;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  border: 1.5px solid white;
  letter-spacing: 0px;
}

/* Active state adjustments */
.nav-item.active .notification-badge {
  transform: scale(1.05);
}

/* Responsive adjustments */
@media (max-width: 480px) {
  .bottom-nav {
    padding: 6px 12px 10px;
  }
  
  .icon-wrapper {
    width: 36px;
    height: 36px;
  }
  
  .nav-item i {
    font-size: 18px;
  }
  
  .nav-label {
    font-size: 10px;
  }
  
  .center-btn .icon-wrapper {
    width: 48px;
    height: 48px;
  }
  
  .center-btn i {
    font-size: 22px;
  }
  
  .nav-avatar {
    width: 32px;
    height: 32px;
  }
  
  .avatar-wrapper {
    width: 36px;
    height: 36px;
  }
}

/* Hover effect for desktop */
@media (hover: hover) {
  .nav-item:hover:not(.center-btn) .icon-wrapper {
    background: rgba(255, 95, 143, 0.05);
  }
  
  .nav-item:hover:not(.center-btn) i {
    color: #FF5F8F;
  }
  
  .nav-item:hover .nav-label {
    color: #FF5F8F;
  }
}
</style>