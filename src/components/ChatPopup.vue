<template>
  <div v-if="showChat && person && canChat" class="chat-fullscreen premium-chat">
    <!-- Premium Header with Glassmorphism -->
    <div class="chat-header premium-header">
      <div class="chat-user" @click="openUserProfile">
        <img :src="localPerson?.profile_photo || defaultAvatar" class="chat-avatar premium-avatar" />
        <div class="chat-user-info">
          <div class="chat-name-row">
            <span class="chat-name">{{ localPerson?.first_name || 'User' }}</span>
            <img
              v-if="localPerson?.verified_badge === 1"
              src="@/assets/verified1.png"
              class="chat-verified"
              alt="verified"
            />
          </div>
          <span class="chat-status premium-status">
            <span v-if="isTyping" class="typing-status">
              typing
              <span class="typing-dots"><span>.</span><span>.</span><span>.</span></span>
            </span>
            <span v-else>{{ isOnline ? 'Online' : lastSeenText }}</span>
          </span>
        </div>
      </div>

      <!-- Call Icons -->
      <div class="call-actions premium-call-actions">
        <button class="call-icon-btn premium-call-btn" @click="startAudioCall" title="Audio Call">
          <i class="fa fa-phone"></i>
        </button>
        <button class="call-icon-btn premium-call-btn" @click="startVideoCall" title="Video Call">
          <i class="fa fa-video-camera"></i>
        </button>
      </div>

      <!-- Premium 3 Dots Menu -->
      <div class="chat-menu">
        <span class="menu-icon" @click="toggleMenu">⋮</span>
        <div v-if="showMenu" class="menu-dropdown premium-dropdown">
          <div class="menu-item" @click="openWallpaperSelector">Change Wallpaper</div>
        </div>
      </div>
        
      <!-- Incoming Call Modal -->
      <div v-if="showIncomingCall" class="incoming-call premium-incoming">
        <div class="incoming-card glass-card">
          <img :src="localPerson?.profile_photo || defaultAvatar" class="incoming-avatar" />
          <h2 class="incoming-name">{{ localPerson?.first_name }}</h2>
          <p class="incoming-type">{{ incomingCallType === 'video' ? 'Incoming video call' : 'Incoming voice call' }}</p>
          <div class="incoming-actions">
            <button class="reject premium-reject" @click="rejectCall"><i class="fa fa-phone"></i></button>
            <button class="accept premium-accept" @click="acceptCall"><i class="fa fa-phone"></i></button>
          </div>
        </div>
      </div>

      <!-- Video Call UI -->
      <div v-if="videoCallActive && !showIncomingCall" class="video-call-overlay premium-video">
        <div class="video-call-header">
          <div class="remote-video-container">
            <video ref="remoteVideo" autoplay playsinline class="remote-video"></video>
            <video ref="localVideo" autoplay playsinline muted class="local-video"></video>
          </div>
          <div class="video-call-info">
            <img :src="localPerson?.profile_photo || defaultAvatar" class="call-avatar" />
            <h3>{{ localPerson?.first_name }}</h3>
            <p>Video Call</p>
            <span class="call-time">{{ formatCallTime }}</span>
          </div>
        </div>
        <div class="video-call-controls">
          <button @click="toggleMute" :class="{ active: callMuted }">
            <i :class="callMuted ? 'fa fa-microphone-slash' : 'fa fa-microphone'"></i>
          </button>
          <button @click="toggleVideo" :class="{ active: videoMuted }">
            <i :class="videoMuted ? 'fa fa-video-slash' : 'fa fa-video-camera'"></i>
          </button>
          <button class="end-call" @click="endCall">
            <i class="fa fa-phone"></i>
          </button>
        </div>
      </div>

      <!-- Audio Call UI -->
      <div v-if="audioCallActive && !showIncomingCall && !videoCallActive" class="call-overlay premium-audio-call">
        <div class="call-header">
          <img :src="localPerson?.profile_photo || defaultAvatar" />
          <h3>{{ localPerson?.first_name }}</h3>
          <p>Audio Call</p>
          <span class="call-time">{{ formatCallTime }}</span>
        </div>
        <div class="call-controls">
          <button @click="toggleMute">
            <i :class="callMuted ? 'fa fa-microphone-slash' : 'fa fa-microphone'"></i>
          </button>
          <button class="end-call" @click="endCall">
            <i class="fa fa-phone"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Chat Body -->
    <div
      class="chat-body premium-chat-body"
      ref="chatBody"
      @scroll="handleScroll"
      :style="selectedWallpaper ? {
        backgroundImage: `url(${selectedWallpaper})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      } : { background: 'var(--chat-bg)' }"
    >
      <!-- Message Limit Warning Banner -->
      <div v-if="showMessageLimitWarning" class="message-limit-warning premium-warning">
        <span>⚠️ You have {{ remainingMessages }} messages left. Upgrade your plan for unlimited messages!</span>
      </div>

      <!-- Reply Preview Bar -->
      <div v-if="replyToMessage" class="reply-preview-bar premium-reply-preview">
        <div class="reply-preview-content">
          <div class="reply-preview-line"></div>
          <div class="reply-preview-details">
            <div class="reply-preview-label">
              <i class="fa fa-reply"></i>
              <span>{{ replyToMessage.type === 'sender' ? 'You' : localPerson?.first_name }}</span>
            </div>
            <div class="reply-preview-text">{{ replyToMessage.text || '📷 Image' }}</div>
          </div>
          <button class="cancel-reply-btn" @click="cancelReply"><i class="fa fa-times"></i></button>
        </div>
      </div>

      <!-- Messages -->
      <div
        v-for="(msg, index) in messages"
        :key="index"
        :class="['chat-bubble', msg.type === 'sender' ? 'sent premium-sent' : 'received premium-received']"
        @touchstart="handleMessageLongPress(msg, $event)"
        @touchend="clearLongPress"
        @touchcancel="clearLongPress"
        @contextmenu="handleMessageContextMenu(msg, $event)"
      >
        <div v-if="msg.reply_to" class="message-reply-quote" :class="msg.type === 'sender' ? 'sent-quote' : 'received-quote'">
          <div class="quote-line"></div>
          <div class="quote-content">
            <div class="quote-sender">{{ msg.reply_to.sender_name === 'You' ? 'You' : msg.reply_to.sender_name }}</div>
            <div class="quote-text">{{ msg.reply_to.text || '📷 Image' }}</div>
          </div>
        </div>

        <div class="chat-text">
          <p v-if="msg.text">{{ msg.text }}</p>
          <img v-if="msg.image" :src="msg.image" class="chat-image premium-image" @click="previewImage(msg.image)" />
        </div>
        
        <div class="chat-time">
          {{ formatTime(msg.created_at) }}
          <span v-if="msg.type === 'sender'" class="tick">
            <i v-if="!msg.delivered && !msg.seen" class="fa fa-check-circle"></i>
            <i v-else-if="msg.delivered && !msg.seen" class="fa fa-check-circle"></i>
            <i v-else-if="msg.seen" class="fa fa-check-circle blue-tick"></i>
          </span>
        </div>
      </div>
      
      <!-- Typing Indicator -->
      <div v-if="isTyping && messages.length > 0" class="typing-indicator premium-typing">
        <div class="typing-bubble"><span></span><span></span><span></span></div>
        <span class="typing-text"></span>
      </div>
      
      <div class="bottom-spacer" :style="{ height: keyboardSpacerHeight + 'px' }"></div>
    </div>

    <!-- Message Context Menu -->
    <div v-if="showMessageMenu" class="menu-overlay" @click="showMessageMenu = false"></div>
    <div v-if="showMessageMenu" class="message-menu premium-context-menu" :style="{ top: menuY + 'px', left: menuX + 'px' }"></div>

    <!-- Footer -->
    <div class="chat-footer-container premium-footer" ref="footerContainer">
      <div class="chat-footer" :class="{ 'with-reply': replyToMessage }">
        <button class="action-btn attach-btn premium-attach" @click="triggerImageUpload" :disabled="isMessageLimitReachedForCurrentUser">
          <i class="fa fa-plus"></i>
        </button>
        <input type="file" ref="imageInput" accept="image/*" style="display: none" @change="sendImage" />

        <div class="input-wrapper premium-input-wrapper">
          <input
            v-if="!isMessageLimitReachedForCurrentUser"
            type="text"
            placeholder="Message"
            v-model="newMessage"
            ref="chatInput"
            :disabled="!canChat || audioCallActive || videoCallActive"
            @focus="onInputFocus"
            @blur="onInputBlur"
            @input="handleTyping"
            @keyup.enter.prevent="sendMessage"
          />
          <div v-else class="upgrade-placeholder" @click="goToUpgrade"><span>✨ Upgrade to continue ✨</span></div>
        </div>

        <button class="action-btn emoji-btn premium-emoji" @click="toggleEmojiPicker"><i class="fa fa-smile-o"></i></button>
        <button v-if="!isMessageLimitReachedForCurrentUser && newMessage.trim()" class="send-btn premium-send" @click="sendMessage" :disabled="!canChat">
          <i class="fa fa-paper-plane"></i>
        </button>
        <button v-if="!isMessageLimitReachedForCurrentUser && !newMessage.trim()" class="action-btn mic-btn" @click="startAudioCall">
          <i class="fa fa-microphone"></i>
        </button>
      </div>

      <!-- Emoji Picker -->
      <transition name="emoji-slide">
        <div v-if="showEmojiPicker" class="emoji-picker-panel premium-emoji-panel">
          <div class="emoji-header"><span>Emojis</span><button @click="showEmojiPicker = false">✕</button></div>
          <div class="emoji-grid">
            <span v-for="emoji in emojis" :key="emoji" @click="addEmoji(emoji)">{{ emoji }}</span>
          </div>
        </div>
      </transition>
    </div>

    <!-- Toasts & Modals -->
    <div v-if="showToast" class="chat-toast premium-toast">{{ toastMessage }}</div>
    
    <div v-if="showWallpaperModal" class="wallpaper-modal premium-wallpaper-modal">
      <div class="wallpaper-box glass-card">
        <div class="wallpaper-header"><span>Choose Wallpaper</span><button @click="closeWallpaper">✕</button></div>
        <div class="wallpaper-grid">
          <div v-for="(img, index) in wallpapers" :key="index" class="wallpaper-card" @click="setWallpaper(img)">
            <img :src="img" alt="wallpaper" />
          </div>
        </div>
      </div>
    </div>

    <div class="overlay" @click="closeChat"></div>
    <audio ref="remoteAudio" autoplay playsinline></audio>
    
    <div v-if="showImagePreview" class="image-preview-modal" @click="closeImagePreview">
      <img :src="previewImageUrl" class="preview-image" />
    </div>
  </div>
  
  <!-- Error State (no loader) -->
  <div v-else-if="showChat && person && !canChat" class="error-container">
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ff4d6d" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
    <h3>Cannot Start Chat</h3>
    <p>You need to be connected with {{ person?.first_name }} to chat</p>
    <button @click="closeChat" class="back-btn">Go Back</button>
  </div>
</template>

<script>
import defaultAvatar from '@/assets/user1.png';
import axios from 'axios';

export default {
  name: "ChatPopup",
  props: {
    person: { type: Object, default: () => ({}) },
    showChat: { type: Boolean, required: true },
    userId: { type: [Number, String], required: true },
    canChat: { type: Boolean, default: false },
  },
  emits: ["close", "openProfile"],
  data() {
    return {
      isPlanOver: null,
      userPlan: null,
      iceQueue: [],
      isInputActive: true,
      incomingCallData: null,
      incomingCallType: 'audio',
      showIncomingCall: false,
      peer: null,
      localStream: null,
      remoteStream: null,
      audioCallActive: false,
      videoCallActive: false,
      callMuted: false,
      videoMuted: false,
      callTimer: null,
      callDuration: 0,
      showEmojiPicker: false,
      emojis: ["😀","😂","😍","😎","🥰","😢","😡","👍","🙏","💖","🎉","🔥","✨","💀","👀","🐶","🐱","🍕","🍻","⚽","🏀"],
      isTyping: false,
      typingTimer: null,
      hasLoadedStatus: false,
      onlineInterval: null,
      localPerson: null,
      showToast: false,
      toastMessage: "",
      longPressTimer: null,
      selectedMessage: null,
      showMessageMenu: false,
      menuX: 0,
      menuY: 0,
      allowAutoFocus: true,
      showMenu: false,
      showWallpaperModal: false,
      selectedWallpaper: localStorage.getItem("chatWallpaper") || '',
      wallpapers: [
        "https://i.pinimg.com/1200x/9f/b5/bd/9fb5bdaec93d157a429a88fd7bf00b9d.jpg",
        "https://i.pinimg.com/736x/e2/2d/9b/e22d9b6b7cfe00993ba760e646ab0835.jpg",
        "https://i.pinimg.com/736x/15/ea/eb/15eaeb8bf1b51f6f8e171e5fe0e4cc55.jpg",
        "https://i.pinimg.com/736x/39/4f/66/394f66f401a5b3f5017e906f925f1b89.jpg",
        "https://i.pinimg.com/736x/28/89/42/288942effac549ef20ed90e5fe04efdb.jpg"
      ],
      defaultAvatar,
      messages: [],
      newMessage: "",
      refreshInterval: null,
      scrollAtBottom: true,
      replyToMessage: null,
      imageDB: null,
      showImagePreview: false,
      previewImageUrl: '',
      signalInterval: null,
      statusInterval: null,
      typingInterval: null,
      keyboardSpacerHeight: 0,
      originalViewportHeight: 0,
      messageLimitPerChat: 5,
      messageCountForThisChat: 0,
      chatMessageLimitReached: false,
      isInitialized: false
    };
  },
  watch: {
    person: {
      handler(newVal) {
        if (newVal && newVal.id && !this.isInitialized) {
          this.localPerson = { ...newVal }
          // Initialize chat immediately without waiting
          this.initChat()
        }
      },
      immediate: true,
      deep: true
    },
    showChat(newVal) {
      if (newVal && this.person && !this.isInitialized) {
        this.initChat()
      } else if (!newVal) {
        this.stopChat()
        this.removeKeyboardListeners()
      }
    }
  },
  async mounted() {
    await this.initImageDatabase()
    await this.fetchUserPlan()
    this.startOnlinePing()
    this.storeOriginalViewportHeight()
    if (this.showChat && this.person && !this.isInitialized) {
      this.initChat()
    }
  },
  beforeUnmount() {
    this.stopChat()
    this.cleanupLocalStorage()
    this.removeKeyboardListeners()
    this.cleanupCall()
  },
  computed: {
    formatCallTime() {
      const m = Math.floor(this.callDuration / 60);
      const s = this.callDuration % 60;
      return `${m}:${s.toString().padStart(2, '0')}`;
    },
    lastSeenText() {
      if (!this.localPerson || !this.localPerson.last_active_at) return "Offline";
      const last = new Date(this.localPerson.last_active_at.replace(" ", "T"));
      const now = new Date();
      const diff = Math.floor((now - last) / 1000);
      if (diff < 60) return "Last seen just now";
      const minutes = Math.floor(diff / 60);
      if (minutes < 60) return `Online`;
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `Online`;
      const days = Math.floor(hours / 24);
      if (days === 1) return "Online";
      return `Online`;
    },
    isOnline() {
      if (!this.localPerson || !this.localPerson.last_active_at) return false;
      const formatted = this.localPerson.last_active_at.replace(" ", "T");
      const lastActive = new Date(formatted);
      const now = new Date();
      const diffSeconds = (now - lastActive) / 1000;
      return diffSeconds <= 10;
    },
    hasActivePlan() {
      return this.userPlan !== null && ['basic', 'pro', 'plus'].includes(this.userPlan);
    },
    isMessageLimitReachedForCurrentUser() {
      if (!this.isPlanOver) return false;
      return this.chatMessageLimitReached;
    },
    showMessageLimitWarning() {
      if (!this.isPlanOver) return false;
      return this.remainingMessages <= 2 || this.chatMessageLimitReached;
    },
    remainingMessages() {
      if (!this.isPlanOver) return this.messageLimitPerChat;
      const used = this.messageCountForThisChat;
      return Math.max(0, this.messageLimitPerChat - used);
    }
  },
  methods: {
    // Initialize chat instantly
    async initChat() {
      if (this.isInitialized) return
      this.isInitialized = true
      
      // Set local person immediately
      if (this.person && !this.localPerson) {
        this.localPerson = { ...this.person }
      }
      
      // Start chat processes in background (don't await, let them run)
      this.checkPlanStatus()
      this.fetchUserPlan()
      this.fetchMessages()
      this.markMessagesSeen()
      this.loadMessageCountForChat()
      this.updateMessageCountForCurrentChat()
      
      // Set up intervals
      this.typingInterval = setInterval(this.checkTyping, 2000)
      this.refreshInterval = setInterval(this.fetchMessages, 3000)
      this.signalInterval = setInterval(this.fetchSignals, 1000)
      this.startOnlinePing()
      this.startStatusRefresh()
      
      this.setupKeyboardListeners()
      this.focusInputWithRetry()
      
      this.scrollToBottom(false)
    },
    
    focusInputWithRetry() {
      this.$nextTick(() => {
        if (this.$refs.chatInput && !this.audioCallActive && !this.videoCallActive && this.showChat) {
          this.$refs.chatInput.focus();
        }
      });
    },
    
    async sendMessage() {
      if (!this.canChat) { 
        this.showCustomToast("You can send messages only after matching 💕"); 
        return;
      }
      
      if (!this.canSendMessage()) {
        this.showCustomToast(`⚠️ You've reached the limit of ${this.messageLimitPerChat} messages. Upgrade to continue! 🚀`);
        return;
      }
      
      const gender = localStorage.getItem("gender");
      if (gender !== "female") {
        const isPlanOver = await this.checkPlanStatus();
        if (isPlanOver && !this.canSendMessage()) { 
          this.showCustomToast("Upgrade your plan to continue sending messages!"); 
          return; 
        }
      }
      const trimmedMessage = this.newMessage.trim();
      if (!trimmedMessage || !this.person?.id) return;

      const tempId = `temp_msg_${Date.now()}_${Math.random()}`;
      const tempMsg = { id: tempId, sender_id: Number(this.userId), receiver_id: this.person.id, text: trimmedMessage, type: "sender", delivered: false, seen: false, created_at: new Date().toISOString(), is_local: true, reply_to: this.replyToMessage ? { id: this.replyToMessage.id, text: this.replyToMessage.text || '📷 Image', sender_name: this.replyToMessage.type === 'sender' ? 'You' : this.localPerson.first_name } : null };
      this.messages.push(tempMsg);
      this.newMessage = "";
      this.cancelReply();
      this.scrollToBottom(true);
      await this.saveMessageLocally(tempMsg);

      try {
        const token = localStorage.getItem("token");
        const payload = { receiver_id: this.person.id, text: trimmedMessage };
        if (this.replyToMessage) payload.reply_to_id = this.replyToMessage.id;
        const res = await axios.post("https://companion.ajaywatpade.in/api/messages", payload, { headers: { Authorization: `Bearer ${token}` } });
        const msgIndex = this.messages.findIndex(m => m.id === tempId);
        if (msgIndex !== -1) {
          const updatedMsg = { ...this.messages[msgIndex], id: res.data.id, is_local: false, delivered: true };
          this.messages[msgIndex] = updatedMsg;
          await this.saveMessageLocally(updatedMsg);
          if (this.imageDB) { 
            const transaction = this.imageDB.transaction(['messages'], 'readwrite'); 
            const store = transaction.objectStore('messages'); 
            store.delete(tempId); 
          }
        }
        this.incrementMessageCountForChat();
        this.$nextTick(() => {
          this.focusInputWithRetry();
        });
      } catch (err) {
        console.error("Failed to send message:", err);
        const msgIndex = this.messages.findIndex(m => m.id === tempId);
        if (msgIndex !== -1) { 
          this.messages.splice(msgIndex, 1); 
          if (this.imageDB) { 
            const transaction = this.imageDB.transaction(['messages'], 'readwrite'); 
            const store = transaction.objectStore('messages'); 
            store.delete(tempId); 
          } 
        }
        if (err.response?.status === 403) { 
          this.isPlanOver = true; 
          this.loadMessageCountForChat();
        }
        else { this.showCustomToast("Failed to send message. Please try again."); }
        this.focusInputWithRetry();
      }
    },

    onInputFocus() {
      setTimeout(() => {
        this.scrollToBottom(true);
      }, 100);
    },
    
    onInputBlur() {
      setTimeout(() => {
        if (this.showEmojiPicker && this.keyboardSpacerHeight === 0) {
          this.showEmojiPicker = false;
        }
      }, 200);
    },

    async fetchUserPlan() {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("https://companion.ajaywatpade.in/api/user/current-plan", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data && response.data.plan) {
          this.userPlan = response.data.plan.toLowerCase();
        } else {
          this.userPlan = null;
        }
      } catch (err) {
        console.error("Failed to fetch user plan:", err);
        this.userPlan = null;
      }
    },

    async startVideoCall() {
      if (!this.hasActivePlan) {
        this.showCustomToast("Upgrade your plan to make video calls!");
        return;
      }
      if (this.isPlanOver) {
        this.showCustomToast("Your plan has expired. Please upgrade to make calls 📞🚀");
        return;
      }
      this.isInputActive = false;
      if (this.$refs.chatInput) this.$refs.chatInput.blur();
      this.videoCallActive = true;
      this.openCallUI();
      try {
        await this.initMedia(true);
        this.createPeer(true);
        const offer = await this.peer.createOffer();
        await this.peer.setLocalDescription(offer);
        this.sendSignal("video-offer", { type: offer.type, sdp: offer.sdp });
      } catch (err) {
        console.error("Failed to start video call:", err);
        this.showCustomToast("Failed to start video call");
        this.videoCallActive = false;
      }
    },

    async startAudioCall() {
      if (!this.hasActivePlan) {
        this.showCustomToast("Upgrade your plan to make calls!");
        return;
      }
      if (this.isPlanOver) {
        this.showCustomToast("Your plan has expired. Please upgrade to make calls!");
        return;
      }
      this.isInputActive = false;
      if (this.$refs.chatInput) this.$refs.chatInput.blur();
      this.audioCallActive = true;
      this.openCallUI();
      try {
        await this.initMedia(false);
        this.createPeer(false);
        const offer = await this.peer.createOffer();
        await this.peer.setLocalDescription(offer);
        this.sendSignal("offer", { type: offer.type, sdp: offer.sdp });
      } catch (err) {
        console.error("Failed to start audio call:", err);
        this.showCustomToast("Failed to start audio call");
        this.audioCallActive = false;
      }
    },

    toggleVideo() {
      this.videoMuted = !this.videoMuted;
      if (this.localStream) {
        const videoTracks = this.localStream.getVideoTracks();
        videoTracks.forEach(track => {
          track.enabled = !this.videoMuted;
        });
      }
    },

    async acceptCall() {
      try {
        this.showIncomingCall = false;
        const isVideoCall = this.incomingCallType === 'video';
        if (isVideoCall) {
          this.videoCallActive = true;
        } else {
          this.audioCallActive = true;
        }
        this.openCallUI();
        const audioEl = this.$refs.remoteAudio;
        const videoEl = this.$refs.remoteVideo;
        if (audioEl) {
          audioEl.muted = false;
          await audioEl.play().catch(() => {});
        }
        const offerData = this.incomingCallData.data;
        const offer = new RTCSessionDescription({ type: offerData.type, sdp: offerData.sdp });
        await this.initMedia(isVideoCall);
        this.createPeer(isVideoCall);
        await this.peer.setRemoteDescription(offer);
        this.iceQueue.forEach(c => {
          this.peer.addIceCandidate(new RTCIceCandidate(c));
        });
        this.iceQueue = [];
        const answer = await this.peer.createAnswer();
        await this.peer.setLocalDescription(answer);
        const signalType = isVideoCall ? "video-answer" : "answer";
        this.sendSignal(signalType, { type: answer.type, sdp: answer.sdp });
      } catch (err) {
        console.error("ACCEPT CALL ERROR:", err);
        this.showCustomToast("Failed to accept call");
        this.audioCallActive = false;
        this.videoCallActive = false;
      }
    },

    async initMedia(withVideo = false) {
      const constraints = {
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: withVideo ? { width: { ideal: 1280 }, height: { ideal: 720 } } : false
      };
      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      if (withVideo && this.$refs.localVideo) {
        this.$refs.localVideo.srcObject = this.localStream;
      }
    },

    createPeer(isVideoCall = false) {
      this.peer = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" }
        ]
      });
      this.localStream.getTracks().forEach(track => {
        this.peer.addTrack(track, this.localStream);
      });
      this.peer.ontrack = (event) => {
        if (isVideoCall) {
          if (this.$refs.remoteVideo) {
            this.$refs.remoteVideo.srcObject = event.streams[0];
          }
        } else {
          const audioEl = this.$refs.remoteAudio;
          if (audioEl) {
            audioEl.srcObject = event.streams[0];
            audioEl.play().catch(() => {});
          }
        }
      };
      this.peer.onicecandidate = e => {
        if (e.candidate) {
          const signalType = isVideoCall ? "video-ice" : "ice";
          this.sendSignal(signalType, e.candidate);
        }
      };
    },

    incomingCall(signal) {
      this.incomingCallData = signal;
      this.incomingCallType = signal.type === 'video-offer' ? 'video' : 'audio';
      this.showIncomingCall = true;
    },

    async handleVideoAnswer(answerData) {
      if (!this.peer) return;
      const answer = new RTCSessionDescription({ type: answerData.type, sdp: answerData.sdp });
      await this.peer.setRemoteDescription(answer);
      this.iceQueue.forEach(c => {
        this.peer.addIceCandidate(new RTCIceCandidate(c));
      });
      this.iceQueue = [];
    },

    cleanupCall() {
      if (this.peer) {
        this.peer.close();
        this.peer = null;
      }
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => track.stop());
        this.localStream = null;
      }
      if (this.callTimer) {
        clearInterval(this.callTimer);
        this.callTimer = null;
      }
      this.audioCallActive = false;
      this.videoCallActive = false;
      this.callDuration = 0;
    },

    endCall() {
      const signalType = this.videoCallActive ? "video-end-call" : "end-call";
      this.sendSignal(signalType, {});
      this.cleanupCall();
      this.showCustomToast("Call ended");
      this.focusInputWithRetry();
    },

    onRemoteEndCall() {
      console.log("Remote user ended the call");
      this.cleanupCall();
      this.showCustomToast("Call ended");
      this.focusInputWithRetry();
    },

    async fetchSignals() {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`https://companion.ajaywatpade.in/api/call/signals`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        res.data.forEach(signal => {
          if (signal.type === "offer" || signal.type === "video-offer") {
            this.incomingCall(signal);
          }
          if (signal.type === "answer") {
            this.handleAnswer(signal.data);
          }
          if (signal.type === "video-answer") {
            this.handleVideoAnswer(signal.data);
          }
          if (signal.type === "ice" || signal.type === "video-ice") {
            this.handleIce(signal.data);
          }
          if (signal.type === "end-call" || signal.type === "video-end-call") {
            this.onRemoteEndCall();
          }
        });
      } catch (err) {
        console.error("Fetch signals error:", err);
      }
    },

    getMessageCountKey(conversationId) {
      return `msg_limit_${conversationId}`;
    },
    
    loadMessageCountForChat() {
      const conversationId = `${Math.min(Number(this.userId), Number(this.person?.id))}_${Math.max(Number(this.userId), Number(this.person?.id))}`;
      const key = this.getMessageCountKey(conversationId);
      const savedCount = localStorage.getItem(key);
      if (savedCount !== null) {
        this.messageCountForThisChat = parseInt(savedCount, 10);
      } else {
        this.messageCountForThisChat = 0;
      }
      this.chatMessageLimitReached = this.messageCountForThisChat >= this.messageLimitPerChat;
    },
    
    saveMessageCountForChat() {
      const conversationId = `${Math.min(Number(this.userId), Number(this.person?.id))}_${Math.max(Number(this.userId), Number(this.person?.id))}`;
      const key = this.getMessageCountKey(conversationId);
      localStorage.setItem(key, this.messageCountForThisChat.toString());
    },
    
    incrementMessageCountForChat() {
      if (!this.isPlanOver) return;
      this.messageCountForThisChat++;
      this.saveMessageCountForChat();
      if (this.messageCountForThisChat >= this.messageLimitPerChat) {
        this.chatMessageLimitReached = true;
      }
    },
    
    updateMessageCountForCurrentChat() {
      if (!this.isPlanOver) return;
      const senderMessages = this.messages.filter(msg => 
        msg.type === 'sender' && 
        !msg.is_local && 
        msg.id && 
        msg.id.toString().indexOf('temp_') === -1
      );
      const actualCount = senderMessages.length;
      if (actualCount !== this.messageCountForThisChat) {
        this.messageCountForThisChat = actualCount;
        this.saveMessageCountForChat();
        this.chatMessageLimitReached = this.messageCountForThisChat >= this.messageLimitPerChat;
      }
    },
    
    canSendMessage() {
      if (!this.isPlanOver) return true;
      return !this.chatMessageLimitReached;
    },

    storeOriginalViewportHeight() {
      this.originalViewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    },
    
    setupKeyboardListeners() {
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', this.handleKeyboardResize);
      }
      window.addEventListener('resize', this.handleWindowResize);
    },
    
    removeKeyboardListeners() {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', this.handleKeyboardResize);
      }
      window.removeEventListener('resize', this.handleWindowResize);
    },
    
    handleKeyboardResize() {
      const viewport = window.visualViewport;
      if (!viewport) return;
      const windowHeight = window.innerHeight;
      const viewportHeight = viewport.height;
      const diff = windowHeight - viewportHeight;
      if (diff > 150) {
        this.keyboardSpacerHeight = diff + 10;
        this.$nextTick(() => {
          this.scrollToBottom(true);
        });
      } else {
        this.keyboardSpacerHeight = 0;
      }
    },
    
    handleWindowResize() {
      const viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      const windowHeight = window.innerHeight;
      const diff = windowHeight - viewportHeight;
      if (diff > 150) {
        this.keyboardSpacerHeight = diff + 10;
      } else {
        this.keyboardSpacerHeight = 0;
      }
    },
    
    confirmClearChat() {
      this.showMenu = false;
      const confirmed = confirm(`⚠️ Clear all messages with ${this.localPerson.first_name}?`);
      if (confirmed) this.clearAllChat();
    },
  
    async clearAllChat() {
      try {
        const token = localStorage.getItem("token");
        this.showCustomToast("Clearing chat history...");
        await axios.delete(`https://companion.ajaywatpade.in/api/messages/clear/${this.person.id}`, { headers: { Authorization: `Bearer ${token}` } });
        this.messages = [];
        const conversationId = `${Math.min(Number(this.userId), Number(this.person.id))}_${Math.max(Number(this.userId), Number(this.person.id))}`;
        if (this.imageDB) {
          const transaction = this.imageDB.transaction(['messages'], 'readwrite');
          const store = transaction.objectStore('messages');
          const index = store.index('conversationId');
          const request = index.getAllKeys(conversationId);
          request.onsuccess = () => { const keys = request.result; keys.forEach(key => store.delete(key)); };
          const imageTransaction = this.imageDB.transaction(['images'], 'readwrite');
          const imageStore = imageTransaction.objectStore('images');
          const imageIndex = imageStore.index('conversationId');
          const imageRequest = imageIndex.getAllKeys(conversationId);
          imageRequest.onsuccess = () => { const imageKeys = imageRequest.result; imageKeys.forEach(key => { const getRequest = imageStore.get(key); getRequest.onsuccess = () => { if (getRequest.result && getRequest.result.url) URL.revokeObjectURL(getRequest.result.url); imageStore.delete(key); }; }); };
        }
        this.messageCountForThisChat = 0;
        this.chatMessageLimitReached = false;
        this.saveMessageCountForChat();
        this.showCustomToast("Chat cleared!");
        this.$nextTick(() => { const container = this.$refs.chatBody; if (container) container.scrollTop = 0; });
        this.focusInputWithRetry();
      } catch (err) {
        console.error("Failed to clear chat:", err);
        if (err.response?.status === 404) this.clearChatLocally();
        else this.showCustomToast("Failed to clear chat. Please try again.");
      }
    },
  
    async clearChatLocally() {
      try {
        const conversationId = `${Math.min(Number(this.userId), Number(this.person.id))}_${Math.max(Number(this.userId), Number(this.person.id))}`;
        this.messages = [];
        if (this.imageDB) {
          const transaction = this.imageDB.transaction(['messages'], 'readwrite');
          const store = transaction.objectStore('messages');
          const index = store.index('conversationId');
          const request = index.getAllKeys(conversationId);
          request.onsuccess = () => { const keys = request.result; keys.forEach(key => store.delete(key)); };
          const imageTransaction = this.imageDB.transaction(['images'], 'readwrite');
          const imageStore = imageTransaction.objectStore('images');
          const imageIndex = imageStore.index('conversationId');
          const imageRequest = imageIndex.getAllKeys(conversationId);
          imageRequest.onsuccess = () => { const imageKeys = imageRequest.result; imageKeys.forEach(key => { const getRequest = imageStore.get(key); getRequest.onsuccess = () => { if (getRequest.result && getRequest.result.url) URL.revokeObjectURL(getRequest.result.url); imageStore.delete(key); }; }); };
        }
        this.messageCountForThisChat = 0;
        this.chatMessageLimitReached = false;
        this.saveMessageCountForChat();
        this.showCustomToast("Chat cleared locally!");
        this.focusInputWithRetry();
      } catch (err) { console.error("Failed to clear chat locally:", err); this.showCustomToast("Failed to clear chat"); }
    },
    
    previewImage(imageUrl) { this.previewImageUrl = imageUrl; this.showImagePreview = true; },
    closeImagePreview() { this.showImagePreview = false; this.previewImageUrl = ''; },
    
    async initImageDatabase() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('ChatImagesDB', 1);
        request.onerror = (event) => { console.error('IndexedDB error:', event.target.error); reject(event.target.error); };
        request.onsuccess = (event) => { this.imageDB = event.target.result; console.log('Image database opened successfully'); resolve(); };
        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains('images')) { const store = db.createObjectStore('images', { keyPath: 'id' }); store.createIndex('conversationId', 'conversationId', { unique: false }); store.createIndex('timestamp', 'timestamp', { unique: false }); }
          if (!db.objectStoreNames.contains('messages')) { const messageStore = db.createObjectStore('messages', { keyPath: 'id' }); messageStore.createIndex('conversationId', 'conversationId', { unique: false }); messageStore.createIndex('timestamp', 'timestamp', { unique: false }); }
        };
      });
    },

    async saveImageToLocal(imageBlob, messageId, conversationId) {
      if (!this.imageDB) return null;
      return new Promise((resolve, reject) => {
        const transaction = this.imageDB.transaction(['images'], 'readwrite');
        const store = transaction.objectStore('images');
        const imageData = { id: String(messageId), conversationId: conversationId, blob: imageBlob, url: URL.createObjectURL(imageBlob), timestamp: Date.now() };
        const request = store.put(imageData);
        request.onsuccess = () => { console.log('Image saved locally:', messageId); resolve(imageData.url); };
        request.onerror = (event) => { console.error('Failed to save image:', event.target.error); reject(event.target.error); };
      });
    },

    async getImageFromLocal(messageId) {
      if (!this.imageDB) return null;
      return new Promise((resolve, reject) => {
        const transaction = this.imageDB.transaction(['images'], 'readonly');
        const store = transaction.objectStore('images');
        const request = store.get(String(messageId));
        request.onsuccess = () => { resolve(request.result ? request.result.url : null); };
        request.onerror = (event) => { reject(event.target.error); };
      });
    },

    async deleteImageFromLocal(messageId) {
      if (!this.imageDB) return;
      return new Promise((resolve, reject) => {
        const transaction = this.imageDB.transaction(['images'], 'readwrite');
        const store = transaction.objectStore('images');
        const getRequest = store.get(String(messageId));
        getRequest.onsuccess = () => {
          if (getRequest.result && getRequest.result.url) URL.revokeObjectURL(getRequest.result.url);
          const deleteRequest = store.delete(String(messageId));
          deleteRequest.onsuccess = () => { console.log('Image deleted locally:', messageId); resolve(); };
          deleteRequest.onerror = (event) => { reject(event.target.error); };
        };
        getRequest.onerror = (event) => { reject(event.target.error); };
      });
    },

    async saveMessageLocally(message) {
      if (!this.imageDB) return;
      return new Promise((resolve, reject) => {
        const transaction = this.imageDB.transaction(['messages'], 'readwrite');
        const store = transaction.objectStore('messages');
        const messageData = { ...message, conversationId: `${Math.min(Number(message.sender_id), Number(message.receiver_id))}_${Math.max(Number(message.sender_id), Number(message.receiver_id))}`, timestamp: Date.now() };
        const request = store.put(messageData);
        request.onsuccess = () => resolve();
        request.onerror = (event) => reject(event.target.error);
      });
    },

    async loadMessagesFromLocal(conversationId) {
      if (!this.imageDB) return [];
      return new Promise((resolve, reject) => {
        const transaction = this.imageDB.transaction(['messages'], 'readonly');
        const store = transaction.objectStore('messages');
        const index = store.index('conversationId');
        const request = index.getAll(conversationId);
        request.onsuccess = async () => {
          const messages = request.result || [];
          for (const msg of messages) {
            if (msg.image && !msg.image.startsWith('blob:') && !msg.image.startsWith('http')) {
              const imageUrl = await this.getImageFromLocal(msg.id);
              if (imageUrl) msg.image = imageUrl;
            }
          }
          resolve(messages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at)));
        };
        request.onerror = (event) => reject(event.target.error);
      });
    },

    triggerImageUpload() { 
      if (this.isMessageLimitReachedForCurrentUser) {
        this.showCustomToast(`⚠️ You've used all ${this.messageLimitPerChat} messages. Upgrade to send images! 🚀`);
        return;
      }
      this.$refs.imageInput.click(); 
    },

    async sendImage(event) {
      const file = event.target.files[0];
      if (!file) return;
      if (!this.person?.id) { console.warn("Receiver ID missing"); return; }
      if (file.size > 5 * 1024 * 1024) { this.showCustomToast("Image size should be less than 5MB"); event.target.value = ''; return; }
      if (!file.type.startsWith('image/')) { this.showCustomToast("Please select a valid image file"); event.target.value = ''; return; }
      
      if (!this.canSendMessage()) {
        this.showCustomToast(`⚠️ You've reached the limit of ${this.messageLimitPerChat} messages. Upgrade to continue! 🚀`);
        event.target.value = '';
        return;
      }

      const tempId = `temp_${Date.now()}_${Math.random()}`;
      try {
        const token = localStorage.getItem("token");
        const localImageUrl = URL.createObjectURL(file);
        const newMsg = { id: tempId, sender_id: Number(this.userId), receiver_id: this.person.id, text: "", image: localImageUrl, type: "sender", seen: false, delivered: false, created_at: new Date().toISOString(), is_local: true, reply_to: this.replyToMessage ? { id: this.replyToMessage.id, text: this.replyToMessage.text || '📷 Image', sender_name: this.replyToMessage.type === 'sender' ? 'You' : this.localPerson.first_name } : null };
        this.messages.push(newMsg);
        this.scrollToBottom(true);
        await this.saveMessageLocally(newMsg);
        
        const formData = new FormData();
        formData.append("receiver_id", this.person.id);
        formData.append("image", file);
        if (this.replyToMessage) formData.append("reply_to_id", this.replyToMessage.id);

        const res = await axios.post("https://companion.ajaywatpade.in/api/messages/image", formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
        const serverImageUrl = res.data.image;
        const msgIndex = this.messages.findIndex(m => m.id === tempId);
        if (msgIndex !== -1) {
          const updatedMsg = { ...this.messages[msgIndex], id: res.data.id, image: serverImageUrl, is_local: false, delivered: true };
          this.messages[msgIndex] = updatedMsg;
          await this.saveMessageLocally(updatedMsg);
          if (this.imageDB) { const transaction = this.imageDB.transaction(['messages'], 'readwrite'); const store = transaction.objectStore('messages'); store.delete(tempId); }
        }
        this.cancelReply();
        this.incrementMessageCountForChat();
        this.showCustomToast("Image sent successfully");
        this.focusInputWithRetry();
      } catch (err) {
        console.error("Failed to send image:", err);
        const msgIndex = this.messages.findIndex(m => m.id === tempId);
        if (msgIndex !== -1) {
          if (this.messages[msgIndex].image && this.messages[msgIndex].image.startsWith('blob:')) URL.revokeObjectURL(this.messages[msgIndex].image);
          this.messages.splice(msgIndex, 1);
          if (this.imageDB) { const transaction = this.imageDB.transaction(['messages'], 'readwrite'); const store = transaction.objectStore('messages'); store.delete(tempId); }
        }
        if (err.response?.status === 403) { 
          this.isPlanOver = true; 
          this.loadMessageCountForChat();
          this.showCustomToast(err.response?.data?.message || "Message limit exceeded. Please upgrade 🚀"); 
        }
        else { this.showCustomToast(err.response?.data?.message || "Failed to send image. Please try again."); }
        this.focusInputWithRetry();
      }
      event.target.value = '';
    },
    
    openUserProfile() { this.$emit("openProfile", this.person); },

    handleMessageLongPress(msg, event) {
      if (this.longPressTimer) clearTimeout(this.longPressTimer);
      this.longPressTimer = setTimeout(() => {
        this.selectedMessage = msg;
        this.showMessageMenu = true;
        let x = 0, y = 0;
        if (event.touches && event.touches.length > 0) { x = event.touches[0].clientX; y = event.touches[0].clientY; }
        else { x = event.clientX; y = event.clientY; }
        const menuWidth = 150; const menuHeight = 80;
        this.menuX = Math.min(x, window.innerWidth - menuWidth - 10);
        this.menuY = Math.min(y, window.innerHeight - menuHeight - 10);
      }, 500);
    },

    handleMessageContextMenu(msg, event) {
      event.preventDefault();
      this.selectedMessage = msg;
      this.showMessageMenu = true;
      this.menuX = event.clientX;
      this.menuY = event.clientY;
      const menuWidth = 150; const menuHeight = 80;
      if (this.menuX + menuWidth > window.innerWidth) this.menuX = window.innerWidth - menuWidth - 10;
      if (this.menuY + menuHeight > window.innerHeight) this.menuY = window.innerHeight - menuHeight - 10;
    },

    clearLongPress() { if (this.longPressTimer) { clearTimeout(this.longPressTimer); this.longPressTimer = null; } },

    replyToSelectedMessage() {
      this.replyToMessage = { ...this.selectedMessage, sender_name: this.selectedMessage.type === 'sender' ? 'You' : this.localPerson.first_name };
      this.showMessageMenu = false;
      this.selectedMessage = null;
      this.$nextTick(() => { if (this.$refs.chatInput) this.$refs.chatInput.focus(); });
    },

    cancelReply() { this.replyToMessage = null; },

    async deleteMessage() {
      if (!this.selectedMessage || !this.selectedMessage.id) return;
      try {
        const token = localStorage.getItem("token");
        const confirmed = confirm("Delete this message?");
        if (!confirmed) { this.showMessageMenu = false; return; }
        
        const isFromCurrentUser = this.selectedMessage.type === 'sender';
        
        if (!this.selectedMessage.is_local && this.selectedMessage.id.toString().indexOf('temp_') === -1) {
          await axios.delete(`https://companion.ajaywatpade.in/api/messages/${this.selectedMessage.id}`, { headers: { Authorization: `Bearer ${token}` } });
        }
        if (this.selectedMessage.image) { if (this.selectedMessage.image.startsWith('blob:')) URL.revokeObjectURL(this.selectedMessage.image); await this.deleteImageFromLocal(this.selectedMessage.id); }
        if (this.imageDB) { const transaction = this.imageDB.transaction(['messages'], 'readwrite'); const store = transaction.objectStore('messages'); store.delete(String(this.selectedMessage.id)); }
        this.messages = this.messages.filter(m => m.id !== this.selectedMessage.id);
        
        if (isFromCurrentUser && this.isPlanOver) {
          this.updateMessageCountForCurrentChat();
        }
        
        this.showCustomToast("Message deleted successfully");
        this.showMessageMenu = false;
        this.selectedMessage = null;
        this.focusInputWithRetry();
      } catch (err) { console.error("Delete failed:", err); if (err.response?.status === 403) this.showCustomToast("You can only delete your own messages"); else this.showCustomToast("Failed to delete message"); this.showMessageMenu = false; }
    },

    async checkPlanStatus() {
      try {
        const token = localStorage.getItem("token");
        const gender = localStorage.getItem("gender");
        if (gender === "female") { 
          this.isPlanOver = false; 
          this.messageCountForThisChat = 0;
          this.chatMessageLimitReached = false;
          return false; 
        }
        const res = await axios.get("https://companion.ajaywatpade.in/api/user/plan-status", { headers: { Authorization: `Bearer ${token}` } });
        this.isPlanOver = res.data.is_plan_over;
        return this.isPlanOver;
      } catch (err) { console.error("Failed to check plan status", err); this.isPlanOver = false; return false; }
    },
    
    goToUpgrade() { this.$router.push({ path: '/upgrade', query: { targetUserId: this.person.id } }); },
    
    activateInput() { if (this.audioCallActive || this.videoCallActive) return; this.isInputActive = true; },
    deactivateInput() { this.isInputActive = false; },
    
    rejectCall() { this.showIncomingCall = false; this.incomingCallData = null; this.sendSignal("reject", {}); },
    
    async handleAnswer(answerData) {
      if (!this.peer) return;
      const answer = new RTCSessionDescription({ type: answerData.type, sdp: answerData.sdp });
      await this.peer.setRemoteDescription(answer);
      this.iceQueue.forEach(c => { this.peer.addIceCandidate(new RTCIceCandidate(c)); });
      this.iceQueue = [];
    },
    
    async handleIce(candidate) {
      if (!this.peer) { this.iceQueue.push(candidate); return; }
      await this.peer.addIceCandidate(new RTCIceCandidate(candidate));
    },
    
    sendSignal(type, data) {
      const token = localStorage.getItem("token");
      axios.post("https://companion.ajaywatpade.in/api/call/signal", { receiver_id: this.person.id, type, data }, { headers: { Authorization: `Bearer ${token}` } }).catch(err => console.error("Send signal error:", err));
    },

    openCallUI() {
      if (this.callTimer) return;
      this.callDuration = 0;
      this.callTimer = setInterval(() => { this.callDuration++; }, 1000);
    },

    toggleMute() {
      this.callMuted = !this.callMuted;
      if (this.localStream) this.localStream.getAudioTracks().forEach(track => { track.enabled = !this.callMuted; });
    },

    handleScroll() { const el = this.$refs.chatBody; if (!el) return; this.scrollAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 50; },
    
    toggleEmojiPicker() { this.showEmojiPicker = !this.showEmojiPicker; if (this.showEmojiPicker) this.$refs.chatInput?.blur(); else this.$nextTick(() => { this.$refs.chatInput?.focus(); }); },
    addEmoji(emoji) { this.newMessage += emoji; this.$nextTick(() => { this.$refs.chatInput?.focus(); }); },
    
    async stopTyping() {
      const token = localStorage.getItem("token");
      try { await axios.post("https://companion.ajaywatpade.in/api/chat/stop-typing", { receiver_id: this.person.id }, { headers: { Authorization: `Bearer ${token}` } }); } catch (e) {}
    },
    
    async checkTyping() {
      const token = localStorage.getItem("token");
      try { const res = await axios.get(`https://companion.ajaywatpade.in/api/chat/typing/${this.person.id}`, { headers: { Authorization: `Bearer ${token}` } }); this.isTyping = res.data.typing; } catch (e) {}
    },
    
    async handleTyping() {
      const token = localStorage.getItem("token");
      try { await axios.post("https://companion.ajaywatpade.in/api/chat/typing", { receiver_id: this.person.id }, { headers: { Authorization: `Bearer ${token}` } }); } catch (e) {}
      clearTimeout(this.typingTimer);
      this.typingTimer = setTimeout(() => { this.stopTyping(); }, 1500);
    },
    
    startStatusRefresh() {
      this.statusInterval = setInterval(async () => {
        try {
          const token = localStorage.getItem("token");
          const res = await axios.get(`https://companion.ajaywatpade.in/api/users/${this.person.id}`, { headers: { Authorization: `Bearer ${token}` } });
          if (res.data?.user?.last_active_at) this.localPerson.last_active_at = new Date(res.data.user.last_active_at).toISOString();
        } catch (err) { console.error("Failed to fetch user status:", err); }
      }, 5000);
    },

    stopStatusRefresh() { if (this.statusInterval) clearInterval(this.statusInterval); },

    startOnlinePing() {
      const token = localStorage.getItem("token");
      this.onlineInterval = setInterval(async () => { try { await axios.post("https://companion.ajaywatpade.in/api/users/last-active", {}, { headers: { Authorization: `Bearer ${token}` } }); } catch (err) { console.error("Ping failed", err); } }, 3000);
    },

    stopOnlinePing() { if (this.onlineInterval) clearInterval(this.onlineInterval); },

    async markMessagesSeen() {
      try {
        const token = localStorage.getItem("token");
        await axios.post(`https://companion.ajaywatpade.in/api/messages/seen/${this.person.id}`, {}, { headers: { Authorization: `Bearer ${token}` } });
      } catch (err) { console.error("Failed to mark messages as seen:", err); }
    },

    showCustomToast(message) { this.toastMessage = message; this.showToast = true; setTimeout(() => { this.showToast = false; }, 2500); },

    closeWallpaper() { this.showWallpaperModal = false; this.allowAutoFocus = true; },
    toggleMenu() { this.showMenu = !this.showMenu; },

    openWallpaperSelector() {
      const input = this.$refs.chatInput;
      if (input) input.blur();
      this.allowAutoFocus = false;
      this.showWallpaperModal = true;
      this.showMenu = false;
    },

    setWallpaper(img) { this.selectedWallpaper = img; localStorage.setItem("chatWallpaper", img); this.showWallpaperModal = false; },

    formatTime(timestamp) {
      if (!timestamp) return '';
      const date = new Date(timestamp);
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();
      const options = { hour: '2-digit', minute: '2-digit' };
      const timeStr = date.toLocaleTimeString([], options);
      if (isToday) return timeStr;
      const dateStr = date.toLocaleDateString([], { day: 'numeric', month: 'short' });
      return `${dateStr}, ${timeStr}`;
    },

    closeChat() { 
      this.isInitialized = false
      this.$emit("close"); 
    },

    focusInput() { if (!this.allowAutoFocus || this.audioCallActive || this.videoCallActive) return; this.$nextTick(() => { const input = this.$refs.chatInput; if (input) input.focus(); }); },
    
    async fetchMessages() {
      if (!this.person?.id) return;
      try {
        const token = localStorage.getItem("token");
        const conversationId = `${Math.min(Number(this.userId), Number(this.person.id))}_${Math.max(Number(this.userId), Number(this.person.id))}`;
        const localMessages = await this.loadMessagesFromLocal(conversationId);
        if (localMessages.length > 0 && this.messages.length === 0) this.messages = localMessages;
        const res = await axios.get(`https://companion.ajaywatpade.in/api/messages/${this.person.id}`, { headers: { Authorization: `Bearer ${token}` } });
        const serverMessages = Array.isArray(res.data) ? res.data : [];
        await this.mergeMessages(serverMessages, conversationId);
        if (!this.showWallpaperModal) this.focusInput();
      } catch (err) { console.error("Failed to fetch messages:", err); }
    },

    fixImageUrl(url) {
      if (!url) return null;
      if (url.startsWith('http://') || url.startsWith('https://')) return url;
      if (url.startsWith('/storage/')) return `https://companion.ajaywatpade.in${url}`;
      if (url.startsWith('storage/')) return `https://companion.ajaywatpade.in/${url}`;
      return url;
    },

    async mergeMessages(serverMessages, conversationId) {
      for (const serverMsg of serverMessages) {
        const existingMsg = this.messages.find(m => String(m.id) === String(serverMsg.id));
        if (!existingMsg) {
          let imageUrl = null;
          if (serverMsg.image) {
            const cachedImage = await this.getImageFromLocal(serverMsg.id);
            if (cachedImage) imageUrl = cachedImage;
            else if (serverMsg.image.startsWith('http')) { this.cacheImageInBackground(serverMsg.image, serverMsg.id, conversationId); imageUrl = serverMsg.image; }
            else imageUrl = serverMsg.image;
          }
          const processedMsg = { id: serverMsg.id, sender_id: Number(serverMsg.sender_id), receiver_id: Number(serverMsg.receiver_id), text: (serverMsg.text ?? "").trim(), image: imageUrl, type: serverMsg.type === 'sent' ? 'sender' : serverMsg.type, created_at: serverMsg.created_at, seen: Boolean(serverMsg.seen), delivered: Boolean(serverMsg.delivered), reply_to: serverMsg.reply_to ? { id: serverMsg.reply_to.id, text: serverMsg.reply_to.text || '📷 Image', sender_name: serverMsg.reply_to.sender_name || (serverMsg.reply_to.sender_id === Number(this.userId) ? 'You' : this.localPerson?.first_name || 'User') } : null };
          await this.saveMessageLocally(processedMsg);
          this.messages.push(processedMsg);
        } else {
          let needsUpdate = false;
          if (serverMsg.seen && !existingMsg.seen) { existingMsg.seen = true; needsUpdate = true; }
          if (serverMsg.delivered && !existingMsg.delivered) { existingMsg.delivered = true; needsUpdate = true; }
          if (needsUpdate) await this.saveMessageLocally(existingMsg);
        }
      }
      this.messages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      this.updateMessageCountForCurrentChat();
    },
    
    async cacheImageInBackground(imageUrl, messageId, conversationId) {
      try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        await this.saveImageToLocal(blob, messageId, conversationId);
        const msgIndex = this.messages.findIndex(m => String(m.id) === String(messageId));
        if (msgIndex !== -1) {
          const cachedUrl = await this.getImageFromLocal(messageId);
          if (cachedUrl) this.messages[msgIndex].image = cachedUrl;
        }
      } catch (err) { console.error('Failed to cache image in background:', err); }
    },

    scrollToBottom(smooth = true) {
      this.$nextTick(() => {
        const container = this.$refs.chatBody;
        if (!container) return;
        if (smooth) container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
        else container.scrollTop = container.scrollHeight;
      });
    },

    cleanupLocalStorage() {
      if (this.imageDB) {
        const transaction = this.imageDB.transaction(['images'], 'readwrite');
        const store = transaction.objectStore('images');
        const index = store.index('timestamp');
        const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
        const range = IDBKeyRange.upperBound(thirtyDaysAgo);
        const request = index.openCursor(range);
        request.onsuccess = (event) => { const cursor = event.target.result; if (cursor) { if (cursor.value.url) URL.revokeObjectURL(cursor.value.url); cursor.delete(); cursor.continue(); } };
      }
    }
  },
};
</script>

