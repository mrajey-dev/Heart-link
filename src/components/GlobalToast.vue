<!-- src/components/GlobalToast.vue -->
<template>
  <transition name="toast-fade">
    <div v-if="visible" :class="['global-toast', toastType]">
      <span class="toast-icon">{{ toastType === 'error' ? '⚠️' : '✓' }}</span>
      <span>{{ toastMessage }}</span>
    </div>
  </transition>
</template>

<script>
export default {
  name: 'GlobalToast',
  data() {
    return {
      visible: false,
      toastMessage: '',
      toastType: 'error',
      timeout: null
    }
  },
  mounted() {
    window.addEventListener('screen-warning', this.handleWarning)
  },
  beforeUnmount() {
    window.removeEventListener('screen-warning', this.handleWarning)
    if (this.timeout) clearTimeout(this.timeout)
  },
  methods: {
    handleWarning(event) {
      this.show(event.detail.message, event.detail.type)
    },
    show(message, type = 'error') {
      if (this.timeout) clearTimeout(this.timeout)
      this.toastMessage = message
      this.toastType = type
      this.visible = true
      this.timeout = setTimeout(() => {
        this.visible = false
      }, 4000)
    }
  }
}
</script>

<style scoped>
.global-toast {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 20px;
  border-radius: 50px;
  font-size: 13px;
  font-weight: 500;
  z-index: 10000000;
  white-space: nowrap;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  display: flex;
  align-items: center;
  gap: 8px;
  backdrop-filter: blur(10px);
}

.global-toast.error {
  background: linear-gradient(135deg, #ff4d6d, #e63946);
  color: white;
}

.global-toast .toast-icon {
  font-size: 16px;
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.3s ease;
}

.toast-fade-enter,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}

@media (max-width: 600px) {
  .global-toast {
    top: 70px;
    font-size: 11px;
    padding: 8px 16px;
    white-space: normal;
    max-width: 90%;
    text-align: center;
  }
}
</style>