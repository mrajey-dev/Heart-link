<template>
  <div class="matches-page">
    <!-- Animated Background -->
    <div class="bg-decoration">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
    </div>

    <!-- Tab Navigation with smooth transitions -->
    <div class="tab-container">
      <div class="tabs">
        <button 
          :class="['tab', { active: tab === 'matches' }]" 
          @click="switchTab('matches')"
        >
          <span class="tab-icon">💕</span>
          <span>Matches</span>
          <transition name="badge-pop" mode="out-in">
            <span v-if="matches.length" :key="'matches-count'" class="tab-count">{{ matches.length }}</span>
          </transition>
        </button>
        <button 
          :class="['tab', { active: tab === 'incoming' }]" 
          @click="switchTab('incoming')"
        >
          <span class="tab-icon">💌</span>
          <span>Invitations</span>
          <transition name="badge-pop" mode="out-in">
            <span v-if="incomingInviteCount > 0" :key="'invite-count'" class="tab-count incoming-count">{{ incomingInviteCount }}</span>
          </transition>
        </button>
        <button 
          :class="['tab', { active: tab === 'sent' }]" 
          @click="switchTab('sent')"
        >
          <span class="tab-icon">📨</span>
          <span>Sent</span>
        </button>
        <button 
          :class="['tab', { active: tab === 'planned' }]" 
          @click="switchTab('planned')"
        >
          <span class="tab-icon">💖</span>
          <span>Planned</span>
          <transition name="badge-pop" mode="out-in">
            <span v-if="plannedDates.length" :key="'planned-count'" class="tab-count">{{ plannedDates.length }}</span>
          </transition>
        </button>
      </div>
    </div>

    <!-- Content Area with smooth transitions -->
    <div class="content-area">
      <transition name="fade-slide" mode="out-in">
        <div :key="tab" class="tab-content-wrapper">
          <!-- Matches Tab -->
          <div v-if="tab === 'matches'" class="tab-content">
            <div v-if="loading.matches" class="loading-grid">
              <div v-for="i in 3" :key="i" class="skeleton-card">
                <div class="skeleton-avatar"></div>
                <div class="skeleton-info">
                  <div class="skeleton-line w-60"></div>
                  <div class="skeleton-line w-40"></div>
                  <div class="skeleton-line w-80"></div>
                </div>
              </div>
            </div>
            <div v-else-if="matches.length" class="matches-grid">
              <transition-group name="card-stagger" tag="div" class="matches-grid-inner" :class="{ 'grid-loaded': matchesLoaded }">
                <div v-for="(match, index) in matches" :key="match.id" class="match-card" :style="{ transitionDelay: `${index * 30}ms` }">
                  <div class="card-avatar" @click="goToProfile(match)">
                    <img :src="imageUrl(match.profile_photo)" alt="Avatar" loading="lazy" />
                    <div class="online-indicator" v-if="match.is_online"></div>
                  </div>
                  <div class="card-info">
                    <div class="info-header">
                      <h3 @click="goToProfile(match)">{{ match.first_name }} {{ match.last_name }}</h3>
                      <div class="match-badge">✨ Match</div>
                    </div>
                    <p class="match-time">Matched {{ formatRelativeDate(match.created_at) }}</p>
                    <button class="action-btn date-action-btn" @click="planDate(match)">
                      <span>📅</span> Plan a Date
                    </button>
                  </div>
                </div>
              </transition-group>
            </div>
            <div v-else class="empty-state">
              <div class="empty-icon">💔</div>
              <h3>No Matches Yet</h3>
              <p>Keep swiping to find your perfect match!</p>
              <button class="explore-btn" @click="$router.push('/home')">Discover People →</button>
            </div>
          </div>

          <!-- Incoming Invitations Tab -->
          <div v-if="tab === 'incoming'" class="tab-content">
            <div v-if="loading.incoming" class="loading-grid">
              <div v-for="i in 2" :key="i" class="skeleton-card horizontal">
                <div class="skeleton-image"></div>
                <div class="skeleton-info">
                  <div class="skeleton-line w-70"></div>
                  <div class="skeleton-line w-50"></div>
                  <div class="skeleton-line w-90"></div>
                </div>
              </div>
            </div>
            <div v-else-if="incomingInvitations.length" class="invitations-grid">
              <transition-group name="card-stagger" tag="div" class="invitations-grid-inner">
                <div v-for="(invite, index) in incomingInvitations" :key="invite.id" class="invite-card" :style="{ transitionDelay: `${index * 40}ms` }">
                  <div class="invite-image">
                    <img :src="imageUrl(invite.place_image)" alt="Venue" loading="lazy" />
                    <div class="invite-type">{{ invite.place_type }}</div>
                  </div>
                  <div class="invite-details">
                    <h4>{{ invite.place_title }}</h4>
                    <p class="invite-location">📍 {{ invite.place_location }}</p>
                    <p class="invite-from">👤 From: <strong>{{ invite.planner_name }}</strong></p>
                    <p class="invite-datetime">📅 {{ formatDate(invite.schedule_date) }} • ⏰ {{ invite.schedule_time }}</p>
                    <p v-if="invite.note" class="invite-note">💬 "{{ invite.note }}"</p>
                    <div class="invite-buttons">
                      <button class="accept-btn" @click="acceptInvite(invite.id)">
                        <span>✓</span> Accept
                      </button>
                      <button class="decline-btn" @click="declineInvite(invite.id)">
                        <span>✗</span> Decline
                      </button>
                    </div>
                  </div>
                </div>
              </transition-group>
            </div>
            <div v-else class="empty-state">
              <div class="empty-icon">📭</div>
              <h3>No Invitations</h3>
              <p>You haven't received any date invitations yet.</p>
            </div>
          </div>

          <!-- Sent Invitations Tab -->
          <div v-if="tab === 'sent'" class="tab-content">
            <div v-if="loading.sent" class="loading-grid">
              <div v-for="i in 2" :key="i" class="skeleton-card horizontal">
                <div class="skeleton-image"></div>
                <div class="skeleton-info">
                  <div class="skeleton-line w-70"></div>
                  <div class="skeleton-line w-50"></div>
                </div>
              </div>
            </div>
            <div v-else-if="sentInvitations.length" class="invitations-grid">
              <transition-group name="card-stagger" tag="div" class="invitations-grid-inner">
                <div v-for="(invite, index) in sentInvitations" :key="invite.id" class="invite-card sent-card" :style="{ transitionDelay: `${index * 40}ms` }">
                  <div class="invite-image">
                    <img :src="imageUrl(invite.place_image)" alt="Venue" loading="lazy" />
                    <div class="invite-type">{{ invite.place_type }}</div>
                  </div>
                  <div class="invite-details">
                    <h4>{{ invite.place_title }}</h4>
                    <p class="invite-location">📍 {{ invite.place_location }}</p>
                    <p class="invite-to">👤 To: <strong>{{ invite.invitee_name }}</strong></p>
                    <p class="invite-datetime">📅 {{ formatDate(invite.schedule_date) }} • ⏰ {{ invite.schedule_time }}</p>
                    <p v-if="invite.note" class="invite-note">💬 "{{ invite.note }}"</p>
                    <div class="status-chip" :class="invite.status.toLowerCase()">
                      <span class="status-dot"></span>
                      {{ invite.status }}
                    </div>
                  </div>
                </div>
              </transition-group>
            </div>
            <div v-else class="empty-state">
              <div class="empty-icon">✉️</div>
              <h3>No Sent Invitations</h3>
              <p>Your sent invitations will appear here.</p>
            </div>
          </div>

          <!-- Planned Dates Tab -->
          <div v-if="tab === 'planned'" class="tab-content">
            <div v-if="loading.planned" class="loading-grid">
              <div v-for="i in 2" :key="i" class="skeleton-card horizontal">
                <div class="skeleton-image"></div>
                <div class="skeleton-info">
                  <div class="skeleton-line w-70"></div>
                  <div class="skeleton-line w-50"></div>
                  <div class="skeleton-line w-60"></div>
                </div>
              </div>
            </div>
            <div v-else-if="plannedDates.length" class="planned-grid">
              <transition-group name="card-stagger" tag="div" class="planned-grid-inner">
                <div v-for="(date, index) in plannedDates" :key="date.id" class="planned-card" :style="{ transitionDelay: `${index * 40}ms` }">
                  <div class="planned-image">
                    <img :src="imageUrl(date.place_image)" alt="Venue" loading="lazy" />
                    <div class="planned-badge">💖 Confirmed</div>
                  </div>
                  <div class="planned-details">
                    <h4>{{ date.place_title }}</h4>
                    <p class="planned-location">📍 {{ date.place_location }}</p>
                    <p class="planned-with">👥 With: <strong>{{ date.invitee_name }}</strong></p>
                    <p class="planned-datetime">📅 {{ formatDate(date.schedule_date) }} at {{ date.schedule_time }}</p>
                    <p v-if="date.note" class="planned-note">💌 "{{ date.note }}"</p>
                    <button class="map-btn" @click="openMap(date)">
                      🗺️ View on Map
                    </button>
                  </div>
                </div>
              </transition-group>
            </div>
            <div v-else class="empty-state">
              <div class="empty-icon">🗓️</div>
              <h3>No Planned Dates</h3>
              <p>Your confirmed dates will show up here.</p>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <!-- Bottom Navigation Component -->
    <BottomNav 
      :activeNav="activeNav" 
      :userGender="userGender"
      :userProfilePhoto="user.profile_photo"
      @open-search="openSearchFocus"
      @focus-search="focusSearchInput"
    />
  </div>
