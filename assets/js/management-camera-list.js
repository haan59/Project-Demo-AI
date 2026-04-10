// Virtual Fence Modal với dữ liệu real-time
async function openVirtualFenceModal() {
    try {
        // Show loading
        showLoading('Đang tải hàng rão ảo...');

        // Fetch trang Virtual Fence để lấy modal và dữ liệu
        const response = await fetch('./security-virtual-fence.html');
        if (!response.ok) {
            throw new Error('Không thể tải trang Virtual Fence');
        }

        const html = await response.text();

        // Parse HTML để trích xuất modal và components
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        // Trích xuất các modal cần thiết
        const cameraModal = doc.getElementById('cameraModal');
        const regionConfigModal = doc.getElementById('regionConfigModal');
        const toastContainer = doc.getElementById('toastContainer');

        if (!cameraModal) {
            throw new Error('Không tìm thấy modal cấu hình');
        }

        // Clear container và thêm modal
        const container = document.getElementById('virtualFenceModalContainer');
        container.innerHTML = '';

        // Clone và thêm camera modal
        const clonedCameraModal = cameraModal.cloneNode(true);
        container.appendChild(clonedCameraModal);

        // Clone và thêm region config modal nếu có
        if (regionConfigModal) {
            const clonedRegionModal = regionConfigModal.cloneNode(true);
            container.appendChild(clonedRegionModal);
        }

        // Thêm toast container nếu chưa có
        let existingToastContainer = document.getElementById('toastContainer');
        if (!existingToastContainer && toastContainer) {
            document.body.appendChild(toastContainer.cloneNode(true));
        }

        // Tạo cam-area ảo để script virtual-fence hoạt động
        const hiddenCamArea = document.createElement('div');
        hiddenCamArea.className = 'cam-area d-none';
        hiddenCamArea.innerHTML = `
                    <div class="cam-link" style="background-image: url('assets/img/media/caongocuy.jpg'); background-size: cover; background-position: center;"></div>
                    <div class="bg-secondary bg-opacity-50"></div>
                    <div class="position-relative z-3">
                        <h1 class="mb-2 text-white text-opacity-75 display-4">Demo Camera</h1>
                    </div>
                `;
        container.appendChild(hiddenCamArea);

        // Load script virtual-fence.js
        await loadVirtualFenceScript();

        // Hide loading
        hideLoading();

        // Hiển thị modal
        setTimeout(() => {
            const modal = container.querySelector('#cameraModal');
            if (modal) {
                const bsModal = new bootstrap.Modal(modal, {
                    backdrop: 'static',
                    keyboard: false
                });
                bsModal.show();

                // Thêm event listener khi modal đóng để cleanup
                modal.addEventListener('hidden.bs.modal', () => {
                    cleanupVirtualFenceModal();
                });
            }
        }, 100);
    } catch (error) {
        console.error('Lỗi khi mở Virtual Fence Modal:', error);
        hideLoading();
        alert('Không thể mở modal hàng rào ảo. Vui lòng thử lại.');
    }
}

// Load virtual-fence.js script dynamically
function loadVirtualFenceScript() {
    return new Promise((resolve, reject) => {
        // Xóa script cũ nếu có
        const existingScript = document.querySelector('script[src*="virtual-fence.js"]');
        if (existingScript) {
            existingScript.remove();
        }

        const script = document.createElement('script');
        script.src = 'assets/js/virtual-fence.js?' + Date.now(); // Cache busting
        script.onload = () => {
            console.log('Virtual fence script loaded successfully');
            resolve();
        };
        script.onerror = (error) => {
            console.error('Failed to load virtual fence script:', error);
            reject(error);
        };
        document.head.appendChild(script);
    });
}

// Cleanup function khi modal đóng
function cleanupVirtualFenceModal() {
    const container = document.getElementById('virtualFenceModalContainer');
    if (container) {
        container.innerHTML = '';
    }

    // Xóa script virtual-fence để tránh conflict
    const script = document.querySelector('script[src*="virtual-fence.js"]');
    if (script) {
        script.remove();
    }

    // Cleanup toast container nếu cần
    const toastContainer = document.getElementById('toastContainer');
    if (toastContainer) {
        const toasts = toastContainer.querySelectorAll('.toast');
        toasts.forEach((toast) => {
            const instance = bootstrap.Toast.getInstance(toast);
            if (instance) {
                instance.hide();
            }
        });
    }
}

