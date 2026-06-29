<template>
  <div class="dating-app">
    <!-- Gradient Header with Glow -->
    <div class="hero-header">
      <div class="header-glow"></div>
      <div class="header-content">
        <div class="hero-badge"><i class="fas fa-sparkles"></i> Curated matches</div>
        <h1 class="main-title">Find Your <span class="accent">Vibe</span></h1>
        <p class="sub-headline">Thoughtful connections that feel effortless.</p>
        <!-- Rotation Indicator -->
        <div class="rotation-indicator" v-if="!hasActiveFilters()">
          <i class="fas fa-sync-alt"></i> 
          <span>Fresh perspective every refresh ✨</span>
        </div>
      </div>

      <!-- Search & Filter Bar -->
      <div class="action-bar">
        <div class="search-container" :class="{ focused: searchFocused }">
          <i class="fas fa-search search-icon"></i>
          <div class="search-input-wrapper">
            <input 
              type="text" 
              v-model="search" 
              class="search-input-modern"
              @focus="searchFocused = true"
              @blur="searchFocused = false"
            />
            <div class="animated-placeholder" :class="{ hidden: search || searchFocused }">
              <span class="placeholder-text">{{ currentPlaceholder }}</span>
              <span class="cursor"></span>
            </div>
          </div>
        </div>
        <button class="filter-chip" :class="{ active: showFilter }" @click="toggleFilter">
          <i class="fas fa-sliders-h"></i> Filters
        </button>
      </div>
    </div>

    <!-- Advanced Filter Modal (Slide Down) -->
    <transition name="filter-slide">
      <div v-if="showFilter" class="filter-modal">
        <div class="filter-modal-header">
          <h3><i class="fas fa-magic"></i> Refine Magic</h3>
          <button class="close-filter" @click="showFilter = false"><i class="fas fa-times"></i></button>
        </div>
        <div class="filter-grid">
          <div class="filter-field">
            <label><i class="fas fa-user-check"></i> Status</label>
            <input type="text" v-model="filters.status" placeholder="e.g., Active, Busy">
          </div>
          <div class="filter-field">
            <label><i class="fas fa-tag"></i> Subtitle</label>
            <input type="text" v-model="filters.subtitle" placeholder="Interests, vibe">
          </div>
          <div class="filter-field">
            <label><i class="fas fa-city"></i> City</label>
            <input type="text" v-model="filters.city" placeholder="City">
          </div>
          <div class="filter-field">
            <label><i class="fas fa-map-marker-alt"></i> State</label>
            <input type="text" v-model="filters.state" placeholder="State">
          </div>
          <div class="filter-field">
            <label><i class="fas fa-certificate"></i> Verified</label>
            <select v-model="filters.verified_badge">
              <option value="">Everyone</option>
              <option value="1">Verified Only</option>
            </select>
          </div>
          <div class="filter-field">
            <label><i class="fas fa-heartbeat"></i> Habits</label>
            <input type="text" v-model="filters.habits" placeholder="Gym, Yoga, Coffee">
          </div>
        </div>
        <div class="filter-actions">
          <button class="btn-clear" @click="clearFilters"><i class="fas fa-eraser"></i> Clear</button>
          <button class="btn-apply" @click="applyFilters"><i class="fas fa-check-circle"></i> Apply</button>
        </div>
      </div>
    </transition>

    <!-- Cards Grid / Feed -->
    <div class="feed-container">
      <div v-if="loading && displayedPeople.length === 0" class="loading-skeleton">
        <div class="skeleton-card" v-for="i in 3" :key="i"></div>
      </div>

      <div v-else-if="displayedPeople.length === 0" class="empty-state">
        <i class="fas fa-heart-broken"></i>
        <h3>No companions found</h3>
        <p>Try adjusting your filters or check back later</p>
      </div>

      <transition-group name="card-list" tag="div" class="cards-grid">
        <div 
          class="companion-card" 
          v-for="person in displayedPeople" 
          :key="person.id"
          :data-id="person.id"
          :ref="el => setCardRef(el, person.id)"
        >
          <!-- Media Section (Video/Image) -->
          <div class="media-wrapper" @click="goToDetails(person.id)">
            <div v-if="person.introduction_video" class="video-container">
              <video 
                :ref="el => setVideoRef(el, person.id)"
                :data-video-id="person.id"
                class="card-media"
                :src="person.introduction_video"
                preload="metadata"
                muted
                loop
                playsinline
                @click.stop
                @play="onVideoPlay(person.id)"
                @pause="onVideoPause(person.id)"
              ></video>
              <div class="video-overlay" v-if="controlsVisible[person.id]" @click.stop>
                <button class="video-ctrl" @click.stop="toggleVideo(person.id)">
                  <i :class="playingVideo === person.id ? 'fas fa-pause' : 'fas fa-play'"></i>
                </button>
                <button class="video-ctrl" @click.stop="toggleSound(person.id)">
                  <i :class="videoMuted[person.id] ? 'fas fa-volume-mute' : 'fas fa-volume-up'"></i>
                </button>
              </div>
            </div>
            <img v-else class="card-media" :src="person.profile_photo" alt="profile" />

            <!-- Top Badges -->
            <div class="card-badges">
              <div class="rating-badge">
                <i class="fas fa-star"></i> {{ person.rating || 'New' }}
              </div>
              <button class="like-btn" :class="{ liked: person.liked }" @click.stop="toggleFavourite(person)">
                <i class="fas fa-heart"></i>
                <span class="like-count" v-if="person.like_count > 0">{{ person.like_count }}</span>
              </button>
            </div>
          </div>

          <!-- Card Content -->
          <div class="card-info">
            <div class="name-row">
              <h3>
                {{ person.first_name || person.name }} {{ person.last_name || '' }} 
                <img 
                  v-if="person.verified_badge == 1" 
                  src="https://cdn-icons-png.flaticon.com/512/7641/7641584.png" 
                  alt="Verified"
                  class="verified-icon"
                >
              </h3>
              <span class="distance"><i class="fa fa-map-marker" style="color: #ff4d6d;"></i> {{ person.city || 'Nearby' }}</span>
            </div>
            <p class="status-tag">{{ person.status || '✨ Open to connect' }}</p>
            <p class="subtitle" v-if="person.subtitle">{{ person.subtitle }}</p>
            <div class="action-row">
              <button class="chat-preview-btn" @click="goToDetails(person.id)">
                Connect <i class="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        </div>
      </transition-group>

      <!-- Loading More Indicator -->
      <div v-if="loadingMore" class="loader-more">
        <div class="dot-floating"></div>
        <span>Loading more sparks...</span>
      </div>

      <!-- End of content message -->
      <div v-if="!hasMore && displayedPeople.length > 0" class="end-message">
        <i class="fas fa-heart"></i>
        <p>You've seen everyone! ✨</p>
      </div>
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
import axios from "axios";
import _ from "lodash";
import BottomNav from "@/components/BottomNav.vue";

