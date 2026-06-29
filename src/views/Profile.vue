<template>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css">
  <div class="profile-page" v-if="isLoggedIn">
    <!-- Animated Background -->
    <div class="animated-bg">
      <div class="gradient-bg"></div>
      <div class="floating-hearts">
        <span v-for="i in 6" :key="i" class="heart" :style="{ animationDelay: `${i * 0.5}s` }">❤️</span>
      </div>
    </div>

    <div class="profile-container">
      <!-- Profile Card with Glassmorphism -->
      <div class="profile-card glass-effect">
        
        <!-- Logout Button - Top Right Corner -->
        <button class="logout-btn-top" @click="showLogoutConfirm">
          <i class="fa fa-sign-out"></i>
          <span>Logout</span>
        </button>

        <!-- Cover Photo -->
        <div class="cover-photo">
          <div class="cover-overlay"></div>
        </div>

        <!-- Profile Header - Instagram Style -->
        <div class="profile-header">
          <div class="profile-photo-wrapper">
            <div class="profile-photo" @click="triggerProfilePhotoInput">
              <img :src="previewPhoto.profile_photo || user.profile_photo || '/default-avatar.png'" class="avatar" />
              <div class="photo-overlay">
                <i class="fa fa-camera"></i>
              </div>
              <input type="file" ref="profilePhotoInput" accept="image/*" @change="onProfilePhotoSelect" hidden />
            </div>
            <div class="online-indicator" v-if="user.is_online"></div>
          </div>

          <div class="profile-info">
            <div class="name-section">
              <h2 class="username">
                {{ user.first_name }} {{ user.last_name }}
                <img v-if="user.verified_badge" src="/verified1.png" alt="Verified" class="verified-icon" />
              </h2>
            </div>

            <div class="profile-stats">
              <div class="stat">
                <div class="count">{{ user.photo_gallery ? user.photo_gallery.length : 0 }}</div>
                <div class="label">Posts</div>
              </div>
              <div class="stat">
                <div class="count">{{ user.followers || 0 }}</div>
                <div class="label">Followers</div>
              </div>
              <div class="stat">
                <div class="count">{{ user.following || 0 }}</div>
                <div class="label">Following</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bio Section -->
        <div class="bio-section" v-if="user.subtitle">
          <i class="fa fa-quote-left"></i>
          <p>{{ user.subtitle }}</p>
        </div>

        <!-- Tab Navigation -->
        <div class="tab-navigation">
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'personal' }"
            @click="activeTab = 'personal'"
          >
            <i class="fa fa-user-circle"></i> Personal Details
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: activeTab === 'professional' }"
            @click="activeTab = 'professional'"
          >
            <i class="fa fa-briefcase"></i> Professional Details
          </button>
        </div>

        <!-- Introduction Video & Edit Profile Row -->
        <div class="action-buttons-row">
          <div class="video-section">
            <!-- Loader overlay for video upload -->
            <div v-if="videoUploading" class="video-upload-loader">
              <div class="loader-spinner"></div>
              <p>Uploading video...</p>
            </div>
            <div class="video-container" :class="{ 'opacity-low': videoUploading }">
              <video v-if="previewVideo" :src="previewVideo" controls class="intro-video"></video>
              <label class="upload-video-btn" v-else>
                <i class="fa fa-cloud-upload"></i> Upload Introduction Video
                <input type="file" accept="video/*" @change="onVideoSelect" hidden />
              </label>
              <label class="upload-video-btn small" v-if="previewVideo">
                <i class="fa fa-exchange"></i> Change Video
                <input type="file" accept="video/*" @change="onVideoSelect" hidden />
              </label>
            </div>
          </div>

          <!-- Edit Profile Button aligned in same row - Gemini style animated border -->
          <div class="edit-profile-section">
            <button class="edit-profile-btn gemini-border" @click="toggleEditForm">
              <i class="fa fa-edit"></i>
              <span>{{ activeTab === 'personal' ? 'Edit Personal Details' : 'Edit Professional Details' }}</span>
            </button>
          </div>
        </div>

        <!-- Photo Gallery -->
        <div class="gallery-section">
          <h3 class="section-title">
            <i class="fa fa-picture-o"></i> Photo Gallery
            <span class="gallery-count">{{ previewPhoto.photo_gallery?.length || 0 }}/12</span>
          </h3>
          <div class="gallery-grid">
            <div v-for="(photo, i) in previewPhoto.photo_gallery" :key="i" class="gallery-item" @click="openLightbox(i)">
              <img :src="photo" class="gallery-img" />
              <div class="gallery-overlay">
                <button class="remove-btn" @click.stop="showRemovePhotoConfirm(i)">
                  <i class="fa fa-trash"></i>
                </button>
              </div>
            </div>
            <label class="add-photo-btn" v-if="(previewPhoto.photo_gallery?.length || 0) < 12">
              <i class="fa fa-plus"></i>
              <span>Add Photo</span>
              <input type="file" multiple accept="image/*" @change="e => onFileChange('photo_gallery', e)" hidden />
            </label>
          </div>
        </div>

        <!-- Personal Details Edit Form -->
        <div ref="editFormContainer" class="edit-form-container" v-show="showPersonalDetails && activeTab === 'personal'">
          <div class="form-header">
            <h3><i class="fa fa-user-circle"></i> Edit Personal Details</h3>
            <button class="close-form" @click="closeEditForm">✕</button>
          </div>
          <form class="profile-form" @submit.prevent="updateProfile">
            <div class="form-row">
              <div class="form-group">
                <label><i class="fa fa-user"></i> First Name</label>
                <input v-model="user.first_name" required placeholder="Enter first name" />
              </div>
              <div class="form-group">
                <label><i class="fa fa-user"></i> Last Name</label>
                <input v-model="user.last_name" required placeholder="Enter last name" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label><i class="fa fa-envelope"></i> Email</label>
                <input type="email" v-model="user.email" required placeholder="your@email.com" />
              </div>
              <div class="form-group">
                <label><i class="fa fa-phone"></i> Phone</label>
                <input v-model="user.phone_number" placeholder="Phone number" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label><i class="fa fa-lock"></i> Password</label>
                <input type="password" v-model="user.password" placeholder="Leave blank to keep current" />
              </div>
              <div class="form-group">
                <label><i class="fa fa-venus-mars"></i> Gender</label>
                <select v-model="user.gender" disabled>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label><i class="fa fa-calendar"></i> Date of Birth</label>
              <input type="date" v-model="user.dob" :max="maxDate" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label><i class="fa fa-globe"></i> Country</label>
                <input v-model="user.country" placeholder="Country" />
              </div>
              <div class="form-group">
                <label><i class="fa fa-map-marker"></i> State</label>
                <input v-model="user.state" placeholder="State" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label><i class="fa fa-building"></i> City</label>
                <input v-model="user.city" placeholder="City" />
              </div>
              <div class="form-group">
                <label><i class="fa fa-map-pin"></i> Pin Code</label>
                <input v-model="user.pin_code" placeholder="Pin code" />
              </div>
            </div>

            <div class="form-group">
              <label><i class="fa fa-location-arrow"></i> Address</label>
              <textarea v-model="user.address" rows="3" placeholder="Your address"></textarea>
            </div>

            <div class="form-group">
              <label><i class="fa fa-comment"></i> Bio</label>
              <input v-model="user.subtitle" placeholder="Write something about yourself" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label><i class="fa fa-heart"></i> Relationship Status</label>
                <select v-model="user.status">
                  <option disabled value="">Select status</option>
                  <option>Single</option>
                  <option>Married</option>
                  <option>Divorced</option>
                  <option>Separated</option>
                  <option>Widowed</option>
                </select>
              </div>
              <div class="form-group toggle-group">
                <label class="toggle-label">
                  <i class="fa fa-shield"></i> Verified Badge
                  <img v-if="user.verified_badge" src="/verified1.png" alt="Badge" class="verified-icon" />
                </label>
                <div class="toggle-switch">
                  <input type="checkbox" id="verifiedToggle" v-model="user.verified_badge" />
                  <label for="verifiedToggle" class="toggle-slider"></label>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label><i class="fa fa-heartbeat"></i> Habits / Hobbies</label>
              <input v-model="habitsText" placeholder="Enter habits separated by commas (e.g., Reading, Travel, Music)" />
              <div class="habits-preview">
                <span v-for="(h, i) in habitsText.split(',').map(h => h.trim()).filter(h => h)" :key="i" class="habit-chip">
                  {{ h }}
                </span>
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-save">
                <i class="fa fa-save"></i> Save
              </button>
              <button type="button" class="btn-cancel-form" @click="closeEditForm">
                <i class="fa fa-times"></i> Cancel
              </button>
            </div>
          </form>
        </div>

        <!-- Professional Details Edit Form -->
        <div ref="professionalFormContainer" class="edit-form-container" v-show="showPersonalDetails && activeTab === 'professional'">
          <div class="form-header">
            <h3><i class="fa fa-briefcase"></i> Edit Professional Details</h3>
            <button class="close-form" @click="closeEditForm">✕</button>
          </div>
          <form class="profile-form" @submit.prevent="updateProfessionalDetails">
            <!-- Job Title -->
            <div class="form-group">
              <label><i class="fa fa-tag"></i> Job Title</label>
              <input v-model="professional.job_title" placeholder="e.g., Software Engineer, Marketing Manager" />
            </div>

            <!-- Company / Organization -->
            <div class="form-group">
              <label><i class="fa fa-building-o"></i> Company / Organization</label>
              <input v-model="professional.company" placeholder="e.g., Google, Microsoft, Self-employed" />
            </div>

            <!-- Industry -->
            <div class="form-group">
              <label><i class="fa fa-industry"></i> Industry</label>
              <select v-model="professional.industry">
                <option value="">Select Industry</option>
                <option>Technology / IT</option>
                <option>Healthcare / Medical</option>
                <option>Finance / Banking</option>
                <option>Education / Training</option>
                <option>Retail / E-commerce</option>
                <option>Manufacturing</option>
                <option>Real Estate</option>
                <option>Hospitality / Tourism</option>
                <option>Media / Entertainment</option>
                <option>Transportation / Logistics</option>
                <option>Agriculture</option>
                <option>Government / Public Sector</option>
                <option>Non-Profit / NGO</option>
                <option>Other</option>
              </select>
            </div>

            <div class="form-row">
              <!-- Employment Type -->
              <div class="form-group">
                <label><i class="fa fa-clock-o"></i> Employment Type</label>
                <select v-model="professional.employment_type">
                  <option value="">Select Type</option>
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Self-employed</option>
                  <option>Freelance</option>
                  <option>Contract</option>
                  <option>Internship</option>
                  <option>Remote</option>
                  <option>Hybrid</option>
                  <option>Not employed</option>
                  <option>Student</option>
                  <option>Retired</option>
                </select>
              </div>

              <!-- Experience Level -->
              <div class="form-group">
                <label><i class="fa fa-line-chart"></i> Experience Level</label>
                <select v-model="professional.experience_level">
                  <option value="">Select Experience</option>
                  <option>Entry Level (0-2 years)</option>
                  <option>Junior (2-4 years)</option>
                  <option>Mid Level (5-8 years)</option>
                  <option>Senior (9-12 years)</option>
                  <option>Executive (13+ years)</option>
                  <option>Student</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <!-- Work Location -->
              <div class="form-group">
                <label><i class="fa fa-map-marker"></i> Work Location</label>
                <input v-model="professional.work_location" placeholder="City, State or Remote" />
              </div>

              <!-- Salary Range -->
              <div class="form-group">
                <label><i class="fa fa-money"></i> Annual Salary Range</label>
                <select v-model="professional.salary_range">
                  <option value="">Select Salary Range</option>
                  <option>Under $30,000</option>
                  <option>$30,000 - $50,000</option>
                  <option>$50,001 - $75,000</option>
                  <option>$75,001 - $100,000</option>
                  <option>$100,001 - $150,000</option>
                  <option>$150,001 - $200,000</option>
                  <option>Over $200,000</option>
                  <option>Prefer not to say</option>
                </select>
              </div>
            </div>

            <!-- Skills -->
            <div class="form-group">
              <label><i class="fa fa-code"></i> Skills</label>
              <input v-model="skillsText" placeholder="Enter skills separated by commas (e.g., JavaScript, Project Management, Leadership)" />
              <div class="habits-preview">
                <span v-for="(skill, i) in skillsArray" :key="i" class="habit-chip">
                  <i class="fa fa-check-circle"></i> {{ skill }}
                </span>
              </div>
            </div>

            <div class="form-row">
              <!-- Highest Qualification -->
              <div class="form-group">
                <label><i class="fa fa-graduation-cap"></i> Highest Qualification</label>
                <select v-model="professional.qualification">
                  <option value="">Select Qualification</option>
                  <option>High School / Secondary</option>
                  <option>Diploma</option>
                  <option>Bachelor's Degree</option>
                  <option>Master's Degree</option>
                  <option>Doctorate (PhD)</option>
                  <option>Professional Certification</option>
                  <option>Trade School</option>
                  <option>Other</option>
                </select>
              </div>

              <!-- University / Institute -->
              <div class="form-group">
                <label><i class="fa fa-university"></i> University / Institute</label>
                <input v-model="professional.university" placeholder="Name of your university or institute" />
              </div>
            </div>

            <!-- Languages Known -->
            <div class="form-group">
              <label><i class="fa fa-language"></i> Languages Known</label>
              <input v-model="languagesText" placeholder="Enter languages separated by commas (e.g., English, Spanish, French)" />
              <div class="habits-preview">
                <span v-for="(lang, i) in languagesArray" :key="i" class="habit-chip">
                  <i class="fa fa-globe"></i> {{ lang }}
                </span>
              </div>
            </div>

            <!-- Certifications -->
            <div class="form-group">
              <label><i class="fa fa-certificate"></i> Certifications (Optional)</label>
              <textarea v-model="professional.certifications" rows="2" placeholder="List your certifications, one per line"></textarea>
            </div>

            <!-- Professional Summary -->
            <div class="form-group">
              <label><i class="fa fa-file-text-o"></i> Professional Summary</label>
              <textarea v-model="professional.professional_summary" rows="3" placeholder="Brief summary of your professional background, achievements, and career goals..."></textarea>
            </div>

            <!-- Portfolio / Website -->
            <div class="form-group">
              <label><i class="fa fa-link"></i> Portfolio / Website</label>
              <input v-model="professional.portfolio_url" placeholder="https://yourportfolio.com or LinkedIn URL" type="url" />
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-save">
                <i class="fa fa-save"></i> Save
              </button>
              <button type="button" class="btn-cancel-form" @click="closeEditForm">
                <i class="fa fa-times"></i> Cancel
              </button>
            </div>
          </form>
        </div>

        <!-- Professional Details Display Card (when not editing) -->
        <div class="professional-display" v-if="!showPersonalDetails && activeTab === 'professional' && hasProfessionalData">
          <div class="display-card">
            <div class="display-header">
              <i class="fa fa-briefcase"></i>
              <h4>Professional Information</h4>
            </div>
            <div class="display-content">
              <div class="info-row" v-if="professional.job_title">
                <i class="fa fa-tag"></i>
                <div class="info-text">
                  <span class="info-label">Job Title:</span>
                  <span class="info-value">{{ professional.job_title }}</span>
                </div>
              </div>
              <div class="info-row" v-if="professional.company">
                <i class="fa fa-building-o"></i>
                <div class="info-text">
                  <span class="info-label">Company:</span>
                  <span class="info-value">{{ professional.company }}</span>
                </div>
              </div>
              <div class="info-row" v-if="professional.industry">
                <i class="fa fa-industry"></i>
                <div class="info-text">
                  <span class="info-label">Industry:</span>
                  <span class="info-value">{{ professional.industry }}</span>
                </div>
              </div>
              <div class="info-row" v-if="professional.employment_type">
                <i class="fa fa-clock-o"></i>
                <div class="info-text">
                  <span class="info-label">Employment Type:</span>
                  <span class="info-value">{{ professional.employment_type }}</span>
                </div>
              </div>
              <div class="info-row" v-if="professional.experience_level">
                <i class="fa fa-line-chart"></i>
                <div class="info-text">
                  <span class="info-label">Experience:</span>
                  <span class="info-value">{{ professional.experience_level }}</span>
                </div>
              </div>
              <div class="info-row" v-if="professional.work_location">
                <i class="fa fa-map-marker"></i>
                <div class="info-text">
                  <span class="info-label">Work Location:</span>
                  <span class="info-value">{{ professional.work_location }}</span>
                </div>
              </div>
              <div class="info-row" v-if="professional.salary_range && professional.salary_range !== 'Prefer not to say'">
                <i class="fa fa-money"></i>
                <div class="info-text">
                  <span class="info-label">Salary Range:</span>
                  <span class="info-value">{{ professional.salary_range }}</span>
                </div>
              </div>
              <div class="info-row skills-row" v-if="skillsArray.length">
                <i class="fa fa-code"></i>
                <div class="info-text">
                  <span class="info-label">Skills:</span>
                  <div class="skills-tags">
                    <span v-for="skill in skillsArray" :key="skill" class="skill-tag">{{ skill }}</span>
                  </div>
                </div>
              </div>
              <div class="info-row" v-if="professional.qualification">
                <i class="fa fa-graduation-cap"></i>
                <div class="info-text">
                  <span class="info-label">Qualification:</span>
                  <span class="info-value">{{ professional.qualification }}</span>
                </div>
              </div>
              <div class="info-row" v-if="professional.university">
                <i class="fa fa-university"></i>
                <div class="info-text">
                  <span class="info-label">Institute:</span>
                  <span class="info-value">{{ professional.university }}</span>
                </div>
              </div>
              <div class="info-row" v-if="languagesArray.length">
                <i class="fa fa-language"></i>
                <div class="info-text">
                  <span class="info-label">Languages:</span>
                  <div class="skills-tags">
                    <span v-for="lang in languagesArray" :key="lang" class="skill-tag">{{ lang }}</span>
                  </div>
                </div>
              </div>
              <div class="info-row" v-if="professional.certifications">
                <i class="fa fa-certificate"></i>
                <div class="info-text">
                  <span class="info-label">Certifications:</span>
                  <span class="info-value">{{ professional.certifications }}</span>
                </div>
              </div>
              <div class="info-row" v-if="professional.professional_summary">
                <i class="fa fa-file-text-o"></i>
                <div class="info-text">
                  <span class="info-label">Summary:</span>
                  <span class="info-value summary-text">{{ professional.professional_summary }}</span>
                </div>
              </div>
              <div class="info-row" v-if="professional.portfolio_url">
                <i class="fa fa-link"></i>
                <div class="info-text">
                  <span class="info-label">Portfolio:</span>
                  <a :href="professional.portfolio_url" target="_blank" class="portfolio-link">{{ professional.portfolio_url }}</a>
                </div>
              </div>
            </div>
          </div>
          <div class="empty-state" v-if="!hasProfessionalData">
            <i class="fa fa-briefcase"></i>
            <p>No professional details added yet.</p>
            <p class="empty-hint">Click "Edit Professional Details" to add your work and education information.</p>
          </div>
        </div>

      </div>
    </div>

    <!-- Lightbox Modal for Gallery -->
    <transition name="modal-fade">
      <div v-if="lightboxOpen" class="lightbox-modal" @click="closeLightbox">
        <div class="lightbox-content" @click.stop>
          <img :src="previewPhoto.photo_gallery[lightboxIndex]" class="lightbox-image" />
          <button class="lightbox-close" @click="closeLightbox">✕</button>
          <button class="lightbox-prev" @click="prevImage" v-if="previewPhoto.photo_gallery?.length > 1">‹</button>
          <button class="lightbox-next" @click="nextImage" v-if="previewPhoto.photo_gallery?.length > 1">›</button>
        </div>
      </div>
    </transition>

    <!-- Toast Notification -->
    <transition name="toast-fade">
      <div v-if="toast.show" :class="['toast', toast.type]">
        <i :class="toast.type === 'success' ? 'fa fa-check-circle' : 'fa fa-exclamation-circle'"></i>
        {{ toast.message }}
      </div>
    </transition>

    <!-- Custom Confirmation Modal -->
    <transition name="modal-fade">
      <div v-if="confirmModal.show" class="confirm-modal-overlay" @click.self="closeConfirmModal">
        <div class="confirm-modal">
          <div class="confirm-modal-header" :class="confirmModal.type">
            <i :class="confirmModal.type === 'danger' ? 'fa fa-exclamation-triangle' : 'fa fa-question-circle'"></i>
            <h3>{{ confirmModal.title }}</h3>
          </div>
          <div class="confirm-modal-body">
            <p>{{ confirmModal.message }}</p>
          </div>
          <div class="confirm-modal-footer">
            <button class="confirm-btn cancel" @click="cancelConfirmAction">
              <i class="fa fa-times"></i> {{ confirmModal.cancelText || 'Cancel' }}
            </button>
            <button class="confirm-btn confirm" :class="confirmModal.type" @click="executeConfirmAction">
              <i class="fa fa-check"></i> {{ confirmModal.confirmText || 'Confirm' }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Cropper Modal -->
    <div v-if="showCropper" class="cropper-modal-overlay" @click.self="closeCropper">
      <div class="cropper-container">
        <div class="cropper-header">
          <button @click="closeCropper">Cancel</button>
          <span>Edit Profile Photo</span>
          <button class="done" @click="cropAndUpload">Done</button>
        </div>
        <div class="cropper-body">
          <img ref="cropImage" :src="cropImageUrl" />
        </div>
        <div class="cropper-footer">
          <i class="fa fa-hand-pointer-o"></i> Drag & Zoom to adjust
        </div>
      </div>
    </div>

    <!-- Bottom Navigation -->
    <BottomNav 
      :activeNav="activeNav" 
      :userGender="userGender"
      :userProfilePhoto="user.profile_photo"
      @open-search="handleOpenSearch"
      @focus-search="handleFocusSearch"
    />
  </div>
  
  <!-- Loading or Redirect State -->
  <div v-else class="auth-guard">
    <div class="loading-spinner" v-if="isCheckingAuth">
      <i class="fa fa-spinner fa-spin"></i>
      <p>Checking authentication...</p>
    </div>
  </div>
</template>

<script>
import axios from "axios"
import Cropper from "cropperjs"
import "cropperjs/dist/cropper.min.css"
import '@fortawesome/fontawesome-free/css/all.min.css'
import BottomNav from "@/components/BottomNav.vue"

export default {
  name: 'ProfilePage',
  components: { 
    BottomNav
  },
  data() {
    return {
      isLoggedIn: false,
      isCheckingAuth: true,
      showPersonalDetails: false,
      activeTab: 'personal',
      previewVideo: null,
      lightboxOpen: false,
      lightboxIndex: 0,
      showCropper: false,
      cropper: null,
      cropImageUrl: null,
      selectedProfileFile: null,
      videoUploading: false,
      userGender: null,
      toast: {
        show: false,
        message: "",
        type: "success",
      },
      confirmModal: {
        show: false,
        title: "",
        message: "",
        type: "warning",
        confirmText: "",
        cancelText: "",
        onConfirm: null,
        onCancel: null,
      },
      pendingRemovePhotoIndex: null,
      user: {
        first_name: "",
        last_name: "",
        gender: "",
        dob: "",
        email: "",
        phone_number: "",
        password: "",
        profile_photo: "",
        photo_gallery: [],
        subtitle: "",
        city: "",
        state: "",
        address: "",
        country: "",
        pin_code: "",
        verified_badge: false,
        habits: [],
        status: "",
        followers: 0,
        following: 0,
        is_online: true,
      },
      professional: {
        job_title: "",
        company: "",
        industry: "",
        employment_type: "",
        experience_level: "",
        work_location: "",
        salary_range: "",
        skills: [],
        qualification: "",
        university: "",
        languages: [],
        certifications: "",
        professional_summary: "",
        portfolio_url: "",
      },
      habitsText: "",
      skillsText: "",
      languagesText: "",
      fileUploads: {
        profile_photo: null,
        photo_gallery: [],
      },
      previewPhoto: {
        profile_photo: null,
        photo_gallery: [],
      },
    }
  },
  computed: {
    maxDate() {
      const today = new Date()
      today.setFullYear(today.getFullYear() - 18)
      return today.toISOString().split("T")[0]
    },
    skillsArray() {
      return this.skillsText.split(",").map(s => s.trim()).filter(s => s)
    },
    languagesArray() {
      return this.languagesText.split(",").map(l => l.trim()).filter(l => l)
    },
    hasProfessionalData() {
      return this.professional.job_title || 
             this.professional.company || 
             this.professional.industry || 
             this.professional.employment_type ||
             this.skillsArray.length ||
             this.professional.qualification ||
             this.languagesArray.length ||
             this.professional.professional_summary
    },
    activeNav() {
      return 'profile'
    }
  },
  async mounted() {
    this.checkAuthentication()
    await this.loadProfessionalDataFromAPI()
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (vm.isLoggedIn) {
        vm.scrollToTop()
      }
    })
  },
  beforeRouteUpdate(to, from, next) {
    if (this.isLoggedIn) {
      this.scrollToTop()
    }
    next()
  },
  methods: {
    handleOpenSearch() {
      this.$router.push('/')
    },
    handleFocusSearch() {
      // Optional: handle search focus
      console.log("Search focus triggered")
    },
    checkAuthentication() {
      const token = localStorage.getItem("token")
      const storedUser = localStorage.getItem("user")
      
      if (!token || !storedUser) {
        this.isLoggedIn = false
        this.isCheckingAuth = false
        this.redirectToLogin()
        return
      }
      
      this.verifyTokenWithBackend(token)
    },
    
    async verifyTokenWithBackend(token) {
      try {
        this.loadUserData()
      } catch (error) {
        console.error("Token verification failed:", error)
        this.clearAuthAndRedirect()
      }
    },
    
    loadProfessionalData() {
      const storedProfessional = localStorage.getItem("professional_details")
      if (storedProfessional) {
        const profData = JSON.parse(storedProfessional)
        this.professional = { ...this.professional, ...profData }
        this.skillsText = (profData.skills || []).join(", ")
        this.languagesText = (profData.languages || []).join(", ")
      }
    },
    
    loadUserData() {
      const storedUser = JSON.parse(localStorage.getItem("user"))
      if (!storedUser) {
        this.clearAuthAndRedirect()
        return
      }
      
      this.isLoggedIn = true
      this.isCheckingAuth = false
      this.userGender = storedUser.gender || null
      
      this.$nextTick(() => {
        this.scrollToTop()
      })
      
      const profilePhoto = storedUser.profile_photo
        ? storedUser.profile_photo.startsWith("http")
          ? storedUser.profile_photo
          : `https://companion.ajaywatpade.in/dating-backend/public/storage/${storedUser.profile_photo}`
        : ""

      if (storedUser.introduction_video) {
        this.previewVideo = storedUser.introduction_video.startsWith("http")
          ? storedUser.introduction_video
          : `https://companion.ajaywatpade.in/dating-backend/public/storage/${storedUser.introduction_video}`
      }

      this.user = {
        ...storedUser,
        profile_photo: profilePhoto,
        verified_badge: storedUser.verified_badge === 1 || storedUser.verified_badge === "1" || storedUser.verified_badge === true,
        followers: Number(storedUser.followers_count || 0),
        following: Number(storedUser.following_count || 0),
      }

      if (Array.isArray(storedUser.habits)) {
        this.habitsText = storedUser.habits.join(", ")
      } else if (typeof storedUser.habits === "string") {
        try {
          const parsed = JSON.parse(storedUser.habits)
          if (Array.isArray(parsed)) this.habitsText = parsed.join(", ")
          else this.habitsText = storedUser.habits
        } catch (e) {
          this.habitsText = storedUser.habits
        }
      }

      if (storedUser.photo_gallery) {
        let galleryArr = []
        if (typeof storedUser.photo_gallery === "string") {
          try {
            galleryArr = JSON.parse(storedUser.photo_gallery)
          } catch (e) {
            galleryArr = []
          }
        } else if (Array.isArray(storedUser.photo_gallery)) {
          galleryArr = storedUser.photo_gallery
        }
        this.previewPhoto.photo_gallery = galleryArr.map(p =>
          p.startsWith("http") ? p : `https://companion.ajaywatpade.in/dating-backend/public/storage/${p.replace("gallery\\", "gallery/")}`
        )
        this.user.photo_gallery = galleryArr
      }
    },
    
    clearAuthAndRedirect() {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      this.isLoggedIn = false
      this.isCheckingAuth = false
      this.redirectToLogin()
    },
    
    redirectToLogin() {
      if (this.$router) {
        this.$router.replace('/')
      } else {
        window.location.href = '/'
      }
    },
    
    scrollToTop() {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
      const scrollableElements = document.querySelectorAll('.profile-page, .profile-container, .profile-card')
      scrollableElements.forEach(element => {
        if (element.scrollTop) {
          element.scrollTop = 0
        }
      })
    },
    
    showConfirmModal(options) {
      return new Promise((resolve) => {
        this.confirmModal = {
          show: true,
          title: options.title || "Confirm Action",
          message: options.message || "Are you sure?",
          type: options.type || "warning",
          confirmText: options.confirmText || "Confirm",
          cancelText: options.cancelText || "Cancel",
          onConfirm: () => {
            this.confirmModal.show = false
            resolve(true)
          },
          onCancel: () => {
            this.confirmModal.show = false
            resolve(false)
          },
        }
      })
    },

    closeConfirmModal() {
      if (this.confirmModal.onCancel) {
        this.confirmModal.onCancel()
      }
      this.confirmModal.show = false
    },

    cancelConfirmAction() {
      if (this.confirmModal.onCancel) {
        this.confirmModal.onCancel()
      }
      this.confirmModal.show = false
    },

    executeConfirmAction() {
      if (this.confirmModal.onConfirm) {
        this.confirmModal.onConfirm()
      }
    },

    async showLogoutConfirm() {
      const confirmed = await this.showConfirmModal({
        title: "Logout",
        message: "Are you sure you want to logout?",
        type: "warning",
        confirmText: "Logout",
        cancelText: "Stay",
      })
      if (confirmed) {
        this.logout()
      }
    },

    async showRemovePhotoConfirm(index) {
      this.pendingRemovePhotoIndex = index
      const confirmed = await this.showConfirmModal({
        title: "Remove Photo",
        message: "Are you sure you want to remove this photo from your gallery?",
        type: "danger",
        confirmText: "Remove",
        cancelText: "Cancel",
      })
      if (confirmed) {
        await this.removeGalleryPhoto(this.pendingRemovePhotoIndex)
      }
      this.pendingRemovePhotoIndex = null
    },

    toggleEditForm() {
      if (this.showPersonalDetails) {
        this.closeEditForm()
      } else {
        this.showPersonalDetails = true
        this.$nextTick(() => {
          if (this.activeTab === 'personal') {
            this.scrollToEditForm()
          } else {
            this.scrollToProfessionalForm()
          }
        })
      }
    },
    
    closeEditForm() {
      this.showPersonalDetails = false
    },
    
    scrollToEditForm() {
      const editForm = this.$refs.editFormContainer
      if (editForm) {
        const elementPosition = editForm.getBoundingClientRect().top
        const offsetPosition = elementPosition + window.pageYOffset - 80
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' })
        editForm.style.transition = 'all 0.3s ease'
        editForm.style.boxShadow = '0 0 0 3px #fd5068'
        setTimeout(() => { editForm.style.boxShadow = '' }, 1000)
      }
    },

    scrollToProfessionalForm() {
      const professionalForm = this.$refs.professionalFormContainer
      if (professionalForm) {
        const elementPosition = professionalForm.getBoundingClientRect().top
        const offsetPosition = elementPosition + window.pageYOffset - 80
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' })
        professionalForm.style.transition = 'all 0.3s ease'
        professionalForm.style.boxShadow = '0 0 0 3px #fd5068'
        setTimeout(() => { professionalForm.style.boxShadow = '' }, 1000)
      }
    },
    
    openLightbox(index) {
      this.lightboxIndex = index
      this.lightboxOpen = true
    },
    closeLightbox() {
      this.lightboxOpen = false
    },
    prevImage() {
      if (this.lightboxIndex > 0) {
        this.lightboxIndex--
      } else {
        this.lightboxIndex = this.previewPhoto.photo_gallery.length - 1
      }
    },
    nextImage() {
      if (this.lightboxIndex < this.previewPhoto.photo_gallery.length - 1) {
        this.lightboxIndex++
      } else {
        this.lightboxIndex = 0
      }
    },
    async onVideoSelect(e) {
      const token = localStorage.getItem("token")
      const file = e.target.files[0]
      if (!file) return

      if (file.size > 50 * 1024 * 1024) {
        this.showToast("Video must be under 50MB", "error")
        return
      }

      this.videoUploading = true

      const formData = new FormData()
      formData.append("introduction_video", file)

      try {
        const res = await axios.post("https://companion.ajaywatpade.in/api/profile/upload-video", formData, {
          headers: { Authorization: `Bearer ${token}` }
        })
        this.previewVideo = URL.createObjectURL(file)
        this.user.introduction_video = res.data.introduction_video
        localStorage.setItem("user", JSON.stringify(res.data))
        this.showToast("Video uploaded")
      } catch (err) {
        console.error(err)
        this.showToast("Failed to upload video", "error")
      } finally {
        this.videoUploading = false
      }
    },
    triggerProfilePhotoInput() {
      this.$refs.profilePhotoInput.click()
    },
    async removeGalleryPhoto(index) {
      const token = localStorage.getItem("token")
      const removedPhoto = this.user.photo_gallery[index]

      this.previewPhoto.photo_gallery.splice(index, 1)
      this.user.photo_gallery.splice(index, 1)

      try {
        const res = await axios.post("https://companion.ajaywatpade.in/api/profile/remove-gallery-photo",
          { photo: removedPhoto },
          { headers: { Authorization: `Bearer ${token}` } }
        )
        localStorage.setItem("user", JSON.stringify(res.data))
        this.showToast("Photo removed")
      } catch (err) {
        console.error(err)
        this.showToast("Failed to remove photo", "error")
        this.previewPhoto.photo_gallery.splice(index, 0, removedPhoto)
        this.user.photo_gallery.splice(index, 0, removedPhoto)
      }
    },
    logout() {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      window.location.href = "/"
    },
    onProfilePhotoSelect(e) {
      const file = e.target.files[0]
      if (!file) return
      this.selectedProfileFile = file
      this.cropImageUrl = URL.createObjectURL(file)
      this.showCropper = true
      this.$nextTick(() => {
        this.cropper = new Cropper(this.$refs.cropImage, {
          aspectRatio: 1,
          viewMode: 1,
          dragMode: "move",
          background: false,
          autoCropArea: 1,
          responsive: true,
          zoomOnWheel: true,
        })
      })
    },
    closeCropper() {
      if (this.cropper) {
        this.cropper.destroy()
        this.cropper = null
      }
      this.showCropper = false
    },
    async cropAndUpload() {
      const token = localStorage.getItem("token")
      if (!token) return

      const canvas = this.cropper.getCroppedCanvas({ width: 512, height: 512, imageSmoothingQuality: "high" })
      canvas.toBlob(async (blob) => {
        const formData = new FormData()
        formData.append("profile_photo", blob, "profile.jpg")

        try {
          const res = await axios.post("https://companion.ajaywatpade.in/api/profile/upload-profile-photo", formData, {
            headers: { Authorization: `Bearer ${token}` }
          })
          this.previewPhoto.profile_photo = canvas.toDataURL()
          this.user.profile_photo = res.data.profile_photo
          localStorage.setItem("user", JSON.stringify(res.data))
          this.showToast("Profile photo updated")
        } catch (err) {
          console.error(err)
          this.showToast("Failed to upload photo", "error")
        } finally {
          this.closeCropper()
        }
      }, "image/jpeg", 0.9)
    },
    showToast(message, type = "success") {
      this.toast.message = message
      this.toast.type = type
      this.toast.show = true
      setTimeout(() => { this.toast.show = false }, 3000)
    },
    async onFileChange(field, e) {
      const token = localStorage.getItem("token")
      if (field === "photo_gallery") {
        const files = Array.from(e.target.files).slice(0, 5)
        if (!files.length) return

        const previews = files.map(f => URL.createObjectURL(f))
        this.previewPhoto.photo_gallery.push(...previews)

        const formData = new FormData()
        files.forEach(file => formData.append("photo_gallery[]", file))

        try {
          const res = await axios.post("https://companion.ajaywatpade.in/api/profile/upload-gallery", formData, {
            headers: { Authorization: `Bearer ${token}` }
          })
          this.user.photo_gallery = res.data.photo_gallery
          localStorage.setItem("user", JSON.stringify(res.data))
          this.showToast("Gallery photos added")
        } catch (err) {
          console.error(err)
          this.showToast("Failed to upload gallery images", "error")
        }
      }
    },
    async updateProfile() {
      const token = localStorage.getItem("token")
      if (!token) return

      this.user.habits = this.habitsText.split(",").map(h => h.trim()).filter(Boolean)

      const formData = new FormData()
      Object.keys(this.user).forEach(key => {
        if (["profile_photo", "photo_gallery"].includes(key)) return
        if (key === "verified_badge") {
          formData.append(key, this.user.verified_badge ? 1 : 0)
        } else if (Array.isArray(this.user[key])) {
          this.user[key].forEach(value => formData.append(`${key}[]`, value))
        } else {
          formData.append(key, this.user[key] ?? "")
        }
      })

      try {
        const res = await axios.post("https://companion.ajaywatpade.in/api/profile/update", formData, {
          headers: { Authorization: `Bearer ${token}` }
        })
        localStorage.setItem("user", JSON.stringify(res.data))
        this.showToast("Profile updated")
        this.closeEditForm()
      } catch (err) {
        console.error(err)
        this.showToast("Failed to update profile", "error")
      }
    },

    async updateProfessionalDetails() {
      const token = localStorage.getItem("token")
      if (!token) {
        this.showToast("Please login again", "error")
        return
      }

      this.professional.skills = this.skillsArray
      this.professional.languages = this.languagesArray

      try {
        const response = await axios.post(
          "https://companion.ajaywatpade.in/api/profile/update-professional",
          this.professional,
          { 
            headers: { 
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            } 
          }
        )
        
        if (response.data.success) {
          localStorage.setItem("professional_details", JSON.stringify(this.professional))
          this.showToast(response.data.message, "success")
          this.closeEditForm()
        } else {
          this.showToast(response.data.message || "Failed to update", "error")
        }
      } catch (err) {
        console.error("Error updating professional details:", err)
        const errorMsg = err.response?.data?.message || "Failed to update professional details"
        this.showToast(errorMsg, "error")
      }
    },

    async loadProfessionalDataFromAPI() {
      const token = localStorage.getItem("token")
      if (!token) return
      
      try {
        const response = await axios.get(
          "https://companion.ajaywatpade.in/api/profile/professional-details",
          { 
            headers: { 
              Authorization: `Bearer ${token}`,
              'Accept': 'application/json'
            } 
          }
        )
        
        if (response.data.success && response.data.data) {
          const profData = response.data.data
          this.professional = { ...this.professional, ...profData }
          this.skillsText = (profData.skills || []).join(", ")
          this.languagesText = (profData.languages || []).join(", ")
          localStorage.setItem("professional_details", JSON.stringify(this.professional))
        }
      } catch (err) {
        console.error("Error loading professional details:", err)
      }
    }
  },
}
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.profile-page {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  padding: 20px;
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
  background: radial-gradient(circle at 20% 50%, rgba(255, 107, 139, 0.15) 0%, transparent 50%);
  animation: rotate 20s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.floating-hearts {
  position: absolute;
  width: 100%;
  height: 100%;
}

.heart {
  position: absolute;
  font-size: 20px;
  opacity: 0.25;
  animation: floatHeart 10s infinite ease-in-out;
}

.heart:nth-child(1) { top: 10%; left: 10%; animation-delay: 0s; }
.heart:nth-child(2) { top: 70%; left: 85%; animation-delay: 2s; }
.heart:nth-child(3) { top: 40%; left: 20%; animation-delay: 4s; }
.heart:nth-child(4) { top: 80%; left: 30%; animation-delay: 6s; }
.heart:nth-child(5) { top: 20%; left: 75%; animation-delay: 8s; }
.heart:nth-child(6) { top: 60%; left: 50%; animation-delay: 3s; }

@keyframes floatHeart {
  0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.2; }
  50% { transform: translateY(-40px) rotate(10deg); opacity: 0.4; }
}

