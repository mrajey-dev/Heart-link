<!-- src/components/TermsPopup.vue -->
<template>
  <transition name="modal-fade">
    <div v-if="showPopup" class="terms-modal">
      <div class="terms-modal-content">
        <div class="terms-icon">📸</div>
        <h2>Screen Recording & Screenshots</h2>
        
        <div class="terms-body">
          <p><strong>⚠️ Important Notice:</strong></p>
          <p>Taking screenshots or screen recordings is strictly prohibited on this platform.</p>
          
          <div class="warning-box">
            <span>🔒</span>
            <span>Every screenshot contains your <strong>User ID and Timestamp</strong> that can be traced back to you</span>
          </div>
          
          <div class="warning-box">
            <span>⚖️</span>
            <span>Unauthorized sharing will result in <strong>immediate account termination</strong></span>
          </div>
          
          <div class="warning-box">
            <span>💰</span>
            <span>Legal action may be taken against violators</span>
          </div>
        </div>
        
        <button class="accept-btn" @click="acceptTerms">
          I Understand & Agree
        </button>
        
        <p class="small-text">By continuing, you agree to our Terms of Service</p>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: 'TermsPopup',
  data() {
    return {
      showPopup: false
    }
  },
  mounted() {
    const hasAccepted = localStorage.getItem('screenshot_terms_accepted')
    if (!hasAccepted) {
      setTimeout(() => {
        this.showPopup = true
      }, 500)
    }
  },
  methods: {
    acceptTerms() {
      localStorage.setItem('screenshot_terms_accepted', 'true')
      this.showPopup = false
      
      // Log acceptance
      this.logAcceptance()
    },
    async logAcceptance() {
      try {
        const token = localStorage.getItem('token')
        if (!token) return
        
        await fetch('https://companion.ajaywatpade.in/api/log-terms-acceptance', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            type: 'screenshot_protection',
            timestamp: new Date().toISOString()
          })
        })
      } catch (e) {
        console.log('Failed to log acceptance')
      }
    }
  }
}
</script>

<style scoped>
.terms-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  backdrop-filter: blur(10px);
  z-index: 99999999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.terms-modal-content {
  background: white;
  border-radius: 28px;
  max-width: 340px;
  width: 100%;
  padding: 30px 24px;
  text-align: center;
  animation: modalSlideIn 0.3s ease;
}

.terms-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.terms-modal-content h2 {
  font-size: 22px;
  color: #ff4d6d;
  margin-bottom: 20px;
}

.terms-body {
  text-align: left;
  margin-bottom: 24px;
}

.terms-body p {
  margin: 10px 0;
  font-size: 14px;
  color: #666;
}

.warning-box {
  background: #fff5f5;
  border-left: 3px solid #ff4d6d;
  padding: 12px;
  margin: 12px 0;
  border-radius: 8px;
  display: flex;
  gap: 10px;
  font-size: 13px;
  color: #333;
}

.warning-box span:first-child {
  font-size: 18px;
}

.accept-btn {
  width: 100%;
  background: linear-gradient(135deg, #ff4d6d, #ff8a5c);
  color: white;
  border: none;
  padding: 14px;
  border-radius: 50px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 12px;
  transition: transform 0.2s;
}

.accept-btn:active {
  transform: scale(0.98);
}

.small-text {
  font-size: 11px;
  color: #999;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.3s ease;
}

.modal-fade-enter,
.modal-fade-leave-to {
  opacity: 0;
}
</style>