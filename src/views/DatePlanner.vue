<template>
  <div class="date-planner-page" v-if="person">
    <!-- PREMIUM HEADER WITH GLASS EFFECT -->
    <div class="planner-header">
      <div class="header-glow"></div>
      <div class="planner-user">
        <div class="avatar-wrapper">
          <img :src="person.profile_photo" class="planner-avatar" />
          <div class="avatar-ring"></div>
        </div>
        <div class="user-info">
          <h2>Plan a Perfect Date</h2>
          <p>with <span class="highlight">{{ person.first_name }}</span> <span class="heart-beat">💖</span></p>
        </div>
      </div>
      <div class="header-stats">
        <div class="stat-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <span>Dream Date</span>
        </div>
      </div>
    </div>

    <!-- FLOATING AI ASSISTANT BUTTON -->
    <div class="floating-ai-btn" @click="openAIAssistant">
      <div class="ai-btn-pulse"></div>
      <div class="ai-btn-content">
        <span class="ai-emoji">🤖</span>
        <span class="ai-btn-text">AI Date Planner</span>
      </div>
      <div class="ai-btn-glow"></div>
    </div>

    <!-- AI ASSISTANT MODAL -->
    <transition name="modal-slide">
      <div v-if="showAIModal" class="ai-modal-overlay" @click.self="closeAIAssistant">
        <div class="ai-modal">
          <div class="ai-modal-header">
            <div class="ai-header-left">
              <div class="ai-avatar">
                <span>🤖</span>
                <div class="ai-online"></div>
              </div>
              <div class="ai-header-info">
                <h3>AI Date Planner</h3>
                <p>Your personal dating coach</p>
              </div>
            </div>
            <button class="ai-close-btn" @click="closeAIAssistant">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div class="ai-modal-body" ref="aiModalBody">
            <div class="ai-messages">
              <div v-for="(msg, idx) in aiMessages" :key="idx" :class="['ai-message', msg.type]">
                <div class="ai-message-avatar">
                  {{ msg.type === 'ai' ? '🤖' : '👤' }}
                </div>
                <div class="ai-message-bubble">
                  <div class="ai-message-text">{{ msg.text }}</div>
                  <div class="ai-message-time">{{ msg.time }}</div>
                </div>
              </div>
              <div v-if="aiTyping" class="ai-message ai">
                <div class="ai-message-avatar">🤖</div>
                <div class="ai-message-bubble typing-bubble">
                  <div class="typing-dots">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="ai-suggestions">
            <button 
              v-for="topic in aiTopics" 
              :key="topic" 
              @click="askAI(topic)" 
              class="ai-suggestion-chip"
            >
              {{ topic }}
            </button>
          </div>

          <div class="ai-modal-footer">
            <div class="ai-input-wrapper">
              <input 
                type="text" 
                v-model="aiQuestion" 
                @keyup.enter="sendAIMessage"
                placeholder="Ask me anything about your date..."
                class="ai-input-field"
              />
              <button @click="sendAIMessage" class="ai-send-button" :disabled="!aiQuestion.trim()">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- CATEGORY FILTER - MODERN DESIGN -->
    <div class="planner-filters">
      <button 
        v-for="type in categories"
        :key="type"
        :class="{ active: selectedCategory === type }"
        @click="selectedCategory = type"
      >
        <span class="filter-icon">{{ getFilterIcon(type) }}</span>
        <span>{{ type }}</span>
      </button>
    </div>

    <!-- DATE SUGGESTIONS GRID -->
    <div class="planner-grid">
      <div 
        v-for="(place, index) in filteredSuggestions"
        :key="index"
        class="planner-card"
        :style="{ animationDelay: `${index * 0.1}s` }"
      >
        <div class="card-image">
          <img :src="place.image" :alt="place.title" />
          <div class="card-type-badge">{{ place.type }}</div>
          <div class="card-overlay"></div>
        </div>
        <div class="planner-info">
          <h4>{{ place.title }}</h4>
          <p>{{ place.description }}</p>
          <div class="card-location">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>{{ place.location }}</span>
          </div>
          <button class="book-btn" @click="openScheduleModal(place)">
            <span>Schedule Date</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>
        </div>
      </div>
    </div>

    <!-- PENDING INVITATIONS SECTION -->
    <div v-if="pendingInvitations.length" class="pending-invitations">
      <div class="section-header">
        <div class="section-icon">💌</div>
        <h3>Pending Date Invitations</h3>
        <span class="pending-count">{{ pendingInvitations.length }}</span>
      </div>
      <div class="invitations-grid">
        <div v-for="invite in pendingInvitations" :key="invite.id" class="invite-card">
          <div class="invite-image">
            <img :src="imageUrl(invite.place_image)" />
            <div class="invite-type">{{ invite.place_type }}</div>
          </div>
          <div class="invite-content">
            <h4>{{ invite.place_title }}</h4>
            <div class="invite-details">
              <div class="detail-item">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                <span>{{ invite.place_location }}</span>
              </div>
              <div class="detail-item">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                <span>{{ formatDate(invite.schedule_date) }} at {{ invite.schedule_time }}</span>
              </div>
              <div class="detail-item" v-if="invite.note">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                <span>{{ invite.note }}</span>
              </div>
            </div>
            <div class="invite-actions">
              <button class="accept-btn" @click="acceptInvite(invite.id)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                Accept
              </button>
              <button class="decline-btn" @click="declineInvite(invite.id)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                Decline
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- SCHEDULE DATE MODAL -->
    <transition name="modal-fade">
      <div v-if="showScheduleModal" class="modal-overlay" @click.self="closeScheduleModal">
        <div class="schedule-modal">
          <div class="modal-header">
            <div class="modal-icon">💖</div>
            <h3>Schedule Your Dream Date</h3>
            <button class="modal-close" @click="closeScheduleModal">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <p class="selected-place">with <strong>{{ person.first_name }}</strong> at <strong>{{ selectedPlace?.title }}</strong></p>
          
          <div class="form-group">
            <label>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              Select Date
            </label>
            <input type="date" v-model="schedule.date" :min="minDate" />
          </div>
          
          <div class="form-group">
            <label>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              Select Time
            </label>
            <input type="time" v-model="schedule.time" />
          </div>
          
          <div class="form-group">
            <label>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              Special Message (Optional)
            </label>
            <textarea
              v-model="schedule.note"
              placeholder="Write something sweet..."
              rows="3"
            ></textarea>
          </div>
          
          <button class="confirm-btn" @click="inviteForDate">
            <span>Send Invitation 💌</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import axios from "axios"
