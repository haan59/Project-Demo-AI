//Check In Employee Management

// Face Management System - Global variables
let faceIdCounter = 0;
let facesList = [];

// Toast Management System - Global variables
let toastQueue = [];
const MAX_TOASTS = 4;
let toastIdCounter = 0;

// Global Toast functions
window.showToast = function (title, message, type = 'info', duration = 4000) {
    // Tạo ID duy nhất cho toast
    const toastId = `toast-${++toastIdCounter}`;

    // Tạo toast element mới
    const toastEl = createToastElement(toastId, title, message, type);

    // Thêm vào container
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        // Tạo container nếu chưa có
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '1055';
        document.body.appendChild(toastContainer);
    }

    // Thêm toast mới vào đầu queue
    toastQueue.unshift({
        id: toastId,
        element: toastEl,
        duration: duration,
        timeoutId: null
    });

    // Nếu vượt quá giới hạn, xóa toast cũ nhất
    if (toastQueue.length > MAX_TOASTS) {
        const oldestToast = toastQueue.pop();
        hideToastById(oldestToast.id, true);
    }

    // Cập nhật vị trí tất cả toast
    updateToastPositions();

    // Thêm toast mới vào container
    toastContainer.appendChild(toastEl);

    // Show toast với animation
    setTimeout(() => {
        // Bắt đầu từ vị trí slide-in từ bên phải
        toastEl.style.transform = 'translateX(100%)';
        toastEl.style.opacity = '0';
        toastEl.classList.add('showing');

        // Trigger animation để slide vào
        setTimeout(() => {
            toastEl.style.transform = 'translateX(0)';
            toastEl.style.opacity = '1';
            setTimeout(() => {
                toastEl.classList.remove('showing');
                toastEl.classList.add('show');
            }, 400);
        }, 50);
    }, 50);

    // Tự động ẩn sau duration
    const currentToast = toastQueue.find((t) => t.id === toastId);
    if (currentToast) {
        currentToast.timeoutId = setTimeout(() => {
            const toastStillExists = toastQueue.find((t) => t.id === toastId);
            if (toastStillExists) {
                hideToastById(toastId);
            }
        }, duration);
    }

    // Tạo Bootstrap toast instance
    if (window.bootstrap && bootstrap.Toast) {
        const toast = new bootstrap.Toast(toastEl, {
            autohide: false,
            animation: false
        });
        toast.show();
    }
};

function createToastElement(toastId, title, message, type) {
    const toastEl = document.createElement('div');
    toastEl.id = toastId;
    toastEl.className = 'toast hide';
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');

    // Thiết lập style ban đầu cho animation mượt mà
    toastEl.style.transform = 'translateX(100%)';
    toastEl.style.opacity = '0';
    toastEl.style.transition = 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
    toastEl.style.willChange = 'transform, opacity'; // Optimize for animation

    // Thiết lập màu sắc và icon theo type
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

    // Thêm event listener cho nút close
    const closeBtn = toastEl.querySelector('.btn-close');
    closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        hideToastById(toastId);
    });

    return toastEl;
}

// Cập nhật vị trí của tất cả toast
function updateToastPositions() {
    toastQueue.forEach((toast, index) => {
        const element = toast.element;

        // Tính toán vị trí từ trên xuống với khoảng cách lớn hơn
        const topPosition = index * 120; // Tăng lên 120px để đảm bảo tách riêng hoàn toàn

        element.style.position = 'fixed';
        element.style.top = `${20 + topPosition}px`; // 20px từ top + spacing
        element.style.right = '20px';
        element.style.zIndex = `${1055 + (MAX_TOASTS - index)}`; // Toast mới có z-index cao hơn
        element.style.transform = 'translateX(0)';
        element.style.transition = 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)'; // Smooth easing transition
        element.style.minWidth = '350px';
        element.style.maxWidth = '400px';
        element.style.marginBottom = '15px'; // Thêm margin bottom để đảm bảo khoảng cách
    });
}

