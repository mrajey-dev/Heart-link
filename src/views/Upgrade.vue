<template>
  <div class="upgrade-container">
    <!-- Background -->
    <div class="bg-gradient"></div>
    
    <!-- Header -->
    <div class="header-section">
      <button class="back-link" @click="goBack">
        ← Back
      </button>
      <div class="header-content">
        <span class="badge">PREMIUM ACCESS</span>
        <h1>Upgrade to <span class="highlight">Heart Link</span></h1>
        <p>Get unlimited matches, priority boosts & exclusive features</p>
      </div>
    </div>

    <!-- Two Column Layout -->
    <div class="upgrade-layout">
      <!-- Left Column: Match List -->
      <div class="match-list-section">
        <div class="section-header">
          <h3>✨ Your Matches</h3>
          <p>Select a match to purchase a plan for</p>
        </div>
        
        <div v-if="loadingMatches" class="loading-matches">
          <div class="spinner-small"></div>
          <p>Loading your matches...</p>
        </div>
        
        <div v-else-if="matches.length === 0" class="no-matches">
          <div class="no-matches-icon">💔</div>
          <p>No matches yet</p>
          <button class="explore-matches-btn" @click="goToHome">Find Matches →</button>
        </div>
        
        <div v-else class="matches-list">
          <div 
            v-for="match in matches" 
            :key="match.id"
            :class="['match-list-item', { 'selected': selectedMatch && selectedMatch.id === match.id }]"
            @click="selectMatch(match)"
          >
            <div class="match-avatar-small">
              <img :src="getImageUrl(match.profile_photo)" :alt="match.first_name" />
              <div class="online-dot" v-if="match.is_online"></div>
            </div>
            <div class="match-info-small">
              <h4>{{ match.first_name }} {{ match.last_name }}</h4>
              <p>Matched {{ formatRelativeDate(match.created_at) }}</p>
            </div>
            <div class="match-select-indicator">
              <span v-if="selectedMatch && selectedMatch.id === match.id" class="selected-check">✓</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Pricing Cards -->
      <div class="pricing-section">
        <div class="section-header">
          <h3>💎 Choose Your Plan</h3>
          <p v-if="selectedMatch">Purchasing for: <strong>{{ selectedMatch.first_name }} {{ selectedMatch.last_name }}</strong></p>
          <p v-else class="warning-text">⚠️ Please select a match first</p>
        </div>
        
        <div class="pricing-grid">
          <!-- Basic -->
          <div class="pricing-card" :class="{ 'card-active': selectedPlan === 'basic', 'disabled': !selectedMatch }" @click="selectedMatch && (selectedPlan = 'basic')">
            <div class="card-top">
              <div class="plan-name">Basic</div>
              <div class="plan-price">
                <span class="currency">₹</span>
                <span class="amount">299</span>
                <span class="period">/ month</span>
              </div>
              <div class="plan-desc">Perfect for starters</div>
            </div>
            <div class="card-features">
              <div class="feature"><span>✓</span> 20 Likes / day</div>
              <div class="feature"><span>✓</span> 2 Profile Boost / month</div>
              <div class="feature"><span>✓</span> 2 daily matches</div>
              <div class="feature"><span>✓</span> Priority notifications</div>
            </div>
            <button class="plan-button basic-button" @click.stop="selectedMatch && initiatePayment('basic')" :disabled="!selectedMatch">
              Get Basic
            </button>
          </div>

          <!-- Plus - Popular -->
          <div class="pricing-card popular" :class="{ 'card-active': selectedPlan === 'plus', 'disabled': !selectedMatch }" @click="selectedMatch && (selectedPlan = 'plus')">
            <div class="popular-tag">🔥 Most Popular</div>
            <div class="card-top">
              <div class="plan-name">Plus</div>
              <div class="plan-price">
                <span class="currency">₹</span>
                <span class="amount">599</span>
                <span class="period">/ month</span>
              </div>
              <div class="plan-desc">Best value for serious daters</div>
              <div class="savings">Save ₹2989</div>
            </div>
            <div class="card-features">
              <div class="feature"><span>✓</span> Unlimited Likes</div>
              <div class="feature"><span>✓</span> 5 Profile Boosts / month</div>
              <div class="feature"><span>✓</span> 5 daily matches</div>
              <div class="feature"><span>✓</span> Priority notifications</div>
              <div class="feature"><span>✓</span> Seasonal gifts</div>
            </div>
            <button class="plan-button plus-button" @click.stop="selectedMatch && initiatePayment('plus')" :disabled="!selectedMatch">
              Choose Plus
            </button>
          </div>

          <!-- Pro -->
          <div class="pricing-card" :class="{ 'card-active': selectedPlan === 'pro', 'disabled': !selectedMatch }" @click="selectedMatch && (selectedPlan = 'pro')">
            <div class="card-top">
              <div class="plan-name">Pro</div>
              <div class="plan-price">
                <span class="currency">₹</span>
                <span class="amount">899</span>
                <span class="period">/ month</span>
              </div>
              <div class="plan-desc">Ultimate experience</div>
              <div class="savings">Best value + VIP perks</div>
            </div>
            <div class="card-features">
              <div class="feature"><span>✓</span> Unlimited Likes</div>
              <div class="feature"><span>✓</span> 10 Profile Boosts / month</div>
              <div class="feature"><span>✓</span> 10 daily matches</div>
              <div class="feature"><span>✓</span> Priority notifications</div>
              <div class="feature"><span>✓</span> Seasonal gifts</div>
              <div class="feature"><span>✓</span> Verified Badge</div>
            </div>
            <button class="plan-button pro-button" @click.stop="selectedMatch && initiatePayment('pro')" :disabled="!selectedMatch">
              Go Pro
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Trust Indicators -->
    <div class="trust-bar">
      <div class="trust-item">💳 All Cards Accepted</div>
      <div class="trust-item">🔒 Secure Payment</div>
      <div class="trust-item">⚡ Instant Upgrade</div>
      <div class="trust-item">🛡️ 7-Day Money Back</div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="isProcessing" class="loading-overlay">
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>Processing payment for {{ selectedMatch ? selectedMatch.first_name : '' }}...</p>
      </div>
    </div>

    <!-- Success Modal -->
    <transition name="modal">
      <div v-if="showSuccessPopup" class="modal-overlay" @click.self="closeSuccessPopup">
        <div class="modal-content success-modal">
          <div class="modal-icon">🎉</div>
          <h2>Payment Successful!</h2>
          <p>Your <strong>{{ currentPlanDetails }}</strong> plan for <strong>{{ selectedMatch ? selectedMatch.first_name : '' }}</strong> is now active.</p>
          <div class="payment-details" v-if="paymentDetails">
            <p>Transaction ID: <span>{{ paymentDetails.razorpay_payment_id }}</span></p>
          </div>
          <p class="modal-note">You can now chat and plan dates with your match!</p>
          <button class="modal-button" @click="continueToChat">Start Chatting →</button>
        </div>
      </div>
    </transition>

    <!-- Error Modal -->
    <transition name="modal">
      <div v-if="showErrorPopup" class="modal-overlay" @click.self="closeErrorPopup">
        <div class="modal-content error-modal">
          <div class="modal-icon">❌</div>
          <h2>Payment Failed</h2>
          <p>{{ errorMessage }}</p>
          <button class="modal-button error-button" @click="closeErrorPopup">Try Again</button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "Upgrade",
  data() {
    return {
      showSuccessPopup: false,
      showErrorPopup: false,
      currentPlanDetails: null,
      selectedPlan: 'plus',
      isProcessing: false,
      errorMessage: '',
      paymentDetails: null,
      selectedMatch: null,
      matches: [],
      loadingMatches: false,
      // Plan pricing mapping
      planPrices: {
        basic: 299,
        plus: 599,
        pro: 899
      },
      planNames: {
        basic: 'Basic',
        plus: 'Plus',
        pro: 'Pro'
      }
    };
  },
  methods: {
    goBack() {
      this.$router.push('/home');
    },

    goToHome() {
      this.$router.push('/home');
    },

    selectMatch(match) {
      this.selectedMatch = match;
      console.log('Selected match:', match);
    },

    async initiatePayment(plan) {
      const token = localStorage.getItem("token");
      
      if (!this.selectedMatch) {
        this.showError("Please select a match first");
        return;
      }

      if (!token) {
        this.showError("Please login again to continue.");
        return;
      }

      this.isProcessing = true;
      this.selectedPlan = plan;
      
      try {
        const orderResponse = await axios.post(
          'https://companion.ajaywatpade.in/api/create-razorpay-order',
          {
            target_user_id: this.selectedMatch.id,
            plan: plan.toLowerCase(),
            amount: this.planPrices[plan],
            currency: 'INR'
          },
          {
            headers: { 
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        const orderData = orderResponse.data;
        
        if (!orderData.success) {
          this.showError(orderData.message || "Failed to create order");
          this.isProcessing = false;
          return;
        }
        
        const options = {
          key: orderData.key_id,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'HeartLink',
          description: `${this.planNames[plan]} Plan Subscription for ${this.selectedMatch.first_name} ${this.selectedMatch.last_name}`,
          order_id: orderData.order_id,
          handler: async (response) => {
            await this.verifyPayment(response, plan, this.selectedMatch.id, token);
          },
          prefill: {
            name: orderData.user_name || '',
            email: orderData.user_email || '',
            contact: orderData.user_phone || ''
          },
          notes: {
            plan: plan,
            user_id: this.selectedMatch.id
          },
          theme: {
            color: '#e11d48'
          },
          modal: {
            ondismiss: () => {
              this.isProcessing = false;
              this.showError("Payment cancelled by user.");
            }
          }
        };

        const razorpay = new Razorpay(options);
        razorpay.open();
        
      } catch (error) {
        console.error('Payment initiation error:', error);
        const errorMsg = error.response?.data?.message || 
                        error.response?.data?.error || 
                        "Failed to initiate payment. Please try again.";
        this.showError(errorMsg);
        this.isProcessing = false;
      }
    },

    async verifyPayment(paymentResponse, plan, chatUserId, token) {
      try {
        const verifyResponse = await axios.post(
          'https://companion.ajaywatpade.in/api/verify-payment',
          {
            razorpay_order_id: paymentResponse.razorpay_order_id,
            razorpay_payment_id: paymentResponse.razorpay_payment_id,
            razorpay_signature: paymentResponse.razorpay_signature,
            target_user_id: chatUserId,
            plan: plan.toLowerCase()
          },
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (verifyResponse.data.success) {
          // Payment successful - upgrade the plan
          const upgradeResponse = await axios.post(
            'https://companion.ajaywatpade.in/api/upgrade-plan',
            {
              target_user_id: chatUserId,
              plan: plan.toLowerCase(),
              payment_id: paymentResponse.razorpay_payment_id,
              order_id: paymentResponse.razorpay_order_id
            },
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          );

          this.currentPlanDetails = upgradeResponse.data.plan || this.planNames[plan];
          this.paymentDetails = {
            razorpay_payment_id: paymentResponse.razorpay_payment_id,
            razorpay_order_id: paymentResponse.razorpay_order_id
          };
          this.showSuccessPopup = true;
        } else {
          this.showError("Payment verification failed. Please contact support.");
        }
      } catch (error) {
        console.error('Verification error:', error);
        this.showError("Payment verification failed. Please contact support with your transaction ID.");
      } finally {
        this.isProcessing = false;
      }
    },

    continueToChat() {
      this.showSuccessPopup = false;
      
      if (this.selectedMatch) {
        this.$router.push({ path: '/details/' + this.selectedMatch.id, query: { chat: 1 } });
      } else {
        this.$router.push({ path: '/mymatches' });
      }
    },

    closeSuccessPopup() {
      this.showSuccessPopup = false;
      this.continueToChat();
    },

    closeErrorPopup() {
      this.showErrorPopup = false;
      this.errorMessage = '';
    },

    showError(message) {
      this.errorMessage = message;
      this.showErrorPopup = true;
      this.isProcessing = false;
    },

    getImageUrl(path) {
      if (!path) return "https://via.placeholder.com/60";
      if (path.startsWith("http")) return path;
      return `https://companion.ajaywatpade.in/dating-backend/public/storage/${path}`;
    },

    formatRelativeDate(date) {
      if (!date) return "recently"
      const now = new Date()
      const then = new Date(date)
      const diffDays = Math.floor((now - then) / (1000 * 60 * 60 * 24))
      if (diffDays === 0) return "today"
      if (diffDays === 1) return "yesterday"
      if (diffDays < 7) return `${diffDays} days ago`
      return then.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    },

    async fetchMatches() {
      this.loadingMatches = true;
      try {
        const token = localStorage.getItem("token");
        const userRes = await axios.get("https://companion.ajaywatpade.in/api/me", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const userGender = userRes.data.gender;

        const res = await axios.get("https://companion.ajaywatpade.in/api/my-matches", {
          headers: { Authorization: `Bearer ${token}` }
        });

        let matches = res.data || [];
        if (userGender === "male") {
          matches = matches.filter(match => match.gender === "female")
        } else if (userGender === "female") {
          matches = matches.filter(match => match.gender === "male")
        }
        this.matches = matches;
        
        // Auto-select first match if available
        if (matches.length > 0 && !this.selectedMatch) {
          this.selectedMatch = matches[0];
        }
      } catch (err) {
        console.error('Failed to fetch matches:', err);
        this.matches = [];
      } finally {
        this.loadingMatches = false;
      }
    }
  },

  async mounted() {
    // Load Razorpay script if not already loaded
    if (!window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
    
    // Fetch matches
    await this.fetchMatches();
  }
};
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.upgrade-container {
  min-height: 100vh;
  background: #f8fafc;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', sans-serif;
  position: relative;
}

/* Background */
.bg-gradient {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(145deg, #fef2f2 0%, #fef8e8 100%);
  z-index: -1;
}

/* Header */
.header-section {
  text-align: center;
  padding: 48px 24px 40px;
}

.back-link {
  position: absolute;
  top: 24px;
  left: 24px;
  background: white;
  border: none;
  padding: 8px 20px;
  border-radius: 40px;
  font-size: 14px;
  color: #e11d48;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.2s;
  z-index: 10;
}

.back-link:hover {
  transform: translateX(-2px);
  box-shadow: 0 4px 12px rgba(225, 29, 72, 0.15);
}

.badge {
  display: inline-block;
  background: #ffe4e6;
  color: #e11d48;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 30px;
  letter-spacing: 1px;
  margin-bottom: 20px;
}

.header-content h1 {
  font-size: 48px;
  font-weight: 800;
  color: #1e1e2a;
  margin-bottom: 12px;
}

.header-content .highlight {
  background: linear-gradient(135deg, #e11d48, #f97316);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.header-content p {
  font-size: 16px;
  color: #64748b;
}

/* Two Column Layout */
.upgrade-layout {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px 24px;
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
}

/* Left Column - Match List */
.match-list-section {
  flex: 1;
  min-width: 300px;
  background: white;
  border-radius: 28px;
  padding: 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
  height: fit-content;
  max-height: 600px;
  overflow-y: auto;
}

.section-header {
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #ffe4e6;
}

.section-header h3 {
  font-size: 20px;
  font-weight: 700;
  color: #1e1e2a;
  margin-bottom: 4px;
}

.section-header p {
  font-size: 13px;
  color: #64748b;
}

.section-header .warning-text {
  color: #e11d48;
  font-weight: 600;
}

.section-header strong {
  color: #e11d48;
}

/* Matches List */
.matches-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.match-list-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid #f0f2f5;
  background: white;
}

.match-list-item:hover {
  background: #fef5f7;
  transform: translateX(4px);
  border-color: #ffe4e6;
}

.match-list-item.selected {
  background: linear-gradient(135deg, #fef5f7, #fff0f3);
  border: 2px solid #e11d48;
  box-shadow: 0 4px 12px rgba(225, 29, 72, 0.1);
}

.match-avatar-small {
  position: relative;
}

.match-avatar-small img {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #ffe4e6;
}

.match-list-item.selected .match-avatar-small img {
  border-color: #e11d48;
}

.online-dot {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  background: #4caf50;
  border-radius: 50%;
  border: 2px solid white;
}

.match-info-small {
  flex: 1;
}

.match-info-small h4 {
  font-size: 16px;
  font-weight: 700;
  color: #1e1e2a;
  margin-bottom: 4px;
}

.match-info-small p {
  font-size: 11px;
  color: #94a3b8;
}

.match-select-indicator .selected-check {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: #e11d48;
  color: white;
  border-radius: 50%;
  font-size: 14px;
  font-weight: bold;
}

/* Loading & Empty States */
.loading-matches {
  text-align: center;
  padding: 40px 20px;
}

.spinner-small {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #e11d48;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 12px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.no-matches {
  text-align: center;
  padding: 40px 20px;
}

.no-matches-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.no-matches p {
  color: #64748b;
  margin-bottom: 16px;
}

.explore-matches-btn {
  background: linear-gradient(135deg, #e11d48, #f97316);
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 40px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.explore-matches-btn:hover {
  transform: scale(1.02);
}

/* Right Column - Pricing Section */
.pricing-section {
  flex: 2;
  min-width: 500px;
}

.pricing-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 24px;
}

/* Card */
.pricing-card {
  flex: 1;
  min-width: 260px;
  background: white;
  border-radius: 28px;
  padding: 24px 20px;
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f5f9;
}

.pricing-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
  filter: grayscale(0.1);
}

.pricing-card.disabled:hover {
  transform: none;
}

.pricing-card:not(.disabled):hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.15);
}

.card-active {
  border: 2px solid #e11d48;
  box-shadow: 0 20px 35px -12px rgba(225, 29, 72, 0.2);
}

/* Popular Card */
.popular {
  border: 2px solid #e11d48;
  background: linear-gradient(145deg, #ffffff, #fffafb);
  transform: scale(1.02);
}

.popular-tag {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #e11d48, #f97316);
  color: white;
  font-size: 12px;
  font-weight: 700;
  padding: 5px 16px;
  border-radius: 30px;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(225, 29, 72, 0.3);
}

/* Card Top */
.card-top {
  text-align: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f2f5;
}

.plan-name {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 12px;
}

.plan-price {
  margin-bottom: 8px;
}

.currency {
  font-size: 18px;
  font-weight: 600;
  color: #475569;
  vertical-align: top;
}

.amount {
  font-size: 42px;
  font-weight: 800;
  color: #e11d48;
  letter-spacing: -1px;
}

.period {
  font-size: 13px;
  color: #94a3b8;
  font-weight: 400;
}

.plan-desc {
  font-size: 12px;
  color: #64748b;
  margin-top: 8px;
}

.savings {
  font-size: 10px;
  font-weight: 600;
  color: #10b981;
  background: #d1fae5;
  display: inline-block;
  padding: 2px 8px;
  border-radius: 20px;
  margin-top: 8px;
}

/* Features */
.card-features {
  margin: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.feature {
  font-size: 13px;
  color: #334155;
  display: flex;
  align-items: center;
  gap: 8px;
}

.feature span {
  width: 20px;
  height: 20px;
  background: #e11d4810;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: bold;
  color: #e11d48;
}

/* Buttons */
.plan-button {
  width: 100%;
  padding: 12px;
  border-radius: 50px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s ease;
  border: none;
}

.plan-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.basic-button {
  background: #f1f5f9;
  color: #1e293b;
}

.basic-button:not(:disabled):hover {
  background: #e2e8f0;
  transform: scale(1.02);
}

.plus-button {
  background: linear-gradient(135deg, #e11d48, #f97316);
  color: white;
  box-shadow: 0 6px 14px rgba(225, 29, 72, 0.3);
}

.plus-button:not(:disabled):hover {
  transform: scale(1.02);
  box-shadow: 0 8px 20px rgba(225, 29, 72, 0.4);
}

.pro-button {
  background: #1e293b;
  color: white;
}

.pro-button:not(:disabled):hover {
  background: #0f172a;
  transform: scale(1.02);
}

/* Trust Bar */
.trust-bar {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 32px;
  padding: 32px 24px 60px;
  border-top: 1px solid #e2e8f0;
  max-width: 900px;
  margin: 0 auto;
}

.trust-item {
  font-size: 14px;
  color: #475569;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Loading Overlay */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  background: white;
  border-radius: 24px;
  padding: 32px 48px;
  text-align: center;
  box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.2);
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #e11d48;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

.loading-spinner p {
  color: #1e293b;
  font-weight: 500;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
}

.modal-content {
  background: white;
  border-radius: 32px;
  padding: 40px 32px;
  text-align: center;
  max-width: 380px;
  width: 90%;
  animation: modalIn 0.3s ease;
}

.success-modal {
  border-top: 5px solid #10b981;
}

.error-modal {
  border-top: 5px solid #ef4444;
}

@keyframes modalIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-icon {
  display: none;
  font-size: 56px;
  margin-bottom: 16px;
}

.modal-content h2 {
  font-size: 24px;
  font-weight: 800;
  margin-bottom: 12px;
}

.success-modal h2 {
  color: #10b981;
}

.error-modal h2 {
  color: #ef4444;
}

.modal-content p {
  color: #475569;
  margin-bottom: 8px;
}

.modal-content strong {
  color: #1e293b;
}

.payment-details {
  background: #f8fafc;
  padding: 12px;
  border-radius: 12px;
  margin: 16px 0;
  font-size: 12px;
}

.payment-details span {
  font-family: monospace;
  color: #e11d48;
  font-weight: 600;
}

.modal-note {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 8px;
}

.modal-button {
  background: linear-gradient(135deg, #e11d48, #f97316);
  border: none;
  padding: 12px 24px;
  border-radius: 50px;
  color: white;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  margin-top: 20px;
  transition: all 0.2s;
}

.modal-button:hover {
  transform: scale(1.02);
  box-shadow: 0 8px 20px rgba(225, 29, 72, 0.3);
}

.error-button {
  background: #ef4444;
}

.error-button:hover {
  background: #dc2626;
}

.modal-enter-active, .modal-leave-active {
  transition: opacity 0.3s;
}

.modal-enter, .modal-leave-to {
  opacity: 0;
}

/* Responsive */
@media (max-width: 1024px) {
  .upgrade-layout {
    flex-direction: column;
  }
  
  .match-list-section {
    max-height: 400px;
  }
  
  .pricing-section {
    min-width: auto;
  }
}

@media (max-width: 768px) {
  .header-content h1 {
    font-size: 34px;
  }
  
  .pricing-grid {
    gap: 20px;
  }
  
  .pricing-card {
    min-width: 240px;
  }
  
  .popular {
    transform: scale(1);
  }
  
  .trust-bar {
    gap: 20px;
  }
  
  .back-link {
    top: 16px;
    left: 16px;
    padding: 6px 16px;
    font-size: 12px;
  }
}

@media (max-width: 640px) {
  .header-section {
    padding: 40px 20px 24px;
  }
  
  .header-content h1 {
    font-size: 28px;
  }
  
  .upgrade-layout {
    padding: 16px;
  }
  
  .pricing-card {
    padding: 20px 16px;
  }
  
  .amount {
    font-size: 36px;
  }
  
  .trust-bar {
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  
  .match-list-item {
    padding: 12px;
  }
  
  .match-avatar-small img {
    width: 50px;
    height: 50px;
  }
}
</style>