<style scoped>
/* Premium Design System */
:root {
  --primary-gradient: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
  --chat-gradient-start: #e0eafc;
  --chat-gradient-end: #cfdef3;
  --glass-bg: rgba(255, 255, 255, 0.96);
  --premium-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  --bubble-sent: linear-gradient(135deg, #075E54 0%, #128C7E 100%);
  --bubble-received: white;
  --premium-border: 1px solid rgba(0, 0, 0, 0.05);
}

.chat-fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #f5f7fb;
  display: flex;
  flex-direction: column;
  z-index: 1000;
  overflow: hidden;
}

/* Message Limit Warning Banner */
.message-limit-warning {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
  color: white;
  padding: 10px 16px;
  text-align: center;
  font-size: 13px;
  font-weight: 500;
  border-radius: 10px;
  margin-bottom: 12px;
  animation: slideDown 0.3s ease;
  position: fixed;
    z-index: 2;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Call Actions */
.call-actions {
  display: flex;
  gap: 12px;
  margin-right: 12px;
}

.call-icon-btn {
  background: transparent;
  border: none;
  font-size: 22px;
  cursor: pointer;
  color: #075E54;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.call-icon-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  transform: scale(1.05);
}

/* Premium Header */
.premium-header {
  background: var(--glass-bg) !important;
  backdrop-filter: blur(20px);
  border-bottom: var(--premium-border) !important;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.05);
}