.profile-container {
  position: relative;
  z-index: 1;
  max-width: 600px;
  margin: 0 auto;
}

/* Glass Effect Card */
.glass-effect {
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  animation: slideUp 0.6s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  position: relative;
  border-radius: 24px;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Tab Navigation */
.tab-navigation {
  display: flex;
  gap: 0;
  padding: 0 20px;
  margin-top: 10px;
  margin-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.tab-btn {
  flex: 1;
  padding: 12px 16px;
  background: transparent;
  border: none;
  font-size: 14px;
  font-weight: 600;
  color: #888;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.tab-btn i {
  margin-right: 8px;
}

.tab-btn.active {
  color: #fd5068;
}

.tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
  border-radius: 3px 3px 0 0;
}

.tab-btn:hover:not(.active) {
  color: #fd5068;
  background: rgba(253, 80, 104, 0.05);
}

/* Logout Button */
.logout-btn-top {
  position: absolute;
  top: 15px;
  right: 15px;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.95);
  border: none;
  border-radius: 40px;
  font-weight: 600;
  color: #ff4444;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  font-size: 14px;
}

.logout-btn-top i {
  font-size: 14px;
}

.logout-btn-top:hover {
  background: #ff4444;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(255, 68, 68, 0.3);
}

/* Cover Photo */
.cover-photo {
  height: 140px;
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
  position: relative;
  display: none;
}

