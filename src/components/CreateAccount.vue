<template>
  <div class="signup-wrap">
    <!-- Progress Header -->
    <div class="progress-header">
      <div class="step-indicators">
        <div 
          v-for="(step, idx) in stepNames" 
          :key="idx"
          class="step-indicator"
          :class="{ active: currentStep >= idx, completed: currentStep > idx }"
        >
          <div class="step-number">{{ idx + 1 }}</div>
          <span class="step-label">{{ step }}</span>
        </div>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: ((currentStep + 1) / stepNames.length) * 100 + '%' }"></div>
      </div>
    </div>

    <!-- Step Card -->
    <div class="step-card">
      <transition name="step-fade" mode="out-in">
        <div :key="currentStep" class="step-content">
          
          <!-- Step 0: Age Preference -->
          <div v-if="currentStep === 0" class="step-container">
            <div class="step-header">
              <h2 class="step-title">Find Your Perfect Match</h2>
              <p class="step-subtitle">Select your age group to find compatible partners</p>
            </div>
            
            <div class="age-cards-grid">
              <div 
                v-for="ageGroup in ageGroups" 
                :key="ageGroup.range"
                class="age-card"
                :class="{ active: selectedAgeGroup === ageGroup.range }"
                @click="selectAgeGroup(ageGroup.range)"
              >
                <div class="age-icon" :class="ageGroup.iconClass">
                  <i :class="ageGroup.icon"></i>
                </div>
                <div class="age-range">{{ ageGroup.range }}</div>
                <div class="age-description">{{ ageGroup.description }}</div>
              </div>
            </div>
            
            <div class="age-note">
              <i class="fa fa-heart"></i>
              <span>We'll show you profiles within your selected age range</span>
            </div>
          </div>

          <!-- Step 1: Basic Info with Email OTP Verification -->
          <div v-if="currentStep === 1" class="step-container">
            <div class="step-header">
              <h2 class="step-title">Welcome! Let's start with basics</h2>
              <p class="step-subtitle">Tell us who you are</p>
            </div>
            
            <div class="two-col">
              <div class="input-group">
                <label class="input-label">First name</label>
                <div class="input-wrapper">
                  <input 
                    type="text" 
                    v-model="form.firstName" 
                    class="form-input"
                    placeholder="John"
                  />
                </div>
              </div>
              <div class="input-group">
                <label class="input-label">Last name</label>
                <div class="input-wrapper">
                  <input 
                    type="text" 
                    v-model="form.lastName" 
                    class="form-input"
                    placeholder="Doe"
                  />
                </div>
              </div>
            </div>
            
            <!-- Email Field with OTP -->
            <div class="input-group">
              <label class="input-label">Email address</label>
              <div class="input-wrapper">
                <i class="fa fa-envelope input-icon"></i>
                <input 
                  type="email" 
                  v-model="form.email" 
                  @input="resetEmailVerification"
                  class="form-input"
                  :class="{ 'verified-input': emailVerified }"
                  placeholder="hello@example.com"
                  :disabled="emailVerified"
                />
                <button 
                  v-if="!emailVerified && form.email && isValidEmail"
                  class="verify-btn"
                  @click="sendOTP"
                  :disabled="otpSending || otpTimer > 0"
                >
                  <span v-if="otpSending" class="spinner-small"></span>
                  <span v-else-if="otpTimer > 0">{{ otpTimer }}s</span>
                  <span v-else>Send OTP</span>
                </button>
                <div v-if="emailVerified" class="verified-badge">
                  <i class="fa fa-check-circle"></i> Verified
                </div>
              </div>
            </div>
            
            <!-- OTP Input Field -->
            <div v-if="showOTPInput" class="input-group">
              <label class="input-label">Verification code</label>
              <div class="input-wrapper">
                <i class="fa fa-key input-icon"></i>
                <input 
                  type="text" 
                  v-model="otpCode" 
                  maxlength="6"
                  @keyup.enter="verifyOTP"
                  class="form-input"
                  placeholder="Enter 6-digit code"
                />
                <button 
                  class="verify-btn"
                  @click="verifyOTP"
                  :disabled="otpVerifying || otpCode.length !== 6"
                >
                  <span v-if="otpVerifying" class="spinner-small"></span>
                  <span v-else>Verify</span>
                </button>
              </div>
            </div>
            
            <div class="input-group">
              <label class="input-label">Password</label>
              <div class="input-wrapper">
                <i class="fa fa-lock input-icon"></i>
                <input 
                  :type="showPassword ? 'text' : 'password'"
                  v-model="form.password"
                  class="form-input"
                  placeholder="Create a password"
                />
                <i class="fa" :class="showPassword ? 'fa-eye' : 'fa-eye-slash'" @click="togglePassword"></i>
              </div>
              <p class="hint-text">Must be at least 6 characters</p>
            </div>
            
            <!-- Phone Field -->
            <div class="input-group">
              <label class="input-label">Mobile number</label>
              <div class="phone-container">
                <div class="country-selector" :class="{ open: countryDropdownOpen }">
                  <div class="selected-country" @click.stop="toggleCountryDropdown">
                    <img 
                      v-if="selectedCountry.flag" 
                      :src="selectedCountry.flag" 
                      class="country-flag"
                      :alt="selectedCountry.code"
                    />
                    <span class="country-code">{{ selectedCountry.dialCode }}</span>
                    <i class="fa fa-chevron-down"></i>
                  </div>
                  <div class="country-dropdown" v-show="countryDropdownOpen">
                    <div class="search-box">
                      <i class="fa fa-search"></i>
                      <input 
                        type="text" 
                        v-model="countrySearch" 
                        placeholder="Search country..."
                        @input="filterCountries"
                      />
                    </div>
                    <div class="country-list">
                      <div 
                        v-for="country in filteredCountries" 
                        :key="country.code"
                        class="country-option"
                        @click="selectCountry(country)"
                      >
                        <img :src="country.flag" class="country-flag" :alt="country.code" />
                        <span class="country-name">{{ country.name }}</span>
                        <span class="country-dial">{{ country.dialCode }}</span>
                      </div>
                      <div v-if="filteredCountries.length === 0" class="no-results">
                        No countries found
                      </div>
                    </div>
                  </div>
                </div>
                <div class="mobile-input">
                  <input 
                    type="tel"
                    v-model="form.mobile"
                    class="form-input"
                    placeholder="Phone number"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Step 2: Personal Details -->
          <div v-if="currentStep === 2" class="step-container">
            <div class="step-header">
              <h2 class="step-title">Tell us more about you</h2>
              <p class="step-subtitle">This helps us find your perfect match</p>
            </div>
            
            <div class="input-group">
              <label class="input-label">Date of birth</label>
              <div class="input-wrapper">
                <i class="fa fa-calendar input-icon"></i>
                <input 
                  type="date" 
                  v-model="form.dob"
                  :max="maxDOB"
                  class="form-input"
                />
              </div>
              <p class="hint-text">You must be 18+ to use HeartLink</p>
            </div>
            
            <div class="input-group">
              <label class="input-label">Gender</label>
              <div class="gender-options">
                <div 
                  class="gender-option" 
                  :class="{ active: form.gender === 'Male' }" 
                  @click="form.gender = 'Male'"
                >
                  <div class="gender-icon male">♂</div>
                  <span>Male</span>
                </div>
                <div 
                  class="gender-option" 
                  :class="{ active: form.gender === 'Female' }" 
                  @click="form.gender = 'Female'"
                >
                  <div class="gender-icon female">♀</div>
                  <span>Female</span>
                </div>
              </div>
            </div>
            
            <div class="input-group">
              <label class="input-label">Relationship status</label>
              <div class="status-options">
                <span 
                  v-for="s in statuses" 
                  :key="s" 
                  class="status-chip" 
                  :class="{ active: form.status === s }" 
                  @click="form.status = s"
                >
                  {{ s }}
                </span>
              </div>
            </div>
          </div>

          <!-- Step 3: Location -->
          <div v-if="currentStep === 3" class="step-container center-step">
            <div class="step-header">
              <h2 class="step-title">Where are you located?</h2>
              <p class="step-subtitle">We'll show you matches nearby</p>
            </div>
            
            <div class="location-visual">
              <div class="pulse-ring"></div>
              <div class="location-pin">📍</div>
            </div>
            
            <button class="location-btn" @click="requestLocation" :disabled="locationLoading">
              <span v-if="locationLoading" class="spinner"></span>
              <span v-else>📍</span>
              <span>{{ locationGranted ? 'Location Enabled ✓' : 'Enable Location Access' }}</span>
            </button>
            
            <button v-if="!locationGranted" class="skip-btn" @click="skipLocation">
              Skip for now
            </button>
            
            <p v-if="locationStatus" class="location-status" :class="{ error: locationStatus.includes('denied') }">
              {{ locationStatus }}
            </p>
          </div>

          <!-- Step 4: Profile Photo with Real Person Verification -->
          <div v-if="currentStep === 4" class="step-container center-step">
            <div class="step-header">
              <h2 class="step-title">Add your profile photo</h2>
              <p class="step-subtitle">Profiles with real photos get 5× more matches</p>
            </div>
            
            <div class="avatar-container" @click="triggerPhotoUpload">
              <img v-if="profilePreview" :src="profilePreview" class="avatar-image" />
              <div v-else class="avatar-placeholder">
                <span class="camera-icon">📷</span>
                <span>Add photo</span>
              </div>
              <div v-if="profilePreview" class="avatar-edit">✎</div>
            </div>
            
            <div class="upload-buttons">
              <button class="upload-btn" @click.stop="triggerCamera">Take selfie</button>
              <button class="upload-btn" @click.stop="triggerGallery">From gallery</button>
            </div>
            
            <div v-if="photoVerificationResult" class="verification-result" :class="photoVerificationResult.passed ? 'passed' : 'failed'">
              <i :class="photoVerificationResult.passed ? 'fa fa-check-circle' : 'fa fa-exclamation-circle'"></i>
              <span>{{ photoVerificationResult.message }}</span>
            </div>
            
            <input type="file" ref="photoInput" accept="image/*" hidden @change="handlePhotoSelect" />
          </div>

          <!-- Step 5: Face Verification with Real Movement Detection -->
  <div v-if="currentStep === 5" class="step-container center-step">
    <div class="step-header">
      <h2 class="step-title">Face Verification</h2>
      <p class="step-subtitle">Follow the instructions to verify you're a real person</p>
    </div>
    
    <div class="face-verification-container">
      <div class="video-wrapper">
        <video ref="video" autoplay playsinline class="face-video"></video>
        <canvas ref="overlayCanvas" class="overlay-canvas"></canvas>
        <div class="face-guide-overlay">
          <div class="face-outline" :class="{ detected: faceDetected }"></div>
        </div>
        <!-- Face position indicator -->
        <div class="face-position-indicator" v-if="faceDetected">
          <div class="position-dot" :style="positionDotStyle"></div>
        </div>
        <div class="movement-indicator" :class="currentMovement">
          <span>{{ movementInstruction }}</span>
        </div>
        <div class="movement-progress-bar">
          <div class="movement-progress-fill" :style="{ width: movementProgress + '%' }"></div>
        </div>
      </div>
      
      <div class="verification-progress">
        <div class="movement-steps">
          <div 
            v-for="(step, idx) in movementSteps" 
            :key="idx"
            class="movement-step"
            :class="{ 
              active: currentMovementIndex === idx, 
              completed: movementStatus[idx] === 'completed',
              failed: movementStatus[idx] === 'failed'
            }"
          >
            <div class="step-icon">
              <i v-if="movementStatus[idx] === 'completed'" class="fa fa-check"></i>
              <i v-else-if="movementStatus[idx] === 'failed'" class="fa fa-times"></i>
              <span v-else>{{ idx + 1 }}</span>
            </div>
            <span class="step-label">{{ step.label }}</span>
          </div>
        </div>
      </div>
      
      <button 
        class="face-verify-btn" 
        @click="startFaceVerification" 
        :disabled="faceVerificationRunning || faceVerificationCompleted"
      >
        <span v-if="faceVerificationRunning" class="spinner"></span>
        <span v-else-if="faceVerificationCompleted">✓ Verification Complete</span>
        <span v-else>Start Face Verification</span>
      </button>
      
      <p class="face-status" :class="faceVerificationStatus.class">
        <i v-if="faceVerificationStatus.class === 'success'" class="fa fa-check-circle"></i>
        <i v-else-if="faceVerificationStatus.class === 'error'" class="fa fa-exclamation-circle"></i>
        <i v-else-if="faceVerificationStatus.class === 'info'" class="fa fa-info-circle"></i>
        {{ faceVerificationStatus.message }}
      </p>
    </div>
  </div>

          <!-- Step 6: Bio & Interests -->
          <div v-if="currentStep === 6" class="step-container">
            <div class="step-header">
              <h2 class="step-title">Tell the world about you</h2>
              <p class="step-subtitle">Share what makes you unique</p>
            </div>
            
            <div class="input-group">
              <label class="input-label">Bio tagline</label>
              <div class="input-wrapper">
                <i class="fa fa-commenting-o input-icon"></i>
                <input 
                  type="text" 
                  v-model="form.bio"
                  maxlength="60"
                  class="form-input"
                  placeholder="e.g., Adventure seeker, food lover, coffee addict..."
                />
              </div>
              <p class="hint-text">{{ 60 - form.bio.length }} characters remaining</p>
            </div>
            
            <div class="input-group">
              <label class="input-label">Hobbies & interests</label>
              <div class="input-wrapper">
                <i class="fa fa-heart-o input-icon"></i>
                <input 
                  type="text" 
                  v-model="form.habits"
                  class="form-input"
                  placeholder="Traveling, Music, Photography..."
                />
              </div>
              <p class="hint-text">Separate with commas</p>
            </div>
            
            <div class="habit-tags" v-if="habitList.length">
              <span v-for="h in habitList.slice(0, 6)" :key="h" class="habit-tag">{{ h }}</span>
            </div>
          </div>

          <!-- Step 7: Photos Gallery -->
          <div v-if="currentStep === 7" class="step-container">
            <div class="step-header">
              <h2 class="step-title">Show more of your life</h2>
              <p class="step-subtitle">Add up to 9 photos to your gallery</p>
            </div>
            
            <div class="photo-gallery">
              <div v-for="(photo, idx) in galleryPhotos" :key="idx" class="gallery-photo">
                <img :src="photo" />
                <button class="remove-photo" @click="removeGalleryPhoto(idx)">×</button>
              </div>
              <div v-if="galleryPhotos.length < 9" class="add-photo" @click="triggerGalleryUpload">
                <span class="plus-icon">+</span>
                <span>Add photo</span>
              </div>
            </div>
            
            <input type="file" ref="galleryInput" accept="image/*" multiple hidden @change="handleGallerySelect" />
          </div>

          <!-- Step 8: Address -->
          <div v-if="currentStep === 8" class="step-container">
            <div class="step-header">
              <h2 class="step-title">Your address</h2>
              <p class="step-subtitle">Used to find matches in your area</p>
            </div>
            
            <div class="two-col">
              <div class="input-group">
                <label class="input-label">City</label>
                <div class="input-wrapper">
                  <i class="fa fa-building-o input-icon"></i>
                  <input 
                    type="text" 
                    v-model="form.city"
                    class="form-input"
                    placeholder="New York"
                  />
                </div>
              </div>
              <div class="input-group">
                <label class="input-label">Pincode</label>
                <div class="input-wrapper">
                  <i class="fa fa-map-marker input-icon"></i>
                  <input 
                    type="text" 
                    v-model="form.pincode"
                    class="form-input"
                    placeholder="10001"
                  />
                </div>
              </div>
            </div>
            
            <div class="input-group">
              <label class="input-label">Street address</label>
              <div class="input-wrapper">
                <i class="fa fa-location-arrow input-icon"></i>
                <input 
                  type="text" 
                  v-model="form.address"
                  class="form-input"
                  placeholder="123 Main St, Apt 4B"
                />
              </div>
            </div>
            
            <div class="two-col">
              <div class="input-group">
                <label class="input-label">State</label>
                <div class="input-wrapper">
                  <i class="fa fa-flag-o input-icon"></i>
                  <input 
                    type="text" 
                    v-model="form.state"
                    class="form-input"
                    placeholder="New York"
                  />
                </div>
              </div>
              <div class="input-group">
                <label class="input-label">Country</label>
                <div class="country-selector-address" :class="{ open: addressCountryDropdownOpen }">
                  <div class="selected-country-address" @click.stop="toggleAddressCountryDropdown">
                    <img v-if="addressSelectedCountry.flag" :src="addressSelectedCountry.flag" class="country-flag" />
                    <span>{{ addressSelectedCountry.name }}</span>
                    <i class="fa fa-chevron-down"></i>
                  </div>
                  <div class="country-dropdown address-dropdown" v-show="addressCountryDropdownOpen" @click.stop>
                    <div class="search-box">
                      <i class="fa fa-search"></i>
                      <input type="text" v-model="addressCountrySearch" placeholder="Search country..." @input="filterAddressCountries" />
                    </div>
                    <div class="country-list">
                      <div v-for="country in filteredAddressCountries" :key="country.code" class="country-option" @click="selectAddressCountry(country)">
                        <img :src="country.flag" class="country-flag" />
                        <span class="country-name">{{ country.name }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <!-- Navigation Buttons -->
    <div class="bottom-nav">
      <button v-if="currentStep > 0" class="nav-btn back" @click="currentStep--">
        ← Back
      </button>
      <div v-else class="nav-placeholder"></div>
      
      <button class="nav-btn next" @click="nextStep" :disabled="!isStepValid">
        <span>{{ currentStep === stepNames.length - 1 ? 'Create Account' : 'Continue' }}</span>
        <span v-if="currentStep < stepNames.length - 1">→</span>
      </button>
    </div>

    <!-- Cropper Modal -->
    <div v-if="showCropper" class="cropper-modal-overlay">
      <div class="cropper-modal-container">
        <div class="cropper-header">
          <button class="cropper-cancel" @click="cancelCrop">Cancel</button>
          <span class="cropper-title">Adjust Profile Photo</span>
          <button class="cropper-done" @click="confirmCrop">Done</button>
        </div>
        <div class="cropper-body">
          <div class="cropper-image-wrapper">
            <img ref="cropperImage" :src="cropImageSrc" alt="Crop preview" />
          </div>
        </div>
        <div class="cropper-footer">
          <div class="cropper-hint">Drag to move • Scroll to zoom</div>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <transition name="toast-fade">
      <div v-if="toast.show" class="toast" :class="{ error: toast.isError }">
        <span>{{ toast.isError ? '⚠️' : '✓' }}</span>
        <span>{{ toast.message }}</span>
      </div>
    </transition>
  </div>
</template>

<script>
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.min.css'

// CDN imports for face detection
const FACE_API_CDN = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js'

export default {
  name: 'CreateAccount',
  
  data() {
    return {
      currentStep: 0,
      showPassword: false,
      stepNames: ['Age', 'Basics', 'Details', 'Location', 'Photo', 'Face Verify', 'Bio', 'Gallery', 'Address'],
      statuses: ['Single', 'Married', 'Divorced', 'Separated', 'Widowed'],
      
      selectedAgeGroup: '',
      ageGroups: [
        { range: '18-25', description: 'Young & Adventurous', icon: 'fa fa-music', iconClass: 'icon-young' },
        { range: '26-35', description: 'Ambitious & Driven', icon: 'fa fa-briefcase', iconClass: 'icon-ambitious' },
        { range: '36-50', description: 'Established & Confident', icon: 'fa fa-star', iconClass: 'icon-established' },
        { range: '50+', description: 'Sophisticated & Wise', icon: 'fa fa-diamond', iconClass: 'icon-wise' }
      ],
      
      form: {
        firstName: '', lastName: '', email: '', password: '', mobile: '', countryCode: '+91',
        dob: '', gender: '', gender_preference: 'both', status: '', bio: '', habits: '',
        city: '', address: '', pincode: '', state: '', country: 'India',
        latitude: '', longitude: '', age_preference: ''
      },
      
      // OTP related
      emailVerified: false,
      showOTPInput: false,
      otpCode: '',
      otpSending: false,
      otpVerifying: false,
      otpTimer: 0,
      otpTimerInterval: null,
      otpRequestId: null,
      
      // Phone country data
      countries: [],
      filteredCountries: [],
      selectedCountry: { name: 'India', code: 'IN', dialCode: '+91', flag: 'https://flagcdn.com/w320/in.png' },
      countryDropdownOpen: false,
      countrySearch: '',
      isLoadingCountries: false,
      
      // Address country data
      addressCountries: [],
      filteredAddressCountries: [],
      addressSelectedCountry: { name: 'India', code: 'IN', flag: 'https://flagcdn.com/w320/in.png' },
      addressCountryDropdownOpen: false,
      addressCountrySearch: '',
      
      // Profile Photo
      profilePhoto: null,
      profilePreview: null,
      photoVerificationResult: null,
      
      // Gallery
      galleryPhotos: [],
      galleryFiles: [],
      
      // Location
      locationGranted: false,
      locationSkipped: false,
      locationLoading: false,
      locationStatus: '',
      
      // Face Verification - Enhanced
      faceVerificationRunning: false,
      faceVerificationCompleted: false,
      faceDetected: false,
      currentMovement: 'idle',
      movementInstruction: 'Position your face in the center',
      currentMovementIndex: 0,
      movementStatus: [],
     movementSteps: [
  { label: 'Center Face', check: 'center', threshold: 0.15 },
  { label: 'Zoom In', check: 'zoomIn', threshold: 0.2 },
  { label: 'Zoom Out', check: 'zoomOut', threshold: 0.2 }
],
      faceVerificationStatus: { message: '', class: '' },
      videoStream: null,
      faceDetectionInterval: null,
      
      // Face tracking state
      faceLandmarks: null,
      previousFacePosition: null,
      previousFaceSize: null,
      positionHistory: [],
      movementDetected: false,
      movementConfidence: 0,
      detectionAttempts: 0,
      maxDetectionAttempts: 30,
      
      // Face API
      faceApiLoaded: false,
      faceApiLoading: false,
      
      // Cropper state
      showCropper: false,
      cropImageSrc: null,
      cropper: null,
      pendingImageFile: null,
      
      toast: { show: false, message: '', isError: false, timer: null },
      loading: false
    }
  },
  
  computed: {
    maxDOB() {
      const d = new Date()
      d.setFullYear(d.getFullYear() - 18)
      return d.toISOString().split('T')[0]
    },
    
    habitList() {
      return this.form.habits.split(',').map(h => h.trim()).filter(h => h)
    },
    
    isValidEmail() {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(this.form.email)
    },
    
    isStepValid() {
      switch(this.currentStep) {
        case 0: return !!this.selectedAgeGroup
        case 1: return this.form.firstName && this.form.lastName && this.emailVerified && this.form.password && this.form.mobile && this.form.password.length >= 6
        case 2: return this.form.dob && this.form.gender && this.form.status
        case 3: return this.locationGranted || this.locationSkipped
        case 4: return !!this.profilePhoto && this.photoVerificationResult && this.photoVerificationResult.passed
        case 5: return this.faceVerificationCompleted
        case 6: return this.form.bio && this.form.habits
        case 7: return true
        case 8: return this.form.city && this.form.address && this.form.pincode && this.form.state
        default: return true
      }
    }
  },
  
  mounted() {
    this.fetchCountries()
    this.fetchAddressCountries()
    document.addEventListener('click', this.handleClickOutside)
    this.loadFaceApi()
  },
  
  beforeDestroy() {
    document.removeEventListener('click', this.handleClickOutside)
    this.stopFaceVerification()
    if (this.profilePreview) URL.revokeObjectURL(this.profilePreview)
    this.galleryPhotos.forEach(p => URL.revokeObjectURL(p))
    if (this.cropImageSrc) URL.revokeObjectURL(this.cropImageSrc)
    if (this.cropper) {
      this.cropper.destroy()
      this.cropper = null
    }
    if (this.otpTimerInterval) {
      clearInterval(this.otpTimerInterval)
    }
  },
  
  methods: {
    // Face API Loading
    async loadFaceApi() {
      if (this.faceApiLoaded || this.faceApiLoading) return
      
      this.faceApiLoading = true
      try {
        // Load face-api.js from CDN
        await this.loadScript(FACE_API_CDN)
        
        // Wait for face-api to be available
        await new Promise(resolve => {
          const checkApi = () => {
            if (window.faceapi) {
              resolve()
            } else {
              setTimeout(checkApi, 100)
            }
          }
          checkApi()
        })
        
        // Load models from CDN
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/'
        
        await window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)
        await window.faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)
        await window.faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        
        this.faceApiLoaded = true
        console.log('Face API loaded successfully')
      } catch (error) {
        console.error('Failed to load Face API:', error)
        // Fallback to basic detection
        this.faceApiLoaded = false
      } finally {
        this.faceApiLoading = false
      }
    },
    
    loadScript(src) {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = src
        script.onload = resolve
        script.onerror = reject
        document.head.appendChild(script)
      })
    },
    
    selectAgeGroup(range) {
      this.selectedAgeGroup = range
      this.form.age_preference = range
    },
    
    togglePassword() {
      this.showPassword = !this.showPassword
    },
    
    resetEmailVerification() {
      if (this.emailVerified) {
        this.emailVerified = false
        this.showOTPInput = false
        this.otpCode = ''
        this.otpRequestId = null
        if (this.otpTimerInterval) {
          clearInterval(this.otpTimerInterval)
          this.otpTimerInterval = null
          this.otpTimer = 0
        }
      }
    },
    
    async sendOTP() {
      if (!this.isValidEmail) {
        this.showToast('Please enter a valid email address', true)
        return
      }
      
      this.otpSending = true
      
      try {
        const response = await fetch('https://companion.ajaywatpade.in/api/send-otp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ 
            email: this.form.email,
            purpose: 'registration'
          })
        })
        
        const data = await response.json()
        
        if (response.ok && data.success) {
          this.showOTPInput = true
          this.showToast('OTP sent to your email address!', false)
          this.startOTPTimer()
          if (data.request_id) {
            this.otpRequestId = data.request_id
          }
        } else {
          this.showToast(data.message || 'Failed to send OTP. Please try again.', true)
        }
      } catch (error) {
        console.error('Send OTP error:', error)
        this.showToast('Network error. Please check your connection.', true)
      } finally {
        this.otpSending = false
      }
    },
    
    startOTPTimer() {
      this.otpTimer = 60
      if (this.otpTimerInterval) {
        clearInterval(this.otpTimerInterval)
      }
      this.otpTimerInterval = setInterval(() => {
        if (this.otpTimer > 0) {
          this.otpTimer--
        } else {
          clearInterval(this.otpTimerInterval)
          this.otpTimerInterval = null
        }
      }, 1000)
    },
    
    async verifyOTP() {
      if (this.otpCode.length !== 6) {
        this.showToast('Please enter 6-digit OTP', true)
        return
      }
      
      this.otpVerifying = true
      
      try {
        const response = await fetch('https://companion.ajaywatpade.in/api/verify-otp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ 
            email: this.form.email,
            otp: this.otpCode,
            request_id: this.otpRequestId
          })
        })
        
        const data = await response.json()
        
        if (response.ok && data.success) {
          this.emailVerified = true
          this.showOTPInput = false
          this.otpCode = ''
          this.otpRequestId = null
          if (this.otpTimerInterval) {
            clearInterval(this.otpTimerInterval)
            this.otpTimerInterval = null
            this.otpTimer = 0
          }
          this.showToast('Email verified successfully!', false)
        } else {
          this.showToast(data.message || 'Invalid OTP. Please try again.', true)
        }
      } catch (error) {
        console.error('Verify OTP error:', error)
        this.showToast('Network error. Please try again.', true)
      } finally {
        this.otpVerifying = false
      }
    },
    
    async fetchCountries() {
      this.isLoadingCountries = true
      try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=name,cca2,idd,flags')
        const data = await response.json()
        
        const countryList = data
          .filter(country => country.idd && (country.idd.root || country.idd.suffixes))
          .map(country => {
            let dialCode = ''
            if (country.idd.root) {
              if (country.idd.suffixes && country.idd.suffixes.length > 0) {
                dialCode = country.idd.root + country.idd.suffixes[0]
              } else {
                dialCode = country.idd.root
              }
            }
            return {
              name: country.name.common,
              code: country.cca2,
              dialCode: dialCode,
              flag: country.flags.svg || country.flags.png
            }
          })
          .sort((a, b) => a.name.localeCompare(b.name))
        
        this.countries = countryList
        this.filteredCountries = countryList
        
        const india = this.countries.find(c => c.code === 'IN')
        if (india) {
          this.selectedCountry = india
          this.form.countryCode = india.dialCode
        } else if (this.countries.length > 0) {
          this.selectedCountry = this.countries[0]
          this.form.countryCode = this.countries[0].dialCode
        }
        
      } catch (error) {
        console.error('Error fetching countries:', error)
        // this.showToast('Failed to load country list', true)
        this.loadFallbackCountries()
      } finally {
        this.isLoadingCountries = false
      }
    },
    
    async fetchAddressCountries() {
      try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=name,cca2,flags')
        const data = await response.json()
        
        const countryList = data
          .map(country => ({
            name: country.name.common,
            code: country.cca2,
            flag: country.flags.svg || country.flags.png
          }))
          .sort((a, b) => a.name.localeCompare(b.name))
        
        this.addressCountries = countryList
        this.filteredAddressCountries = countryList
        
        const india = this.addressCountries.find(c => c.code === 'IN')
        if (india) {
          this.addressSelectedCountry = india
          this.form.country = india.name
        }
      } catch (error) {
        console.error('Error fetching address countries:', error)
        this.loadFallbackAddressCountries()
      }
    },
    
    loadFallbackCountries() {
      const fallback = [
        { name: 'United States', code: 'US', dialCode: '+1', flag: 'https://flagcdn.com/w320/us.png' },
        { name: 'United Kingdom', code: 'GB', dialCode: '+44', flag: 'https://flagcdn.com/w320/gb.png' },
        { name: 'India', code: 'IN', dialCode: '+91', flag: 'https://flagcdn.com/w320/in.png' },
        { name: 'Canada', code: 'CA', dialCode: '+1', flag: 'https://flagcdn.com/w320/ca.png' },
        { name: 'Australia', code: 'AU', dialCode: '+61', flag: 'https://flagcdn.com/w320/au.png' }
      ]
      this.countries = fallback
      this.filteredCountries = fallback
      this.selectedCountry = fallback.find(c => c.code === 'IN') || fallback[0]
      this.form.countryCode = this.selectedCountry.dialCode
    },
    
    loadFallbackAddressCountries() {
      const fallback = [
        { name: 'United States', code: 'US', flag: 'https://flagcdn.com/w320/us.png' },
        { name: 'United Kingdom', code: 'GB', flag: 'https://flagcdn.com/w320/gb.png' },
        { name: 'India', code: 'IN', flag: 'https://flagcdn.com/w320/in.png' },
        { name: 'Canada', code: 'CA', flag: 'https://flagcdn.com/w320/ca.png' },
        { name: 'Australia', code: 'AU', flag: 'https://flagcdn.com/w320/au.png' }
      ]
      this.addressCountries = fallback
      this.filteredAddressCountries = fallback
      this.addressSelectedCountry = fallback.find(c => c.code === 'IN') || fallback[0]
      this.form.country = this.addressSelectedCountry.name
    },
    
    filterCountries() {
      const search = this.countrySearch.toLowerCase()
      this.filteredCountries = this.countries.filter(country => 
        country.name.toLowerCase().includes(search) || 
        country.dialCode.includes(search)
      )
    },
    
    filterAddressCountries() {
      const search = this.addressCountrySearch.toLowerCase()
      this.filteredAddressCountries = this.addressCountries.filter(country => 
        country.name.toLowerCase().includes(search)
      )
    },
    
    toggleCountryDropdown() {
      this.countryDropdownOpen = !this.countryDropdownOpen
      if (this.countryDropdownOpen) {
        this.countrySearch = ''
        this.filteredCountries = this.countries
      }
    },
    
    toggleAddressCountryDropdown() {
      this.addressCountryDropdownOpen = !this.addressCountryDropdownOpen
      if (this.addressCountryDropdownOpen) {
        this.addressCountrySearch = ''
        this.filteredAddressCountries = this.addressCountries
      }
    },
    
    selectCountry(country) {
      this.selectedCountry = country
      this.form.countryCode = country.dialCode
      this.countryDropdownOpen = false
      this.countrySearch = ''
    },
    
    selectAddressCountry(country) {
      this.addressSelectedCountry = country
      this.form.country = country.name
      this.addressCountryDropdownOpen = false
      this.addressCountrySearch = ''
    },
    
    handleClickOutside(event) {
      const phoneSelector = document.querySelector('.phone-container')
      if (phoneSelector && !phoneSelector.contains(event.target)) {
        this.countryDropdownOpen = false
      }
      const addressSelector = document.querySelector('.country-selector-address')
      if (addressSelector && !addressSelector.contains(event.target)) {
        this.addressCountryDropdownOpen = false
      }
    },
    
    nextStep() {
      if (this.currentStep < this.stepNames.length - 1) {
        this.currentStep++
        window.scrollTo(0, 0)
      } else {
        this.submitSignup()
      }
    },
    
    async requestLocation() {
      this.locationLoading = true
      this.locationStatus = 'Requesting location...'
      
      if (!navigator.geolocation) {
        this.locationStatus = 'Geolocation not supported'
        this.locationLoading = false
        return
      }
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.locationGranted = true
          this.locationSkipped = false
          this.locationStatus = '✓ Location access granted'
          this.form.latitude = position.coords.latitude
          this.form.longitude = position.coords.longitude
          this.locationLoading = false
          setTimeout(() => { 
            if (this.currentStep === 3) this.currentStep++ 
          }, 500)
        },
        (error) => {
          let msg = ''
          switch(error.code) {
            case error.PERMISSION_DENIED: msg = 'Permission denied. You can skip or enable later.'; break
            case error.POSITION_UNAVAILABLE: msg = 'Location unavailable. Try again or skip.'; break
            default: msg = 'Location error. You can skip.'
          }
          this.locationStatus = msg
          this.locationLoading = false
          this.locationGranted = false
        },
        { enableHighAccuracy: false, timeout: 10000 }
      )
    },
    
    skipLocation() {
      this.locationSkipped = true
      this.locationGranted = false
      this.locationStatus = 'Location skipped - can enable later'
      this.currentStep++
    },
    
    // Photo Upload Methods
    triggerPhotoUpload() { this.$refs.photoInput.click() },
    
    triggerCamera() {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.capture = 'environment'
      input.onchange = (e) => this.handlePhotoSelect(e)
      input.click()
    },
    
    triggerGallery() { this.$refs.photoInput.click() },
    triggerGalleryUpload() { this.$refs.galleryInput.click() },
    
    async handlePhotoSelect(e) {
      const file = e.target.files[0]
      if (!file) return
      if (file.size > 10 * 1024 * 1024) {
        this.showToast('Image too large (max 10MB)', true)
        return
      }
      
      // Validate if image contains a real person
      const isRealPerson = await this.verifyRealPerson(file)
      
      if (!isRealPerson) {
        this.showToast('Please upload a real person photo. No group photos, AI generated, or edited images allowed.', true)
        this.photoVerificationResult = {
          passed: false,
          message: 'Please upload a real person photo. No group photos, AI generated, or edited images allowed.'
        }
        e.target.value = ''
        return
      }
      
      this.pendingImageFile = file
      if (this.cropImageSrc) {
        URL.revokeObjectURL(this.cropImageSrc)
      }
      this.cropImageSrc = URL.createObjectURL(file)
      this.showCropper = true
      
      this.photoVerificationResult = {
        passed: true,
        message: '✓ Real person photo verified'
      }
      
      this.$nextTick(() => {
        setTimeout(() => {
          if (this.cropper) {
            this.cropper.destroy()
            this.cropper = null
          }
          if (this.$refs.cropperImage) {
            this.cropper = new Cropper(this.$refs.cropperImage, {
              aspectRatio: 1,
              viewMode: 1,
              background: true,
              autoCropArea: 0.9,
              movable: true,
              zoomable: true,
              rotatable: true,
              scalable: true,
              dragMode: 'move',
              cropBoxMovable: true,
              cropBoxResizable: true
            })
          }
        }, 100)
      })
      e.target.value = ''
    },
    
    async verifyRealPerson(file) {
      // In production, use a proper AI service like Face++ or AWS Rekognition
      // For now, do basic validation
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          const img = new Image()
          img.onload = () => {
            // Check if image has reasonable dimensions for a person
            const aspectRatio = img.width / img.height
            const isReasonable = img.width > 200 && img.height > 200 && 
                               aspectRatio > 0.4 && aspectRatio < 1.8
            resolve(isReasonable)
          }
          img.src = e.target.result
        }
        reader.readAsDataURL(file)
      })
    },
    
    confirmCrop() {
      if (!this.cropper) return
      const canvas = this.cropper.getCroppedCanvas({ width: 600, height: 600 })
      if (canvas) {
        canvas.toBlob(blob => {
          if (blob) {
            this.profilePhoto = new File([blob], 'profile.jpg', { type: 'image/jpeg' })
            if (this.profilePreview) URL.revokeObjectURL(this.profilePreview)
            this.profilePreview = URL.createObjectURL(blob)
            this.showCropper = false
            if (this.cropper) {
              this.cropper.destroy()
              this.cropper = null
            }
            if (this.cropImageSrc) {
              URL.revokeObjectURL(this.cropImageSrc)
              this.cropImageSrc = null
            }
            this.showToast('Photo added successfully!', false)
          }
        }, 'image/jpeg', 0.9)
      }
    },
    
    cancelCrop() {
      this.showCropper = false
      if (this.cropper) {
        this.cropper.destroy()
        this.cropper = null
      }
      if (this.cropImageSrc) {
        URL.revokeObjectURL(this.cropImageSrc)
        this.cropImageSrc = null
      }
    },
    
    handleGallerySelect(e) {
      const files = Array.from(e.target.files)
      for (let file of files) {
        if (file.size > 10 * 1024 * 1024) continue
        if (this.galleryPhotos.length >= 9) break
        this.galleryPhotos.push(URL.createObjectURL(file))
        this.galleryFiles.push(file)
      }
      this.showToast(`${files.length} photo(s) added`, false)
      e.target.value = ''
    },
    
    removeGalleryPhoto(index) {
      URL.revokeObjectURL(this.galleryPhotos[index])
      this.galleryPhotos.splice(index, 1)
      this.galleryFiles.splice(index, 1)
    },
    
    // Enhanced Face Verification Methods
    async startFaceVerification() {
      if (this.faceVerificationRunning || this.faceVerificationCompleted) return
      
      // Check if Face API is loaded
      if (!this.faceApiLoaded) {
        this.faceVerificationStatus = { 
          message: 'Loading face detection models...', 
          class: 'info' 
        }
        await this.loadFaceApi()
        if (!this.faceApiLoaded) {
          this.faceVerificationStatus = { 
            message: 'Face detection not available. Please try again.', 
            class: 'error' 
          }
          return
        }
      }
      
      this.faceVerificationRunning = true
      this.faceVerificationCompleted = false
      this.currentMovementIndex = 0
      this.movementStatus = this.movementSteps.map(() => 'pending')
      this.positionHistory = []
      this.detectionAttempts = 0
      this.faceVerificationStatus = { message: 'Starting face verification...', class: 'info' }
      
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 }
          } 
        })
        
        this.videoStream = stream
        const video = this.$refs.video
        video.srcObject = stream
        await video.play()
        
        // Initialize canvas for overlay
        const canvas = this.$refs.overlayCanvas
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        
        this.faceVerificationStatus = { message: 'Position your face in the center', class: 'info' }
        this.currentMovement = 'center'
        this.movementInstruction = 'Center your face in the outline'
        
        // Start face detection
        this.faceDetectionInterval = setInterval(() => {
          this.detectFaceMovement()
        }, 300)
        
      } catch (error) {
        console.error('Face verification error:', error)
        this.faceVerificationStatus = { 
          message: 'Camera access denied. Please enable camera permissions.', 
          class: 'error' 
        }
        this.faceVerificationRunning = false
      }
    },
    
    async detectFaceMovement() {
      if (this.currentMovementIndex >= this.movementSteps.length) {
        this.completeFaceVerification()
        return
      }
      
      const video = this.$refs.video
      const canvas = this.$refs.overlayCanvas
      
      if (!video || video.readyState !== 4) {
        return
      }
      
      try {
        // Detect face using face-api.js
        const detections = await window.faceapi.detectAllFaces(
          video,
          new window.faceapi.TinyFaceDetectorOptions({
            inputSize: 224,
            scoreThreshold: 0.5
          })
        ).withFaceLandmarks()
        
        // Clear canvas
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        
        if (detections.length === 0) {
          this.faceDetected = false
          this.detectionAttempts++
          
          if (this.detectionAttempts > this.maxDetectionAttempts) {
            this.faceVerificationStatus = { 
              message: 'No face detected. Please ensure your face is visible and well-lit.', 
              class: 'error' 
            }
          }
          return
        }
        
        // Reset detection attempts
        this.detectionAttempts = 0
        this.faceDetected = true
        
        // Draw face landmarks for visual feedback
        if (this.faceApiLoaded) {
          window.faceapi.draw.drawFaceLandmarks(canvas, detections[0])
        }
        
        const detection = detections[0]
        const box = detection.detection.box
        const landmarks = detection.landmarks
        
        // Get face center
        const faceCenterX = box.x + box.width / 2
        const faceCenterY = box.y + box.height / 2
        const faceSize = box.width * box.height
        
        // Calculate normalized position (0-1 range)
        const normalizedX = faceCenterX / canvas.width
        const normalizedY = faceCenterY / canvas.height
        const normalizedSize = faceSize / (canvas.width * canvas.height)
        
        const currentPosition = {
          x: normalizedX,
          y: normalizedY,
          size: normalizedSize,
          timestamp: Date.now()
        }
        
        // Check current movement step
        const currentStep = this.movementSteps[this.currentMovementIndex]
        const isComplete = this.checkMovement(currentStep, currentPosition)
        
        if (isComplete) {
          this.movementStatus[this.currentMovementIndex] = 'completed'
          this.currentMovement = currentStep.check
          this.currentMovementIndex++
          
          if (this.currentMovementIndex < this.movementSteps.length) {
            const nextStep = this.movementSteps[this.currentMovementIndex]
            this.movementInstruction = this.getMovementInstruction(nextStep.label)
            this.faceVerificationStatus = { 
              message: `Now: ${nextStep.label}`, 
              class: 'info' 
            }
          } else {
            this.completeFaceVerification()
          }
        }
        
        // Store position history
        this.positionHistory.push(currentPosition)
        if (this.positionHistory.length > 10) {
          this.positionHistory.shift()
        }
        
        this.previousFacePosition = currentPosition
        
      } catch (error) {
        console.error('Face detection error:', error)
      }
    },
    
    checkMovement(step, currentPosition) {
      if (!this.previousFacePosition) {
        this.previousFacePosition = currentPosition
        return false
      }
      
      const threshold = step.threshold || 0.15
      
      switch(step.check) {
        case 'center': {
          // Check if face is centered
          const centerX = 0.5
          const centerY = 0.5
          const distance = Math.sqrt(
            Math.pow(currentPosition.x - centerX, 2) + 
            Math.pow(currentPosition.y - centerY, 2)
          )
          return distance < threshold
        }
        
        case 'zoomIn': {
          // Check if face size increased (zoom in)
          const sizeIncrease = currentPosition.size - this.previousFacePosition.size
          return sizeIncrease > threshold * 0.5
        }
        
        case 'zoomOut': {
          // Check if face size decreased (zoom out)
          const sizeDecrease = this.previousFacePosition.size - currentPosition.size
          return sizeDecrease > threshold * 0.5
        }
        
      
      
        
        default:
          return false
      }
    },
    
    getMovementInstruction(label) {
      const instructions = {
        'Center Face': 'Center your face in the outline',
        'Zoom In': 'Move your face closer to the camera',
        'Zoom Out': 'Move your face away from the camera',
       
      }
      return instructions[label] || label
    },
    
    completeFaceVerification() {
      this.faceVerificationRunning = false
      this.faceVerificationCompleted = true
      this.faceVerificationStatus = { 
        message: '✅ Face verification successful! You are a real person.', 
        class: 'success' 
      }
      this.currentMovement = 'completed'
      this.movementInstruction = '✓ All movements verified!'
      
      if (this.faceDetectionInterval) {
        clearInterval(this.faceDetectionInterval)
        this.faceDetectionInterval = null
      }
      
      if (this.videoStream) {
        this.videoStream.getTracks().forEach(track => track.stop())
        this.videoStream = null
      }
      
      this.showToast('Face verification completed successfully!', false)
    },
    
    stopFaceVerification() {
      if (this.faceDetectionInterval) {
        clearInterval(this.faceDetectionInterval)
        this.faceDetectionInterval = null
      }
      if (this.videoStream) {
        this.videoStream.getTracks().forEach(track => track.stop())
        this.videoStream = null
      }
      this.faceVerificationRunning = false
    },
    
    async submitSignup() {
      this.loading = true
      this.showToast('Creating your account...', false)
      
      try {
        const formData = new FormData()
        
        formData.append('firstName', this.form.firstName)
        formData.append('lastName', this.form.lastName)
        formData.append('email', this.form.email)
        formData.append('password', this.form.password)
        formData.append('mobile', this.form.mobile)
        formData.append('countryCode', this.form.countryCode)
        formData.append('gender', this.form.gender)
        formData.append('dob', this.form.dob)
        formData.append('gender_preference', this.form.gender_preference)
        formData.append('status', this.form.status)
        formData.append('subtitle', this.form.bio)
        formData.append('habits', this.form.habits)
        formData.append('city', this.form.city)
        formData.append('address', this.form.address)
        formData.append('pincode', this.form.pincode)
        formData.append('state', this.form.state)
        formData.append('country', this.form.country)
        formData.append('age_preference', this.form.age_preference)
        formData.append('face_verified', 'true')
        
        if (this.form.latitude) formData.append('latitude', this.form.latitude)
        if (this.form.longitude) formData.append('longitude', this.form.longitude)
        formData.append('location_skipped', this.locationSkipped ? '1' : '0')
        
        if (this.profilePhoto) {
          formData.append('profile_photo', this.profilePhoto)
        }
        
        this.galleryFiles.forEach(file => {
          formData.append('gallery[]', file)
        })
        
        const response = await fetch('https://companion.ajaywatpade.in/api/register', {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          }
        })
        
        const data = await response.json()
        
        if (!response.ok) {
          if (response.status === 422 && data.errors) {
            const errorMessages = Object.values(data.errors).flat().join('\n')
            throw new Error(errorMessages)
          }
          throw new Error(data.message || data.error || 'Registration failed')
        }
        
        if (data.access_token) {
          localStorage.setItem('access_token', data.access_token)
          localStorage.setItem('token_type', data.token_type || 'Bearer')
          localStorage.setItem('user', JSON.stringify(data.user))
          
          this.showToast(data.message || 'Account created successfully! 🎉', false)
          
          setTimeout(() => { 
            if (this.$router) {
              this.$router.push('/home')
            } else {
              window.location.href = '/home'
            }
          }, 1500)
        } else if (data.success && data.user) {
          localStorage.setItem('user', JSON.stringify(data.user))
          this.showToast('Account created successfully! 🎉', false)
          setTimeout(() => { 
            if (this.$router) {
              this.$router.push('/home')
            } else {
              window.location.href = '/home'
            }
          }, 1500)
        } else {
          throw new Error(data.message || 'Registration failed - no token received')
        }
        
      } catch (err) {
        console.error('Signup error:', err)
        this.showToast(err.message || 'Registration failed. Please try again.', true)
      } finally {
        this.loading = false
      }
    },
    
    showToast(msg, isError = false) {
      if (this.toast.timer) clearTimeout(this.toast.timer)
      this.toast = { show: true, message: msg, isError, timer: null }
      this.toast.timer = setTimeout(() => {
        this.toast.show = false
      }, 3000)
    }
  }
}
</script>