.chat-header {
  display: flex;
  align-items: center;
  padding: 12px 9px;
  color: rgb(16, 12, 14);
  background: #fafafa;
  border-bottom: 1px solid #ddd;
  flex-shrink: 0;
  z-index: 10;
  position: relative;
  margin-top: env(safe-area-inset-top, 40px);
  min-height: 70px;
}

.chat-user {
  display: flex;
  align-items: center;
  margin-left: 10px;
  cursor: pointer;
  flex: 1;
}

.chat-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.premium-avatar {
  border: 2px solid #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.chat-user-info {
  margin-left: 12px;
}

.chat-name-row {
  display: flex;
  align-items: center;
  font-size: 15px;
  gap: 5px;
}

.chat-name {
  font-weight: 600;
}

.chat-verified {
  width: 15px;
  height: 15px;
}

.premium-status {
  color: #E91E63;
}

.chat-status {
  font-size: 12px;
}

/* Chat Body */
.chat-body {
  flex: 1;
  padding: 15px;
  overflow-y: auto;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  flex-direction: column;
  -webkit-overflow-scrolling: touch;
}

.premium-chat-body {
  background: linear-gradient(135deg, var(--chat-gradient-start), var(--chat-gradient-end));
  scroll-behavior: smooth;
}

.bottom-spacer {
  flex-shrink: 0;
  transition: height 0.1s ease-out;
}