.cover-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.3));
}

/* Profile Header */
.profile-header {
  padding: 0 20px 20px;
  position: relative;
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.profile-photo-wrapper {
  position: relative;
}

.profile-photo {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  border: 4px solid white;
  box-shadow: 0 5px 20px rgba(0,0,0,0.15);
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: transform 0.3s;
}

.profile-photo:hover {
  transform: scale(1.03);
}

.profile-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
  color: white;
  font-size: 24px;
}

.profile-photo:hover .photo-overlay {
  opacity: 1;
}

.online-indicator {
  position: absolute;
  bottom: 5px;
  right: 5px;
  width: 16px;
  height: 16px;
  background: #4cd964;
  border-radius: 50%;
  border: 2px solid white;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(76, 217, 100, 0.7); }
  50% { box-shadow: 0 0 0 6px rgba(76, 217, 100, 0); }
}

.profile-info {
  flex: 1;
}

.name-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  flex-wrap: wrap;
  gap: 10px;
}

.username {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
  display: flex;
  align-items: center;
  gap: 5px;
}

.verified-icon {
  width: 18px;
  height: 18px;
}

.profile-stats {
  display: flex;
  gap: 30px;
}

.stat {
  text-align: center;
}

.stat .count {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
}

.stat .label {
  font-size: 12px;
  color: #666;
}