import { useToastStore } from "@/stores/toast"

export default {
  name: "DatePlanner",
  data() {
    return {
      showAIModal: false,
      aiMessages: [],
      aiQuestion: "",
      aiTyping: false,
      aiTopics: [
        "💍 What should I wear?",
        "💬 Conversation starters",
        "🧴 Best perfume for date",
        "✨ Date etiquette tips",
        "😊 How to impress them",
        "🚩 Red flags to watch",
        "🎁 Should I bring a gift?",
        "🍽️ Who should pay?"
      ],
      pendingInvitations: [],
      toast: useToastStore(),
      showScheduleModal: false,
      selectedPlace: null,
      schedule: {
        date: "",
        time: "",
        note: ""
      },
      person: null,
      matchStatus: null,
      selectedCategory: "All",
      categories: ["All", "Cafe", "Hotel", "Experience"],
      currentUserName: "",
      suggestions: [
        {
          title: "Romantic Rooftop Café",
          description: "Candlelight dinner with breathtaking skyline views. Perfect for intimate conversations.",
          type: "Cafe",
          image: "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=500",
          location: "Skyline Rooftop Cafe, Mumbai"
        },
        {
          title: "Luxury Boutique Hotel",
          description: "Private suite with spa access, infinity pool, and world-class dining.",
          type: "Hotel",
          image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500",
          location: "The Taj Mahal Palace, Mumbai"
        },
        {
          title: "Sunset Yacht Experience",
          description: "Private sunset cruise with champagne dinner and live music.",
          type: "Experience",
          image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500",
          location: "Gateway of India, Mumbai"
        },
        {
          title: "Cozy Coffee House",
          description: "Warm ambiance, artisanal coffee, and delicious pastries.",
          type: "Cafe",
          image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=500",
          location: "Blue Tokai, Mumbai"
        },
        {
          title: "Beachside Resort",
          description: "Luxury beachfront resort with private cabanas and sunset views.",
          type: "Hotel",
          image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500",
          location: "Taj Exotica, Goa"
        },
        {
          title: "Art & Wine Night",
          description: "Paint and sip experience with live music and fine wine.",
          type: "Experience",
          image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=500",
          location: "Art Guild House, Mumbai"
        }
      ]
    }
  },

  computed: {
    filteredSuggestions() {
      if (this.selectedCategory === "All") return this.suggestions
      return this.suggestions.filter(item => item.type === this.selectedCategory)
    },
    minDate() {
      const today = new Date()
      return today.toISOString().split('T')[0]
    }
  },

  async mounted() {
    await this.loadCurrentUser()
    await this.fetchPerson()
    await this.checkMatchStatus()
    this.fetchPendingInvitations()
    this.initializeAIChat()
    if (this.matchStatus !== "matched") {
      this.$router.push("/")
    }
  },

  methods: {
    async loadCurrentUser() {
      try {
        const token = localStorage.getItem("token")
        const res = await axios.get("https://companion.ajaywatpade.in/api/me", {
          headers: { Authorization: `Bearer ${token}` }
        })
        this.currentUserName = res.data.first_name || "Friend"
      } catch (err) {
        this.currentUserName = "there"
      }
    },

    initializeAIChat() {
      this.aiMessages = [
        {
          type: "ai",
          text: `✨ Hey ${this.currentUserName}! I'm your AI Date Planning Assistant. I'm here to help you plan the perfect first date with ${this.person?.first_name || "your match"}! 💕\n\nFeel free to ask me about:\n• What to wear 👔\n• Conversation starters 💬\n• Best perfumes 🧴\n• Date etiquette ✨\n• And much more!`,
          time: this.getCurrentTime()
        }
      ]
    },

    getCurrentTime() {
      return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },

    openAIAssistant() {
      this.showAIModal = true
      this.$nextTick(() => {
        this.scrollAIToBottom()
      })
    },

    closeAIAssistant() {
      this.showAIModal = false
    },

    async sendAIMessage() {
      if (!this.aiQuestion.trim()) return
      
      const userMessage = this.aiQuestion.trim()
      this.aiMessages.push({
        type: "user",
        text: userMessage,
        time: this.getCurrentTime()
      })
      
      this.aiQuestion = ""
      this.aiTyping = true
      this.scrollAIToBottom()
      
      setTimeout(() => {
        const response = this.getAIResponse(userMessage)
        this.aiMessages.push({
          type: "ai",
          text: response,
          time: this.getCurrentTime()
        })
        this.aiTyping = false
        this.scrollAIToBottom()
      }, 1000)
    },

    getAIResponse(question) {
      const lowerQ = question.toLowerCase()
      const name = this.currentUserName
      const dateName = this.person?.first_name || "your date"
      
      if (lowerQ.includes("wear") || lowerQ.includes("cloth")) {
        return `👔 Great question ${name}! For a first date with ${dateName}, I recommend:\n\n• Smart casual is always safe - nice jeans/pants with a crisp shirt or blouse\n• Avoid overly formal or too casual (no gym clothes!)\n• Wear something you feel confident and comfortable in\n• Check the venue - rooftop cafe calls for slightly dressier than a coffee shop\n• Layer up! You can always remove a jacket if needed\n\n💡 Pro tip: Wear one small accessory (watch, bracelet, necklace) that can be a conversation starter!`
      }
      
      if (lowerQ.includes("perfume") || lowerQ.includes("smell") || lowerQ.includes("fragrance") || lowerQ.includes("scent")) {
        return `🧴 Excellent thinking ${name}! Scent is powerful for first impressions:\n\n• Go LIGHT - one spray on each wrist and behind ears is plenty\n• Recommended for men: Dior Sauvage, Bleu de Chanel, Acqua di Gio\n• Recommended for women: Marc Jacobs Daisy, Chanel Chance, Jo Malone Peony\n• Avoid strong, overpowering scents - you want them to lean in, not back away\n• Fresh, clean scents work best for daytime dates\n• Apply 30 minutes before meeting - let it settle naturally\n\n💡 Pro tip: Your natural scent + a subtle cologne/perfume = irresistible!`
      }
      
      if (lowerQ.includes("conversation") || lowerQ.includes("talk") || lowerQ.includes("say") || lowerQ.includes("start")) {
        return `💬 Amazing question ${name}! Here are proven conversation starters:\n\n🔥 Opening lines:\n• "I love this place! Have you been here before?"\n• "Your profile mentioned [interest] - tell me more about that!"\n• "What's the best thing that happened to you this week?"\n\n🎯 Deepen the connection:\n• FORD method: Family, Occupation, Recreation, Dreams\n• "What's something you're passionate about right now?"\n• "If you could travel anywhere tomorrow, where would you go?"\n\n⚠️ Avoid: exes, politics, negative topics, interview-style questions\n\n💡 Pro tip: Listen more than you talk - people love feeling heard!`
      }
      
      if (lowerQ.includes("etiquette") || lowerQ.includes("manners") || lowerQ.includes("tips")) {
        return `✨ You're so thoughtful ${name}! Here are key first date etiquette tips:\n\n📱 Phone away! (Seriously, put it on silent)\n⏰ Arrive 5-10 minutes early\n🍽️ Let them order first, offer to share dishes\n💬 Active listening - nod, ask follow-ups, make eye contact\n🙏 Offer to pay gracefully (or suggest splitting if offered)\n🚪 Walk them to their car/transport at the end\n\n💡 Golden rule: Treat staff with kindness - it shows your true character!\n\nMost importantly ${name}: Be authentically YOU. That's what they matched with!`
      }
      
      if (lowerQ.includes("impress") || lowerQ.includes("wow") || lowerQ.includes("special")) {
        return `🌟 You want to impress ${dateName}? I love your energy ${name}!\n\n✨ Small gestures that make BIG impressions:\n• Remember something from their profile and ask about it\n• Compliment something specific (not just "you look nice")\n• Bring a small thoughtful gift (a flower, their favorite candy)\n• Show genuine curiosity about their passions\n• Share something vulnerable about yourself first\n\n💡 The ultimate secret: Confidence + Kindness = Unforgettable!\n\nYou've got this ${name}! 💪`
      }
      
      if (lowerQ.includes("red flag") || lowerQ.includes("warning") || lowerQ.includes("avoid")) {
        return `🚩 Smart to be aware ${name}! Here are red flags to watch for:\n\n⚠️ Talks only about themselves\n⚠️ Rude to service staff\n⚠️ Constantly on phone\n⚠️ Asks overly personal/financial questions\n⚠️ Disrespects your boundaries\n⚠️ Talks badly about exes\n⚠️ Rushes physical intimacy\n\n💡 Trust your gut ${name}! If something feels off, it probably is.\n\nRemember: A healthy date feels safe, respectful, and FUN!`
      }
      
      if (lowerQ.includes("gift") || lowerQ.includes("present") || lowerQ.includes("bring")) {
        return `🎁 Thoughtful question ${name}! Here's my advice on gifts:\n\n✅ GOOD ideas:\n• A single flower (classic and sweet)\n• Their favorite coffee/tea\n• A small book you love\n• Something related to their hobby\n\n❌ AVOID:\n• Expensive gifts (creates pressure)\n• Perfume (too personal for first date)\n• Jewelry (too serious)\n\n💡 Best gift of all? Your genuine attention and interest!`
      }
      
      if (lowerQ.includes("pay") || lowerQ.includes("bill") || lowerQ.includes("who pays")) {
        return `💰 Great question ${name}! Here's modern dating etiquette:\n\n• If you invited, offer to pay\n• Suggest splitting the bill casually\n• Let them contribute if they insist\n• "I'll get this one, you can get the next?"\n\n💡 Most important: Be gracious either way! A simple "thank you" goes a long way.`
      }
      
      const fallbacks = [
        `💭 That's a great question ${name}! For a first date with ${dateName}, focus on being present and authentic. Would you like me to give you specific tips on any particular aspect?`,
        
        `✨ Hey ${name}! Every date is unique. What specifically are you curious about? Outfits, conversation, venue tips, or something else?`,
        
        `💡 ${name}, here's my best advice: Be yourself, listen actively, and don't put too much pressure on the outcome. Would you like me to elaborate on any topic?`,
        
        `🎯 Great thinking ${name}! First dates are about connection, not perfection. Ask open-ended questions, show genuine interest, and remember - they're probably nervous too! 💕`
      ]
      
      return fallbacks[Math.floor(Math.random() * fallbacks.length)]
    },

    askAI(topic) {
      this.aiQuestion = topic
      this.sendAIMessage()
    },

    scrollAIToBottom() {
      this.$nextTick(() => {
        const container = this.$refs.aiModalBody
        if (container) {
          container.scrollTop = container.scrollHeight
        }
      })
    },

    getFilterIcon(type) {
      const icons = {
        All: "✨",
        Cafe: "☕",
        Hotel: "🏨",
        Experience: "🎨"
      }
      return icons[type] || "📍"
    },

    formatDate(date) {
      return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    },

    imageUrl(path) {
      if (!path) return "/default-avatar.png"
      if (path.startsWith("http")) return path
      return 'https://companion.ajaywatpade.in/dating-backend/public/storage/' + path
    },

    async fetchPendingInvitations() {
      const token = localStorage.getItem("token")
      const res = await axios.get(
        "https://companion.ajaywatpade.in/api/my-date-invitations",
        { headers: { Authorization: `Bearer ${token}` } }
      )
      this.pendingInvitations = res.data.invitations || []
    },

    async acceptInvite(id) {
      const token = localStorage.getItem("token")
      await axios.post(
        `https://companion.ajaywatpade.in/api/accept-invitation/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      this.toast.show("Date invitation accepted! 🎉", "success")
      this.fetchPendingInvitations()
    },

    async declineInvite(id) {
      const token = localStorage.getItem("token")
      await axios.post(
        `https://companion.ajaywatpade.in/api/decline-invitation/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      this.toast.show("Invitation declined", "info")
      this.fetchPendingInvitations()
    },

    async inviteForDate() {
      if (!this.schedule.date || !this.schedule.time) {
        this.toast.show("Please select date & time 💖", "error")
        return
      }

      try {
        await axios.post(
          "https://companion.ajaywatpade.in/api/invite-date",
          {
            invitee_id: this.person.id,
            place_title: this.selectedPlace.title,
            place_type: this.selectedPlace.type,
            place_image: this.selectedPlace.image,
            place_location: this.selectedPlace.location,
            schedule_date: this.schedule.date,
            schedule_time: this.schedule.time,
            note: this.schedule.note
          },
          {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
          }
        )
        this.toast.show(`Invitation sent to ${this.person.first_name} 💌`, "success")
        this.closeScheduleModal()
      } catch (error) {
        console.error(error)
        this.toast.show("Failed to send invitation 😢", "error")
      }
    },

    openScheduleModal(place) {
      this.selectedPlace = place
      this.showScheduleModal = true
    },

    closeScheduleModal() {
      this.showScheduleModal = false
      this.schedule = { date: "", time: "", note: "" }
    },

    async fetchPerson() {
      const res = await axios.get(
        `https://companion.ajaywatpade.in/api/users/${this.$route.params.id}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      if (res.data.success) {
        const user = res.data.user
        this.person = {
          ...user,
          profile_photo: `https://companion.ajaywatpade.in/${user.profile_photo}`
        }
      }
    },

    async checkMatchStatus() {
      const res = await axios.post(
        "https://companion.ajaywatpade.in/api/match-status",
        { user_id: this.$route.params.id },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      )
      this.matchStatus = res.data.status
    }
  }
}
</script>