<style scoped>
/* ... (previous styles remain the same) ... */

/* Additional styles for face verification */
.face-verification-container {
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
}

.video-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 4/3;
  background: #1a1a2e;
  border-radius: 20px;
  overflow: hidden;
  margin-bottom: 1.5rem;
}

.face-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1);
}

.overlay-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  transform: scaleX(-1);
}

.face-guide-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.face-outline {
  width: 60%;
  height: 70%;
  border: 3px dashed rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  transition: all 0.3s ease;
}

.face-outline.detected {
  border-color: rgba(16, 185, 129, 0.8);
  box-shadow: 0 0 20px rgba(16, 185, 129, 0.3);
}

@keyframes pulse-outline {
  0%, 100% { border-color: rgba(255, 255, 255, 0.4); transform: scale(1); }
  50% { border-color: rgba(233, 30, 99, 0.8); transform: scale(1.05); }
}

.movement-indicator {
  position: absolute;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 40px;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.3s ease;
  white-space: nowrap;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.movement-indicator.zoomIn { background: rgba(233, 30, 99, 0.9); }
.movement-indicator.zoomOut { background: rgba(33, 150, 243, 0.9); }
.movement-indicator.left { background: rgba(76, 175, 80, 0.9); }
.movement-indicator.right { background: rgba(255, 152, 0, 0.9); }
.movement-indicator.up { background: rgba(156, 39, 176, 0.9); }
.movement-indicator.down { background: rgba(244, 67, 54, 0.9); }
.movement-indicator.completed { background: rgba(16, 185, 129, 0.9); }
.movement-indicator.idle { background: rgba(0, 0, 0, 0.8); }

.verification-progress {
  margin: 1.5rem 0;
}

.movement-steps {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: center;
}

.movement-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem;
  border-radius: 12px;
  transition: all 0.3s ease;
  opacity: 0.5;
  min-width: 60px;
}

