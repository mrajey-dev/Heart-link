<template>
  <div class="main-layout">
    <div class="content-wrapper">
      <slot />
    </div>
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
import BottomNav from "@/components/BottomNav.vue";

export default {
  name: "MainLayout",
  components: {
    BottomNav
  },
  data() {
    return {
      userGender: null,
      userProfilePhoto: ""
    };
  },
  computed: {
    activeNav() {
      // Determine active nav based on current route
      const path = this.$route.path;
      if (path === '/' || path === '/home') return 'home';
      if (path === '/myplans') return 'plans';
      if (path === '/mymatches') return 'matches';
      if (path === '/profile') return 'profile';
      return 'home';
    }
  },
  mounted() {
    this.loadUserData();
  },
  methods: {
    loadUserData() {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      if (storedUser) {
        this.userGender = storedUser.gender || null;
        this.userProfilePhoto = storedUser.profile_photo
          ? `https://companion.ajaywatpade.in/dating-backend/public/storage/${storedUser.profile_photo}`
          : "https://randomuser.me/api/portraits/women/68.jpg";
      }
    },
    handleOpenSearch() {
      // Emit event to child components if needed
      this.$emit("open-search");
    },
    handleFocusSearch() {
      this.$emit("focus-search");
    }
  }
};
</script>

<style scoped>
.main-layout {
  min-height: 100vh;
  padding-bottom: 80px;
}

.content-wrapper {
  min-height: calc(100vh - 80px);
}
</style>