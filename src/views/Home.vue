<template>
  <div class="dating-app">
    <!-- Gradient Header with Glow -->
    <div class="hero-header">
      <div class="header-glow"></div>
      <div class="header-links" aria-hidden="true"></div>
      <div class="header-content">
        <div class="brand-row">
          <svg class="brand-mark" width="30" height="30" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <circle cx="15" cy="20" r="10.5" stroke="url(#markGrad)" stroke-width="3"/>
            <circle cx="25" cy="20" r="10.5" stroke="url(#markGrad)" stroke-width="3"/>
            <defs>
              <linearGradient id="markGrad" x1="0" y1="0" x2="40" y2="40">
                <stop offset="0" stop-color="#FFD27A"/>
                <stop offset="1" stop-color="#FF6B57"/>
              </linearGradient>
            </defs>
          </svg>
          <span class="brand-word">Heart Link</span>
        </div>
        <div class="hero-badge"><i class="fas fa-sparkles"></i> Curated matches</div>
        <h1 class="main-title">Find Your <span class="accent">Vibe</span></h1>
        <p class="sub-headline">Thoughtful connections that feel effortless.</p>
        <!-- Rotation Indicator -->
        <div class="rotation-indicator" v-if="!hasActiveFilters()">
          <i class="fas fa-sync-alt"></i>
          <span>Fresh perspective every refresh</span>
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
              aria-label="Search companions by name, city or vibe"
              @focus="searchFocused = true"
              @blur="searchFocused = false"
            />
            <div class="animated-placeholder" :class="{ hidden: search || searchFocused }">
              <span class="placeholder-text">{{ currentPlaceholder }}</span>
              <span class="cursor"></span>
            </div>
          </div>
        </div>
        <button class="filter-chip" :class="{ active: showFilter }" @click="toggleFilter" :aria-expanded="showFilter" aria-label="Open filters">
          <i class="fas fa-sliders-h"></i> <span class="filter-chip-label">Filters</span>
        </button>
      </div>
    </div>

    <!-- Advanced Filter Modal (Slide Down) -->
    <transition name="filter-slide">
      <div v-if="showFilter" class="filter-modal" role="dialog" aria-label="Refine your matches">
        <div class="filter-modal-header">
          <h3><i class="fas fa-magic"></i> Refine Your Search</h3>
          <button class="close-filter" @click="showFilter = false" aria-label="Close filters"><i class="fas fa-times"></i></button>
        </div>
        <div class="filter-grid">
          <div class="filter-field">
            <label for="f-status"><i class="fas fa-user-check"></i> Status</label>
            <input id="f-status" type="text" v-model="filters.status" placeholder="e.g., Active, Busy">
          </div>
          <div class="filter-field">
            <label for="f-subtitle"><i class="fas fa-tag"></i> Vibe</label>
            <input id="f-subtitle" type="text" v-model="filters.subtitle" placeholder="Interests, vibe">
          </div>
          <div class="filter-field">
            <label for="f-city"><i class="fas fa-city"></i> City</label>
            <input id="f-city" type="text" v-model="filters.city" placeholder="City">
          </div>
          <div class="filter-field">
            <label for="f-state"><i class="fas fa-map-marker-alt"></i> State</label>
            <input id="f-state" type="text" v-model="filters.state" placeholder="State">
          </div>
          <div class="filter-field">
            <label for="f-verified"><i class="fas fa-certificate"></i> Verified</label>
            <select id="f-verified" v-model="filters.verified_badge">
              <option value="">Everyone</option>
              <option value="1">Verified only</option>
            </select>
          </div>
          <div class="filter-field">
            <label for="f-habits"><i class="fas fa-heartbeat"></i> Habits</label>
            <input id="f-habits" type="text" v-model="filters.habits" placeholder="Gym, Yoga, Coffee">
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
        <svg class="empty-mark" width="56" height="56" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="15" cy="20" r="10" stroke="#E7D9DE" stroke-width="3"/>
          <circle cx="25" cy="20" r="10" stroke="#E7D9DE" stroke-width="3"/>
        </svg>
        <h3>No one matches that yet</h3>
        <p>Try loosening a filter or clearing your search to see more people.</p>
        <button class="btn-apply empty-cta" @click="clearFilters">Clear filters</button>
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
                <button class="video-ctrl" @click.stop="toggleVideo(person.id)" :aria-label="playingVideo === person.id ? 'Pause video' : 'Play video'">
                  <i :class="playingVideo === person.id ? 'fas fa-pause' : 'fas fa-play'"></i>
                </button>
                <button class="video-ctrl" @click.stop="toggleSound(person.id)" :aria-label="videoMuted[person.id] ? 'Unmute video' : 'Mute video'">
                  <i :class="videoMuted[person.id] ? 'fas fa-volume-mute' : 'fas fa-volume-up'"></i>
                </button>
              </div>
              <div class="media-fade"></div>
            </div>
            <template v-else>
              <img class="card-media" :src="person.profile_photo" :alt="`Photo of ${person.first_name || person.name}`" />
              <div class="media-fade"></div>
            </template>

            <!-- Top Badges -->
            <div class="card-badges">
              <div class="rating-badge">
                <i class="fas fa-star"></i> {{ person.rating || 'New' }}
              </div>
              <button class="like-btn" :class="{ liked: person.liked }" @click.stop="toggleFavourite(person)" :aria-label="person.liked ? 'Remove like' : 'Like this profile'">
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
                <svg v-if="person.verified_badge == 1" class="verified-icon" viewBox="0 0 24 24" width="16" height="16" aria-label="Verified profile">
                  <path fill="#FF8C3A" d="M12 2l2.4 2.1 3.1-.5 1 3 2.9 1.4-.6 3.1 1.9 2.5-1.9 2.5.6 3.1-2.9 1.4-1 3-3.1-.5L12 22l-2.4-2.1-3.1.5-1-3-2.9-1.4.6-3.1L1.3 10l1.9-2.5-.6-3.1 2.9-1.4 1-3 3.1.5L12 2z"/>
                  <path fill="#fff" d="M9.9 12.7l-1.7-1.7-1.1 1.1 2.8 2.8 5-5-1.1-1.1z"/>
                </svg>
              </h3>
              <span class="distance"><i class="fa fa-map-marker"></i> {{ person.city || 'Nearby' }}</span>
            </div>
            <p class="status-tag"><i class="fas fa-circle status-dot"></i>{{ person.status || 'Open to connect' }}</p>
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
        <span>Finding more people nearby</span>
      </div>

      <!-- End of content message -->
      <div v-if="!hasMore && displayedPeople.length > 0" class="end-message">
        <i class="fas fa-heart"></i>
        <p>You've seen everyone for now</p>
        <span class="end-sub">Check back soon for new faces</span>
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
      lastViewedId: null,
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
    if (window.history && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const storedUser = JSON.parse(localStorage.getItem("user"));
    this.userGender = storedUser?.gender || null;
    await this.loadUser();

    const restored = this.restoreHomeState();
    if (!restored) {
      await this.loadUsers(1);
    }

    this.startTypingAnimation();

    this.$nextTick(() => {
      this.setupIntersectionObserver();
      this.setupSmoothScrollBehavior();
    });

    window.addEventListener("scroll", this.handleScroll, { passive: true });
  },
  activated() {
    window.addEventListener("scroll", this.handleScroll, { passive: true });
    this.restoreHomeState();
  },
  deactivated() {
    window.removeEventListener("scroll", this.handleScroll);
    this.saveHomeState();
  },
  beforeRouteLeave(to, from, next) {
    this.saveHomeState();
    next();
  },
  beforeUnmount() {
    window.removeEventListener("scroll", this.handleScroll);
    this.saveHomeState();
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
      this.lastViewedId = id;
      this.saveHomeState();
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

    saveHomeState() {
      const state = {
        scrollTop: window.scrollY,
        search: this.search,
        filters: this.filters,
        currentPage: this.currentPage,
        currentDisplayIndex: this.currentDisplayIndex,
        displayedPeople: this.displayedPeople,
        allPeople: this.allPeople,
        lastPage: this.lastPage,
        hasMore: this.hasMore,
        lastViewedId: this.lastViewedId
      };
      sessionStorage.setItem('home_state', JSON.stringify(state));
    },

    restoreHomeState() {
      const stateJson = sessionStorage.getItem('home_state');
      if (!stateJson) return false;

      try {
        const state = JSON.parse(stateJson);
        this.search = state.search || "";
        this.filters = state.filters || this.filters;
        this.currentPage = state.currentPage || 1;
        this.currentDisplayIndex = state.currentDisplayIndex || 0;
        this.displayedPeople = state.displayedPeople || this.displayedPeople;
        this.allPeople = state.allPeople || this.allPeople;
        this.lastPage = state.lastPage || this.lastPage;
        this.hasMore = typeof state.hasMore === 'boolean' ? state.hasMore : this.hasMore;
        this.lastViewedId = state.lastViewedId || null;

        this.$nextTick(() => {
          let attempts = 0;
          const tryScroll = () => {
            attempts += 1;
            const targetCard = this.lastViewedId ? this.cardRefs[this.lastViewedId] : null;

            if (targetCard) {
              targetCard.scrollIntoView({ block: 'center', behavior: 'auto' });
              this.refreshObserver();
              this.setupSmoothScrollBehavior();
              return;
            }

            if (attempts < 5) {
              window.requestAnimationFrame(tryScroll);
              return;
            }

            window.scrollTo(0, state.scrollTop || 0);
            this.refreshObserver();
            this.setupSmoothScrollBehavior();
          };
          tryScroll();
        });
        return true;
      } catch (err) {
        console.error('Failed to restore home state', err);
        return false;
      }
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
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=Inter:wght@400;500;600;700;800&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.dating-app {
  --ink: #241522;
  --mauve: #8C7288;
  --cream: #FBF3EE;
  --rose-soft: #FDE6E0;
  --plum: #2B1826;
  --plum-2: #4A2438;
  --coral: #FF6B57;
  --coral-deep: #E8503F;
  --gold: #FFB648;
  --line: #F0E1E6;

  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background: var(--cream);
  min-height: 100vh;
  padding-bottom: 88px;
  color: var(--ink);
  overflow-x: hidden;
}

/* ---------- Header ---------- */

.hero-header {
  background:
    radial-gradient(120% 90% at 100% 0%, rgba(255,182,72,0.35) 0%, rgba(255,182,72,0) 55%),
    linear-gradient(155deg, var(--plum) 0%, var(--plum-2) 42%, var(--coral) 100%);
  border-radius: 0 0 36px 36px;
  padding: 26px 18px 50px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 18px 40px rgba(43, 24, 38, 0.28);
}

.hero-header::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, rgba(255,255,255,0.10), transparent 40%, rgba(255,255,255,0.04));
  pointer-events: none;
}