export default {
  name: "DatingHome",
  components: {
    BottomNav
  },
  data() {
    return {
      userGender: null,
      userAge: null,
      userDob: null,
      searchFocused: false,
      showFilter: false,
      search: "",
      filters: {
        status: "",
        subtitle: "",
        city: "",
        state: "",
        verified_badge: "",
        habits: ""
      },
      allPeople: [],
      displayedPeople: [],
      currentDisplayIndex: 0,
      currentPage: 1,
      lastPage: 1,
      loading: false,
      loadingMore: false,
      playingVideo: null,
      videoMuted: {},
      controlsVisible: {},
      controlTimeouts: {},
      videoRefs: {},
      cardRefs: {},
      user: {
        first_name: "",
        last_name: "",
        city: "",
        profile_photo: ""
      },
      activeNav: "home",
      observer: null,
      visibleUsers: new Set(),
      placeholderIndex: 0,
      currentPlaceholder: "",
      currentDisplayText: "",
      placeholders: ["Search by name", "Search by city", "Search by vibes"],
      typingSpeed: 80,
      deletingSpeed: 50,
      pauseDuration: 2000,
      typingTimeout: null,
      isDeleting: false,
      itemsPerPage: 3,
      hasMore: true,
      isLoadingInitial: true,
      smoothScrollObserver: null,
      rotationOffset: 0
    };
  },
  computed: {
    showPlansIcon() {
      const gender = (this.userGender || "").trim().toLowerCase();
      return gender !== "female";
    }
  },
  watch: {
    search: _.debounce(function() {
      this.resetAndSearch();
    }, 500),
    filters: {
      deep: true,
      handler: _.debounce(function() {
        if (!this.showFilter) {
          this.resetAndSearch();
        }
      }, 400)
    }
  },
  async mounted() {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    this.userGender = storedUser?.gender || null;
    await this.loadUser();
    await this.loadUsers(1);
    this.startTypingAnimation();
    
    this.$nextTick(() => {
      this.setupIntersectionObserver();
      this.setupSmoothScrollBehavior();
    });
    
    window.addEventListener("scroll", this.handleScroll);
  },
  beforeDestroy() {
    window.removeEventListener("scroll", this.handleScroll);
    if (this.observer) this.observer.disconnect();
    if (this.smoothScrollObserver) this.smoothScrollObserver.disconnect();
    Object.values(this.controlTimeouts).forEach(clearTimeout);
    if (this.typingTimeout) clearTimeout(this.typingTimeout);
  },
  methods: {
    calculateAge(dob) {
      if (!dob) return null;
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    },

    getAgeRangeCategory(age) {
      if (!age) return null;
      if (age >= 18 && age <= 35) return 'young';
      if (age > 35 && age <= 50) return 'middle';
      if (age > 50) return 'senior';
      return null;
    },

    getMinAgeForFilter(age) {
      if (!age) return 18;
      if (age >= 18 && age <= 35) return 18;
      if (age > 35 && age <= 50) return 36;
      if (age > 50) return 51;
      return 18;
    },

    getMaxAgeForFilter(age) {
      if (!age) return 120;
      if (age >= 18 && age <= 35) return 35;
      if (age > 35 && age <= 50) return 50;
      if (age > 50) return 120;
      return 120;
    },

    filterUsersByAge(users) {
      if (!this.userAge) return users;
      const minAge = this.getMinAgeForFilter(this.userAge);
      const maxAge = this.getMaxAgeForFilter(this.userAge);
      return users.filter(user => {
        if (!user.dob) return false;
        const userAge = this.calculateAge(user.dob);
        if (!userAge) return false;
        return userAge >= minAge && userAge <= maxAge;
      });
    },

    resetAndSearch() {
      this.currentPage = 1;
      this.currentDisplayIndex = 0;
      this.displayedPeople = [];
      this.hasMore = true;
      
      // Reset rotation when searching/filtering
      if (this.hasActiveFilters()) {
        localStorage.removeItem('dating_rotation_offset');
      }
      
      this.loadUsers(1);
    },

    setVideoRef(el, id) {
      if (el) this.videoRefs[id] = el;
    },

    setCardRef(el, id) {
      if (el) this.cardRefs[id] = el;
    },

    getVideoElement(id) {
      return this.videoRefs[id];
    },

    onVideoPlay(id) {
      this.playingVideo = id;
      this.showControls(id);
    },

    onVideoPause(id) {
      if (this.playingVideo === id) this.playingVideo = null;
    },

    showControls(id) {
      this.controlsVisible[id] = true;
      if (this.controlTimeouts[id]) clearTimeout(this.controlTimeouts[id]);
      this.controlTimeouts[id] = setTimeout(() => {
        this.controlsVisible[id] = false;
      }, 2000);
    },

    toggleVideo(id) {
      const video = this.getVideoElement(id);
      if (!video) return;
      this.showControls(id);
      if (this.playingVideo === id) {
        video.pause();
      } else {
        Object.keys(this.videoRefs).forEach(vid => {
          const other = this.videoRefs[vid];
          if (other && parseInt(vid) !== id && !other.paused) {
            other.pause();
            other.currentTime = 0;
          }
        });
        video.play().catch(e => console.log("play error", e));
      }
    },

    toggleSound(id) {
      const video = this.getVideoElement(id);
      if (video) {
        video.muted = !video.muted;
        this.videoMuted[id] = video.muted;
      }
    },

    handleScroll() {
      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const fullHeight = document.documentElement.scrollHeight;

      if (scrollTop + windowHeight >= fullHeight - 400 && 
          !this.loadingMore && 
          this.hasMore && 
          this.currentDisplayIndex < this.allPeople.length) {
        this.loadNextBatch();
      }

      if (scrollTop + windowHeight >= fullHeight - 600 && 
          !this.loadingMore && 
          this.currentPage < this.lastPage) {
        this.loadNextPage();
      }
    },

    loadNextBatch() {
      const nextIndex = this.currentDisplayIndex + this.itemsPerPage;
      const nextBatch = this.allPeople.slice(this.currentDisplayIndex, nextIndex);

      if (nextBatch.length > 0) {
        this.displayedPeople.push(...nextBatch);
        this.currentDisplayIndex = nextIndex;
        this.hasMore = this.currentDisplayIndex < this.allPeople.length || this.currentPage < this.lastPage;

        this.$nextTick(() => {
          this.refreshObserver();
        });
      } else {
        this.hasMore = false;
      }
    },

    async loadNextPage() {
      if (this.loadingMore) return;
      this.loadingMore = true;

      try {
        await this.loadUsers(this.currentPage + 1);
      } finally {
        this.loadingMore = false;
      }
    },

    toggleFilter() {
      this.showFilter = !this.showFilter;
    },

    applyFilters() {
      this.showFilter = false;
      this.resetAndSearch();
    },

    clearFilters() {
      this.filters = {
        status: "",
        subtitle: "",
        city: "",
        state: "",
        verified_badge: "",
        habits: ""
      };
      this.showFilter = false;
      localStorage.removeItem('dating_rotation_offset'); // Reset rotation on filter clear
      this.resetAndSearch();
    },

    shuffleArray(array) {
      const shuffled = [...array];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    },

    // New method: Rotate array for fresh perspective on each refresh
    rotateArrayWithOffset(array) {
      if (!array || array.length === 0) return array;
      
      // Get stored rotation offset or create new one
      let offset = localStorage.getItem('dating_rotation_offset');
      
      if (offset === null) {
        // First time: random offset
        offset = Math.floor(Math.random() * array.length);
        localStorage.setItem('dating_rotation_offset', offset);
      } else {
        offset = parseInt(offset);
        // Increment for next refresh
        const nextOffset = (offset + 1) % array.length;
        localStorage.setItem('dating_rotation_offset', nextOffset);
      }
      
      // Rotate array
      const rotated = [...array];
      const firstPart = rotated.splice(0, offset);
      return [...rotated, ...firstPart];
    },

    hasActiveFilters() {
      return this.search.trim() !== '' ||
             this.filters.status !== '' ||
             this.filters.subtitle !== '' ||
             this.filters.city !== '' ||
             this.filters.state !== '' ||
             this.filters.verified_badge !== '' ||
             this.filters.habits !== '';
    },

    async loadUsers(page = 1) {
      const token = localStorage.getItem("token");
      if (!token) return;

      if (page === 1) {
        this.loading = true;
        this.displayedPeople = [];
        this.currentDisplayIndex = 0;
        this.allPeople = [];
      }

      try {
        const res = await axios.get("https://companion.ajaywatpade.in/api/users", {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            page,
            search: this.search,
            status: this.filters.status,
            subtitle: this.filters.subtitle,
            city: this.filters.city,
            state: this.filters.state,
            verified_badge: this.filters.verified_badge,
            habits: this.filters.habits,
            per_page: 9
          }
        });

        let newUsers = res.data.data.map(p => ({
          ...p,
          profile_photo: p.profile_photo
            ? `https://companion.ajaywatpade.in/${p.profile_photo}`
            : `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'women' : 'men'}/${Math.floor(Math.random() * 99)}.jpg`,
          introduction_video: p.introduction_video
            ? `https://companion.ajaywatpade.in/dating-backend/public/storage/${p.introduction_video}`
            : null,
          liked: p.liked || false,
          like_count: p.like_count || 0
        }));

        // Apply age filter
        newUsers = this.filterUsersByAge(newUsers);
        
        // Apply rotation ONLY on first page load and when no filters active
        if (page === 1 && !this.hasActiveFilters()) {
          newUsers = this.rotateArrayWithOffset(newUsers);
        } else {
          // When filters are active, just shuffle randomly
          newUsers = this.shuffleArray(newUsers);
        }

        if (page === 1) {
          this.allPeople = newUsers;
          const firstBatch = this.allPeople.slice(0, this.itemsPerPage);
          this.displayedPeople = firstBatch;
          this.currentDisplayIndex = firstBatch.length;
          this.hasMore = this.currentDisplayIndex < this.allPeople.length || page < res.data.last_page;
        } else {
          this.allPeople = [...this.allPeople, ...newUsers];
          if (this.displayedPeople.length < this.allPeople.length && this.hasMore) {
            this.loadNextBatch();
          }
        }

        this.currentPage = res.data.current_page;
        this.lastPage = res.data.last_page;
        this.hasMore = this.currentDisplayIndex < this.allPeople.length || this.currentPage < this.lastPage;

        this.$nextTick(() => {
          this.refreshObserver();
        });

      } catch (err) {
        console.error("Load error", err);
      } finally {
        this.loading = false;
        this.loadingMore = false;
      }
    },

    refreshObserver() {
      if (this.observer) {
        this.observer.disconnect();
        this.setupIntersectionObserver();
      }
    },

    async loadUser() {
      const stored = JSON.parse(localStorage.getItem("user"));
      if (!stored || !localStorage.getItem("token")) {
        this.$router.replace("/");
        return;
      }

      this.userDob = stored.dob || null;
      if (this.userDob) {
        this.userAge = this.calculateAge(this.userDob);
      }

      this.user = {
        first_name: stored.first_name || "",
        last_name: stored.last_name || "",
        city: stored.city || "World",
        profile_photo: stored.profile_photo
          ? `https://companion.ajaywatpade.in/dating-backend/public/storage/${stored.profile_photo}`
          : "https://randomuser.me/api/portraits/women/68.jpg"
      };
    },

    async toggleFavourite(person) {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const res = await axios.post(
          `https://companion.ajaywatpade.in/api/users/${person.id}/toggle-like`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        person.liked = res.data.liked;
        person.like_count = res.data.like_count;
      } catch (e) {
        console.error(e);
      }
    },

    goToDetails(id) {
      this.$router.push(`/details/${id}`);
    },

    goHome() {
      this.activeNav = "home";
      window.scrollTo({ top: 0, behavior: "smooth" });
      this.resetAndSearch();
    },

    openSearchFocus() {
      this.searchFocused = true;
      document.querySelector(".search-input-modern")?.focus();
    },

    focusSearchInput() {
      this.searchFocused = true;
      this.$nextTick(() => {
        const searchInput = document.querySelector(".search-input-modern");
        if (searchInput) {
          searchInput.focus();
        }
      });
    },

    setupIntersectionObserver() {
      if (this.observer) this.observer.disconnect();

      this.observer = new IntersectionObserver(
        (entries) => {
          const visibleEntries = entries.filter(e => e.isIntersecting).sort((a,b) => a.boundingClientRect.top - b.boundingClientRect.top);

          entries.forEach(entry => {
            if (!entry.isIntersecting) {
              const id = parseInt(entry.target.dataset.id);
              const vid = this.getVideoElement(id);
              if (vid && !vid.paused) {
                vid.pause();
                vid.currentTime = 0;
              }
            }
          });

          if (visibleEntries.length > 0 && this.playingVideo === null) {
            const topId = parseInt(visibleEntries[0].target.dataset.id);
            const topVideo = this.getVideoElement(topId);
            if (topVideo && topVideo.src) {
              topVideo.muted = false;
              this.videoMuted[topId] = false;
              topVideo.play().catch(() => {});
            }
          }
        },
        { threshold: 0.4 }
      );

      this.displayedPeople.forEach(p => {
        const card = this.cardRefs[p.id];
        if (card) {
          card.setAttribute("data-id", p.id);
          this.observer.observe(card);
        }
      });
    },

    setupSmoothScrollBehavior() {
      document.documentElement.style.scrollBehavior = "smooth";
      if (this.smoothScrollObserver) this.smoothScrollObserver.disconnect();
      this.smoothScrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('card-visible');
          }
        });
      }, { threshold: 0.1 });
      
      this.$nextTick(() => {
        document.querySelectorAll('.companion-card').forEach(card => {
          card.classList.add('card-fade-ready');
          this.smoothScrollObserver.observe(card);
        });
      });
    },

    async refreshVisibleUsers() {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const res = await axios.get("https://companion.ajaywatpade.in/api/users", {
          headers: { Authorization: `Bearer ${token}` },
          params: { per_page: 50 }
        });
        const updatedMap = new Map(res.data.data.map(u => [u.id, u]));
        this.allPeople = this.allPeople.map(p => {
          const fresh = updatedMap.get(p.id);
          if (fresh) {
            return {
              ...p,
              rating: fresh.rating,
              like_count: fresh.like_count,
              status: fresh.status,
              liked: fresh.liked
            };
          }
          return p;
        });

        this.displayedPeople = this.displayedPeople.map(p => {
          const fresh = updatedMap.get(p.id);
          if (fresh) {
            return {
              ...p,
              rating: fresh.rating,
              like_count: fresh.like_count,
              status: fresh.status,
              liked: fresh.liked
            };
          }
          return p;
        });

      } catch(e) {}
    },

    startTypingAnimation() {
      this.currentDisplayText = "";
      this.isDeleting = false;
      this.placeholderIndex = 0;
      this.currentPlaceholder = this.placeholders[0];
      this.typeNextCharacter();
    },

    typeNextCharacter() {
      const fullText = this.placeholders[this.placeholderIndex];

      if (!this.isDeleting) {
        if (this.currentDisplayText.length < fullText.length) {
          this.currentDisplayText = fullText.substring(0, this.currentDisplayText.length + 1);
          this.currentPlaceholder = this.currentDisplayText;
          this.typingTimeout = setTimeout(() => this.typeNextCharacter(), this.typingSpeed);
        } else {
          this.isDeleting = true;
          this.typingTimeout = setTimeout(() => this.typeNextCharacter(), this.pauseDuration);
        }
      } else {
        if (this.currentDisplayText.length > 0) {
          this.currentDisplayText = this.currentDisplayText.substring(0, this.currentDisplayText.length - 1);
          this.currentPlaceholder = this.currentDisplayText;
          this.typingTimeout = setTimeout(() => this.typeNextCharacter(), this.deletingSpeed);
        } else {
          this.isDeleting = false;
          this.placeholderIndex = (this.placeholderIndex + 1) % this.placeholders.length;
          this.typingTimeout = setTimeout(() => this.typeNextCharacter(), this.typingSpeed);
        }
      }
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

.dating-app {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background: linear-gradient(180deg, #fff8fc 0%, #fdfdff 100%);
  min-height: 100vh;
  padding-bottom: 88px;
  color: #22172d;
  overflow-x: hidden;
}

.hero-header {
  background: linear-gradient(135deg, #ff4d7a 0%, #ff2d67 48%, #d8004f 100%);
  border-radius: 0 0 32px 32px;
  padding: 28px 18px 52px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 16px 34px rgba(216, 0, 79, 0.18);
}

.hero-header::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, rgba(255,255,255,0.18), transparent 38%, rgba(255,255,255,0.08));
  pointer-events: none;
}

.header-glow {
  position: absolute;
  top: -40%;
  right: -18%;
  width: 230px;
  height: 230px;
  background: radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 70%);
  border-radius: 50%;
}