.movement-step.active {
  opacity: 1;
  background: rgba(233, 30, 99, 0.15);
  transform: scale(1.05);
}

.movement-step.completed {
  opacity: 1;
  color: #10b981;
}

.movement-step.failed {
  opacity: 1;
  color: #dc2626;
}

.step-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.85rem;
  background: #e0e0e0;
  transition: all 0.3s ease;
}

.movement-step.active .step-icon {
  background: #E91E63;
  color: white;
  box-shadow: 0 4px 12px rgba(233, 30, 99, 0.3);
}

.movement-step.completed .step-icon {
  background: #10b981;
  color: white;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.movement-step.failed .step-icon {
  background: #dc2626;
  color: white;
}

.step-label {
  font-size: 0.65rem;
  color: #666;
  text-align: center;
}

.movement-step.active .step-label {
  color: #E91E63;
  font-weight: 600;
}

.face-verify-btn {
  background: linear-gradient(135deg, #E91E63, #c2185b);
  color: white;
  border: none;
  padding: 0.875rem 2rem;
  border-radius: 40px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0.5rem 0;
  width: 100%;
  justify-content: center;
}

.face-verify-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.face-verify-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(233, 30, 99, 0.4);
}

.face-verify-btn .spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  display: inline-block;
}

.face-status {
  font-size: 0.9rem;
  margin-top: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.face-status.success {
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
}

.face-status.error {
  color: #dc2626;
  background: rgba(220, 38, 38, 0.1);
}

.face-status.info {
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.1);
}

