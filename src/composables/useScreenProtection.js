// src/composables/useScreenProtection.js

export function useScreenProtection() {
  let watermarkInterval = null
  let warningTimeout = null
  
  const showToastWarning = (message) => {
    // Dispatch event for toast
    const event = new CustomEvent('screen-warning', {
      detail: { message: message || '⚠️ Screenshot detected! This action is prohibited.', type: 'error' }
    })
    window.dispatchEvent(event)
  }
  
  // Add VISIBLE watermarks that appear in screenshots
  const addVisibleWatermarks = (userId, userName) => {
    const existing = document.querySelector('.screenshot-protection-container')
    if (existing) existing.remove()
    
    const container = document.createElement('div')
    container.className = 'screenshot-protection-container'
    container.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
      z-index: 999999;
      overflow: hidden;
    `
    
    const getTimestamp = () => {
      const now = new Date()
      return now.toLocaleString()
    }
    
    const getDeviceInfo = () => {
      const screenSize = `${screen.width}x${screen.height}`
      const platform = navigator.platform || 'Unknown'
      return `${platform} | ${screenSize}`
    }
    
    // Create dense watermark pattern (150 watermarks)
    for (let i = 0; i < 150; i++) {
      const watermark = document.createElement('div')
      const x = Math.random() * 100
      const y = Math.random() * 100
      const rotation = Math.random() * 360
      const size = 10 + Math.random() * 8
      const opacity = 0.08 + Math.random() * 0.07
      
      watermark.className = 'watermark-item'
      watermark.style.cssText = `
        position: absolute;
        top: ${y}%;
        left: ${x}%;
        transform: translate(-50%, -50%) rotate(${rotation}deg);
        opacity: ${opacity};
        font-size: ${size}px;
        color: #ff4d6d;
        font-family: monospace;
        font-weight: 600;
        white-space: nowrap;
        pointer-events: none;
        text-shadow: 0 0 2px rgba(0,0,0,0.5);
        z-index: 1000000;
      `
      watermark.textContent = `${userName || 'User'} (ID: ${userId}) • ${getTimestamp()}`
      container.appendChild(watermark)
    }
    
    // Top banner
    const topBanner = document.createElement('div')
    topBanner.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(135deg, #ff4d6d, #ff8a5c);
      color: white;
      text-align: center;
      padding: 8px;
      font-size: 12px;
      font-weight: bold;
      font-family: monospace;
      z-index: 1000000;
      pointer-events: none;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    `
    topBanner.textContent = `🔒 PROTECTED CONTENT - Screenshots contain user ID: ${userId} 🔒`
    container.appendChild(topBanner)
    
    // Bottom banner
    const bottomBanner = document.createElement('div')
    bottomBanner.style.cssText = `
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: linear-gradient(135deg, #ff4d6d, #ff8a5c);
      color: white;
      text-align: center;
      padding: 8px;
      font-size: 12px;
      font-weight: bold;
      font-family: monospace;
      z-index: 1000000;
      pointer-events: none;
      box-shadow: 0 -2px 10px rgba(0,0,0,0.1);
    `
    bottomBanner.textContent = `⚠️ Unauthorized sharing will result in immediate account termination ⚠️`
    container.appendChild(bottomBanner)
    
    // Floating timestamp overlay
    const floatingTime = document.createElement('div')
    floatingTime.style.cssText = `
      position: fixed;
      bottom: 50px;
      right: 10px;
      background: rgba(0,0,0,0.7);
      color: #ff8a5c;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 10px;
      font-family: monospace;
      z-index: 1000000;
      pointer-events: none;
      backdrop-filter: blur(4px);
    `
    floatingTime.textContent = getTimestamp()
    container.appendChild(floatingTime)
    
    document.body.appendChild(container)
    
    // Update timestamps every second
    const updateWatermarks = () => {
      const newTimestamp = getTimestamp()
      const newText = `${userName || 'User'} (${userId}) • ${newTimestamp}`
      
      // Update top banner
      topBanner.textContent = `🔒 PROTECTED CONTENT - Screenshots contain user ID: ${userId} - ${newTimestamp} 🔒`
      
      // Update floating time
      floatingTime.textContent = newTimestamp
      
      // Update random watermarks (update 30 random ones for performance)
      const watermarks = container.querySelectorAll('.watermark-item')
      for (let i = 0; i < Math.min(30, watermarks.length); i++) {
        const randomIndex = Math.floor(Math.random() * watermarks.length)
        if (watermarks[randomIndex]) {
          watermarks[randomIndex].textContent = newText
        }
      }
    }
    
    watermarkInterval = setInterval(updateWatermarks, 2000)
    
    return container
  }
  
  // Detect screenshot attempts and show warning
  const detectScreenshotAttempts = () => {
    // Detect Print Screen key
    window.addEventListener('keyup', (e) => {
      if (e.key === 'PrintScreen') {
        showToastWarning('📸 Screenshot detected! Your user ID is visible in this screenshot.')
        logScreenshotAttempt()
      }
    })
    
    // Detect keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0
      const isScreenshotShortcut = (isMac && e.metaKey && e.shiftKey && ['3', '4', '5'].includes(e.key)) ||
                                   (!isMac && e.ctrlKey && e.key === 'PrintScreen') ||
                                   (e.key === 'PrintScreen')
      
      if (isScreenshotShortcut) {
        setTimeout(() => {
          showToastWarning('📸 Screenshot detected! This action is being logged.')
          logScreenshotAttempt()
        }, 100)
      }
    })
    
    // Detect mobile screenshot attempt (volume down + power)
    let keyPressTime = 0
    let volumePressed = false
    let powerPressed = false
    
    // This is experimental - works on some browsers
    window.addEventListener('keydown', (e) => {
      // Volume down key (key code 175 on some devices)
      if (e.key === 'AudioVolumeDown' || e.keyCode === 175) {
        volumePressed = true
        keyPressTime = Date.now()
      }
      // Power button (not detectable in most browsers)
    })
    
    window.addEventListener('keyup', (e) => {
      if (e.key === 'AudioVolumeDown' || e.keyCode === 175) {
        const duration = Date.now() - keyPressTime
        if (duration < 200) {
          // Possible screenshot combo
          setTimeout(() => {
            showToastWarning('📱 Screenshot detected! Your user ID is watermarked.')
            logScreenshotAttempt()
          }, 500)
        }
        volumePressed = false
      }
    })
    
    // Detect when page becomes hidden (screen recording)
    let recordingDetected = false
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !recordingDetected) {
        recordingDetected = true
        setTimeout(() => {
          if (document.hidden) {
            showToastWarning('🎥 Screen recording detected! This is prohibited.')
            logScreenshotAttempt()
          }
        }, 2000)
      } else if (!document.hidden) {
        recordingDetected = false
      }
    })
  }
  
  // Log screenshot attempt to server
  const logScreenshotAttempt = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) return
      
      await fetch('https://companion.ajaywatpade.in/api/log-screenshot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          page: window.location.pathname,
          timestamp: new Date().toISOString(),
          user_agent: navigator.userAgent
        })
      })
    } catch (e) {
      console.log('Failed to log screenshot attempt')
    }
  }
  
  // Disable right-click on images
  const disableImageSaving = () => {
    document.addEventListener('contextmenu', (e) => {
      if (e.target.tagName === 'IMG' || e.target.closest('.gallery-item')) {
        e.preventDefault()
        showToastWarning('Saving images is disabled')
        return false
      }
    })
    
    // Disable drag and drop
    document.addEventListener('dragstart', (e) => {
      if (e.target.tagName === 'IMG') {
        e.preventDefault()
        return false
      }
    })
    
    // Disable copy
    document.addEventListener('copy', (e) => {
      e.preventDefault()
      showToastWarning('Copying content is disabled')
      return false
    })
  }
  
  // Add CSS protection
  const addProtectionStyles = () => {
    const style = document.createElement('style')
    style.id = 'screen-protection-styles'
    style.textContent = `
      /* Prevent text selection */
      body, .app-container, .dating-app, .profile-card {
        user-select: none !important;
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        -ms-user-select: none !important;
        -webkit-touch-callout: none !important;
      }
      
      /* Allow text selection only in inputs */
      input, textarea, [contenteditable="true"] {
        user-select: text !important;
        -webkit-user-select: text !important;
      }
      
      /* Prevent image dragging */
      img, .gallery-item img {
        -webkit-user-drag: none !important;
        user-drag: none !important;
        pointer-events: auto !important;
      }
      
      /* Disable pull-to-refresh */
      body {
        overscroll-behavior: none;
      }
      
      /* Smooth transitions */
      .screen-blur {
        filter: blur(15px) !important;
        transition: filter 0.3s ease !important;
        pointer-events: none !important;
      }
    `
    
    const existing = document.getElementById('screen-protection-styles')
    if (existing) existing.remove()
    
    document.head.appendChild(style)
  }
  
  // Main initialization function
  const initScreenProtection = (userId = null, userName = null) => {
    cleanup()
    
    const finalUserId = userId || localStorage.getItem('user_id') || 'guest'
    
    let finalUserName = userName
    if (!finalUserName) {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        finalUserName = user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : 'Guest'
      } catch (e) {
        finalUserName = 'Guest'
      }
    }
    
    addProtectionStyles()
    disableImageSaving()
    addVisibleWatermarks(finalUserId, finalUserName)
    detectScreenshotAttempts()
  }
  
  const cleanup = () => {
    if (watermarkInterval) {
      clearInterval(watermarkInterval)
      watermarkInterval = null
    }
    
    if (warningTimeout) {
      clearTimeout(warningTimeout)
      warningTimeout = null
    }
    
    const styles = document.getElementById('screen-protection-styles')
    if (styles) styles.remove()
    
    const container = document.querySelector('.screenshot-protection-container')
    if (container) container.remove()
  }
  
  return {
    initScreenProtection,
    cleanup
  }
}