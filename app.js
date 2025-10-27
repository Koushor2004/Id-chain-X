// Global state management
const appState = {
  currentSection: 'home',
  currentStep: 1,
  walletConnected: false,
  walletAddress: '',
  uploadedFiles: [],
  formData: {
    name: '',
    email: '',
    dob: '',
    country: ''
  }
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initRegistrationForm();
  initFileUpload();
  setupEventListeners();
});

// Navigation
function initNavigation() {
  const menuItems = document.querySelectorAll('.menu-item');
  const sections = document.querySelectorAll('.section');

  menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const sectionName = item.dataset.section;
      navigateToSection(sectionName);
    });
  });

  // Sidebar toggle for mobile
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('active');
    });
  }
}

function navigateToSection(sectionName) {
  // Update active menu item
  document.querySelectorAll('.menu-item').forEach(item => {
    item.classList.remove('active');
    if (item.dataset.section === sectionName) {
      item.classList.add('active');
    }
  });

  // Update active section
  document.querySelectorAll('.section').forEach(section => {
    section.classList.remove('active');
    if (section.id === sectionName) {
      section.classList.add('active');
    }
  });

  appState.currentSection = sectionName;
  
  // Close sidebar on mobile after navigation
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.remove('active');
  }
}

// Registration Form
function initRegistrationForm() {
  const form = document.getElementById('personalInfoForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
    });

    // Capture form data
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
      input.addEventListener('change', (e) => {
        const name = e.target.name || e.target.id;
        appState.formData[name] = e.target.value;
      });
    });
  }
}

function changeStep(direction) {
  const currentStep = appState.currentStep;
  let newStep = currentStep + direction;

  // Validation
  if (direction > 0) {
    if (currentStep === 1 && !appState.walletConnected) {
      showToast('Please connect your wallet first', 'error');
      return;
    }
    if (currentStep === 2) {
      const form = document.getElementById('personalInfoForm');
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      // Capture form data
      const formData = new FormData(form);
      appState.formData.name = formData.get('name') || form.querySelector('input[type="text"]').value;
      appState.formData.email = formData.get('email') || form.querySelector('input[type="email"]').value;
    }
  }

  if (newStep < 1 || newStep > 4) return;

  appState.currentStep = newStep;
  updateStepDisplay();
}

function updateStepDisplay() {
  const step = appState.currentStep;

  // Update progress steps
  document.querySelectorAll('.progress-step').forEach((stepEl, index) => {
    stepEl.classList.remove('active', 'completed');
    if (index + 1 === step) {
      stepEl.classList.add('active');
    } else if (index + 1 < step) {
      stepEl.classList.add('completed');
    }
  });

  // Update form steps
  document.querySelectorAll('.form-step').forEach((formStep, index) => {
    formStep.classList.remove('active');
    if (index + 1 === step) {
      formStep.classList.add('active');
    }
  });

  // Update navigation buttons
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');

  prevBtn.style.display = step === 1 ? 'none' : 'inline-flex';
  nextBtn.style.display = step === 4 ? 'none' : 'inline-flex';
  submitBtn.style.display = step === 4 ? 'inline-flex' : 'none';

  // Update review section if on step 4
  if (step === 4) {
    updateReviewSection();
  }
}

function updateReviewSection() {
  document.getElementById('reviewWallet').textContent = appState.walletAddress || 'Not connected';
  document.getElementById('reviewName').textContent = appState.formData.name || '-';
  document.getElementById('reviewEmail').textContent = appState.formData.email || '-';
  document.getElementById('reviewDocs').textContent = `${appState.uploadedFiles.length} files`;
}

// Wallet Connection
function connectWallet(walletType) {
  showToast(`Connecting to ${walletType}...`, 'info');
  
  // Simulate wallet connection
  setTimeout(() => {
    appState.walletConnected = true;
    appState.walletAddress = '0x' + Math.random().toString(16).substr(2, 40);
    
    const walletStatus = document.getElementById('walletStatus');
    const walletAddress = document.getElementById('walletAddress');
    
    walletStatus.style.display = 'block';
    walletAddress.textContent = appState.walletAddress;
    
    showToast('Wallet connected successfully!', 'success');
  }, 1500);
}

// File Upload
function initFileUpload() {
  const uploadBox = document.getElementById('uploadBox');
  const fileInput = document.getElementById('fileInput');

  if (uploadBox && fileInput) {
    uploadBox.addEventListener('click', () => {
      fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
      handleFiles(e.target.files);
    });

    // Drag and drop
    uploadBox.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadBox.style.borderColor = 'var(--color-primary)';
    });

    uploadBox.addEventListener('dragleave', () => {
      uploadBox.style.borderColor = 'var(--color-border)';
    });

    uploadBox.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadBox.style.borderColor = 'var(--color-border)';
      handleFiles(e.dataTransfer.files);
    });
  }
}

function handleFiles(files) {
  const uploadedFilesContainer = document.getElementById('uploadedFiles');
  
  Array.from(files).forEach(file => {
    if (file.size > 10 * 1024 * 1024) {
      showToast(`File ${file.name} is too large (max 10MB)`, 'error');
      return;
    }

    appState.uploadedFiles.push({
      name: file.name,
      size: file.size,
      type: file.type
    });

    const fileElement = document.createElement('div');
    fileElement.className = 'uploaded-file';
    fileElement.innerHTML = `
      <div class="file-info">
        <span class="file-icon">📄</span>
        <div>
          <div class="file-name">${file.name}</div>
          <div class="file-size">${formatFileSize(file.size)}</div>
        </div>
      </div>
      <button class="file-remove" onclick="removeFile('${file.name}')" aria-label="Remove file">×</button>
    `;
    uploadedFilesContainer.appendChild(fileElement);
  });

  showToast(`${files.length} file(s) uploaded successfully`, 'success');
}