.header-content {
  position: relative;
  z-index: 2;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255,255,255,0.16);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  margin-bottom: 10px;
  backdrop-filter: blur(8px);
}

.main-title {
  font-size: 30px;
  font-weight: 800;
  color: white;
  letter-spacing: -0.6px;
  line-height: 1.15;
}

.accent {
  background: linear-gradient(120deg, #ffe26d, #ffa75a);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  display: inline-block;
}

.sub-headline {
  color: rgba(255,255,255,0.92);
  margin-top: 8px;
  font-weight: 500;
  font-size: 15px;
}

.rotation-indicator {
  background: rgba(255,255,255,0.16);
  backdrop-filter: blur(8px);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 999px;
  font-size: 12px;
  margin-top: 12px;
  color: white;
}

.rotation-indicator i {
  animation: rotateHint 0.6s ease;
}

@keyframes rotateHint {
  from { transform: rotate(0deg); }
  to { transform: rotate(180deg); }
}

.action-bar {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  position: relative;
  z-index: 3;
}

.search-container {
  flex: 1;
  background: rgba(255,255,255,0.97);
  border: 1px solid rgba(255,255,255,0.22);
  border-radius: 999px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 10px;
  transition: all 0.25s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  box-shadow: 0 10px 24px rgba(0,0,0,0.1);
}

.search-container.focused {
  box-shadow: 0 0 0 3px rgba(255,255,255,0.35), 0 12px 24px rgba(0,0,0,0.13);
  transform: translateY(-1px);
}

.search-icon {
  color: #ff5f8f;
  font-size: 17px;
}

.search-input-wrapper {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
}

.search-input-modern {
  width: 100%;
  border: none;
  padding: 13px 0;
  font-size: 15px;
  background: transparent;
  outline: none;
  position: relative;
  z-index: 2;
  color: #24172d;
}

.animated-placeholder {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  color: #8b8692;
  font-size: 15px;
  pointer-events: none;
  white-space: nowrap;
  transition: opacity 0.2s ease;
  z-index: 1;
}

.animated-placeholder.hidden {
  opacity: 0;
}

.cursor {
  display: inline-block;
  animation: blink 0.7s step-end infinite;
  margin-left: 2px;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.filter-chip {
  background: rgba(255,255,255,0.96);
  border: none;
  padding: 0 18px;
  border-radius: 999px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #ff5f8f;
  cursor: pointer;
  transition: 0.2s ease;
  box-shadow: 0 8px 16px rgba(0,0,0,0.08);
}

.filter-chip:hover {
  transform: translateY(-1px);
}

.filter-chip.active {
  background: linear-gradient(135deg, #ff4d7a, #ff7a4a);
  color: white;
}

.filter-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  right: 0;
  background: rgba(255,255,255,0.97);
  z-index: 1000;
  padding: 24px;
  border-radius: 0 0 28px 28px;
  box-shadow: 0 14px 36px rgba(0,0,0,0.16);
  backdrop-filter: blur(12px);
}

.filter-slide-enter-active, .filter-slide-leave-active { transition: all 0.3s ease; }
.filter-slide-enter, .filter-slide-leave-to { transform: translateY(-100%); opacity: 0; }

.filter-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  font-size: 20px;
  color: #24172d;
}

.filter-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.filter-field label {
  font-size: 12px;
  font-weight: 700;
  color: #756d7c;
  display: block;
  margin-bottom: 6px;
}

.filter-field input, .filter-field select {
  width: 100%;
  padding: 12px 13px;
  border-radius: 14px;
  border: 1px solid #efe9f1;
  background: #fcf9fd;
  transition: 0.2s ease;
  color: #24172d;
}

.filter-field input:focus, .filter-field select:focus {
  outline: none;
  border-color: #ff6c95;
  box-shadow: 0 0 0 3px rgba(255,108,149,0.15);
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.btn-clear, .btn-apply {
  padding: 11px 18px;
  border-radius: 999px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: 0.2s ease;
}

.btn-clear { background: #f4eff6; color: #5d5564; }
.btn-clear:hover { background: #ece4f0; }
.btn-apply { background: linear-gradient(135deg, #ff5f8f, #ff8e57); color: white; }
.btn-apply:hover { transform: translateY(-1px); }

.feed-container {
  padding: 24px 16px;
}

.cards-grid {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.companion-card {
  background: rgba(255,255,255,0.94);
  border: 1px solid rgba(235, 228, 241, 0.92);
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 16px 34px rgba(35, 23, 45, 0.06);
  transition: all 0.32s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  opacity: 0;
  transform: translateY(18px);
  animation: cardFadeInUp 0.5s forwards;
}

@keyframes cardFadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.companion-card:hover {
  transform: translateY(-4px) scale(1.01);
  box-shadow: 0 20px 40px rgba(35, 23, 45, 0.1);
}

.media-wrapper {
  position: relative;
  cursor: pointer;
}

.card-media {
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;
}

.companion-card:hover .card-media {
  transform: scale(1.02);
}

.video-container {
  position: relative;
}

.video-overlay {
  position: absolute;
  bottom: 16px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 20px;
  z-index: 5;
}

.video-ctrl {
  background: rgba(0,0,0,0.72);
  backdrop-filter: blur(8px);
  border: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: white;
  font-size: 18px;
  cursor: pointer;
  transition: 0.2s ease;
}

.card-badges {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rating-badge {
  background: rgba(0,0,0,0.62);
  backdrop-filter: blur(8px);
  padding: 6px 11px;
  border-radius: 999px;
  color: #ffd56d;
  font-weight: 700;
  font-size: 13px;
}

.like-btn {
  background: rgba(255,255,255,0.95);
  border: none;
  padding: 0 14px;
  height: 42px;
  border-radius: 999px;
  font-size: 17px;
  color: #b7b0bb;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: 0.2s ease;
}

.like-btn.liked {
  color: #ff3366;
  background: white;
  transform: scale(1.04);
}

.like-count {
  font-size: 13px;
  font-weight: 700;
}

.card-info {
  padding: 18px 18px 20px;
}

.name-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}

.name-row h3 {
  font-size: 18px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  color: #24172d;
}

.verified-icon {
  width: 20px;
  height: 20px;
  vertical-align: middle;
}

.distance {
  font-size: 13px;
  color: #8b8692;
}

.status-tag {
  background: #ffe9f0;
  display: inline-block;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: #ff5f8f;
  margin: 10px 0 8px;
}

.subtitle {
  color: #6c6470;
  font-size: 14px;
  margin-bottom: 14px;
}

.chat-preview-btn {
  background: linear-gradient(135deg, #ff0058 0%, #df004c 100%);
  border: none;
  padding: 12px 18px;
  border-radius: 999px;
  color: white;
  font-weight: 700;
  width: 100%;
  cursor: pointer;
  display: flex;
  justify-content: center;
  gap: 8px;
  transition: 0.2s ease;
}

.chat-preview-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 16px rgba(223, 0, 76, 0.2);
}

.loading-skeleton, .empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #aaa;
}

.skeleton-card {
  height: 480px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 28px;
  margin-bottom: 24px;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.loader-more {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 20px;
}

.dot-floating {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #ff6b9e;
  animation: pulse 0.8s infinite alternate;
}

@keyframes pulse {
  from { opacity: 0.3; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1.2); }
}

.card-list-enter-active, .card-list-leave-active { transition: all 0.4s; }
.card-list-enter, .card-list-leave-to { opacity: 0; transform: translateY(30px); }

.end-message {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.end-message i {
  font-size: 48px;
  color: #ff6b9e;
  margin-bottom: 12px;
  display: inline-block;
  animation: heartbeat 1.5s ease infinite;
}

@keyframes heartbeat {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

@media (max-width: 480px) {
  .hero-header {
    padding: 24px 18px 44px;
  }
  .filter-chip {
    padding: 0 16px;
    display: none;
  }
}
</style>