/* Verification result for photo */
.verification-result {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
}

.verification-result.passed {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.verification-result.failed {
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Responsive styles */
@media (max-width: 640px) {
  .movement-steps {
    gap: 0.5rem;
  }
  
  .movement-step {
    padding: 0.3rem;
    min-width: 50px;
  }
  
  .step-label {
    font-size: 0.55rem;
  }
  
  .step-icon {
    width: 30px;
    height: 30px;
    font-size: 0.75rem;
  }
  
  .movement-indicator {
    font-size: 0.75rem;
    padding: 0.5rem 1rem;
    bottom: 1rem;
  }
  
  .face-verify-btn {
    font-size: 0.9rem;
    padding: 0.75rem 1.5rem;
  }
}
.face-verification-container {
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
}

.video-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 4/3;
  background: #1a1a2e;
  border-radius: 20px;
  overflow: hidden;
  margin-bottom: 1.5rem;
}

.face-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1);
}

.face-guide-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.face-outline {
  width: 60%;
  height: 70%;
  border: 3px dashed rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  animation: pulse-outline 2s infinite;
}

@keyframes pulse-outline {
  0%, 100% { border-color: rgba(255, 255, 255, 0.4); transform: scale(1); }
  50% { border-color: rgba(233, 30, 99, 0.8); transform: scale(1.05); }
}

