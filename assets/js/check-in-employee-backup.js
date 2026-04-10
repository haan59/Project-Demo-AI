//Check In Employee Management

// Face Management System - Global variables
let faceIdCounter = 0;
let facesList = [];

// Global functions that need to be accessible from HTML
window.addFace = function () {
    console.log('addFace function called');
    const faceSelect = document.getElementById('faceNameSelect');
    const selectedOption = faceSelect.options[faceSelect.selectedIndex];

    if (!selectedOption || !selectedOption.value) {
        if (window.showToast) {
            showToast('Lỗi', 'Vui lòng chọn nhân viên!', 'error');
        }
        return;
    }

    // Check if face already exists
    const existingFace = facesList.find((face) => face.employeeId === selectedOption.value);
    if (existingFace) {
        if (window.showToast) {
            showToast('Thông báo', 'Nhân viên này đã được thêm vào danh sách!', 'warning');
        }
        return;
    }

    faceIdCounter++;
    const newFace = {
        id: `face-${faceIdCounter}`,
        employeeId: selectedOption.value,
        name: selectedOption.text,
        position: selectedOption.getAttribute('data-position') || 'Nhân viên',
        avatar: selectedOption.getAttribute('data-avatar') || 'assets/img/security-patrol-route.png'
    };

    facesList.push(newFace);
    console.log('Face added to list:', newFace);
    console.log('Current faces list:', facesList);

    const facesContainer = document.getElementById('facesList');
    console.log('Faces container found:', facesContainer);

    if (!facesContainer) {
        console.error('Faces container not found!');
        return;
    }

    const faceElement = createFaceElement(newFace);
    console.log('Face element created:', faceElement);

    // Add with animation
    faceElement.style.opacity = '0';
    faceElement.style.transform = 'translateX(-100%)';

    // Ensure empty text is hidden first
    const emptyText = document.getElementById('emptyFacesText');
    if (emptyText) {
        emptyText.style.display = 'none';
    }

    facesContainer.appendChild(faceElement);
    console.log('Face element appended to container');

    setTimeout(() => {
        faceElement.style.transition = 'all 0.3s ease';
        faceElement.style.opacity = '1';
        faceElement.style.transform = 'translateX(0)';
    }, 50);

    updateFacesDisplay();

    // Reset form
    faceSelect.selectedIndex = 0;
    document.getElementById('addFaceBtn').disabled = true;

    if (window.showToast) {
        showToast('Thêm khuôn mặt', `Đã thêm ${newFace.name} thành công!`, 'success');
    }
};

window.deleteFace = function (faceId) {
    if (confirm('Bạn có chắc chắn muốn xóa khuôn mặt này?')) {
        const faceIndex = facesList.findIndex((face) => face.id === faceId);
        const faceName = faceIndex !== -1 ? facesList[faceIndex].name : 'khuôn mặt';

        if (faceIndex !== -1) {
            facesList.splice(faceIndex, 1);
        }

        const faceItem = document.querySelector(`[data-face-id="${faceId}"]`);
        if (faceItem) {
            faceItem.style.transition = 'all 0.3s ease';
            faceItem.style.opacity = '0';
            faceItem.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (faceItem.parentNode) {
                    faceItem.parentNode.removeChild(faceItem);
                }
                updateFacesDisplay();
            }, 300);
        }

        if (window.showToast) {
            showToast('Xóa khuôn mặt', `Đã xóa ${faceName} thành công!`, 'success');
        }
    }
};

// Helper functions
function createFaceElement(face) {
    const faceElement = document.createElement('div');
    faceElement.className = 'list-face__item d-flex align-items-center mb-3';
    faceElement.setAttribute('data-face-id', face.id);

    faceElement.innerHTML = `
        <div class="d-flex align-items-start">
            <div class="list-face__item-avatar flex-shrink-0 me-2">
                <img src="${face.avatar}" alt="" class="w-64px h-64px bg-body-secondary object-fit-cover">
            </div>
            <div class="item-content flex-grow-1 mt-1">
                <div class="d-flex flex-column">
                    <span class="badge text-primary bg-light-primary border border-primary d-inline-block w-auto align-self-start">
                        ${face.position}
                    </span>
                    <strong>${face.name}</strong>
                </div>
            </div>
        </div>
        <div class="list-face__item-delete ms-auto">
            <button onclick="deleteFace('${face.id}')" class="btn btn-24 btn-outline-danger rounded-circle me-1">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        </div>
    `;

    return faceElement;
}