.header-glow {
  position: absolute;
  top: -46%;
  right: -20%;
  width: 260px;
  height: 260px;
  background: radial-gradient(circle, rgba(255,220,150,0.30) 0%, rgba(255,220,150,0) 70%);
  border-radius: 50%;
}

/* signature: faint interlocking-ring texture, echoing the Heart Link mark */
.header-links {
  position: absolute;
  inset: 0;
  opacity: 0.10;
  background-image: radial-gradient(circle at 20% 60%, transparent 15px, transparent 16px, rgba(255,255,255,0.5) 16.5px, transparent 17px),
    radial-gradient(circle at 26% 60%, transparent 15px, transparent 16px, rgba(255,255,255,0.5) 16.5px, transparent 17px);
  background-size: 90px 90px;
  pointer-events: none;
}

.header-content {
  position: relative;
  z-index: 2;
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}

.brand-mark {
  flex-shrink: 0;
}

.brand-word {
  font-family: 'Fraunces', serif;
  font-weight: 600;
  font-size: 15px;
  letter-spacing: 0.02em;
  color: #FCEEE3;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border-radius: 999px;
  background: rgba(255,255,255,0.14);
  border: 1px solid rgba(255,255,255,0.18);
  color: #FCEEE3;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  margin-bottom: 12px;
  backdrop-filter: blur(8px);
}