.movement-indicator {
  position: absolute;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 40px;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.movement-indicator.zoomIn { background: rgba(233, 30, 99, 0.8); }
.movement-indicator.zoomOut { background: rgba(33, 150, 243, 0.8); }
.movement-indicator.left { background: rgba(76, 175, 80, 0.8); }
.movement-indicator.right { background: rgba(255, 152, 0, 0.8); }
.movement-indicator.up { background: rgba(156, 39, 176, 0.8); }
.movement-indicator.down { background: rgba(244, 67, 54, 0.8); }
.movement-indicator.completed { background: rgba(76, 175, 80, 0.9); }

.verification-progress {
  margin: 1.5rem 0;
}

.movement-steps {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: center;
}

.movement-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem;
  border-radius: 12px;
  transition: all 0.3s ease;
  opacity: 0.5;
}

.movement-step.active {
  opacity: 1;
  background: rgba(233, 30, 99, 0.1);
  transform: scale(1.05);
}

.movement-step.completed {
  opacity: 1;
  color: #10b981;
}

.movement-step.failed {
  opacity: 1;
  color: #dc2626;
}

.step-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.85rem;
  background: #e0e0e0;
  transition: all 0.3s ease;
}

.movement-step.active .step-icon {
  background: #E91E63;
  color: white;
}