function updateFacesDisplay() {
    const facesContainer = document.getElementById('facesList');
    const emptyText = document.getElementById('emptyFacesText');

    if (facesList.length === 0) {
        if (emptyText) emptyText.style.display = 'block';
    } else {
        if (emptyText) emptyText.style.display = 'none';
    }
}

// Toast Management System - Move outside DOMContentLoaded to be available immediately
let toastQueue = [];
const MAX_TOASTS = 3;
let toastIdCounter = 0;

function showToast(title, message, type = 'info', duration = 4000) {
    console.log('showToast called:', title, message, type);
    const toastId = `toast-${++toastIdCounter}`;
    const toastEl = createToastElement(toastId, title, message, type);

    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '1055';
        document.body.appendChild(toastContainer);
    }

    toastQueue.unshift({
        id: toastId,
        element: toastEl,
        duration: duration,
        timeoutId: null
    });

    if (toastQueue.length > MAX_TOASTS) {
        const oldestToast = toastQueue.pop();
        hideToastById(oldestToast.id, true);
    }

    updateToastPositions();
    toastContainer.appendChild(toastEl);

    setTimeout(() => {
        toastEl.style.transform = 'translateX(100%)';
        toastEl.style.opacity = '0';
        toastEl.classList.add('showing');

        setTimeout(() => {
            toastEl.style.transform = 'translateX(0)';
            toastEl.style.opacity = '1';
            setTimeout(() => {
                toastEl.classList.remove('showing');
                toastEl.classList.add('show');
            }, 400);
        }, 50);
    }, 50);

    const currentToast = toastQueue.find((t) => t.id === toastId);
    if (currentToast) {
        currentToast.timeoutId = setTimeout(() => {
            const toastStillExists = toastQueue.find((t) => t.id === toastId);
            if (toastStillExists) {
                hideToastById(toastId);
            }
        }, duration);
    }
}