// Loading functions
function showLoading(message = 'Đang tải...') {
    hideLoading(); // Remove existing loading

    const loading = document.createElement('div');
    loading.id = 'loadingOverlay';
    loading.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.6);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 9999;
                backdrop-filter: blur(2px);
            `;
    loading.innerHTML = `
                <div style="background: white; padding: 30px; border-radius: 12px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.3);">
                    <div class="spinner-border text-primary mb-3" role="status" style="width: 3rem; height: 3rem;">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <div style="font-size: 16px; color: #333;">${message}</div>
                </div>
            `;
    document.body.appendChild(loading);
}

function hideLoading() {
    const loading = document.getElementById('loadingOverlay');
    if (loading) {
        loading.style.opacity = '0';
        setTimeout(() => {
            if (loading.parentNode) {
                loading.parentNode.removeChild(loading);
            }
        }, 300);
    }
}

// Make function globally available
window.openVirtualFenceModal = openVirtualFenceModal;

// Patrol Route Modal với dữ liệu real-time
async function openPatrolRouteModal() {
    try {
        // Show loading
        showLoading('Đang tải cấu hình lộ trình tuần tra...');

        // Fetch trang cấu hình lộ trình tuần tra để lấy modal và dữ liệu
        const response = await fetch('./security-patrol-route.html');
        if (!response.ok) {
            throw new Error('Không thể tải trang cấu hình lộ trình tuần tra');
        }

        const html = await response.text();

        // Parse HTML để trích xuất modal và components
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        // Trích xuất các modal cần thiết
        const patrolRouteModal = doc.getElementById('patrolRouteModal');
        const regionConfigModal = doc.getElementById('regionConfigModal');
        const toastContainer = doc.getElementById('patrolToastContainer');

        if (!patrolRouteModal) {
            throw new Error('Không tìm thấy modal cấu hình lộ trình tuần tra');
        }

        // Clear container và thêm modal
        const container = document.getElementById('patrolRouteModalContainer');
        container.innerHTML = '';
        const clonedPatrolRouteModal = patrolRouteModal.cloneNode(true);
        container.appendChild(clonedPatrolRouteModal);
        if (regionConfigModal) {
            const clonedRegionModal = regionConfigModal.cloneNode(true);
            container.appendChild(clonedRegionModal);
        }
        let existingToastContainer = document.getElementById('patrolToastContainer');
        if (!existingToastContainer && toastContainer) {
            document.body.appendChild(toastContainer.cloneNode(true));
        }

        // Tạo cam-area ảo nếu cần cho script hoạt động
        const hiddenCamArea = document.createElement('div');
        hiddenCamArea.className = 'cam-area d-none';
        hiddenCamArea.innerHTML = `
            <div class="cam-link" style="background-image: url('assets/img/media/caongocuy.jpg'); background-size: cover; background-position: center;"></div>
            <div class="bg-secondary bg-opacity-50"></div>
            <div class="position-relative z-3">
                <h1 class="mb-2 text-white text-opacity-75 display-4">Demo Patrol Route</h1>
            </div>
        `;
        container.appendChild(hiddenCamArea);

        // Load script security-patrol-route.js nếu cần
        await loadPatrolRouteScript();

        // Hide loading
        hideLoading();

        // Hiển thị modal
        setTimeout(() => {
            const modal = container.querySelector('#patrolRouteModal');
            if (modal) {
                const bsModal = new bootstrap.Modal(modal, {
                    backdrop: 'static',
                    keyboard: false
                });
                bsModal.show();

                // Thêm event listener khi modal đóng để cleanup
                modal.addEventListener('hidden.bs.modal', () => {
                    cleanupPatrolRouteModal();
                });
            }
        }, 100);
    } catch (error) {
        console.error('Lỗi khi mở modal cấu hình lộ trình tuần tra:', error);
        hideLoading();
        alert('Không thể mở modal cấu hình lộ trình tuần tra. Vui lòng thử lại.');
    }
}

// Tạo modal HTML cho cấu hình lộ trình tuần tra
function createPatrolRouteModal() {
    const modalElement = document.createElement('div');
    modalElement.innerHTML = `
                <!-- BEGIN Camera Configuration Modal -->
                <div class="modal fade no-modal-custom-anim" id="cameraModal" tabindex="-1" aria-labelledby="cameraModalLabel" aria-hidden="true" data-bs-backdrop="static">
                    <div class="modal-dialog custom-modal modal-dialog-centered modal-dialog-scrollable">
                        <div class="modal-content">
                            <div class="modal-header" style="background-color: rgb(231.3, 236.5, 242.3);">
                                <h5 class="modal-title fs-3 text-primary fw-bold" id="cameraModalLabel">Cấu hình hàng rào ảo</h5>
                                <button type="button" class="btn-close me-1" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div class="modal-body p-0 h-100">
                                <div class="row g-0 h-100">
                                    <div class="col-md-9 h-100">
                                        <div class="position-relative h-100 p-3">
                                            <canvas id="cameraCanvas" class="border bg-dark w-100 h-100"></canvas>
                                            <div class="position-absolute top-0 start-0 m-3">
                                                <small class="badge bg-primary">Chọn 5 điểm để tạo vùng</small>
                                            </div>
                                            <div class="position-absolute bottom-0 end-0 m-3 d-none" id="pointCounter">
                                                <small class="badge bg-warning text-dark">Đã chọn: <span id="pointCount">0</span>/5 điểm</small>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3 h-100">
                                        <div class="h-100 d-flex flex-column p-3" id="regionsPanel">
                                            <h6 class="c-title text-uppercase text-primary fw-bold mb-2">Danh sách vùng</h6>
                                            <div id="regionsList" class="overflow-y-auto flex-grow-1">
                                                <p class="text-muted small mb-0 ">Chưa có vùng nào được tạo</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="">
                                <hr class="m-3 mt-0">
                                <div class="modal-footer p-0 border-0">
                                    <!-- <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Đóng lại</button> -->
                                    <button type="button" class="btn btn-success text-white px-4 m-3 mt-0" id="saveAllRegions">Lưu</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- END Camera Configuration Modal -->

                <!-- BEGIN Region Configuration Modal -->
                <div class="modal no-modal-custom-anim fade" id="regionConfigModal" tabindex="-1" aria-labelledby="regionConfigModalLabel" aria-hidden="true" data-bs-backdrop="true">
                    <div class="modal-dialog modal-sm modal-dialog-centered modal-dialog-scrollable">
                        <div class="modal-content border border-primary" style="min-height: 273px">
                            <div class="modal-header">
                                <h6 class="modal-title" id="regionConfigModalLabel">Cấu hình vùng</h6>
                                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div class="modal-body modal-scroll" style="max-height: calc(100vh - 200px)">
                                <div class="mb-2">
                                    <label for="regionName" class="form-label">Tên</label>
                                    <input type="text" id="regionName" class="form-control" placeholder="Nhập tên vùng">
                                </div>
                                <div class="mb-2">
                                    <label for="regionColor" class="form-label">Màu</label>
                                    <div class="d-flex gap-2">
                                        <input type="text" class="form-control" value="#dc3545" readonly>
                                        <input type="color" id="regionColor" class="form-control form-control-color" value="#dc3545">
                                    </div>
                                </div>
                                <div class="mb-2">
                                    <label for="regionTime" class="form-label">Thời gian</label>
                                    <div class="input-group">
                                        <input type="time" id="regionTimeFrom" class="form-control" value="00:00">
                                        <span class="input-group-text p-2">-</span>
                                        <input type="time" id="regionTimeTo" class="form-control" value="23:59">
                                    </div>
                                </div>
                            </div>
                            <div class="modal-footer d-flex justify-content-between">
                                <button type="button" class="btn btn-secondary" id="discardRegion">Bỏ qua</button>
                                <button type="button" class="btn btn-primary" id="saveRegion">Lưu</button>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- END Region Configuration Modal -->

                <!-- Toast Container for Patrol Route -->
                <div class="toast-container position-fixed top-0 end-0 p-3" id="patrolToastContainer" style="z-index: 1055">
                    <div id="patrolToastMessage" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
                        <div class="toast-header d-flex align-items-center">
                            <i id="patrolToastIcon" class="fa me-2"></i>
                            <strong class="me-auto" id="patrolToastTitle">Thông báo</strong>
                            <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
                        </div>
                        <div class="toast-body" id="patrolToastBody">
                            Nội dung thông báo
                        </div>
                    </div>
                </div>
            `;
    return modalElement;
}

// Khởi tạo events cho patrol route modal
function initPatrolRouteModalEvents() {
    const canvas = document.getElementById('patrolCanvas');
    const ctx = canvas.getContext('2d');
    let patrolPoints = [];
    let currentPointIndex = 0;

    // Set canvas size
    const resizeCanvas = () => {
        const container = canvas.parentElement;
        canvas.width = container.clientWidth - 24; // padding
        canvas.height = container.clientHeight - 24;
        drawPatrolRoute();
    };

    // Vẽ background và patrol points
    const drawPatrolRoute = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Vẽ background camera view (giả lập)
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Vẽ grid lines để giả lập camera view
        ctx.strokeStyle = '#34495e';
        ctx.lineWidth = 1;
        const gridSize = 50;
        for (let x = 0; x <= canvas.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y <= canvas.height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }

        // Vẽ đường nối giữa các điểm tuần tra
        if (patrolPoints.length > 1) {
            ctx.strokeStyle = '#3498db';
            ctx.lineWidth = 3;
            ctx.setLineDash([10, 5]);
            ctx.beginPath();
            ctx.moveTo(patrolPoints[0].x, patrolPoints[0].y);
            for (let i = 1; i < patrolPoints.length; i++) {
                ctx.lineTo(patrolPoints[i].x, patrolPoints[i].y);
            }
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Vẽ các điểm tuần tra
        patrolPoints.forEach((point, index) => {
            // Vẽ vòng tròn nền
            ctx.fillStyle = point.color || '#007bff';
            ctx.beginPath();
            ctx.arc(point.x, point.y, 15, 0, 2 * Math.PI);
            ctx.fill();

            // Vẽ border
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Vẽ số thứ tự
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText((index + 1).toString(), point.x, point.y);

            // Vẽ tên điểm
            if (point.name) {
                ctx.fillStyle = '#fff';
                ctx.font = '12px Arial';
                ctx.fillText(point.name, point.x, point.y + 30);
            }
        });
    };

    // Event listeners
    canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Thêm điểm tuần tra mới
        const pointData = {
            x: x,
            y: y,
            name: `Điểm ${patrolPoints.length + 1}`,
            type: 'checkpoint',
            color: '#007bff',
            note: ''
        };

        currentPointIndex = patrolPoints.length;
        patrolPoints.push(pointData);

        // Hiển thị modal cấu hình điểm
        showPatrolPointConfigModal(pointData);
        updatePatrolPointsList();
        drawPatrolRoute();
    });

    // Clear all points
    document.getElementById('clearPatrolRoute').addEventListener('click', () => {
        if (confirm('Bạn có chắc chắn muốn xóa tất cả điểm tuần tra?')) {
            patrolPoints = [];
            updatePatrolPointsList();
            drawPatrolRoute();
        }
    });

    // Save patrol route
    document.getElementById('savePatrolRoute').addEventListener('click', () => {
        if (patrolPoints.length === 0) {
            showPatrolToast('Vui lòng thêm ít nhất 1 điểm tuần tra', 'warning');
            return;
        }

        const shift = document.getElementById('patrolShift').value;
        const duration = document.getElementById('patrolDuration').value;

        const routeData = {
            shift: shift,
            duration: duration,
            points: patrolPoints
        };

        console.log('Lưu lộ trình tuần tra:', routeData);
        showPatrolToast('Lộ trình tuần tra đã được lưu thành công!', 'success');

        // Đóng modal sau khi lưu
        setTimeout(() => {
            const modal = bootstrap.Modal.getInstance(document.getElementById('patrolRouteModal'));
            modal.hide();
        }, 1500);
    });

    // Update patrol points list in sidebar
    const updatePatrolPointsList = () => {
        const list = document.getElementById('patrolPointsList');
        const counter = document.getElementById('patrolPointCounter');
        const pointCount = document.getElementById('patrolPointCount');

        if (patrolPoints.length === 0) {
            list.innerHTML = '<p class="text-muted small mb-0">Chưa có điểm tuần tra nào được tạo</p>';
            counter.classList.add('d-none');
        } else {
            counter.classList.remove('d-none');
            pointCount.textContent = patrolPoints.length;

            list.innerHTML = patrolPoints
                .map(
                    (point, index) => `
                        <div class="mb-2 p-2 border rounded">
                            <div class="d-flex justify-content-between align-items-center">
                                <div class="flex-grow-1">
                                    <strong class="small">${index + 1}. ${point.name}</strong>
                                    <div class="small text-muted">${getPatrolPointTypeText(point.type)}</div>
                                </div>
                                <button class="btn btn-sm btn-outline-danger" onclick="removePatrolPoint(${index})">
                                    <i class="fa fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    `
                )
                .join('');
        }
    };

    // Remove patrol point function
    window.removePatrolPoint = (index) => {
        if (confirm('Bạn có chắc chắn muốn xóa điểm tuần tra này?')) {
            patrolPoints.splice(index, 1);
            updatePatrolPointsList();
            drawPatrolRoute();
        }
    };

    // Show patrol point config modal
    const showPatrolPointConfigModal = (pointData) => {
        const modal = document.getElementById('patrolPointConfigModal');
        const nameInput = document.getElementById('patrolPointName');
        const typeSelect = document.getElementById('patrolPointType');
        const colorInput = document.getElementById('patrolPointColor');
        const noteTextarea = document.getElementById('patrolPointNote');

        // Set current values
        nameInput.value = pointData.name;
        typeSelect.value = pointData.type;
        colorInput.value = pointData.color;
        noteTextarea.value = pointData.note;

        // Update color display
        colorInput.previousElementSibling.value = pointData.color;

        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();

        // Save point config
        document.getElementById('savePatrolPoint').onclick = () => {
            pointData.name = nameInput.value || `Điểm ${currentPointIndex + 1}`;
            pointData.type = typeSelect.value;
            pointData.color = colorInput.value;
            pointData.note = noteTextarea.value;

            // Update color display
            colorInput.previousElementSibling.value = pointData.color;

            updatePatrolPointsList();
            drawPatrolRoute();
            bsModal.hide();
        };

        // Discard point config
        document.getElementById('discardPatrolPoint').onclick = () => {
            if (currentPointIndex === patrolPoints.length - 1) {
                patrolPoints.pop(); // Remove the last added point
                updatePatrolPointsList();
                drawPatrolRoute();
            }
            bsModal.hide();
        };

        // Color picker change event
        colorInput.addEventListener('input', (e) => {
            colorInput.previousElementSibling.value = e.target.value;
        });
    };

    // Get patrol point type text
    const getPatrolPointTypeText = (type) => {
        const types = {
            checkpoint: 'Điểm kiểm tra',
            security: 'Điểm bảo vệ',
            patrol: 'Điểm tuần tra',
            rest: 'Điểm nghỉ'
        };
        return types[type] || 'Điểm kiểm tra';
    };

    // Initialize canvas
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
}