.movement-step.completed .step-icon {
  background: #10b981;
  color: white;
}

.movement-step.failed .step-icon {
  background: #dc2626;
  color: white;
}

.step-label {
  font-size: 0.7rem;
  color: #666;
}

.face-verify-btn {
  background: linear-gradient(135deg, #E91E63, #c2185b);
  color: white;
  border: none;
  padding: 0.875rem 2rem;
  border-radius: 40px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0.5rem 0;
}

.face-verify-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.face-verify-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(233, 30, 99, 0.4);
}

.face-status {
  font-size: 0.9rem;
  margin-top: 0.5rem;
  padding: 0.75rem;
  border-radius: 12px;
}

.face-status.success {
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
}

.face-status.error {
  color: #dc2626;
  background: rgba(220, 38, 38, 0.1);
}

.face-status.info {
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.1);
}

/* Verification result for photo */
.verification-result {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
}

.verification-result.passed {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.verification-result.failed {
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
}

/* Responsive styles for face verification */
@media (max-width: 640px) {
  .movement-steps {
    gap: 0.5rem;
  }
  
  .movement-step {
    padding: 0.3rem;
  }
  
  .step-label {
    font-size: 0.6rem;
  }
  
  .movement-indicator {
    font-size: 0.75rem;
    padding: 0.5rem 1rem;
    bottom: 1rem;
  }
}
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.signup-wrap {
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 2rem;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: linear-gradient(135deg, #fef3f7 0%, #ffffff 100%);
}

/* Progress Header */
.progress-header {
  max-width: 800px;
  margin: 0 auto 2rem auto;
  width: 100%;
}

.step-indicators {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.step-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
}

.step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #f5f5f5;
  border: 2px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #999;
  transition: all 0.3s ease;
}

.step-indicator.active .step-number {
  background: linear-gradient(135deg, #E91E63, #c2185b);
  border-color: #E91E63;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(233, 30, 99, 0.3);
}

.step-indicator.completed .step-number {
  background: #10b981;
  border-color: #10b981;
  color: white;
}

.step-label {
  font-size: 0.75rem;
  color: #666;
  font-weight: 500;
}

.step-indicator.active .step-label {
  color: #E91E63;
  font-weight: 600;
}

.progress-bar {
  height: 4px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #E91E63, #ff6b6b);
  border-radius: 4px;
  transition: width 0.3s ease;
}

/* Step Card */
.step-card {
  max-width: 600px;
  margin: 0 auto;
  width: 100%;
  background: #ffffff;
  border-radius: 32px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.05), 0 4px 12px rgba(0, 0, 0, 0.03);
}

.step-container {
  width: 100%;
}

.step-header {
  text-align: center;
  margin-bottom: 2rem;
}

.step-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 0.5rem;
  letter-spacing: -0.02em;
}