// Ẩn toast theo ID
function hideToastById(toastId, force = false) {
    const toastIndex = toastQueue.findIndex((t) => t.id === toastId);

    // Nếu không tìm thấy trong queue, thử xóa trực tiếp từ DOM (fallback cleanup)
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

    // Clear timeout nếu có để tránh timeout chạy sau khi đã xóa
    if (toastData.timeoutId) {
        clearTimeout(toastData.timeoutId);
        toastData.timeoutId = null;
    }

    if (toastEl && (toastEl.classList.contains('show') || toastEl.classList.contains('showing') || force)) {
        toastEl.classList.remove('showing', 'show');
        toastEl.classList.add('hiding');

        // Animation hide mượt mà hơn
        toastEl.style.transition = 'all 0.4s cubic-bezier(0.55, 0.085, 0.68, 0.53)'; // Smooth ease-out
        toastEl.style.transform = 'translateX(100%)';
        toastEl.style.opacity = '0';
        toastEl.style.maxHeight = '0';
        toastEl.style.marginBottom = '0';
        toastEl.style.paddingTop = '0';
        toastEl.style.paddingBottom = '0';

        // Xóa khỏi queue ngay lập tức để tránh xung đột
        toastQueue.splice(toastIndex, 1);

        // Sau khi animation hoàn thành
        setTimeout(() => {
            if (toastEl.parentNode) {
                toastEl.parentNode.removeChild(toastEl);
            }
            updateToastPositions();
            if (window.bootstrap && bootstrap.Toast) {
                const toast = bootstrap.Toast.getInstance(toastEl);
                if (toast) {
                    toast.hide();
                }
            }
        }, 400); // Tăng thời gian để animation hoàn thành
    } else {
        // Nếu toast không có class show/showing, xóa trực tiếp
        toastQueue.splice(toastIndex, 1);
        if (toastEl && toastEl.parentNode) {
            toastEl.parentNode.removeChild(toastEl);
        }
        updateToastPositions();
    }
}

// Function để ẩn tất cả toast (nếu cần)
function hideAllToasts() {
    // Clear tất cả timeout trước
    toastQueue.forEach((toast) => {
        if (toast.timeoutId) {
            clearTimeout(toast.timeoutId);
        }
    });

    // Ẩn tất cả toast ngay lập tức
    const toastIds = [...toastQueue.map((t) => t.id)]; // Copy array để tránh modify trong loop
    toastIds.forEach((id) => hideToastById(id, true));

    // Cleanup orphan toasts - xóa tất cả toast còn sót lại trong DOM
    cleanupOrphanToasts();
}