/* Bio Section */
.bio-section {
  padding: 0 20px 20px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
  color: #666;
  font-size: 14px;
}

.bio-section i {
  color: #fd5068;
  margin-top: 2px;
}

/* Section Titles */
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title i {
  color: #fd5068;
}

.gallery-count {
  margin-left: auto;
  font-size: 12px;
  font-weight: normal;
  color: #999;
}

/* Action Buttons Row */
.action-buttons-row {
  display: flex;
  gap: 16px;
  padding: 0 20px;
  margin-bottom: 20px;
}

.action-buttons-row .video-section {
  flex: 2;
  padding: 0;
  border: none;
  position: relative;
}

.action-buttons-row .edit-profile-section {
  flex: 1;
  display: flex;
  align-items: stretch;
}

.video-section {
  border-top: 1px solid rgba(0,0,0,0.05);
  border-bottom: 1px solid rgba(0,0,0,0.05);
  position: relative;
}

/* Video Upload Loader */
.video-upload-loader {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10;
  backdrop-filter: blur(4px);
}

.loader-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid #fd5068;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.video-upload-loader p {
  color: white;
  font-size: 14px;
  font-weight: 500;
  margin: 0;
}

.opacity-low {
  opacity: 0.5;
  pointer-events: none;
}

.video-container {
  position: relative;
}