function createToastElement(id, title, message, type) {
    const typeConfig = {
        success: { icon: 'fa-circle-check', bgClass: 'bg-success', textClass: 'text-white' },
        error: { icon: 'fa-circle-xmark', bgClass: 'bg-danger', textClass: 'text-white' },
        warning: { icon: 'fa-triangle-exclamation', bgClass: 'bg-warning', textClass: 'text-dark' },
        info: { icon: 'fa-circle-info', bgClass: 'bg-info', textClass: 'text-white' }
    };

    const config = typeConfig[type] || typeConfig.info;
    const toast = document.createElement('div');
    toast.id = id;
    toast.className = `toast align-items-center ${config.bgClass} ${config.textClass} border-0 mb-2`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    toast.style.minWidth = '350px';
    toast.style.transform = 'translateX(100%)';
    toast.style.opacity = '0';
    toast.style.transition = 'all 0.4s ease-in-out';

    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body d-flex align-items-center">
                <i class="fa-solid ${config.icon} me-2 fs-5"></i>
                <div>
                    <div class="fw-bold">${title}</div>
                    <div class="small">${message}</div>
                </div>
            </div>
            <button type="button" class="btn-close me-2 m-auto" onclick="hideToastById('${id}')" aria-label="Close"></button>
        </div>
    `;

    return toast;
}

function hideToastById(toastId, immediate = false) {
    const toastIndex = toastQueue.findIndex((t) => t.id === toastId);
    if (toastIndex !== -1) {
        const toast = toastQueue[toastIndex];
        if (toast.timeoutId) {
            clearTimeout(toast.timeoutId);
        }

        const element = toast.element;
        if (element && element.parentNode) {
            if (immediate) {
                element.parentNode.removeChild(element);
            } else {
                element.style.transform = 'translateX(100%)';
                element.style.opacity = '0';
                setTimeout(() => {
                    if (element.parentNode) {
                        element.parentNode.removeChild(element);
                    }
                }, 400);
            }
        }

        toastQueue.splice(toastIndex, 1);
        setTimeout(() => updateToastPositions(), immediate ? 0 : 400);
    }
}

function updateToastPositions() {
    toastQueue.forEach((toast, index) => {
        if (toast.element) {
            toast.element.style.top = `${index * 80}px`;
        }
    });
}

function hideAllToasts() {
    const toastsToHide = [...toastQueue];
    toastsToHide.forEach((toast) => hideToastById(toast.id, true));
}

function cleanupOrphanToasts() {
    const container = document.getElementById('toastContainer');
    if (container) {
        const orphanToasts = container.querySelectorAll('.toast');
        orphanToasts.forEach((toast) => {
            const toastId = toast.id;
            const queuedToast = toastQueue.find((t) => t.id === toastId);
            if (!queuedToast) {
                toast.remove();
            }
        });
    }
}

// Expose Toast functions immediately
window.showToast = showToast;
window.hideToastById = hideToastById;
window.hideAllToasts = hideAllToasts;
window.cleanupOrphanToasts = cleanupOrphanToasts;

document.addEventListener('DOMContentLoaded', () => {
    // Menu Active
    document.querySelector('.item-check-in-employee > .nav-link')?.classList.add('active');

    // Canvas setup for camera display
    const canvas = document.getElementById('cameraCanvas');
    const ctx = canvas.getContext('2d');
    let canvasWidth, canvasHeight, scale;
    let backgroundImage = null;

    // Function to resize canvas
    function resizeCanvas() {
        const canvasContainer = canvas.parentElement;
        const containerRect = canvasContainer.getBoundingClientRect();

        const minWidth = 640;
        const minHeight = 400;

        canvasWidth = Math.max(containerRect.width, minWidth);
        canvasHeight = Math.max(containerRect.height, minHeight);

        if (containerRect.width <= 0 || containerRect.height <= 0) {
            canvasWidth = minWidth;
            canvasHeight = minHeight;
        }

        canvas.style.width = '100%';
        canvas.style.height = '100%';

        scale = window.devicePixelRatio || 1;
        canvas.width = canvasWidth * scale;
        canvas.height = canvasHeight * scale;

        ctx.scale(scale, scale);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        setTimeout(() => displayCameraView(), 10);
    }

    // Display camera view
    function displayCameraView() {
        const logicalWidth = canvasWidth || 640;
        const logicalHeight = canvasHeight || 450;

        ctx.clearRect(0, 0, logicalWidth, logicalHeight);

        if (backgroundImage) {
            const imgAspect = backgroundImage.width / backgroundImage.height;
            const canvasAspect = logicalWidth / logicalHeight;

            let drawWidth,
                drawHeight,
                offsetX = 0,
                offsetY = 0;

            if (imgAspect > canvasAspect) {
                drawWidth = logicalWidth;
                drawHeight = logicalWidth / imgAspect;
                offsetY = (logicalHeight - drawHeight) / 2;
            } else {
                drawHeight = logicalHeight;
                drawWidth = logicalHeight * imgAspect;
                offsetX = (logicalWidth - drawWidth) / 2;
            }

            ctx.drawImage(backgroundImage, offsetX, offsetY, drawWidth, drawHeight);
        } else {
            ctx.fillStyle = '#6c757d';
            ctx.fillRect(0, 0, logicalWidth, logicalHeight);
        }
    }

    // Load camera background
    function loadCameraBackground() {
        const camArea = document.querySelector('.cam-area');
        if (camArea) {
            const camLink = camArea.querySelector('.cam-link');
            if (camLink) {
                const linkStyles = window.getComputedStyle(camLink);
                const bgImage = linkStyles.backgroundImage;

                if (bgImage && bgImage !== 'none') {
                    const imageUrl = bgImage.slice(4, -1).replace(/"/g, '');
                    const img = new Image();
                    img.crossOrigin = 'anonymous';
                    img.onload = () => {
                        backgroundImage = img;
                        displayCameraView();
                    };
                    img.onerror = () => {
                        backgroundImage = null;
                        displayCameraView();
                    };
                    img.src = imageUrl;
                    return;
                }
            }
        }
        backgroundImage = null;
        displayCameraView();
    }

    // Initial setup
    resizeCanvas();
    loadCameraBackground();

    // Modal event handlers
    document.getElementById('cameraModal').addEventListener('shown.bs.modal', () => {
        setTimeout(() => {
            resizeCanvas();
            loadCameraBackground();
        }, 150);
    });

    window.addEventListener('resize', resizeCanvas);

    // Face Management Event Handlers
    let toastQueue = [];
    const MAX_TOASTS = 3;
    let toastIdCounter = 0;

    function showToast(title, message, type = 'info', duration = 4000) {
        const toastId = `toast-${++toastIdCounter}`;
        const toastEl = createToastElement(toastId, title, message, type);

        let toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toastContainer';
            toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
            toastContainer.style.zIndex = '1055';
            document.body.appendChild(toastContainer);
        }

        toastQueue.unshift({
            id: toastId,
            element: toastEl,
            duration: duration,
            timeoutId: null
        });

        if (toastQueue.length > MAX_TOASTS) {
            const oldestToast = toastQueue.pop();
            hideToastById(oldestToast.id, true);
        }

        updateToastPositions();
        toastContainer.appendChild(toastEl);

        setTimeout(() => {
            toastEl.style.transform = 'translateX(100%)';
            toastEl.style.opacity = '0';
            toastEl.classList.add('showing');

            setTimeout(() => {
                toastEl.style.transform = 'translateX(0)';
                toastEl.style.opacity = '1';
                setTimeout(() => {
                    toastEl.classList.remove('showing');
                    toastEl.classList.add('show');
                }, 400);
            }, 50);
        }, 50);

        const currentToast = toastQueue.find((t) => t.id === toastId);
        if (currentToast) {
            currentToast.timeoutId = setTimeout(() => {
                const toastStillExists = toastQueue.find((t) => t.id === toastId);
                if (toastStillExists) {
                    hideToastById(toastId);
                }
            }, duration);
        }

        const toast = new bootstrap.Toast(toastEl, {
            autohide: false,
            animation: false
        });
        toast.show();
    }

    function createToastElement(toastId, title, message, type) {
        const toastEl = document.createElement('div');
        toastEl.id = toastId;
        toastEl.className = 'toast hide';
        toastEl.setAttribute('role', 'alert');
        toastEl.setAttribute('aria-live', 'assertive');
        toastEl.setAttribute('aria-atomic', 'true');

        toastEl.style.transform = 'translateX(100%)';
        toastEl.style.opacity = '0';
        toastEl.style.transition = 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
        toastEl.style.willChange = 'transform, opacity';

        let bgClass, iconClass;
        switch (type) {
            case 'success':
                bgClass = 'success';
                iconClass = 'fa-check-circle';
                break;
            case 'error':
                bgClass = 'danger';
                iconClass = 'fa-xmark';
                break;
            case 'warning':
                bgClass = 'warning';
                iconClass = 'fa-triangle-exclamation';
                break;
            default:
                bgClass = 'info';
                iconClass = 'fa-circle-info';
        }

        toastEl.classList.add(bgClass);
        toastEl.innerHTML = `
            <div class="toast-header border-0 ${bgClass}">
                <i class="fa ${iconClass} fs-2 me-2"></i>
                <strong class="me-auto">${title}</strong>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body">
                <span>${message}</span>
            </div>
        `;

        const closeBtn = toastEl.querySelector('.btn-close');
        closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            hideToastById(toastId);
        });

        return toastEl;
    }

    function updateToastPositions() {
        toastQueue.forEach((toast, index) => {
            const element = toast.element;
            const topPosition = index * 120;

            element.style.position = 'fixed';
            element.style.top = `${20 + topPosition}px`;
            element.style.right = '20px';
            element.style.zIndex = `${1055 + (MAX_TOASTS - index)}`;
            element.style.transform = 'translateX(0)';
            element.style.transition = 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
            element.style.minWidth = '350px';
            element.style.maxWidth = '400px';
            element.style.marginBottom = '15px';
        });
    }

    function hideToastById(toastId, force = false) {
        const toastIndex = toastQueue.findIndex((t) => t.id === toastId);

        if (toastIndex === -1) {
            const orphanElement = document.getElementById(toastId);
            if (orphanElement && orphanElement.parentNode) {
                orphanElement.style.transition = 'all 0.3s ease-out';
                orphanElement.style.transform = 'translateX(100%)';
                orphanElement.style.opacity = '0';
                setTimeout(() => {
                    if (orphanElement.parentNode) {
                        orphanElement.parentNode.removeChild(orphanElement);
                    }
                }, 300);
            }
            return;
        }

        const toastData = toastQueue[toastIndex];
        const toastEl = toastData.element;

        if (toastData.timeoutId) {
            clearTimeout(toastData.timeoutId);
            toastData.timeoutId = null;
        }

        if (toastEl && (toastEl.classList.contains('show') || toastEl.classList.contains('showing') || force)) {
            toastEl.classList.remove('showing', 'show');
            toastEl.classList.add('hiding');

            toastEl.style.transition = 'all 0.4s cubic-bezier(0.55, 0.085, 0.68, 0.53)';
            toastEl.style.transform = 'translateX(100%)';
            toastEl.style.opacity = '0';
            toastEl.style.maxHeight = '0';
            toastEl.style.marginBottom = '0';
            toastEl.style.paddingTop = '0';
            toastEl.style.paddingBottom = '0';

            toastQueue.splice(toastIndex, 1);

            setTimeout(() => {
                if (toastEl.parentNode) {
                    toastEl.parentNode.removeChild(toastEl);
                }
                updateToastPositions();
                const toast = bootstrap.Toast.getInstance(toastEl);
                if (toast) {
                    toast.hide();
                }
            }, 400);
        } else {
            toastQueue.splice(toastIndex, 1);
            if (toastEl && toastEl.parentNode) {
                toastEl.parentNode.removeChild(toastEl);
            }
            updateToastPositions();
        }
    }

    function hideAllToasts() {
        toastQueue.forEach((toast) => {
            if (toast.timeoutId) {
                clearTimeout(toast.timeoutId);
            }
        });

        const toastIds = [...toastQueue.map((t) => t.id)];
        toastIds.forEach((id) => hideToastById(id, true));
        cleanupOrphanToasts();
    }

    function cleanupOrphanToasts() {
        const toastContainer = document.getElementById('toastContainer');
        if (toastContainer) {
            const toastElements = toastContainer.querySelectorAll('[id^="toast-"]');
            toastElements.forEach((element) => {
                const toastId = element.id;
                const existsInQueue = toastQueue.find((t) => t.id === toastId);
                if (!existsInQueue && element.parentNode) {
                    element.parentNode.removeChild(element);
                }
            });
        }
    }

    // Face Management System
    // Functions are now defined globally above

    // Face Management Functions - moved to global scope

    // Modal Save Action
    const saveAllRegionsBtn = document.getElementById('saveAllRegions');
    if (saveAllRegionsBtn) {
        saveAllRegionsBtn.addEventListener('click', () => {
            // Check if there are any faces in the list
            if (facesList && facesList.length > 0) {
                if (window.showToast) {
                    showToast('Thành công', `Đã lưu ${facesList.length} khuôn mặt thành công!`, 'success');
                }
            } else {
                if (window.showToast) {
                    showToast('Thông báo', 'Chưa có khuôn mặt nào để lưu!', 'warning');
                }
            }

            const modal = document.getElementById('cameraModal');
            if (modal && window.bootstrap) {
                bootstrap.Modal.getInstance(modal)?.hide();
            }
        });
    }

    // Initialize tooltips
    setTimeout(() => {
        displayCameraView();
        updateFacesDisplay(); // Initialize faces display

        if (window.bootstrap && bootstrap.Tooltip) {
            const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
            tooltipTriggerList.map(function (tooltipTriggerEl) {
                return new bootstrap.Tooltip(tooltipTriggerEl);
            });
        }
    }, 100);

    // Face selection and form handling
    const faceNameSelect = document.getElementById('faceNameSelect');
    const addFaceBtn = document.getElementById('addFaceBtn');

    console.log('Face elements found:', { faceNameSelect, addFaceBtn });

    if (faceNameSelect && addFaceBtn) {
        // Handle face selection change
        faceNameSelect.addEventListener('change', function () {
            console.log('Select changed, selected value:', this.value);
            const selectedOption = this.options[this.selectedIndex];

            if (selectedOption && selectedOption.value && selectedOption.value !== '') {
                console.log('Enabling button for:', selectedOption.text);
                addFaceBtn.disabled = false;
            } else {
                console.log('Disabling button');
                addFaceBtn.disabled = true;
            }
        });

        // Also listen for input event (for better compatibility)
        faceNameSelect.addEventListener('input', function () {
            console.log('Select input changed, selected value:', this.value);
            const selectedOption = this.options[this.selectedIndex];

            if (selectedOption && selectedOption.value && selectedOption.value !== '') {
                console.log('Enabling button for:', selectedOption.text);
                addFaceBtn.disabled = false;
            } else {
                console.log('Disabling button');
                addFaceBtn.disabled = true;
            }
        });

        // Add click handler for button
        addFaceBtn.addEventListener('click', function () {
            console.log('Add button clicked');
            window.addFace();
        });

        // Add searchable functionality to select
        let searchTimeout;
        faceNameSelect.addEventListener('keyup', function (e) {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                const searchTerm = e.target.value.toLowerCase();
                const options = this.options;

                for (let i = 1; i < options.length; i++) {
                    // Start from 1 to skip the first option
                    const option = options[i];
                    const text = option.text.toLowerCase();

                    if (text.includes(searchTerm)) {
                        option.style.display = '';
                    } else {
                        option.style.display = 'none';
                    }
                }
            }, 300);
        });
    } else {
        console.error('Could not find face selection elements:', {
            faceNameSelect: !!faceNameSelect,
            addFaceBtn: !!addFaceBtn
        });
    }

    // Test function for toast stack
    window.testToastStack = function () {
        if (window.showToast) {
            showToast('Test 1', 'Đây là toast đầu tiên', 'info');
            setTimeout(() => showToast('Test 2', 'Đây là toast thứ hai', 'success'), 1000);
            setTimeout(() => showToast('Test 3', 'Đây là toast thứ ba', 'warning'), 2000);
        }
    };

    // Expose other utility functions
    window.hideAllToasts = hideAllToasts;
    window.cleanupOrphanToasts = cleanupOrphanToasts;
    window.showToast = showToast;
});