// Function để cleanup toast orphan (toast còn sót lại trong DOM)
function cleanupOrphanToasts() {
    const toastContainer = document.getElementById('toastContainer');
    if (toastContainer) {
        // Tìm tất cả toast element trong container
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

// Global cam-area management functions
function updateCamAreaBackground() {
    const camArea = document.querySelector('.cam-area');
    if (!camArea) return;

    const overlay = camArea.querySelector('.bg-secondary.bg-opacity-50');
    const textContent = camArea.querySelector('.position-relative.z-3');
    const regionNameDisplay = document.getElementById('regionNameDisplay');

    if (facesList && facesList.length > 0) {
        // Có faces - hiển thị cam-area bình thường
        if (overlay) {
            overlay.style.display = 'none'; // Bỏ làm mờ
        }
        if (textContent) {
            textContent.style.display = 'none'; // Ẩn text "Chưa cấu hình"
        }
        if (regionNameDisplay) {
            regionNameDisplay.style.display = 'block'; // Hiện text "Sửa cấu hình"
            regionNameDisplay.classList.remove('d-none');
        }
    } else {
        // Không có faces - hiển thị trạng thái chưa cấu hình
        if (overlay) {
            overlay.style.display = 'block'; // Làm mờ lại
        }
        if (textContent) {
            textContent.style.display = 'block'; // Hiện text "Chưa cấu hình"
        }
        if (regionNameDisplay) {
            regionNameDisplay.style.display = 'none'; // Ẩn text "Sửa cấu hình"
            regionNameDisplay.classList.add('d-none');
        }
    }
}
// Global functions that need to be accessible from HTML
window.addFace = function () {
    console.log('addFace function called');
    const faceSelect = document.getElementById('faceNameSelect');

    if (!faceSelect) {
        console.error('faceSelect element not found');
        showToast('Lỗi', 'Không tìm thấy dropdown nhân viên!', 'error');
        return;
    }

    const selectedValue = faceSelect.getAttribute('data-selected-value');
    const selectedName = faceSelect.value;
    const selectedPosition = faceSelect.getAttribute('data-selected-position');
    const selectedAvatar = faceSelect.getAttribute('data-selected-avatar');

    console.log('Selected data:', { selectedValue, selectedName, selectedPosition, selectedAvatar });

    // Check if face already exists
    const existingFace = facesList.find((face) => face.employeeId === selectedValue);
    if (existingFace) {
        console.log('Face already exists:', existingFace);
        showToast('Thông báo', 'Nhân viên này đã được thêm vào danh sách!', 'warning');
        return;
    }

    faceIdCounter++;
    const newFace = {
        id: `face-${faceIdCounter}`,
        employeeId: selectedValue,
        name: selectedName,
        position: selectedPosition || 'Nhân viên',
        avatar: selectedAvatar || 'assets/img/security-patrol-route.png'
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
    faceSelect.value = '';
    faceSelect.placeholder = '-- Chọn hoặc tìm kiếm nhân viên --';
    faceSelect.setAttribute('data-selected-value', '');
    faceSelect.setAttribute('data-selected-position', '');
    faceSelect.setAttribute('data-selected-avatar', '');
    const addFaceBtn = document.getElementById('addFaceBtn');
    if (addFaceBtn) addFaceBtn.disabled = true;

    showToast('Thêm khuôn mặt', `Đã thêm ${newFace.name} thành công!`, 'success');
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
                // Cập nhật cam-area khi xóa face
                updateCamAreaBackground();
            }, 300);
        }

        showToast('Xóa khuôn mặt', `Đã xóa ${faceName} thành công!`, 'warning');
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

document.addEventListener('DOMContentLoaded', () => {
    // Menu Active
    document.querySelector('.item-check-in-employee > .nav-link')?.classList.add('active');

    // Canvas setup for camera display (only if canvas exists)
    const canvas = document.getElementById('cameraCanvas');
    let canvasWidth, canvasHeight, scale;
    let backgroundImage = null;

    if (canvas) {
        const ctx = canvas.getContext('2d');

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

        // Modal event handlers (only if modal exists)
        const cameraModal = document.getElementById('cameraModal');
        if (cameraModal) {
            cameraModal.addEventListener('shown.bs.modal', () => {
                setTimeout(() => {
                    resizeCanvas();
                    loadCameraBackground();
                }, 150);
            });

            // Handle modal close events to clear editing state
            cameraModal.addEventListener('hide.bs.modal', (e) => {
                // Clear any incomplete drawing state
                // No currentPolygon in this page
            });

            // Handle when modal is fully hidden
            cameraModal.addEventListener('hidden.bs.modal', () => {
                // Không tự động cập nhật cam-area ở đây nữa
                // Chỉ cập nhật khi user bấm Lưu
            });
        }

        window.addEventListener('resize', resizeCanvas);
    }

    // Toast Management System - synchronized with virtual fence
    // Functions moved to global scope above

    // Face Management System
    // Functions are now defined globally above

    // Face Management Functions - moved to global scope

    // Functions quản lý dirty state
    function saveCurrentState() {
        // Lưu trạng thái hiện tại của facesList
        // hasChanges = false; // Không cần thiết cho face management
    }

    // Modal Save Action
    const saveAllRegionsBtn = document.getElementById('saveAllRegions');
    if (saveAllRegionsBtn) {
        saveAllRegionsBtn.addEventListener('click', () => {
            // Cập nhật cam-area chỉ khi bấm Lưu
            updateCamAreaBackground();

            // Lưu trạng thái mới làm original state
            saveCurrentState();

            // Show appropriate message
            if (facesList && facesList.length > 0) {
                showToast('Thành công', `Đã lưu ${facesList.length} khuôn mặt thành công!`, 'success');
            } else {
                showToast('Thông báo', 'Chưa có khuôn mặt nào để lưu!', 'warning');
            }

            // Close the modal
            const modal = document.getElementById('cameraModal');
            if (modal && window.bootstrap && bootstrap.Modal) {
                const modalInstance = bootstrap.Modal.getInstance(modal);
                if (modalInstance) {
                    modalInstance.hide();
                }
            }
        });
    }

    // Initialize tooltips
    setTimeout(() => {
        if (canvas) {
            // Only call displayCameraView if canvas exists
            // displayCameraView(); // Already called in resizeCanvas
        }
        updateFacesDisplay(); // Initialize faces display
        updateCamAreaBackground(); // Initialize cam-area display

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
    const employeeDropdown = document.getElementById('employeeDropdown');

    console.log('Face elements found:', { faceNameSelect, addFaceBtn, employeeDropdown });

    // Define click handler function to avoid duplicates
    function handleAddFaceClick() {
        console.log('Add button clicked');
        window.addFace();
    }

    if (faceNameSelect && addFaceBtn && employeeDropdown) {
        let currentSelectedIndex = -1;
        const dropdownItems = employeeDropdown.querySelectorAll('.dropdown-item');

        // Handle input focus - show dropdown
        faceNameSelect.addEventListener('focus', function () {
            employeeDropdown.style.display = 'block';
            filterDropdownItems('');
        });

        // Handle input blur - hide dropdown (with delay)
        faceNameSelect.addEventListener('blur', function () {
            setTimeout(() => {
                employeeDropdown.style.display = 'none';
                currentSelectedIndex = -1;
            }, 200); // Delay to allow click on dropdown items
        });

        // Handle input typing - filter dropdown
        faceNameSelect.addEventListener('input', function () {
            const searchTerm = this.value.toLowerCase();
            filterDropdownItems(searchTerm);

            // Check if we have selected value or just typing
            const selectedValue = this.getAttribute('data-selected-value');
            if (selectedValue && this.value !== getSelectedEmployeeName(selectedValue)) {
                // User is typing, clear selection
                clearSelection();
            }

            updateButtonState();
        });

        // Handle keyboard navigation
        faceNameSelect.addEventListener('keydown', function (e) {
            const visibleItems = Array.from(dropdownItems).filter((item) => item.style.display !== 'none');

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                currentSelectedIndex = Math.min(currentSelectedIndex + 1, visibleItems.length - 1);
                updateHighlight(visibleItems);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                currentSelectedIndex = Math.max(currentSelectedIndex - 1, -1);
                updateHighlight(visibleItems);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (currentSelectedIndex >= 0 && visibleItems[currentSelectedIndex]) {
                    selectEmployee(visibleItems[currentSelectedIndex]);
                }
            } else if (e.key === 'Escape') {
                employeeDropdown.style.display = 'none';
                currentSelectedIndex = -1;
            }
        });

        // Handle dropdown item clicks
        dropdownItems.forEach((item) => {
            item.addEventListener('mousedown', function (e) {
                e.preventDefault(); // Prevent blur event
                selectEmployee(this);
            });

            item.addEventListener('mouseover', function () {
                currentSelectedIndex = Array.from(dropdownItems).indexOf(this);
                updateHighlight(Array.from(dropdownItems).filter((item) => item.style.display !== 'none'));
            });
        });

        // Filter dropdown items based on search term
        function filterDropdownItems(searchTerm) {
            dropdownItems.forEach((item) => {
                const nameElement = item.querySelector('.employee-name');
                const name = nameElement ? nameElement.textContent.toLowerCase() : '';
                // Lấy position từ data attribute thay vì element
                const position = item.getAttribute('data-position')?.toLowerCase() || '';

                if (name.includes(searchTerm) || position.includes(searchTerm)) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });

            // Reset selection index
            currentSelectedIndex = -1;
        }

        // Update highlight for keyboard navigation
        function updateHighlight(visibleItems) {
            // Remove all highlights - sử dụng class custom thay vì Bootstrap
            dropdownItems.forEach((item) => item.classList.remove('dropdown-highlighted'));

            // Add highlight to current selection
            if (currentSelectedIndex >= 0 && visibleItems[currentSelectedIndex]) {
                visibleItems[currentSelectedIndex].classList.add('dropdown-highlighted');
            }
        }

        // Select an employee
        function selectEmployee(item) {
            const value = item.getAttribute('data-value');
            const position = item.getAttribute('data-position');
            const avatar = item.getAttribute('data-avatar');
            const nameElement = item.querySelector('.employee-name');
            const name = nameElement ? nameElement.textContent : '';

            faceNameSelect.value = name;
            faceNameSelect.setAttribute('data-selected-value', value);
            faceNameSelect.setAttribute('data-selected-position', position);
            faceNameSelect.setAttribute('data-selected-avatar', avatar);

            employeeDropdown.style.display = 'none';
            updateButtonState();

            console.log('Selected employee:', { value, name, position, avatar });
        }

        // Clear selection
        function clearSelection() {
            faceNameSelect.setAttribute('data-selected-value', '');
            faceNameSelect.setAttribute('data-selected-position', '');
            faceNameSelect.setAttribute('data-selected-avatar', '');
        }

        // Get employee name by value
        function getSelectedEmployeeName(value) {
            const item = employeeDropdown.querySelector(`[data-value="${value}"]`);
            if (item) {
                const nameElement = item.querySelector('.employee-name');
                return nameElement ? nameElement.textContent : '';
            }
            return '';
        }

        // Update button state
        function updateButtonState() {
            const selectedValue = faceNameSelect.getAttribute('data-selected-value');

            if (selectedValue && selectedValue !== '') {
                console.log('Enabling button for:', selectedValue);
                addFaceBtn.disabled = false;
            } else {
                console.log('Disabling button');
                addFaceBtn.disabled = true;
            }
        }

        // Add click handler for button (only once)
        addFaceBtn.removeEventListener('click', handleAddFaceClick);
        addFaceBtn.addEventListener('click', handleAddFaceClick);

        // Hide dropdown when clicking outside
        document.addEventListener('click', function (e) {
            if (!e.target.closest('.search-select-container')) {
                employeeDropdown.style.display = 'none';
                currentSelectedIndex = -1;
            }
        });
    } else {
        console.error('Could not find face selection elements:', {
            faceNameSelect: !!faceNameSelect,
            addFaceBtn: !!addFaceBtn
        });
    }
});

// Test function for toast stack
window.testToastStack = function () {
    showToast('Test 1', 'Đây là toast đầu tiên', 'info');
    setTimeout(() => showToast('Test 2', 'Đây là toast thứ hai', 'success'), 1000);
    setTimeout(() => showToast('Test 3', 'Đây là toast thứ ba', 'warning'), 2000);
    setTimeout(() => showToast('Test 4', 'Đây là toast thứ tư', 'error'), 3000);
    setTimeout(() => showToast('Test 5', 'Đây là toast thứ năm', 'info'), 4000);
};

// Expose other utility functions
window.hideAllToasts = hideAllToasts;
window.cleanupOrphanToasts = cleanupOrphanToasts;
