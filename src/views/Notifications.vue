<template>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css">
  <div class="notifications-page">
    <!-- Animated Background -->
    <div class="animated-bg">
      <div class="gradient-bg"></div>
      <div class="floating-shapes">
        <span v-for="i in 8" :key="i" class="shape" :style="{ animationDelay: `${i * 0.3}s` }">💬</span>
      </div>
    </div>

    <div class="notifications-container">
      <!-- Header Section -->
      <div class="header-section">
        <div class="header-content">
          <button class="back-btn" @click="$router.back()">
            <i class="fa fa-arrow-left"></i>
          </button>
          <h1 class="header-title">
            <i class="fa fa-bell"></i> Notifications
            <transition name="badge-pop" mode="out-in">
              <span v-if="unreadCount > 0" :key="unreadCount" class="unread-badge">{{ unreadCount }}</span>
            </transition>
          </h1>
          <button class="mark-all-btn" @click="markAllAsRead" v-if="unreadCount > 0">
            <i class="fa fa-check-double"></i>
          </button>
        </div>
        <div class="stats-bar">
          <div class="stat">
            <span class="stat-value">{{ notifications.length }}</span>
            <span class="stat-label">Total</span>
          </div>
          <div class="stat">
            <span class="stat-value">{{ unreadCount }}</span>
            <span class="stat-label">Unread</span>
          </div>
        </div>
      </div>

      <!-- Notifications List -->
      <div v-if="loading && notifications.length === 0" class="loading-skeleton">
        <div v-for="i in 3" :key="i" class="skeleton-item">
          <div class="skeleton-avatar"></div>
          <div class="skeleton-info">
            <div class="skeleton-line w-60"></div>
            <div class="skeleton-line w-40"></div>
            <div class="skeleton-line w-80"></div>
          </div>
        </div>
      </div>

      <div v-else-if="notifications.length === 0" class="empty-state">
        <div class="empty-icon">🔔</div>
        <h3>No Notifications Yet</h3>
        <p>When someone interacts with you, you'll see it here</p>
      </div>

      <div v-else class="notifications-list">
        <transition-group name="notification-stagger" tag="div" class="notifications-list-inner">
          <div
            v-for="(notification, index) in notifications"
            :key="notification.id"
            class="notification-item"
            :class="{ 
              unread: !notification.read_at,
              'match-request': notification.type === 'match_request',
              'match-accepted': notification.type === 'match_accepted'
            }"
            :style="{ transitionDelay: `${index * 30}ms` }"
          >
            <!-- Animated Unread Indicator -->
            <div class="unread-indicator" v-if="!notification.read_at">
              <div class="pulse-dot"></div>
            </div>

            <!-- Avatar -->
            <div class="avatar-wrapper" @click="openUserProfile(notification.user?.id)">
              <img 
                :src="getProfilePhoto(notification.user?.profile_photo)" 
                class="avatar"
                :class="{ 'avatar-loading': !notification.user?.profile_photo }"
                loading="lazy"
              />
              <div class="avatar-overlay">
                <i class="fa fa-user"></i>
              </div>
            </div>

            <!-- Content -->
            <div class="notification-content">
              <div class="notification-message">
                <template v-if="notification.type === 'match_request'">
                  <span class="user-name" @click="openUserProfile(notification.user?.id)">
                    {{ notification.user?.first_name || 'Someone' }}
                  </span>
                  <span class="action-text"> sent you a match request</span>
                  <span class="action-icon">💌</span>
                </template>

                <template v-else-if="notification.type === 'match_accepted'">
                  <span class="user-name" @click="openUserProfile(notification.user?.id)">
                    {{ notification.user?.first_name || 'Someone' }}
                  </span>
                  <span class="action-text"> accepted your match request</span>
                  <span class="action-icon">❤️</span>
                </template>

                <template v-else-if="notification.type === 'match_rejected'">
                  <span class="user-name" @click="openUserProfile(notification.user?.id)">
                    {{ notification.user?.first_name || 'Someone' }}
                  </span>
                  <span class="action-text"> declined your request</span>
                  <span class="action-icon">💔</span>
                </template>

                <template v-else-if="notification.type === 'follow'">
                  <span class="user-name" @click="openUserProfile(notification.user?.id)">
                    {{ notification.user?.first_name || 'Someone' }}
                  </span>
                  <span class="action-text"> started following you</span>
                  <span class="action-icon">👥</span>
                </template>

                <template v-else>
                  {{ notification.message }}
                </template>

                <span class="time-ago">
                  <i class="fa fa-clock-o"></i> {{ timeAgo(notification.created_at) }}
                </span>
              </div>

              <!-- Match Request Actions -->
              <transition name="slide-scale">
                <div v-if="notification.type === 'match_request' && notification.status === 'pending'" class="action-buttons">
                  <button class="accept-btn" @click.stop="acceptMatch(notification.match_id)">
                    <i class="fa fa-check"></i> Accept
                  </button>
                  <button class="reject-btn" @click.stop="rejectMatch(notification.match_id)">
                    <i class="fa fa-times"></i> Decline
                  </button>
                </div>
              </transition>

              <!-- Status Badges with animations -->
              <transition name="slide-scale">
                <div v-if="notification.type === 'match_request' && notification.status === 'accepted'" class="status-badge accepted">
                  <i class="fa fa-check-circle"></i> Match Accepted
                </div>
              </transition>

              <transition name="slide-scale">
                <div v-if="notification.type === 'match_request' && notification.status === 'rejected'" class="status-badge rejected">
                  <i class="fa fa-times-circle"></i> Request Declined
                </div>
              </transition>

              <transition name="slide-scale">
                <div v-if="notification.type === 'match_accepted'" class="status-badge matched">
                  <i class="fa fa-heart"></i> You are now matched!
                </div>
              </transition>

              <transition name="slide-scale">
                <div v-if="notification.type === 'match_rejected'" class="status-badge rejected">
                  <i class="fa fa-frown-o"></i> Request Declined
                </div>
              </transition>
            </div>
          </div>
        </transition-group>
      </div>

      <!-- Load More Button -->
      <transition name="fade">
        <div v-if="hasMore && notifications.length > 0" class="load-more">
          <button @click="loadMore" class="load-more-btn" :disabled="loading">
            <i class="fa fa-refresh" :class="{ 'fa-spin': loading }"></i> 
            {{ loading ? 'Loading...' : 'Load More' }}
          </button>
        </div>
      </transition>
    </div>

    <!-- Toast Notification -->
    <transition name="toast-fade">
      <div v-if="toast.show" :class="['toast', toast.type]">
        <i :class="toast.type === 'success' ? 'fa fa-check-circle' : 'fa fa-exclamation-circle'"></i>
        {{ toast.message }}
      </div>
    </transition>

    <!-- Bottom Navigation -->
    <BottomNav 
      :activeNav="activeNav" 
      :userGender="userGender"
      :userProfilePhoto="userProfilePhoto"
      @open-search="handleOpenSearch"
      @focus-search="handleFocusSearch"
    />
  </div>