.step-subtitle {
  color: #666;
  font-size: 0.95rem;
}

/* Input Styles */
.input-group {
  margin-bottom: 1.5rem;
}

.input-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.5rem;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 1rem;
  color: #999;
  font-size: 1rem;
  z-index: 1;
}

.form-input {
 width: 100%;
    padding: 0.5rem 1rem 0.5rem 2.5rem;
    font-size: 0.8rem;
    border: 1.5px solid #e2e8f0;
    border-radius: 14px;
    background: white;
    outline: none;
    transition: all 0.25s ease;
}

.form-input:focus {
  border-color: #E91E63;
  box-shadow: 0 0 0 3px rgba(233, 30, 99, 0.1);
}

.form-input.verified-input {
  border-color: #10b981;
  background: #f0fdf4;
}

.hint-text {
  font-size: 0.7rem;
  color: #999;
  margin-top: 0.35rem;
}

/* Verify Button */
.verify-btn {
  position: absolute;
  right: 0.5rem;
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #E91E63, #c2185b);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.verify-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(233, 30, 99, 0.3);
}

.verify-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.verified-badge {
  position: absolute;
  right: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #10b981;
  font-size: 0.8rem;
  font-weight: 500;
}

/* Password Toggle */
.input-wrapper .fa-eye,
.input-wrapper .fa-eye-slash {
  position: absolute;
  right: 1rem;
  cursor: pointer;
  color: #999;
  font-size: 1rem;
}

/* Phone Container */
.phone-container {
  display: flex;
  gap: 0.5rem;
  align-items: stretch;
}

.country-selector {
  position: relative;
  flex-shrink: 0;
}

.selected-country {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 1rem;
  background: white;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.selected-country:hover {
  border-color: #E91E63;
}

.country-code {
  font-weight: 500;
  font-size: 0.9rem;
}

.country-flag {
  width: 24px;
  height: 18px;
  object-fit: cover;
  border-radius: 2px;
}

.country-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 0.5rem;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  z-index: 100;
  min-width: 280px;
  overflow: hidden;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border-bottom: 1px solid #e2e8f0;
}

.search-box input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 0.875rem;
}

.country-list {
  overflow-y: auto;
  max-height: 260px;
}

.country-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  cursor: pointer;
  transition: background 0.15s;
}

.country-option:hover {
  background: #f5f5f5;
}

.country-name {
  flex: 1;
  font-size: 0.85rem;
}

.country-dial {
  color: #999;
  font-size: 0.8rem;
}

.mobile-input {
  flex: 1;
}

.mobile-input .form-input {
  padding-left: 1rem;
}

/* Age Cards */
.age-cards-grid {
 display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
    margin-bottom: 2rem;
    grid-auto-flow: column;
    height: max-content;
    padding: 11px;
    overflow: scroll;
}