/* Message Bubbles */
.chat-bubble {
  padding: 8px 12px;
  margin-bottom: 8px;
  max-width: 70%;
  word-wrap: break-word;
  display: inline-block;
  position: relative;
  transition: all 0.2s ease;
}

.sent {
  align-self: flex-end;
  background-color: #e91e63a1;
  color: #ffffff;
  border-radius: 16px 8px 16px 16px;
  overflow-wrap: anywhere;
}

.received {
  align-self: flex-start;
  background-color: #ffffff;
  color: #000;
  border-radius: 8px 16px 16px 16px;
  overflow-wrap: anywhere;
}

.premium-sent {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.premium-received {
  /* background: var(--bubble-received) !important; */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: var(--premium-border);
}

/* Reply Quote Styles */
.message-reply-quote {
  display: flex;
  gap: 8px;
  margin-bottom: 6px;
  padding: 6px 8px;
  border-radius: 8px;
  font-size: 12px;
  background: rgba(0, 0, 0, 0.05);
}

.sent-quote { background: rgba(255, 255, 255, 0.1); }
.received-quote { background: rgba(0, 0, 0, 0.05); }
.quote-line { width: 3px; background: #00a884; border-radius: 2px; }
.quote-content { flex: 1; overflow: hidden; }
.quote-sender { font-weight: 600; font-size: 11px; color: #00a884; margin-bottom: 2px; }
.quote-text { font-size: 11px; opacity: 0.8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.reply-preview-bar {
  background: #e8e8e8;
  border-radius: 12px 12px 8px 8px;
  margin: 0 8px 8px 8px;
  overflow: hidden;
  animation: slideUp 0.2s ease;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.reply-preview-content {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  gap: 10px;
  background: #f0f0f0;
  border-left: 4px solid #00a884;
}

.reply-preview-details { flex: 1; }
.reply-preview-label { font-size: 11px; font-weight: 600; color: #00a884; margin-bottom: 4px; display: flex; align-items: center; gap: 6px; }
.reply-preview-text { font-size: 12px; color: #555; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cancel-reply-btn { background: none; border: none; cursor: pointer; padding: 6px 8px; border-radius: 50%; transition: all 0.2s ease; color: #999; }
.cancel-reply-btn:hover { background: rgba(0, 0, 0, 0.1); color: #333; }

.chat-time {
  font-size: 10px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  opacity: 0.7;
}

.tick { display: flex; align-items: center; }
.tick i { font-size: 11px; margin-left: 2px; color: rgba(255, 255, 255, 0.6); }
.tick .blue-tick { color: #000000 !important; }

.chat-image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 12px;
  margin-top: 5px;
  cursor: pointer;
  object-fit: cover;
  transition: transform 0.2s ease;
}

.premium-image {
  border-radius: 12px;
}

.chat-image:hover {
  transform: scale(1.02);
}

/* Typing Indicator */
.typing-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  margin-bottom: 8px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  align-self: flex-start;
  max-width: 120px;
  animation: fadeIn 0.3s ease;
}

.typing-bubble { display: flex; gap: 4px; align-items: center; }
.typing-bubble span { width: 6px; height: 6px; background: #075E54; border-radius: 50%; animation: typingBounce 1.4s infinite ease-in-out; }
.typing-bubble span:nth-child(1) { animation-delay: 0s; }
.typing-bubble span:nth-child(2) { animation-delay: 0.2s; }
.typing-bubble span:nth-child(3) { animation-delay: 0.4s; }
.typing-text { font-size: 12px; color: #075E54; }

@keyframes typingBounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-6px); opacity: 1; }
}

/* Footer */
.chat-footer-container {
  position: relative;
  background: #fafafa;
  border-top: 1px solid #e8e8e8;
  flex-shrink: 0;
}

.chat-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #fff;
  transition: all 0.2s ease;
}

.chat-footer.with-reply { padding-top: 6px; }

.action-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: transparent;
  border: none;
  font-size: 22px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #075E54;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn:hover:not(:disabled) { background: rgba(0, 0, 0, 0.05); transform: scale(1.05); }
.attach-btn { color: #128C7E; }
.emoji-btn { color: #f39c12; display: none;  }
.mic-btn { color: #075E54; display: none; }

.input-wrapper {
  flex: 1;
  background: #f0f0f0;
  border-radius: 24px;
  overflow: hidden;
}

.premium-input-wrapper {
  background: #e3e3e3 !important;
  border-radius: 12px !important;
  transition: all 0.2s ease;
}

.premium-input-wrapper input:focus {
  background: #e3e3e3;
  box-shadow: 0 0 0 2px rgba(7, 94, 84, 0.2);
  outline: none;
}

.chat-footer input {
  width: 100%;
  padding: 12px 16px;
  border: none;
  background: transparent;
  outline: none;
  font-size: 15px;
  line-height: 1.4;
}

.chat-footer input::placeholder { color: #999; }
.chat-footer input:disabled { background: #f5f5f5; color: #aaa; cursor: not-allowed; }

.send-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #075E54;
  border: none;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.premium-send {
  background: var(--primary-gradient) !important;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.send-btn:active { transform: scale(0.95); }
.send-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.upgrade-placeholder {
  padding: 12px 16px;
  background: linear-gradient(135deg, #cd057d 0%, #ee5a24 100%);
  color: white;
  cursor: pointer;
  text-align: center;
  font-weight: 500;
  font-size: 14px;
}

/* Emoji Picker */
.emoji-picker-panel {
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  background: white;
  border-top: 1px solid #e8e8e8;
  border-radius: 20px 20px 0 0;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
  z-index: 1002;
  max-height: 280px;
  display: flex;
  flex-direction: column;
}

.emoji-slide-enter-active, .emoji-slide-leave-active {
  transition: transform 0.3s ease, opacity 0.3s ease;
}
.emoji-slide-enter-from, .emoji-slide-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

.emoji-header {
  display: flex;
  justify-content: space-between;
  align-items: center;  
  padding: 12px 16px;
  border-bottom: 1px solid #e8e8e8;
  font-weight: 600;
}
.emoji-header button { background: none; border: none; font-size: 20px; cursor: pointer; color: #999; }

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
  padding: 16px;
  overflow-y: auto;
  max-height: 220px;
}
.emoji-grid span {
  font-size: 28px;
  text-align: center;
  cursor: pointer;
  padding: 8px;
  border-radius: 12px;
  transition: all 0.2s ease;
}
.emoji-grid span:hover { background: #f0f0f0; transform: scale(1.1); }

/* Image Preview */
.image-preview-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  cursor: pointer;
}
.preview-image { max-width: 90%; max-height: 90%; object-fit: contain; }

/* Menu */
.chat-menu { margin-left: auto; position: relative; }
.menu-icon { font-size: 22px; cursor: pointer; padding: 5px; }
.menu-dropdown {
  position: absolute;
  right: 0;
  top: 30px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  width: 150px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  z-index: 2000;
}
.menu-item { padding: 8px 16px; cursor: pointer; font-size: 14px; }
.menu-item:hover { background: #f5f5f5; }

.menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2500;
  background: rgba(0, 0, 0, 0.3);
}

.message-menu {
  position: fixed;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.25);
  z-index: 3000;
  min-width: 160px;
  animation: fadeIn 0.15s ease-in-out;
  overflow: hidden;
}
.message-menu .menu-item { padding: 12px 16px; font-size: 14px; font-weight: 500; cursor: pointer; transition: background 0.2s ease; display: flex; align-items: center; gap: 10px; }
.message-menu .menu-item:hover { background: #f5f5f5; }
.message-menu .delete { color: #ff2e44; }
.message-menu .reply { color: #075E54; }

@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

/* Toast */
.chat-toast {
  position: fixed;
  bottom: 110px;
  left: 50%;
  transform: translateX(-50%);
  background: #ff2e44;
  color: white;
  padding: 10px 18px;
  border-radius: 20px;
  font-size: 14px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
  z-index: 5000;
  animation: fadeToast 0.3s ease;
}

.premium-toast {
  background: rgba(142, 1, 90, 0.85) !important;
  backdrop-filter: blur(12px);
  border-radius: 12px !important;
  font-weight: 500;
}

@keyframes fadeToast { 
  from { opacity: 0; transform: translateX(-50%) translateY(10px); } 
  to { opacity: 1; transform: translateX(-50%) translateY(0); } 
}

/* Wallpaper Modal */
.wallpaper-modal {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 4000;
}
.wallpaper-box {
  width: 92%;
  max-width: 420px;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 15px 40px rgba(0,0,0,0.3);
  animation: popup 0.25s ease;
}
.wallpaper-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  font-weight: 600;
  border-bottom: 1px solid #eee;
}
.wallpaper-header button { border: none; background: #f5f5f5; width: 30px; height: 30px; border-radius: 50%; cursor: pointer; }
.wallpaper-grid { padding: 12px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.wallpaper-card { border-radius: 10px; overflow: hidden; cursor: pointer; transition: transform 0.2s; }
.wallpaper-card:hover { transform: scale(1.05); }
.wallpaper-card img { width: 100%; height: 90px; object-fit: cover; }
@keyframes popup { from { transform: scale(.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }

/* Call UI */
.typing { color: #08570b; font-size: 13px; display: flex; align-items: center; gap: 4px; }

.call-overlay {
  position: fixed;
  inset: 0;
  background: #000;
  color: #fff;
  z-index: 6000;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.call-header { text-align: center; padding: 40px 20px; margin-top: 44px; }
.call-header img { width: 90px; height: 90px; border-radius: 50%; object-fit: cover; margin-bottom: 12px; }
.call-header h3 { margin: 5px 0; font-size: 20px; }
.call-time { font-size: 14px; opacity: 0.8; }
.call-controls { display: flex; justify-content: center; gap: 30px; padding: 25px; }
.call-controls button { width: 55px; height: 55px; border-radius: 50%; border: none; font-size: 20px; cursor: pointer; }
.call-controls button i { color: #fff; }
.call-controls .end-call { background: #ff2e44; }
.call-controls button:not(.end-call) { background: #333; }

.incoming-call {
  position: fixed;
  inset: 0;
  background: radial-gradient(circle at center, #111 0%, #000 70%);
  z-index: 8000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.incoming-card { text-align: center; color: white; animation: fadeInScale 0.25s ease; }
.incoming-avatar { width: 120px; height: 120px; border-radius: 50%; object-fit: cover; margin-bottom: 18px; box-shadow: 0 0 0 6px rgba(255,255,255,0.05); }
.incoming-name { font-size: 22px; font-weight: 600; margin-bottom: 6px; }
.incoming-type { font-size: 14px; opacity: 0.7; margin-bottom: 40px; }
.incoming-actions { display: flex; gap: 60px; justify-content: center; }
.incoming-actions button { width: 70px; height: 70px; border-radius: 50%; border: none; font-size: 26px; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.incoming-actions .reject { background: #f44336; transform: rotate(135deg); }
.incoming-actions .accept { background: #4caf50; animation: pulse 1.6s infinite; }

.glass-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 32px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  padding: 30px 40px;
}

@keyframes pulse { 
  0% { box-shadow: 0 0 0 0 rgba(76,175,80,0.6); } 
  70% { box-shadow: 0 0 0 20px rgba(76,175,80,0); } 
  100% { box-shadow: 0 0 0 0 rgba(76,175,80,0); } 
}
@keyframes fadeInScale { 
  from { opacity: 0; transform: scale(0.92); } 
  to { opacity: 1; transform: scale(1); } 
}

/* Video Call UI */
.video-call-overlay {
  position: fixed;
  inset: 0;
  background: #000;
  z-index: 6000;
  display: flex;
  flex-direction: column;
}
.video-call-header {
  flex: 1;
  position: relative;
  background: #111;
}
.remote-video-container {
  position: relative;
  width: 100%;
  height: 100%;
  background: #000;
}
.remote-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.local-video {
  position: absolute;
  bottom: 20px;
  right: 20px;
  width: 120px;
  height: 90px;
  border-radius: 12px;
  border: 2px solid white;
  object-fit: cover;
  z-index: 10;
  cursor: pointer;
}
.video-call-info {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: white;
  z-index: 5;
  text-shadow: 0 2px 4px rgba(0,0,0,0.5);
}
.video-call-info .call-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 16px;
  border: 3px solid white;
}
.video-call-info h3 {
  font-size: 24px;
  margin: 8px 0;
}
.video-call-info p {
  font-size: 16px;
  opacity: 0.9;
  margin: 4px 0;
}
.video-call-info .call-time {
  font-size: 14px;
  opacity: 0.8;
}
.video-call-controls {
  display: flex;
  justify-content: center;
  gap: 30px;
  padding: 25px;
  background: rgba(0,0,0,0.8);
}
.video-call-controls button {
  width: 55px;
  height: 55px;
  border-radius: 50%;
  border: none;
  font-size: 22px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: white;
}
.video-call-controls button:not(.end-call) {
  background: #333;
}
.video-call-controls button.active {
  background: #ff4444;
}
.video-call-controls .end-call {
  background: #ff2e44;
  transform: rotate(135deg);
}

/* Responsive */
@media (max-width: 480px) {
  .chat-bubble { max-width: 85%; }
  .emoji-grid { grid-template-columns: repeat(5, 1fr); }
  .chat-image { max-width: 150px; max-height: 150px; }
  .action-btn { width: 36px; height: 36px; font-size: 17px; }
  .send-btn { width: 36px; height: 36px;color: #E91E63;  }
  .chat-footer { padding: 8px 12px; }
  .call-actions { gap: 8px; }
  .call-icon-btn { font-size: 15px; padding: 6px; }
  .local-video { width: 80px; height: 60px; bottom: 10px; right: 10px; }
}

/* Safe area support */
@supports (padding-bottom: env(safe-area-inset-bottom)) {
  .chat-footer-container { padding-bottom: env(safe-area-inset-bottom); }
  .chat-footer { padding-bottom: max(10px, env(safe-area-inset-bottom)); }
}

@supports (margin-top: env(safe-area-inset-top)) {
  .chat-header { margin-top: env(safe-area-inset-top, 40px); }
}
</style>