</template>

<script>
import moment from "moment";
import axios from "axios";
import BottomNav from "@/components/BottomNav.vue";

export default {
  name: "NotificationsPage",
  components: { BottomNav },
  data() {
    return {
      notifications: [],
      defaultAvatar: "/banner.png",
      notificationSound: new Audio("/notification.mp3"),
      lastNotificationCount: 0,
      page: 1,
      hasMore: true,
      loading: false,
      userGender: null,
      userProfilePhoto: "",
      activeNav: "notifications",
      toast: {
        show: false,
        message: "",
        type: "success"
      }
    };
  },
  computed: {
    unreadCount() {
      return this.notifications.filter(n => !n.read_at).length;
    }
  },
  mounted() {
    this.scrollToTop();
    this.loadUserData();
    this.safeFetchNotifications();
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      vm.scrollToTop();
    });
  },
  beforeRouteUpdate(to, from, next) {
    this.scrollToTop();
    next();
  },
  beforeUnmount() {
    // Cleanup if needed
  },
  methods: {
    loadUserData() {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      if (storedUser) {
        this.userGender = storedUser.gender || null;
        this.userProfilePhoto = storedUser.profile_photo
          ? `https://companion.ajaywatpade.in/dating-backend/public/storage/${storedUser.profile_photo}`
          : "";
      }
    },

    handleOpenSearch() {
      this.$router.push('/home');
    },
    
    handleFocusSearch() {
      console.log("Search focus triggered");
    },

    scrollToTop() {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      
      const scrollableElements = document.querySelectorAll('.notifications-page, .notifications-container');
      scrollableElements.forEach(element => {
        if (element.scrollTop) {
          element.scrollTop = 0;
        }
      });
    },

    showToast(message, type = "success") {
      this.toast.message = message;
      this.toast.type = type;
      this.toast.show = true;
      setTimeout(() => { this.toast.show = false }, 3000);
    },

    safeFetchNotifications() {
      const token = localStorage.getItem("token");
      if (!token) return;
      this.fetchNotifications();
    },

    openUserProfile(userId) {
      if (!userId) {
        console.warn("User ID is missing!");
        return;
      }
      this.$router.push(`/details/${userId}`).catch(err => {
        if (err.name !== "NavigationDuplicated") console.error(err);
      });
    },

    async markAllAsRead() {
      try {
        const token = localStorage.getItem("token");
        await axios.post("https://companion.ajaywatpade.in/api/notifications/mark-all-read", {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        this.notifications.forEach(n => { n.read_at = new Date().toISOString(); });
        this.showToast("All notifications marked as read", "success");
      } catch (error) {
        console.error("Mark all read failed:", error);
        this.showToast("Failed to mark all as read", "error");
      }
    },

    async acceptMatch(matchId) {
      try {
        const token = localStorage.getItem("token");
        await axios.post("https://companion.ajaywatpade.in/api/accept-match", { match_id: matchId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        await this.fetchNotifications();
        this.showToast("Match accepted! Start chatting now 💬", "success");
      } catch (error) {
        console.error("Accept failed:", error);
        this.showToast("Failed to accept match", "error");
      }
    },

    async rejectMatch(matchId) {
      try {
        const token = localStorage.getItem("token");
        await axios.post("https://companion.ajaywatpade.in/api/reject-match", { match_id: matchId }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        await this.fetchNotifications();
        this.showToast("Match request declined", "info");
      } catch (error) {
        console.error("Reject failed:", error);
        this.showToast("Failed to decline match", "error");
      }
    },

    getProfilePhoto(filename) {
      if (!filename) return this.defaultAvatar;
      if (filename.startsWith("http")) return filename;
      return `https://companion.ajaywatpade.in/dating-backend/public/storage/${filename}`;
    },

    async fetchNotifications(silent = false) {
      if (this.loading) return;
      this.loading = true;
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`https://companion.ajaywatpade.in/api/notifications?page=${this.page}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const newNotifications = res.data.notifications || [];
        this.hasMore = res.data.has_more || false;
        
        if (this.page === 1) {
          const oldCount = this.notifications.length;
          this.notifications = newNotifications;
          if (!silent && newNotifications.length > oldCount) {
            this.notificationSound.play().catch(() => {});
          }
        } else {
          this.notifications.push(...newNotifications);
        }
        this.lastNotificationCount = this.notifications.length;
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        this.loading = false;
      }
    },

    async loadMore() {
      if (!this.hasMore || this.loading) return;
      this.page++;
      await this.fetchNotifications();
    },

    timeAgo(time) {
      if (!time) return "just now";
      return moment(time).fromNow();
    }
  }
};
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.notifications-page {
  min-height: 100vh;
  background: linear-gradient(145deg, #fef5f7 0%, #fff0f3 100%);
  position: relative;
  overflow-x: hidden;
  padding-bottom: 80px;
}

/* Animated Background */
.animated-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 0;
}

.gradient-bg {
  position: absolute;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle at 20% 50%, rgba(255, 107, 139, 0.1) 0%, transparent 50%);
  animation: rotate 20s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.floating-shapes {
  position: absolute;
  width: 100%;
  height: 100%;
}

.shape {
  position: absolute;
  font-size: 24px;
  opacity: 0.12;
  animation: floatShape 12s infinite ease-in-out;
}

.shape:nth-child(1) { top: 10%; left: 5%; animation-delay: 0s; }
.shape:nth-child(2) { top: 70%; left: 85%; animation-delay: 2s; }
.shape:nth-child(3) { top: 40%; left: 15%; animation-delay: 4s; }
.shape:nth-child(4) { top: 80%; left: 25%; animation-delay: 6s; }
.shape:nth-child(5) { top: 20%; left: 70%; animation-delay: 8s; }
.shape:nth-child(6) { top: 55%; left: 45%; animation-delay: 3s; }
.shape:nth-child(7) { top: 85%; left: 60%; animation-delay: 5s; }
.shape:nth-child(8) { top: 15%; left: 40%; animation-delay: 7s; }

@keyframes floatShape {
  0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.08; }
  50% { transform: translateY(-40px) rotate(15deg); opacity: 0.16; }
}

/* Container */
.notifications-container {
  position: relative;
  z-index: 1;
  max-width: 600px;
  margin: 0 auto;
  padding: 20px 16px 40px;
}

/* Header Section */
.header-section {
  display: none;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 28px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  animation: slideDown 0.5s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.back-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-btn:hover {
  background: rgba(0, 0, 0, 0.1);
  transform: scale(1.05);
}

.header-title {
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #1a1a2e, #2d2d5e);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  display: flex;
  align-items: center;
  gap: 8px;
}

.unread-badge {
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
  color: white;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 30px;
  margin-left: 8px;
}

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

.mark-all-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
  border: none;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mark-all-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 15px rgba(253, 80, 104, 0.4);
}

.stats-bar {
  display: flex;
  gap: 20px;
  justify-content: center;
  padding-top: 15px;
  border-top: 1px solid rgba(0, 0, 0, 0.08);
}

.stat {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
  display: block;
}

.stat-label {
  font-size: 12px;
  color: #888;
}

/* Loading Skeleton */
.loading-skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skeleton-item {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 16px;
  display: flex;
  gap: 14px;
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}

.skeleton-avatar {
  width: 55px;
  height: 55px;
  border-radius: 50%;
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
.skeleton-line.w-80 { width: 80%; }

@keyframes skeleton-pulse {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Notifications List */
.notifications-list {
  display: flex;
  flex-direction: column;
}

.notifications-list-inner {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notification-item {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 16px;
  display: flex;
  gap: 14px;
  position: relative;
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  cursor: pointer;
}

.notification-item:hover {
  transform: translateX(5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.notification-item.unread {
  border-left: 4px solid #fd5068;
  background: rgba(255, 255, 255, 0.98);
}

/* Notification Stagger Animation */
.notification-stagger-enter-active {
  transition: all 0.4s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.notification-stagger-leave-active {
  transition: all 0.2s ease;
}

.notification-stagger-enter {
  opacity: 0;
  transform: translateX(-30px);
}

.notification-stagger-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

/* Unread Indicator */
.unread-indicator {
  position: absolute;
  left: -4px;
  top: 50%;
  transform: translateY(-50%);
}

.pulse-dot {
  width: 8px;
  height: 8px;
  background: #fd5068;
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.5); opacity: 0.5; }
}

/* Avatar */
.avatar-wrapper {
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
}

.avatar {
  width: 55px;
  height: 55px;
  border-radius: 50%;
  object-fit: cover;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.avatar-wrapper:hover .avatar {
  transform: scale(1.05);
  border-color: #fd5068;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
}

.avatar-overlay {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
  color: white;
}

.avatar-wrapper:hover .avatar-overlay {
  opacity: 1;
}

/* Notification Content */
.notification-content {
  flex: 1;
}

.notification-message {
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 8px;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px;
}

.user-name {
  font-weight: 700;
  color: #fd5068;
  cursor: pointer;
  transition: color 0.2s;
}

.user-name:hover {
  text-decoration: underline;
  color: #ff8a5c;
}

.action-text {
  color: #1a1a2e;
}

.action-icon {
  margin-left: 4px;
  display: inline-block;
  animation: bounce 1s ease infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

.time-ago {
  font-size: 11px;
  color: #999;
  margin-left: 8px;
  white-space: nowrap;
}

.time-ago i {
  margin-right: 3px;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 10px;
}

.accept-btn, .reject-btn {
  padding: 8px 20px;
  border-radius: 30px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.accept-btn {
  background: linear-gradient(135deg, #28a745, #20c997);
  color: white;
}

.accept-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(40, 167, 69, 0.4);
}

.reject-btn {
  background: linear-gradient(135deg, #dc3545, #fd7e7e);
  color: white;
}

.reject-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(220, 53, 69, 0.4);
}

/* Slide Scale Transition */
.slide-scale-enter-active,
.slide-scale-leave-active {
  transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.slide-scale-enter {
  opacity: 0;
  transform: scale(0.8) translateY(-10px);
}

.slide-scale-leave-to {
  opacity: 0;
  transform: scale(0.8) translateY(10px);
}

/* Status Badges */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 30px;
  font-size: 11px;
  font-weight: 600;
  margin-top: 8px;
}

.status-badge.accepted,
.status-badge.matched {
  background: linear-gradient(135deg, #d4edda, #c3e6cb);
  color: #155724;
}

.status-badge.rejected {
  background: linear-gradient(135deg, #f8d7da, #f5c6cb);
  color: #721c24;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 30px;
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
  font-size: 64px;
  margin-bottom: 20px;
  animation: shake 3s ease infinite;
}

@keyframes shake {
  0%, 100% { transform: rotate(0deg); }
  10%, 30%, 50%, 70%, 90% { transform: rotate(-10deg); }
  20%, 40%, 60%, 80% { transform: rotate(10deg); }
}

.empty-state h3 {
  font-size: 22px;
  color: #1a1a2e;
  margin-bottom: 10px;
}

.empty-state p {
  color: #888;
}

/* Load More */
.load-more {
  text-align: center;
  margin-top: 20px;
}

.load-more-btn {
  padding: 12px 30px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: none;
  border-radius: 40px;
  font-weight: 600;
  color: #fd5068;
  cursor: pointer;
  transition: all 0.3s ease;
}

.load-more-btn:hover:not(:disabled) {
  background: white;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.load-more-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Fade Transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  border-radius: 50px;
  font-weight: 600;
  z-index: 10002;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.toast.success {
  background: linear-gradient(135deg, #28a745, #20c997);
  color: white;
}

.toast.error {
  background: linear-gradient(135deg, #dc3545, #fd7e7e);
  color: white;
}

.toast.info {
  background: linear-gradient(135deg, #17a2b8, #5bc0de);
  color: white;
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.3s ease;
}

.toast-fade-enter,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}

/* Responsive */
@media (max-width: 600px) {
  .notifications-container {
    padding: 16px 12px 40px;
  }
  
  .avatar {
    width: 48px;
    height: 48px;
  }
  
  .notification-message {
    font-size: 13px;
    flex-wrap: wrap;
  }
  
  .time-ago {
    margin-left: 0;
    margin-top: 4px;
    display: block;
    width: 100%;
  }
  
  .action-buttons {
    gap: 8px;
  }
  
  .accept-btn, .reject-btn {
    padding: 6px 16px;
    font-size: 12px;
  }
  
  .header-title {
    font-size: 18px;
  }
  
  .stat-value {
    font-size: 20px;
  }
  
  .toast {
    bottom: 90px;
    padding: 10px 20px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .notification-item {
    padding: 12px;
    gap: 10px;
  }
  
  .avatar {
    width: 44px;
    height: 44px;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 8px;
  }
  
  .accept-btn, .reject-btn {
    width: 100%;
    justify-content: center;
  }
}
</style>