// Show patrol toast notification
function showPatrolToast(message, type = 'info') {
    const toastContainer = document.getElementById('patrolToastContainer');
    const toast = document.getElementById('patrolToastMessage');
    const icon = document.getElementById('patrolToastIcon');
    const title = document.getElementById('patrolToastTitle');
    const body = document.getElementById('patrolToastBody');

    // Set icon and title based on type
    const config = {
        success: { icon: 'fa-check-circle text-success', title: 'Thành công' },
        warning: { icon: 'fa-exclamation-triangle text-warning', title: 'Cảnh báo' },
        error: { icon: 'fa-times-circle text-danger', title: 'Lỗi' },
        info: { icon: 'fa-info-circle text-info', title: 'Thông báo' }
    };

    const typeConfig = config[type] || config.info;
    icon.className = `fa ${typeConfig.icon} me-2`;
    title.textContent = typeConfig.title;
    body.textContent = message;

    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
}

// Cleanup function khi modal đóng
function cleanupPatrolRouteModal() {
    const container = document.getElementById('patrolRouteModalContainer');
    if (container) {
        container.innerHTML = '';
    }

    // Cleanup toast container nếu cần
    const toastContainer = document.getElementById('patrolToastContainer');
    if (toastContainer) {
        const toasts = toastContainer.querySelectorAll('.toast');
        toasts.forEach((toast) => {
            const instance = bootstrap.Toast.getInstance(toast);
            if (instance) {
                instance.hide();
            }
        });
    }
}

// Make function globally available
window.openPatrolRouteModal = openPatrolRouteModal;