</template>

<script>
import axios from "axios"
import BottomNav from "@/components/BottomNav.vue"

export default {
  name: "MyMatches",
  components: {
    BottomNav
  },
  data() {
    return {
      incomingInviteCount: 0,
      matches: [],
      incomingInvitations: [],
      sentInvitations: [],
      plannedDates: [],
      tab: 'matches',
      unreadInterval: null,
      incomingInviteInterval: null,
      activeNav: 'matches',
      userGender: null,
      user: {
        first_name: "",
        last_name: "",
        profile_photo: ""
      },
      loading: {
        matches: false,
        incoming: false,
        sent: false,
        planned: false
      },
      matchesLoaded: false
    }
  },

  async mounted() {
    await this.loadUserData()
    this.scrollToTop()
    
    await Promise.all([
      this.getMatches(),
      this.fetchIncomingInvites(),
      this.fetchSentInvites(),
      this.fetchIncomingInviteCount(),
      this.fetchPlannedDates()
    ])
    
    this.unreadInterval = setInterval(() => {
      this.fetchIncomingInviteCount()
    }, 5000)

    this.incomingInviteInterval = setInterval(() => {
      if (this.tab === 'incoming') {
        this.fetchIncomingInvites()
      }
    }, 10000)
  },

  beforeRouteEnter(to, from, next) {
    next(vm => {
      vm.scrollToTop()
    })
  },

  beforeRouteUpdate(to, from, next) {
    this.scrollToTop()
    next()
  },

  beforeUnmount() {
    if (this.unreadInterval) clearInterval(this.unreadInterval)
    if (this.incomingInviteInterval) clearInterval(this.incomingInviteInterval)
  },

  methods: {
    async switchTab(tabName) {
      if (this.tab === tabName) return
      this.tab = tabName
      
      if (tabName === 'incoming') {
        this.incomingInviteCount = 0
      }
      
      if (tabName === 'incoming' && this.incomingInvitations.length === 0) {
        await this.fetchIncomingInvites()
      }
      if (tabName === 'sent' && this.sentInvitations.length === 0) {
        await this.fetchSentInvites()
      }
      if (tabName === 'planned' && this.plannedDates.length === 0) {
        await this.fetchPlannedDates()
      }
    },

    loadUserData() {
      const storedUser = JSON.parse(localStorage.getItem("user"))
      if (storedUser) {
        this.userGender = storedUser.gender || null
        this.user = {
          first_name: storedUser.first_name || "",
          last_name: storedUser.last_name || "",
          profile_photo: storedUser.profile_photo
            ? `https://companion.ajaywatpade.in/dating-backend/public/storage/${storedUser.profile_photo}`
            : "https://randomuser.me/api/portraits/women/68.jpg"
        }
      }
    },

    openSearchFocus() {
      this.$router.push('/home')
    },
    
    focusSearchInput() {
      this.$router.push('/home')
    },

    scrollToTop() {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    },

    async fetchPlannedDates() {
      this.loading.planned = true
      try {
        const token = localStorage.getItem("token")
        const res = await axios.get(
          "https://companion.ajaywatpade.in/api/invitations/accepted",
          { headers: { Authorization: `Bearer ${token}` } }
        )
        this.plannedDates = res.data.map(inv => ({
          ...inv,
          invitee_name: inv.invitee
            ? inv.invitee.first_name + ' ' + inv.invitee.last_name
            : inv.planner.first_name + ' ' + inv.planner.last_name
        }))
      } catch (err) {
        console.error(err)
        this.plannedDates = []
      } finally {
        this.loading.planned = false
      }
    },

    async fetchIncomingInviteCount() {
      try {
        const token = localStorage.getItem("token")
        const res = await axios.get(
          "https://companion.ajaywatpade.in/api/invitations/incoming-count",
          { headers: { Authorization: `Bearer ${token}` } }
        )
        this.incomingInviteCount = res.data.count || 0
      } catch (err) {
        console.error(err)
        this.incomingInviteCount = 0
      }
    },

    async getMatches() {
      this.loading.matches = true
      try {
        const token = localStorage.getItem("token")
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
        this.matches = matches
        setTimeout(() => {
          this.matchesLoaded = true
        }, 100)
      } catch (err) {
        console.error(err)
        this.matches = []
      } finally {
        this.loading.matches = false
      }
    },

    async fetchIncomingInvites() {
      this.loading.incoming = true
      try {
        const token = localStorage.getItem("token")
        const res = await axios.get("https://companion.ajaywatpade.in/api/invitations/incoming", 
          { headers: { Authorization: `Bearer ${token}` } }
        )
        this.incomingInvitations = res.data.map(inv => ({ 
          ...inv, 
          planner_name: inv.planner.first_name + ' ' + inv.planner.last_name 
        }))
      } catch (err) { 
        console.error(err)
        this.incomingInvitations = [] 
      } finally {
        this.loading.incoming = false
      }
    },

    async fetchSentInvites() {
      this.loading.sent = true
      try {
        const token = localStorage.getItem("token")
        const res = await axios.get("https://companion.ajaywatpade.in/api/invitations/sent", 
          { headers: { Authorization: `Bearer ${token}` } }
        )
        this.sentInvitations = res.data.map(inv => ({ 
          ...inv, 
          invitee_name: inv.invitee.first_name + ' ' + inv.invitee.last_name 
        }))
      } catch (err) { 
        console.error(err)
        this.sentInvitations = [] 
      } finally {
        this.loading.sent = false
      }
    },

    async acceptInvite(inviteId) {
      try {
        const token = localStorage.getItem("token")
        await axios.post(
          `https://companion.ajaywatpade.in/api/invitations/${inviteId}/accept`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        )
        await this.fetchIncomingInvites()
        await this.fetchPlannedDates()
      } catch (err) {
        console.error(err)
        alert("Failed to accept invitation.")
      }
    },

    async declineInvite(inviteId) {
      try {
        const token = localStorage.getItem("token")
        await axios.post(
          `https://companion.ajaywatpade.in/api/invitations/${inviteId}/decline`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        )
        await this.fetchIncomingInvites()
      } catch (err) {
        console.error(err)
        alert("Failed to decline invitation.")
      }
    },

    goToProfile(user) { 
      this.$router.push('/details/' + user.id) 
    },

    planDate(user) { 
      this.$router.push({ path: '/date-planner/' + user.id }) 
    },

    openMap(item) {
      if (!item.place_location) return
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.place_location)}`, "_blank")
    },

    imageUrl(path) { 
      if (!path) return "https://via.placeholder.com/200?text=No+Image"
      return path.startsWith("http") ? path : `https://companion.ajaywatpade.in/dating-backend/public/storage/${path}`
    },

    formatDate(date) { 
      return date ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "" 
    },

    formatRelativeDate(date) {
      if (!date) return ""
      const now = new Date()
      const then = new Date(date)
      const diffDays = Math.floor((now - then) / (1000 * 60 * 60 * 24))
      if (diffDays === 0) return "today"
      if (diffDays === 1) return "yesterday"
      if (diffDays < 7) return `${diffDays} days ago`
      return then.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }
  }
}
</script>