.intro-video {
  width: 100%;
  border-radius: 15px;
  max-height: 300px;
}

.upload-video-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 15px;
  color: rgb(49 43 136);
  border-radius: 15px;
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 600;
}

.upload-video-btn:hover {
  transform: translateY(-2px);
}

.upload-video-btn.small {
  margin-top: 10px;
  background: #f0f0f0;
  color: #666;
}

/* Edit Profile Button - Gemini Style Animated Border */
.edit-profile-btn {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 15px 12px;
  background: transparent;
  color: #1a1a2e;
  border: none;
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 600;
  font-size: 14px;
  position: relative;
  border-radius: 15px;
  z-index: 1;
  overflow: hidden;
}

/* Gemini animated border effect */
.gemini-border {
  position: relative;
  background: white;
  border-radius: 15px;
}

.gemini-border::before {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(
    45deg,
    #ff0080,
    #ff8c00,
    #40e0d0,
    #1e90ff,
    #ff0080
  );
  background-size: 400%;
  border-radius: 17px;
  z-index: -1;
  animation: geminiBorder 6s linear infinite;
  opacity: 0.7;
  transition: opacity 0.3s ease;
}

.gemini-border::after {
  content: '';
  position: absolute;
  inset: 2px;
  background: white;
  border-radius: 13px;
  z-index: -1;
}