<style scoped>
/* Keep all your existing styles exactly as they were */

/* Add these new styles for the floating AI button and modal */

/* Floating AI Button */
.floating-ai-btn {
  position: fixed;
  bottom: 100px;
  right: 20px;
  z-index: 100;
  cursor: pointer;
  animation: floatIn 0.5s ease-out;
}

@keyframes floatIn {
  from {
    opacity: 0;
    transform: translateY(50px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ai-btn-content {
  background: linear-gradient(135deg, #667eea, #764ba2);
  padding: 12px 20px;
  border-radius: 50px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: white;
  font-weight: 600;
  font-size: 14px;
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  position: relative;
  z-index: 2;
}

.floating-ai-btn:hover .ai-btn-content {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 12px 30px rgba(102, 126, 234, 0.6);
}

.ai-emoji {
  font-size: 22px;
  animation: wave 2s ease-in-out infinite;
}

@keyframes wave {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(15deg); }
  75% { transform: rotate(-10deg); }
}

.ai-btn-text {
  letter-spacing: 0.5px;
}

.ai-btn-pulse {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  background: rgba(102, 126, 234, 0.4);
  border-radius: 50px;
  transform: translate(-50%, -50%);
  animation: pulse-ring 2s ease-out infinite;
  z-index: 1;
}

@keyframes pulse-ring {
  0% {
    width: 100%;
    height: 100%;
    opacity: 0.6;
  }
  100% {
    width: 140%;
    height: 160%;
    opacity: 0;
  }
}

.ai-btn-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 50px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  filter: blur(15px);
  opacity: 0.5;
  z-index: 0;
  transition: opacity 0.3s;
}

.floating-ai-btn:hover .ai-btn-glow {
  opacity: 0.8;
}

/* AI Modal */
.ai-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.ai-modal {
  width: 90%;
  max-width: 420px;
  height: 80vh;
  max-height: 650px;
  background: white;
  border-radius: 32px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: modalPop 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes modalPop {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.ai-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.ai-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ai-avatar {
  position: relative;
  width: 48px;
  height: 48px;
  background: rgba(255,255,255,0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.ai-online {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  background: #4caf50;
  border-radius: 50%;
  border: 2px solid white;
  animation: onlinePulse 2s infinite;
}

@keyframes onlinePulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.7; }
}

.ai-header-info h3 {
  color: white;
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 2px 0;
}

.ai-header-info p {
  color: rgba(255,255,255,0.8);
  font-size: 11px;
  margin: 0;
}

.ai-close-btn {
  background: rgba(255,255,255,0.2);
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.ai-close-btn:hover {
  background: rgba(255,255,255,0.3);
  transform: rotate(90deg);
}

.ai-close-btn svg {
  stroke: white;
}

.ai-modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f8f9fc;
}

.ai-messages {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ai-message {
  display: flex;
  gap: 10px;
  animation: messageSlide 0.3s ease-out;
}

@keyframes messageSlide {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.ai-message-avatar {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.ai-message.user .ai-message-avatar {
  background: linear-gradient(135deg, #ff4d6d, #ff2e63);
}

.ai-message-bubble {
  flex: 1;
  max-width: 85%;
}

.ai-message.user .ai-message-bubble {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.ai-message-text {
  background: white;
  padding: 10px 14px;
  border-radius: 18px;
  font-size: 13px;
  line-height: 1.5;
  color: #333;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  white-space: pre-line;
}

.ai-message.user .ai-message-text {
  background: linear-gradient(135deg, #ff4d6d, #ff2e63);
  color: white;
}

.ai-message-time {
  font-size: 10px;
  color: #aaa;
  margin-top: 4px;
  padding: 0 8px;
}

.ai-message.user .ai-message-time {
  text-align: right;
}

.typing-bubble {
  padding: 12px 16px;
  background: white;
  border-radius: 18px;
  width: fit-content;
}

.typing-dots {
  display: flex;
  gap: 4px;
}

.typing-dots span {
  width: 6px;
  height: 6px;
  background: #999;
  border-radius: 50%;
  animation: typingBounce 1.4s ease-in-out infinite;
}

.typing-dots span:nth-child(1) { animation-delay: 0s; }
.typing-dots span:nth-child(2) { animation-delay: 0.2s; }
.typing-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes typingBounce {
  0%, 60%, 100% { transform: translateY(0); }
  30% { transform: translateY(-6px); }
}

.ai-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 16px;
  background: white;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
}

.ai-suggestion-chip {
  background: #f0f0f5;
  border: none;
  padding: 6px 14px;
  border-radius: 30px;
  font-size: 11px;
  font-weight: 500;
  color: #667eea;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ai-suggestion-chip:hover {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  transform: translateY(-2px);
}

.ai-modal-footer {
  padding: 12px 16px;
  background: white;
}

.ai-input-wrapper {
  display: flex;
  gap: 10px;
  align-items: center;
}

.ai-input-field {
  flex: 1;
  padding: 12px 16px;
  border: 1.5px solid #e0e0e0;
  border-radius: 30px;
  font-size: 13px;
  outline: none;
  transition: all 0.2s;
}

.ai-input-field:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.ai-send-button {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.ai-send-button:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.ai-send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ai-send-button svg {
  stroke: white;
}

.modal-slide-enter-active,
.modal-slide-leave-active {
  transition: all 0.3s ease;
}

.modal-slide-enter,
.modal-slide-leave-to {
  opacity: 0;
}

.modal-slide-enter .ai-modal,
.modal-slide-leave-to .ai-modal {
  transform: scale(0.9);
}

.date-planner-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fdf8f9 0%, #ffffff 100%);
  padding: 20px;
}

/* ================= PREMIUM HEADER ================= */
.planner-header {
  background: linear-gradient(135deg, #ff4d6d, #ff2e63, #ff6b8a);
  border-radius: 32px;
  padding: 24px;
  margin-bottom: 28px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 20px 35px -10px rgba(255, 46, 99, 0.3);
}

.header-glow {
  position: absolute;
  top: -50%;
  right: -20%;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(255,255,255,0.3), transparent);
  border-radius: 50%;
  animation: float 6s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-15px) scale(1.05); }
}

.planner-user {
  display: flex;
  align-items: center;
  gap: 18px;
  position: relative;
  z-index: 2;
}

.avatar-wrapper {
  position: relative;
}

.planner-avatar {
  width: 65px;
  height: 65px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid white;
  box-shadow: 0 8px 20px rgba(0,0,0,0.2);
}

.avatar-ring {
  position: absolute;
  top: -3px;
  left: -3px;
  right: -3px;
  bottom: -3px;
  border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.5);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50% { transform: scale(1.1); opacity: 0.2; }
}

.user-info h2 {
  color: white;
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.user-info p {
  color: rgba(255,255,255,0.9);
  font-size: 14px;
  margin: 0;
}

.highlight {
  font-weight: 700;
  text-shadow: 0 1px 2px rgba(0,0,0,0.1);
}

.heart-beat {
  display: inline-block;
  animation: heartbeat 1.2s ease-in-out infinite;
}

@keyframes heartbeat {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

.header-stats {
  position: absolute;
  bottom: 16px;
  right: 20px;
  z-index: 2;
}

.stat-badge {
  background: rgba(255,255,255,0.2);
  backdrop-filter: blur(10px);
  padding: 6px 14px;
  border-radius: 30px;
  display: flex;
  align-items: center;
  gap: 6px;
  color: white;
  font-size: 11px;
  font-weight: 500;
}

/* ================= FILTERS ================= */
.planner-filters {
  display: flex;
  gap: 12px;
  margin-bottom: 28px;
  overflow-x: auto;
  padding-bottom: 8px;
  scrollbar-width: none;
}

.planner-filters::-webkit-scrollbar {
  display: none;
}

.planner-filters button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: white;
  border: none;
  border-radius: 50px;
  font-size: 13px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  white-space: nowrap;
}

.planner-filters button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.1);
}

.planner-filters .active {
  background: linear-gradient(135deg, #ff4d6d, #ff2e63);
  color: white;
  box-shadow: 0 6px 16px rgba(255, 46, 99, 0.3);
}

.filter-icon {
  font-size: 16px;
}

/* ================= GRID ================= */
.planner-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

/* ================= CARD ================= */
.planner-card {
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0,0,0,0.08);
  transition: all 0.3s cubic-bezier(0.23, 1, 0.32, 1);
  animation: cardFadeIn 0.5s ease-out backwards;
}

@keyframes cardFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.planner-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 35px -12px rgba(255, 46, 99, 0.2);
}

.card-image {
  position: relative;
  overflow: hidden;
  height: 180px;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.planner-card:hover .card-image img {
  transform: scale(1.08);
}

.card-type-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(0,0,0,0.7);
  backdrop-filter: blur(8px);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 600;
  color: white;
  z-index: 2;
}

.card-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.3) 100%);
  opacity: 0;
  transition: opacity 0.3s;
}

.planner-card:hover .card-overlay {
  opacity: 1;
}

.planner-info {
  padding: 16px;
}

.planner-info h4 {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 6px 0;
  color: #1a1a2e;
}

.planner-info p {
  font-size: 12px;
  color: #777;
  line-height: 1.4;
  margin: 0 0 10px 0;
}

.card-location {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #ff4d6d;
  margin-bottom: 14px;
}

.book-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: linear-gradient(135deg, #ff4d6d, #ff2e63);
  border: none;
  padding: 10px 16px;
  border-radius: 40px;
  color: white;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.book-btn:hover {
  transform: scale(1.02);
  box-shadow: 0 6px 18px rgba(255, 46, 99, 0.4);
}

/* ================= PENDING INVITATIONS ================= */
.pending-invitations {
  margin-top: 40px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #ffe2ea;
}

.section-icon {
  font-size: 28px;
}

.section-header h3 {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0;
}

.pending-count {
  background: #ff4d6d;
  color: white;
  padding: 2px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.invitations-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.invite-card {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  gap: 16px;
  box-shadow: 0 6px 18px rgba(0,0,0,0.06);
  transition: all 0.25s ease;
  border: 1px solid #f0f0f0;
}

.invite-card:hover {
  transform: translateX(4px);
  box-shadow: 0 10px 25px rgba(255, 46, 99, 0.12);
}

.invite-image {
  position: relative;
  width: 110px;
  flex-shrink: 0;
}

.invite-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.invite-type {
  position: absolute;
  bottom: 8px;
  left: 8px;
  background: rgba(0,0,0,0.7);
  backdrop-filter: blur(8px);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 9px;
  font-weight: 600;
  color: white;
}

.invite-content {
  flex: 1;
  padding: 14px 14px 14px 0;
}

.invite-content h4 {
  font-size: 15px;
  font-weight: 700;
  margin: 0 0 8px 0;
  color: #1a1a2e;
}

.invite-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #666;
}

.detail-item svg {
  flex-shrink: 0;
  color: #ff4d6d;
}

.invite-actions {
  display: flex;
  gap: 10px;
}

.accept-btn, .decline-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 30px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.accept-btn {
  background: linear-gradient(135deg, #28a745, #34ce57);
  color: white;
}

.decline-btn {
  background: linear-gradient(135deg, #dc3545, #ff6b6b);
  color: white;
}

.accept-btn:hover, .decline-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

/* ================= MODAL ================= */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  backdrop-filter: blur(8px);
  display: flex;
  justify-content: center;
  align-items: flex-end;
  z-index: 1000;
}

.modal-fade-enter-active, .modal-fade-leave-active {
  transition: opacity 0.25s;
}
.modal-fade-enter, .modal-fade-leave-to {
  opacity: 0;
}

.schedule-modal {
  width: 100%;
  max-width: 480px;
  background: white;
  border-radius: 32px 32px 0 0;
  padding: 24px;
  animation: slideUp 0.3s cubic-bezier(0.23, 1, 0.32, 1);
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.modal-icon {
  font-size: 32px;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #1a1a2e;
}

.modal-close {
  background: #f0f0f0;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #e0e0e0;
  transform: rotate(90deg);
}

.selected-place {
  text-align: center;
  padding: 12px;
  background: #fff0f3;
  border-radius: 20px;
  font-size: 13px;
  color: #666;
  margin-bottom: 20px;
}

.selected-place strong {
  color: #ff4d6d;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #555;
  margin-bottom: 6px;
}

.form-group input, .form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1.5px solid #eee;
  border-radius: 16px;
  font-size: 13px;
  transition: all 0.2s;
  outline: none;
}

.form-group input:focus, .form-group textarea:focus {
  border-color: #ff4d6d;
  box-shadow: 0 0 0 3px rgba(255, 77, 109, 0.1);
}

.confirm-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: linear-gradient(135deg, #ff4d6d, #ff2e63);
  border: none;
  padding: 14px;
  border-radius: 40px;
  color: white;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 8px;
}

.confirm-btn:hover {
  transform: scale(1.02);
  box-shadow: 0 8px 25px rgba(255, 46, 99, 0.4);
}

/* ================= RESPONSIVE ================= */
@media (max-width: 600px) {
  .date-planner-page {
    padding: 16px;
  }
  
  .invite-card {
    flex-direction: column;
  }
  
  .invite-image {
    width: 100%;
    height: 140px;
  }
  
  .invite-content {
    padding: 14px;
  }
  
  .planner-grid {
    grid-template-columns: 1fr;
  }
}
</style>