.main-title {
  font-family: 'Fraunces', serif;
  font-size: 34px;
  font-weight: 600;
  color: #FFF8F1;
  letter-spacing: -0.4px;
  line-height: 1.12;
}

.accent {
  font-style: italic;
  background: linear-gradient(120deg, #FFDA9A, var(--gold) 60%, #FF9C6B);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  display: inline-block;
}

.sub-headline {
  color: rgba(255,248,241,0.82);
  margin-top: 9px;
  font-weight: 500;
  font-size: 15px;
}

.rotation-indicator {
  background: rgba(255,255,255,0.12);
  border: 1px solid rgba(255,255,255,0.16);
  backdrop-filter: blur(8px);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 13px;
  border-radius: 999px;
  font-size: 12px;
  margin-top: 14px;
  color: #FCEEE3;
}

.rotation-indicator i {
  color: var(--gold);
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
  background: rgba(255,251,247,0.98);
  border: 1px solid rgba(255,255,255,0.4);
  border-radius: 999px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 10px;
  transition: all 0.25s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  box-shadow: 0 12px 26px rgba(43,24,38,0.18);
}

.search-container.focused {
  box-shadow: 0 0 0 3px rgba(255,182,72,0.35), 0 12px 24px rgba(43,24,38,0.2);
  transform: translateY(-1px);
}

.search-icon {
  color: var(--coral);
  font-size: 16px;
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
  color: var(--ink);
}

.animated-placeholder {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  color: var(--mauve);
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
  width: 1px;
  height: 15px;
  background: var(--mauve);
  animation: blink 0.8s step-end infinite;
  margin-left: 3px;
  vertical-align: middle;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.filter-chip {
  background: rgba(255,251,247,0.96);
  border: none;
  padding: 0 18px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--coral-deep);
  cursor: pointer;
  transition: 0.2s ease;
  box-shadow: 0 10px 20px rgba(43,24,38,0.15);
}

.filter-chip:hover {
  transform: translateY(-1px);
}

.filter-chip.active {
  background: linear-gradient(135deg, var(--coral), var(--gold));
  color: white;
}

.filter-chip:focus-visible,
.search-input-modern:focus-visible,
.close-filter:focus-visible,
.chat-preview-btn:focus-visible,
.like-btn:focus-visible,
.btn-clear:focus-visible,
.btn-apply:focus-visible,
.video-ctrl:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}