.gemini-border:hover::before {
  opacity: 1;
  animation: geminiBorder 3s linear infinite;
}

.gemini-border:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

@keyframes geminiBorder {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.edit-profile-btn i {
  font-size: 20px;
  background: linear-gradient(135deg, #ff0080, #ff8c00);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.edit-profile-btn span {
  background: linear-gradient(135deg, #1a1a2e, #2d2d5e);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-weight: 700;
}

/* Gallery Section */
.gallery-section {
  padding: 20px;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 40px;

}

.gallery-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 15px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s;
}

.gallery-item:hover {
  transform: scale(1.02);
}

.gallery-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.gallery-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.gallery-item:hover .gallery-overlay {
  opacity: 1;
}

.remove-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #ff4444;
  border: none;
  color: white;
  cursor: pointer;
  transition: all 0.3s;
}

.remove-btn:hover {
  transform: scale(1.1);
}

.add-photo-btn {
  aspect-ratio: 1;
  border-radius: 15px;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px dashed #ddd;
}

.add-photo-btn:hover {
  background: #fd5068;
  color: white;
  border-color: #fd5068;
}

.add-photo-btn i {
  font-size: 24px;
}

.add-photo-btn span {
  font-size: 12px;
}

/* Edit Form */
.edit-form-container {
  padding: 20px;
  background: #f8f9fa;
  border-top: 1px solid rgba(0,0,0,0.05);
  animation: slideUp 0.4s ease;
  scroll-margin-top: 80px;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.form-header h3 {
  font-size: 18px;
  color: #1a1a2e;
}

.close-form {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: #ddd;
  cursor: pointer;
  transition: all 0.3s;
}

.close-form:hover {
  background: #fd5068;
  color: white;
  transform: rotate(90deg);
}

.profile-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.form-group label {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  display: flex;
  align-items: center;
  gap: 5px;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 12px;
  font-size: 14px;
  transition: all 0.3s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #fd5068;
  box-shadow: 0 0 0 3px rgba(253,80,104,0.1);
}

/* Toggle Switch */
.toggle-group {
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}

.toggle-switch {
  position: relative;
  width: 50px;
  height: 26px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  inset: 0;
  background: #ddd;
  border-radius: 30px;
  cursor: pointer;
  transition: 0.3s;
}

.toggle-slider::before {
  content: "";
  position: absolute;
  height: 20px;
  width: 20px;
  left: 3px;
  bottom: 3px;
  background: white;
  border-radius: 50%;
  transition: 0.3s;
}

.toggle-switch input:checked + .toggle-slider {
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
}

.toggle-switch input:checked + .toggle-slider::before {
  transform: translateX(24px);
}

/* Habits Preview */
.habits-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.habit-chip {
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 11px;
  animation: chipPop 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.habit-chip i {
  font-size: 10px;
}

@keyframes chipPop {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Form Actions */
.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 10px;
}

.btn-save,
.btn-cancel-form {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-save {
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
  color: white;
}

.btn-save:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(253,80,104,0.4);
}

.btn-cancel-form {
  background: #f0f0f0;
  color: #666;
}

.btn-cancel-form:hover {
  background: #e0e0e0;
}

/* Professional Display Card */
.professional-display {
  padding: 20px;
}

.display-card {
  background: #f8f9fa;
  border-radius: 20px;
  overflow: hidden;
}

.display-header {
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
  padding: 15px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.display-header i {
  font-size: 20px;
  color: white;
}

.display-header h4 {
  color: white;
  font-size: 16px;
  margin: 0;
}

.display-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.info-row > i {
  width: 20px;
  color: #fd5068;
  font-size: 16px;
  margin-top: 2px;
}

.info-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 11px;
  font-weight: 600;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 14px;
  color: #333;
}

.summary-text {
  line-height: 1.5;
  color: #555;
}

.skills-row .info-text {
  flex-direction: column;
  align-items: flex-start;
}

.skills-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 5px;
}

.skill-tag {
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
}

.portfolio-link {
  color: #fd5068;
  text-decoration: none;
  word-break: break-all;
  font-size: 13px;
}

.portfolio-link:hover {
  text-decoration: underline;
}

.empty-state {
  text-align: center;
  padding: 50px 20px;
  background: #f8f9fa;
  border-radius: 20px;
}

.empty-state i {
  font-size: 48px;
  color: #ddd;
  margin-bottom: 15px;
}

.empty-state p {
  color: #999;
  font-size: 14px;
}

.empty-state .empty-hint {
  font-size: 12px;
  margin-top: 8px;
  color: #bbb;
}

/* Lightbox Modal */
.lightbox-modal {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.95);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lightbox-content {
  position: relative;
  max-width: 90%;
  max-height: 90%;
}

.lightbox-image {
  max-width: 100%;
  max-height: 90vh;
  border-radius: 10px;
}

.lightbox-close,
.lightbox-prev,
.lightbox-next {
  position: absolute;
  background: rgba(255,255,255,0.2);
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  transition: all 0.3s;
}

.lightbox-close {
  top: 20px;
  right: 20px;
}

.lightbox-prev {
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
}

.lightbox-next {
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
}

.lightbox-close:hover,
.lightbox-prev:hover,
.lightbox-next:hover {
  background: rgba(255,255,255,0.4);
  transform: scale(1.1);
}

.lightbox-prev:hover,
.lightbox-next:hover {
  transform: translateY(-50%) scale(1.1);
}

/* Confirmation Modal */
.confirm-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  z-index: 10003;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.confirm-modal {
  background: white;
  border-radius: 24px;
  width: 90%;
  max-width: 380px;
  overflow: hidden;
  animation: modalPop 0.3s cubic-bezier(0.34, 1.2, 0.64, 1);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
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

.confirm-modal-header {
  padding: 20px 20px 12px;
  text-align: center;
}

.confirm-modal-header i {
  font-size: 48px;
  margin-bottom: 12px;
  display: block;
}

.confirm-modal-header.warning i {
  color: #ff9800;
}

.confirm-modal-header.danger i {
  color: #ff4444;
}

.confirm-modal-header.success i {
  color: #4caf50;
}

.confirm-modal-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a2e;
  margin: 0;
}

.confirm-modal-body {
  padding: 0 20px 20px;
  text-align: center;
}

.confirm-modal-body p {
  color: #666;
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
}

.confirm-modal-footer {
  display: flex;
  gap: 12px;
  padding: 16px 20px 20px;
  border-top: 1px solid #f0f0f0;
}

.confirm-btn {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 40px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.confirm-btn.cancel {
  background: #f5f5f5;
  color: #666;
}

.confirm-btn.cancel:hover {
  background: #e0e0e0;
}

.confirm-btn.confirm {
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
  color: white;
}

.confirm-btn.confirm:hover {
  transform: translateY(-1px);
  box-shadow: 0 5px 15px rgba(253, 80, 104, 0.3);
}

.confirm-btn.confirm.danger {
  background: linear-gradient(135deg, #ff4444, #ff6b6b);
}

.confirm-btn.confirm.danger:hover {
  box-shadow: 0 5px 15px rgba(255, 68, 68, 0.3);
}

/* Cropper Modal */
.cropper-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.95);
  z-index: 10001;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cropper-container {
  width: 100%;
  max-width: 500px;
  background: #000;
  border-radius: 20px;
  overflow: hidden;
}

.cropper-header {
  display: flex;
  justify-content: space-between;
  padding: 15px 20px;
  background: #1a1a1a;
  color: white;
}

.cropper-header button {
  background: none;
  border: none;
  color: #fd5068;
  font-weight: 600;
  cursor: pointer;
}

.cropper-body {
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cropper-footer {
  padding: 15px;
  text-align: center;
  color: #888;
  font-size: 12px;
  background: #1a1a1a;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  font-weight: 600;
  z-index: 10002;
  display: flex;
  align-items: center;
  gap: 10px;
  animation: toastSlide 0.3s ease;
  border-radius: 50px;
}

.toast.success {
  background: linear-gradient(135deg, #28a745, #20c997);
  color: white;
}

.toast.error {
  background: linear-gradient(135deg, #dc3545, #fd7e7e);
  color: white;
}

@keyframes toastSlide {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.3s;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}

/* Auth Guard */
.auth-guard {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #fd5068, #ff8a5c);
}

.loading-spinner {
  text-align: center;
  color: white;
}

.loading-spinner i {
  font-size: 48px;
  margin-bottom: 16px;
  display: inline-block;
  animation: spin 1s linear infinite;
}

.loading-spinner p {
  font-size: 16px;
  font-weight: 500;
}

/* Responsive */
@media (max-width: 600px) {
  .profile-page {
    padding: 10px;
  }
  
  .profile-header {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .profile-stats {
    justify-content: center;
  }
  
  .name-section {
    justify-content: center;
  }
  
  .bio-section {
    text-align: center;
    justify-content: center;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .gallery-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .logout-btn-top {
    padding: 6px 12px;
    font-size: 12px;
  }
  
  .logout-btn-top span {
    display: none;
  }
  
  .logout-btn-top i {
    font-size: 16px;
  }
  
  .confirm-modal {
    width: 85%;
    margin: 20px;
  }
  
  .action-buttons-row {
    gap: 12px;
    display: flex;
    flex-direction: column-reverse;
    flex-wrap: nowrap;
  }
  
  .action-buttons-row .edit-profile-section {
    min-height: 56px;
  }
  
  .edit-profile-btn {
    flex-direction: row;
    padding: 12px;
  }
  
  .edit-profile-btn i {
    font-size: 16px;
  }

  .tab-btn {
    font-size: 12px;
    padding: 10px 8px;
  }

  .tab-btn i {
    margin-right: 4px;
  }

  .info-row {
    flex-direction: column;
    gap: 5px;
  }

  .info-row > i {
    margin-top: 0;
  }
  
  .toast {
    bottom: 100px;
  }
}
</style>