function removeFile(fileName) {
  appState.uploadedFiles = appState.uploadedFiles.filter(f => f.name !== fileName);
  
  const uploadedFilesContainer = document.getElementById('uploadedFiles');
  const fileElements = uploadedFilesContainer.querySelectorAll('.uploaded-file');
  
  fileElements.forEach(el => {
    if (el.querySelector('.file-name').textContent === fileName) {
      el.remove();
    }
  });
  
  showToast('File removed', 'info');
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Submit Registration
function submitRegistration() {
  if (!appState.walletConnected) {
    showToast('Wallet not connected', 'error');
    return;
  }

  if (appState.uploadedFiles.length === 0) {
    showToast('Please upload at least one document', 'error');
    return;
  }

  showToast('Submitting to blockchain...', 'info');
  
  // Simulate blockchain submission
  setTimeout(() => {
    showToast('Identity successfully registered on blockchain!', 'success');
    
    // Reset form after 2 seconds
    setTimeout(() => {
      resetRegistrationForm();
      navigateToSection('verification');
    }, 2000);
  }, 3000);
}

function resetRegistrationForm() {
  appState.currentStep = 1;
  appState.walletConnected = false;
  appState.walletAddress = '';
  appState.uploadedFiles = [];
  appState.formData = { name: '', email: '', dob: '', country: '' };
  
  updateStepDisplay();
  
  const walletStatus = document.getElementById('walletStatus');
  if (walletStatus) walletStatus.style.display = 'none';
  
  const uploadedFilesContainer = document.getElementById('uploadedFiles');
  if (uploadedFilesContainer) uploadedFilesContainer.innerHTML = '';
  
  const form = document.getElementById('personalInfoForm');
  if (form) form.reset();
}

// Credential Management
function viewCredential(id) {
  const credentials = {
    1: {
      type: 'Educational Certificate',
      issuer: 'University of Technology',
      date: 'Jan 15, 2024',
      status: 'Verified',
      hash: '0x' + Math.random().toString(16).substr(2, 64)
    },
    2: {
      type: 'Professional License',
      issuer: 'Professional Board',
      date: 'Mar 22, 2024',
      status: 'Verified',
      hash: '0x' + Math.random().toString(16).substr(2, 64)
    },
    3: {
      type: 'Health Records',
      issuer: 'City Hospital',
      date: 'Jun 10, 2024',
      status: 'Pending',
      hash: '0x' + Math.random().toString(16).substr(2, 64)
    }
  };

  const credential = credentials[id];
  if (!credential) return;

  const modalBody = document.getElementById('modalBody');
  modalBody.innerHTML = `
    <div class="review-section">
      <div class="review-item">
        <span class="review-label">Type:</span>
        <span class="review-value">${credential.type}</span>
      </div>
      <div class="review-item">
        <span class="review-label">Issuer:</span>
        <span class="review-value">${credential.issuer}</span>
      </div>
      <div class="review-item">
        <span class="review-label">Issue Date:</span>
        <span class="review-value">${credential.date}</span>
      </div>
      <div class="review-item">
        <span class="review-label">Status:</span>
        <span class="review-value">
          <span class="status status--${credential.status === 'Verified' ? 'success' : 'warning'}">
            ${credential.status}
          </span>
        </span>
      </div>
      <div class="review-item">
        <span class="review-label">Blockchain Hash:</span>
        <span class="review-value" style="word-break: break-all; font-size: 11px;">${credential.hash}</span>
      </div>
    </div>
    <div style="margin-top: var(--space-24);">
      <button class="btn btn--primary" onclick="verifyCredential(${id})">Verify on Blockchain</button>
      <button class="btn btn--secondary" onclick="closeModal()" style="margin-left: var(--space-12);">Close</button>
    </div>
  `;

  openModal();
}

function verifyCredential(id) {
  showToast('Verifying credential on blockchain...', 'info');
  
  setTimeout(() => {
    showToast('Credential verified successfully!', 'success');
    closeModal();
  }, 2000);
}

function addNewCredential() {
  showToast('Add credential feature coming soon!', 'info');
}

// Modal
function openModal() {
  const modal = document.getElementById('credentialModal');
  modal.classList.add('active');
}

function closeModal() {
  const modal = document.getElementById('credentialModal');
  modal.classList.remove('active');
}

// Close modal on outside click
document.addEventListener('click', (e) => {
  const modal = document.getElementById('credentialModal');
  if (e.target === modal) {
    closeModal();
  }
});

// Toast Notifications
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  
  const colors = {
    success: 'var(--color-success)',
    error: 'var(--color-error)',
    warning: 'var(--color-warning)',
    info: 'var(--color-info)'
  };

  toast.textContent = message;
  toast.style.borderLeft = `4px solid ${colors[type] || colors.info}`;
  toast.classList.add('active');

  setTimeout(() => {
    toast.classList.remove('active');
  }, 3000);
}

// Additional Event Listeners
function setupEventListeners() {
  // Handle window resize
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      document.getElementById('sidebar').classList.remove('active');
    }
  });

  // Handle escape key for modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });
}

// Make functions globally available
window.navigateToSection = navigateToSection;
window.changeStep = changeStep;
window.connectWallet = connectWallet;
window.submitRegistration = submitRegistration;
window.viewCredential = viewCredential;
window.verifyCredential = verifyCredential;
window.addNewCredential = addNewCredential;
window.removeFile = removeFile;
window.closeModal = closeModal;