/* ---------- Filter modal ---------- */

.filter-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  right: 0;
  background: rgba(255,251,247,0.98);
  z-index: 1000;
  padding: 24px;
  border-radius: 0 0 28px 28px;
  box-shadow: 0 18px 40px rgba(43,24,38,0.22);
  backdrop-filter: blur(12px);
}

.filter-slide-enter-active, .filter-slide-leave-active { transition: all 0.3s ease; }
.filter-slide-enter, .filter-slide-leave-to { transform: translateY(-100%); opacity: 0; }

.filter-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  font-family: 'Fraunces', serif;
  font-size: 19px;
  font-weight: 600;
  color: var(--ink);
}

.filter-modal-header i {
  color: var(--coral);
  margin-right: 6px;
}

.close-filter {
  background: var(--rose-soft);
  border: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  color: var(--coral-deep);
  cursor: pointer;
}

.filter-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.filter-field label {
  font-size: 12px;
  font-weight: 700;
  color: var(--mauve);
  display: block;
  margin-bottom: 6px;
}

.filter-field label i {
  color: var(--coral);
  width: 14px;
}

.filter-field input, .filter-field select {
  width: 100%;
  padding: 12px 13px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: var(--cream);
  transition: 0.2s ease;
  color: var(--ink);
  font-size: 14px;
}

.filter-field input:focus, .filter-field select:focus {
  outline: none;
  border-color: var(--coral);
  box-shadow: 0 0 0 3px rgba(255,107,87,0.14);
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
  font-size: 14px;
  border: none;
  cursor: pointer;
  transition: 0.2s ease;
}

.btn-clear { background: var(--rose-soft); color: var(--coral-deep); }
.btn-clear:hover { background: #FBD5CC; }
.btn-apply { background: linear-gradient(135deg, var(--coral), var(--gold)); color: white; }
.btn-apply:hover { transform: translateY(-1px); box-shadow: 0 8px 18px rgba(255,107,87,0.3); }

/* ---------- Feed ---------- */

.feed-container {
  padding: 26px 16px;
}

.cards-grid {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.companion-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 26px;
  overflow: hidden;
  box-shadow: 0 14px 30px rgba(43, 24, 38, 0.07);
  transition: transform 0.32s cubic-bezier(0.2, 0.9, 0.4, 1.1), box-shadow 0.32s ease, opacity 0.5s ease;
}

.companion-card.card-fade-ready {
  opacity: 0;
  transform: translateY(20px);
}

.companion-card.card-fade-ready.card-visible {
  opacity: 1;
  transform: translateY(0);
}

.companion-card:hover {
  transform: translateY(-4px) scale(1.008);
  box-shadow: 0 22px 40px rgba(43, 24, 38, 0.13);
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
  transition: transform 0.4s ease;
  background: var(--rose-soft);
}

.companion-card:hover .card-media {
  transform: scale(1.03);
}

.media-fade {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 70px;
  background: linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 100%);
  pointer-events: none;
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
  gap: 18px;
  z-index: 5;
}