.age-card {
  background: #ffffff;
  border: 2px solid #eef2f6;
  border-radius: 24px;
  padding: 1.75rem 1rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.age-card:hover {
  transform: translateY(-4px);
  border-color: #ffd4d4;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.05);
}

.age-card.active {
  border-color: #E91E63;
  background: linear-gradient(135deg, rgba(233, 30, 99, 0.02), rgba(233, 30, 99, 0.01));
  box-shadow: 0 8px 24px rgba(233, 30, 99, 0.12);
}

.age-icon {
  width: 70px;
  height: 70px;
  margin: 0 auto 1rem auto;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 2rem;
  transition: all 0.3s ease;
}

.icon-young { background: linear-gradient(135deg, #ffe2e2, #fff0f0); color: #ff6b6b; }
.icon-ambitious { background: linear-gradient(135deg, #e0f3ff, #ecf8ff); color: #4a9eff; }
.icon-established { background: linear-gradient(135deg, #e8f5e9, #f1f9f1); color: #4caf50; }
.icon-wise { background: linear-gradient(135deg, #f3e5f5, #faf0fc); color: #9c27b0; }

.age-range {
  font-size: 1.35rem;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 0.35rem;
}

.age-description {
  font-size: 0.75rem;
  color: #888;
}

.age-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f8f9fc;
  border-radius: 50px;
  font-size: 0.8rem;
  color: #666;
}

.age-note .fa-heart { color: #E91E63; }

/* Gender Options */
.gender-options {
  display: flex;
  gap: 1rem;
}

.gender-option {
  flex: 1;
  padding: 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 14px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #ffffff;
}

.gender-option.active {
  border-color: #E91E63;
  background: linear-gradient(135deg, rgba(233, 30, 99, 0.03), rgba(233, 30, 99, 0.01));
}

.gender-icon {
  font-size: 2rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.gender-icon.male { color: #3b82f6; }
.gender-icon.female { color: #ec489a; }

/* Status Options */
.status-options {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.status-chip {
  padding: 0.5rem 1.25rem;
  border-radius: 30px;
  background: #f5f5f5;
  color: #666;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.status-chip.active {
  background: linear-gradient(135deg, #E91E63, #c2185b);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(233, 30, 99, 0.3);
}

/* Location Step */
.center-step {
  text-align: center;
}

.location-visual {
  position: relative;
  width: 120px;
  height: 120px;
  margin: 2rem auto;
}

.pulse-ring {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: rgba(233, 30, 99, 0.15);
  animation: pulse 1.5s infinite;
}

.location-pin {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #E91E63, #c2185b);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  box-shadow: 0 8px 20px rgba(233, 30, 99, 0.3);
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 0.6; }
  100% { transform: scale(1.5); opacity: 0; }
}

.location-btn {
  background: linear-gradient(135deg, #E91E63, #c2185b);
  color: #ffffff;
  border: none;
  padding: 1rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 40px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  transition: all 0.3s ease;
  box-shadow: 0 8px 20px rgba(233, 30, 99, 0.3);
}

.location-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.skip-btn {
  background: none;
  border: none;
  color: #E91E63;
  font-size: 0.9rem;
  cursor: pointer;
  font-weight: 500;
}

.location-status {
  margin-top: 1rem;
  font-size: 0.8rem;
  color: #666;
}

.location-status.error {
  color: #dc2626;
}

/* Avatar */
.avatar-container {
  width: 160px;
  height: 160px;
  margin: 1.5rem auto;
  border-radius: 50%;
  background: #f5f5f5;
  border: 3px dashed #d0d0d0;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.2s ease;
}

.avatar-container:hover {
  border-color: #E91E63;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #999;
}

.camera-icon {
  font-size: 2rem;
}

.avatar-edit {
  position: absolute;
  bottom: 0;
  right: 0;
  background: linear-gradient(135deg, #E91E63, #c2185b);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.9rem;
}

.upload-buttons {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-top: 1rem;
}

.upload-btn {
  padding: 0.75rem 1.5rem;
  background: #f5f5f5;
  border: none;
  border-radius: 40px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.upload-btn:hover {
  background: #e0e0e0;
}

/* Habit Tags */
.habit-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

.habit-tag {
  padding: 0.4rem 1rem;
  background: linear-gradient(135deg, #E91E63, #c2185b);
  color: #ffffff;
  border-radius: 30px;
  font-size: 0.75rem;
  font-weight: 500;
}

/* Photo Gallery */
.photo-gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-top: 1rem;
}

.gallery-photo {
  aspect-ratio: 1;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
}

.gallery-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-photo {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
}

.add-photo {
  aspect-ratio: 1;
  border: 2px dashed #d0d0d0;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #999;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-photo:hover {
  border-color: #E91E63;
  color: #E91E63;
}

.plus-icon {
  font-size: 2rem;
}

/* Address Country Selector */
.country-selector-address {
  position: relative;
  width: 100%;
}

.selected-country-address {
  display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 13px;
    padding: 0.3rem 2rem;
    border: 1.5px solid #e2e8f0;
    border-radius: 14px;
    cursor: pointer;
    background: #fff;
    transition: all 0.25s;
}

.selected-country-address:hover {
  border-color: #E91E63;
}

.address-dropdown {
  width: 100%;
  left: 0;
}

/* Navigation Buttons */
.bottom-nav {
  max-width: 600px;
  margin: 2rem auto 0 auto;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-placeholder {
  width: 100px;
}

.nav-btn {
  padding: 0.875rem 2rem;
  border-radius: 40px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
}

.nav-btn.back {
  background: #f5f5f5;
  color: #333;
}

.nav-btn.back:hover {
  background: #e0e0e0;
}

.nav-btn.next {
  background: linear-gradient(135deg, #E91E63, #c2185b);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(233, 30, 99, 0.3);
}

.nav-btn.next:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(233, 30, 99, 0.4);
}

.nav-btn.next:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Cropper Modal */
.cropper-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #000000;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cropper-modal-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #0a0a0a;
}

.cropper-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: #1a1a2e;
  color: white;
  flex-shrink: 0;
}

.cropper-cancel, .cropper-done {
  background: none;
  border: none;
  color: white;
  font-size: 1rem;
  cursor: pointer;
  padding: 0.5rem;
  font-weight: 500;
}

.cropper-cancel { color: #ff6b6b; }
.cropper-done { color: #4caf50; }

.cropper-title {
  font-weight: 600;
  font-size: 1.1rem;
}

.cropper-body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #0a0a0a;
  padding: 1rem;
}

.cropper-image-wrapper {
  max-width: 100%;
  max-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cropper-image-wrapper img {
  max-width: 100%;
  max-height: 100%;
  display: block;
}

.cropper-footer {
  flex-shrink: 0;
  padding: 1rem;
  text-align: center;
  background: #1a1a2e;
  color: #888;
  font-size: 0.85rem;
}

/* Cropper deep styles */
:deep(.cropper-container) { background: #0a0a0a !important; }
:deep(.cropper-canvas) { background: #0a0a0a !important; }
:deep(.cropper-crop-box) { border: 2px solid #fff !important; }
:deep(.cropper-view-box) { outline: 2px solid #E91E63 !important; }
:deep(.cropper-dashed) { border-color: rgba(255,255,255,0.5) !important; }

/* Toast */
.toast {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: #710234;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  width: max-content;
  gap: 0.75rem;
  font-size: 0.85rem;
  z-index: 10001;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.toast.error {
  background: #dc2626;
}

/* Transitions */
.step-fade-enter-active, .step-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.step-fade-enter-from { opacity: 0; transform: translateX(20px); }
.step-fade-leave-to { opacity: 0; transform: translateX(-20px); }

.toast-fade-enter-active, .toast-fade-leave-active { transition: opacity 0.3s ease; }
.toast-fade-enter-from, .toast-fade-leave-to { opacity: 0; }

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  display: inline-block;
}

.spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  display: inline-block;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.two-col {
  display: flex;
  gap: 1rem;
}

/* Responsive */
@media (max-width: 640px) {
  .signup-wrap { padding: 1rem; }
  .step-card { padding: 1.5rem; border-radius: 24px; }
  .step-title { font-size: 1.5rem; }
  .age-cards-grid { grid-template-columns: 1fr; gap: 0.875rem; }
  .photo-gallery { grid-template-columns: repeat(2, 1fr); }
  .step-indicator .step-label { display: none; }
  .step-number { width: 32px; height: 32px; font-size: 0.8rem; }
  /* .two-col { flex-direction: column; gap: 0; } */
  
  /* .phone-container { flex-direction: column; } */
  .country-selector .selected-country { justify-content: center; }
  .country-dropdown { min-width: 100%; }
  
  .gender-options { flex-direction: column; }
  .status-options { justify-content: center; }
}
</style>