<style scoped>
/* All existing styles remain the same as in the previous version */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.matches-page {
  min-height: 100vh;
  background: linear-gradient(145deg, #fef5f7 0%, #fff0f3 100%);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  position: relative;
  padding-bottom: 80px;
}

/* Background Decoration */
.bg-decoration {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 0;
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
  animation: float 20s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -20px) scale(1.05); }
  66% { transform: translate(-20px, 15px) scale(0.95); }
}

.orb-1 {
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, #ffb3c6, #ff6b8b);
  top: -150px;
  right: -100px;
  animation-delay: 0s;
}

.orb-2 {
  width: 350px;
  height: 350px;
  background: radial-gradient(circle, #ffd6e0, #ff8c5a);
  bottom: -100px;
  left: -80px;
  animation-delay: -5s;
}

.orb-3 {
  width: 250px;
  height: 250px;
  background: radial-gradient(circle, #c94b9b, #ff6b8b);
  top: 40%;
  left: 20%;
  animation-delay: -10s;
}

/* Tab Container */
.tab-container {
  display: flex;
  justify-content: center;
  padding: 24px 20px 0;
  position: relative;
  z-index: 2;
}

.tabs {
  display: flex;
  overflow-x: auto;
  gap: 12px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 6px;
  border-radius: 60px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  background: transparent;
  border: none;
  border-radius: 50px;
  font-size: 14px;
  font-weight: 600;
  color: #888;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  position: relative;
  white-space: nowrap;
}

.tab-icon {
  font-size: 16px;
  transition: transform 0.2s ease;
}

.tab:hover .tab-icon {
  transform: scale(1.1);
}

.tab.active {
  background: linear-gradient(135deg, #ff6b8b, #ff8c5a);
  color: white;
  box-shadow: 0 4px 12px rgba(255, 107, 139, 0.3);
}

.tab-count {
  background: rgba(0, 0, 0, 0.1);
  padding: 2px 8px;
  border-radius: 30px;
  font-size: 11px;
  font-weight: 700;
}

.tab.active .tab-count {
  background: rgba(255, 255, 255, 0.25);
  color: white;
}

.incoming-count {
  background: #ff6b8b;
  color: white;
}

/* Badge animation */
.badge-pop-enter-active,
.badge-pop-leave-active {
  transition: all 0.2s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.badge-pop-enter {
  transform: scale(0);
  opacity: 0;
}

.badge-pop-leave-to {
  transform: scale(0);
  opacity: 0;
}

/* Content Area */
.content-area {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 24px 60px;
  position: relative;
  z-index: 2;
}

/* Fade Slide Transition */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter {
  opacity: 0;
  transform: translateY(10px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Tab content wrapper */
.tab-content-wrapper {
  width: 100%;
}

/* Card Stagger Animation */
.card-stagger-enter-active {
  transition: all 0.4s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.card-stagger-leave-active {
  transition: all 0.2s ease;
}

.card-stagger-enter {
  opacity: 0;
  transform: translateY(30px);
}

.card-stagger-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* Grid containers */
.matches-grid-inner,
.invitations-grid-inner,
.planned-grid-inner {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 24px;
}

/* Match Card */
.match-card {
  background: white;
  border-radius: 28px;
  padding: 20px;
  display: flex;
  gap: 18px;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(255, 107, 139, 0.1);
  cursor: pointer;
}

.match-card:hover {
  transform: translateY(-6px) scale(1.01);
  box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.15);
}

.card-avatar {
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
}

.card-avatar img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #ff6b8b;
  transition: transform 0.2s ease;
}

.card-avatar:hover img {
  transform: scale(1.05);
}

.online-indicator {
  position: absolute;
  bottom: 4px;
  right: 4px;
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

.card-info {
  flex: 1;
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 6px;
  flex-wrap: wrap;
  gap: 8px;
}

.info-header h3 {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
  cursor: pointer;
  transition: color 0.2s;
}

.info-header h3:hover {
  color: #ff6b8b;
}

.match-badge {
  font-size: 11px;
  background: #ffe4e6;
  color: #ff6b8b;
  padding: 3px 10px;
  border-radius: 20px;
  font-weight: 600;
}

.match-time {
  font-size: 12px;
  color: #aaa;
  margin-bottom: 14px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 10px 18px;
  border: none;
  border-radius: 40px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.date-action-btn {
  background: linear-gradient(135deg, #ff6b8b, #ff8c5a);
  color: white;
}

.action-btn:hover {
  transform: scale(1.02);
  filter: brightness(0.98);
}

/* Invitation Cards */
.invite-card {
  background: white;
  border-radius: 24px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
}

.invite-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.12);
}

.invite-image {
  position: relative;
  height: 170px;
  overflow: hidden;
}

.invite-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.invite-card:hover .invite-image img {
  transform: scale(1.05);
}

.invite-type {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
  color: white;
  padding: 4px 14px;
  border-radius: 30px;
  font-size: 12px;
  font-weight: 600;
}

.invite-details {
  padding: 20px;
}

.invite-details h4 {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.invite-location, .invite-from, .invite-to {
  font-size: 13px;
  color: #666;
  margin-bottom: 6px;
}

.invite-datetime {
  font-size: 13px;
  color: #ff6b8b;
  font-weight: 500;
  margin: 8px 0;
}

.invite-note {
  font-size: 13px;
  color: #888;
  font-style: italic;
  padding: 10px;
  background: #fef5f7;
  border-radius: 14px;
  margin: 10px 0;
}

.invite-buttons {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.accept-btn, .decline-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  border: none;
  border-radius: 40px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.accept-btn {
  background: linear-gradient(135deg, #28a745, #5cd65c);
  color: white;
}

.decline-btn {
  background: #f0f2f5;
  color: #666;
}

.accept-btn:hover, .decline-btn:hover {
  transform: scale(1.02);
}

.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  border-radius: 30px;
  font-size: 12px;
  font-weight: 600;
  margin-top: 12px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}

.status-chip.pending {
  background: #fff3e0;
  color: #ff9800;
}

.status-chip.accepted {
  background: #e8f5e9;
  color: #4caf50;
}

.status-chip.declined {
  background: #ffebee;
  color: #f44336;
}

/* Planned Cards */
.planned-card {
  background: white;
  border-radius: 24px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(255, 107, 139, 0.15);
}

.planned-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.12);
}

.planned-image {
  position: relative;
  height: 170px;
  overflow: hidden;
}

.planned-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.planned-card:hover .planned-image img {
  transform: scale(1.05);
}

.planned-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: linear-gradient(135deg, #ff6b8b, #ff8c5a);
  color: white;
  padding: 5px 14px;
  border-radius: 30px;
  font-size: 12px;
  font-weight: 700;
}

.planned-details {
  padding: 20px;
}

.planned-details h4 {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.planned-location, .planned-with {
  font-size: 13px;
  color: #666;
  margin-bottom: 6px;
}

.planned-datetime {
  font-size: 13px;
  color: #ff6b8b;
  font-weight: 600;
  margin: 8px 0;
}

.planned-note {
  font-size: 13px;
  color: #888;
  font-style: italic;
  padding: 10px;
  background: #fef5f7;
  border-radius: 14px;
  margin: 10px 0;
}

.map-btn {
  width: 100%;
  background: linear-gradient(135deg, #ff6b8b, #ff8c5a);
  border: none;
  padding: 12px;
  border-radius: 40px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 8px;
}

.map-btn:hover {
  transform: scale(1.02);
  filter: brightness(0.98);
}

/* Loading Skeletons */
.loading-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 24px;
}

.skeleton-card {
  background: white;
  border-radius: 28px;
  padding: 20px;
  display: flex;
  gap: 18px;
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}

.skeleton-card.horizontal {
  flex-direction: column;
}

.skeleton-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
}

.skeleton-image {
  height: 170px;
  border-radius: 20px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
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
}

.skeleton-line.w-60 { width: 60%; }
.skeleton-line.w-40 { width: 40%; }
.skeleton-line.w-70 { width: 70%; }
.skeleton-line.w-50 { width: 50%; }
.skeleton-line.w-80 { width: 80%; }
.skeleton-line.w-90 { width: 90%; }

@keyframes skeleton-pulse {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  animation: fadeInUp 0.5s ease;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.empty-icon {
  font-size: 72px;
  margin-bottom: 20px;
  animation: bounce 2s ease infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.empty-state h3 {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 10px;
}

.empty-state p {
  color: #888;
  margin-bottom: 28px;
}

.explore-btn {
  background: linear-gradient(135deg, #ff6b8b, #ff8c5a);
  border: none;
  padding: 12px 32px;
  border-radius: 40px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.explore-btn:hover {
  transform: scale(1.02);
  box-shadow: 0 8px 20px rgba(255, 107, 139, 0.3);
}

/* Responsive */
@media (max-width: 768px) {
  .tab-container {
    padding: 16px 16px 0;
  }
  
  .tabs {
    gap: 6px;
  }
  
  .tab {
    padding: 8px 16px;
    font-size: 12px;
  }
  
  .tab-icon {
    font-size: 14px;
  }
  
  .content-area {
    padding: 20px 16px 40px;
  }
  
  .matches-grid-inner,
  .invitations-grid-inner,
  .planned-grid-inner,
  .loading-grid {
    grid-template-columns: 1fr;
  }
  
  .match-card {
    padding: 16px;
    gap: 14px;
  }
  
  .card-avatar img {
    width: 65px;
    height: 65px;
  }
  
  .info-header h3 {
    font-size: 16px;
  }
  
  .action-btn {
    padding: 8px 16px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .match-card {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .info-header {
    justify-content: center;
  }
  
  .matches-page {
    padding-bottom: 70px;
  }
}
</style>