.video-ctrl {
  background: rgba(43,24,38,0.72);
  backdrop-filter: blur(8px);
  border: none;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  color: white;
  font-size: 16px;
  cursor: pointer;
  transition: 0.2s ease;
}

.video-ctrl:hover {
  background: rgba(43,24,38,0.9);
}

.card-badges {
  position: absolute;
  top: 14px;
  left: 14px;
  right: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 2;
}

.rating-badge {
  background: rgba(43,24,38,0.62);
  backdrop-filter: blur(8px);
  padding: 6px 12px;
  border-radius: 999px;
  color: var(--gold);
  font-weight: 700;
  font-size: 12.5px;
}

.like-btn {
  background: rgba(255,255,255,0.96);
  border: none;
  padding: 0 14px;
  height: 40px;
  border-radius: 999px;
  font-size: 16px;
  color: #C9BFC6;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: 0.2s ease;
}

.like-btn:hover {
  transform: scale(1.05);
}

.like-btn.liked {
  color: var(--coral);
  background: white;
}

.like-count {
  font-size: 12.5px;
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
  font-family: 'Fraunces', serif;
  font-size: 19px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--ink);
}

.verified-icon {
  flex-shrink: 0;
}

.distance {
  font-size: 12.5px;
  color: var(--mauve);
  white-space: nowrap;
}

.distance i {
  color: var(--coral);
}

.status-tag {
  background: var(--rose-soft);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: var(--coral-deep);
  margin: 11px 0 9px;
}

.status-dot {
  font-size: 6px;
  color: #3FCB7A;
}

.subtitle {
  color: var(--mauve);
  font-size: 14px;
  margin-bottom: 15px;
  line-height: 1.4;
}

.chat-preview-btn {
  background: linear-gradient(135deg, var(--coral) 0%, var(--coral-deep) 100%);
  border: none;
  padding: 13px 18px;
  border-radius: 999px;
  color: white;
  font-weight: 700;
  font-size: 14.5px;
  width: 100%;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  transition: 0.2s ease;
}

.chat-preview-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px rgba(232, 80, 63, 0.3);
}

/* ---------- Empty / loading states ---------- */

.loading-skeleton, .empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--mauve);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.empty-mark {
  margin-bottom: 6px;
}

.empty-state h3 {
  font-family: 'Fraunces', serif;
  font-size: 18px;
  color: var(--ink);
  font-weight: 600;
}

.empty-state p {
  font-size: 14px;
  max-width: 280px;
}

.empty-cta {
  margin-top: 12px;
}

.skeleton-card {
  height: 460px;
  background: linear-gradient(90deg, #F6EAE6 25%, #FBF0EC 50%, #F6EAE6 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 26px;
  margin-bottom: 22px;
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
  color: var(--mauve);
  font-size: 14px;
}

.dot-floating {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--coral), var(--gold));
  animation: pulse 0.8s infinite alternate;
}

@keyframes pulse {
  from { opacity: 0.35; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1.15); }
}

.card-list-enter-active, .card-list-leave-active { transition: all 0.4s; }
.card-list-enter, .card-list-leave-to { opacity: 0; transform: translateY(30px); }

.end-message {
  text-align: center;
  padding: 40px 20px;
  color: var(--mauve);
}

.end-message i {
  font-size: 40px;
  color: var(--coral);
  margin-bottom: 10px;
  display: inline-block;
}

.end-message p {
  color: var(--ink);
  font-weight: 600;
  font-family: 'Fraunces', serif;
  font-size: 16px;
}

.end-sub {
  font-size: 13px;
  color: var(--mauve);
}

@media (max-width: 480px) {
  .hero-header {
    padding: 22px 18px 42px;
  }
  .main-title {
    font-size: 29px;
  }
  .filter-chip-label {
    display: none;
  }
  .filter-chip {
    padding: 0 14px;
  }
  .filter-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .companion-card,
  .card-media,
  .dot-floating,
  .cursor {
    animation: none !important;
    transition: none !important;
  }
}
</style>