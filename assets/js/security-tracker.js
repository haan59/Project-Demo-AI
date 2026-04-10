//Select Cam-Area
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('cameraCanvas');
    const ctx = canvas.getContext('2d');
    let canvasWidth, canvasHeight, scale;

    // Function to resize canvas with high quality
    function resizeCanvas() {
        const canvasContainer = canvas.parentElement;
        const containerRect = canvasContainer.getBoundingClientRect();

        // Ensure minimum dimensions to prevent negative values
        const minWidth = 640;
        const minHeight = 400;

        // Set dynamic dimensions based on actual container size (sử dụng toàn bộ không gian)
        canvasWidth = Math.max(containerRect.width, minWidth); // Sử dụng toàn bộ chiều rộng container
        canvasHeight = Math.max(containerRect.height, minHeight); // Sử dụng toàn bộ chiều cao container

        // If container is too small, use default values
        if (containerRect.width <= 0 || containerRect.height <= 0) {
            canvasWidth = minWidth;
            canvasHeight = minHeight;
        }

        // Ensure consistent aspect ratio with cam-area
        // Get cam-area aspect ratio to match
        const camArea = document.querySelector('.cam-area');
        if (camArea) {
            const camAreaRect = camArea.getBoundingClientRect();
            const camAreaAspect = camAreaRect.width / camAreaRect.height;
            const currentAspect = canvasWidth / canvasHeight;

            // Adjust canvas dimensions to match cam-area aspect ratio for consistent contain behavior
            if (Math.abs(camAreaAspect - currentAspect) > 0.1) {
                // If significantly different
                if (camAreaAspect > currentAspect) {
                    // Cam-area is wider - adjust canvas width
                    canvasWidth = canvasHeight * camAreaAspect;
                } else {
                    // Cam-area is taller - adjust canvas height
                    canvasHeight = canvasWidth / camAreaAspect;
                }
            }
        }

        // Set CSS size to fill container
        canvas.style.width = '100%';
        canvas.style.height = '100%';

        // Set actual canvas size for crisp rendering
        scale = window.devicePixelRatio || 1;
        canvas.width = canvasWidth * scale;
        canvas.height = canvasHeight * scale;

        // Scale the context to ensure correct drawing operations
        ctx.scale(scale, scale);

        // Enable image smoothing for better quality
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Redraw everything after resize
        setTimeout(() => redraw(), 10);
    } // Initial canvas setup
    resizeCanvas();

    // Resize canvas when modal is shown
    document.getElementById('cameraModal').addEventListener('shown.bs.modal', () => {
        setTimeout(() => {
            resizeCanvas();
            captureCanvasBackground();
            // Ensure we always use original background image for consistent bounds
            if (originalBackgroundImage) {
                backgroundImage = originalBackgroundImage;
                redraw();
            }
            saveCurrentState(); // Lưu trạng thái ban đầu khi mở modal
        }, 150); // Tăng timeout để đảm bảo modal render xong
    });

    // Thêm event listener khi modal bắt đầu hiển thị
    document.getElementById('cameraModal').addEventListener('show.bs.modal', () => {
        setTimeout(() => {
            resizeCanvas();
        }, 50);
    });

    // Resize on window resize
    window.addEventListener('resize', resizeCanvas);

    // Capture image from cam-area
    function captureCanvasBackground() {
        const camArea = document.querySelector('.cam-area');

        if (camArea) {
            // Get computed styles of cam-area
            const styles = window.getComputedStyle(camArea);
            const camLink = camArea.querySelector('.cam-link');

            // Check if cam-link has background image
            if (camLink) {
                const linkStyles = window.getComputedStyle(camLink);
                const bgImage = linkStyles.backgroundImage;

                if (bgImage && bgImage !== 'none') {
                    // Extract URL from background-image
                    const imageUrl = bgImage.slice(4, -1).replace(/"/g, '');

                    // Create and load image
                    const img = new Image();
                    img.crossOrigin = 'anonymous';
                    img.onload = () => {
                        // Always prioritize original background image for drawing
                        if (originalBackgroundImage) {
                            // Use original image for drawing to maintain consistent bounds
                            backgroundImage = originalBackgroundImage;
                        } else {
                            // First time loading - save as both current and original
                            backgroundImage = img;
                            if (!imageUrl.startsWith('data:')) {
                                originalBackgroundImage = img;
                                originalImageUrl = imageUrl;
                            }
                        }
                        redraw();
                    };
                    img.onerror = () => {
                        backgroundImage = null;
                        redraw();
                    };
                    img.src = imageUrl;
                    return;
                }
            }
        }

        // No background image found
        backgroundImage = null;
        redraw();
    }

    // Initialize canvas background
    captureCanvasBackground();

    // Function to ensure we use original background when needed
    function useOriginalBackground() {
        if (originalBackgroundImage) {
            backgroundImage = originalBackgroundImage;
            redraw();
        }
    }

    let isDrawing = false;
    let isDragging = false;
    let dragPointIndex = -1;
    let currentPolygon = [];
    let savedRegions = [];
    let editingRegion = null;

    // Quản lý trạng thái thay đổi (dirty state)
    let originalRegions = []; // Lưu trữ trạng thái ban đầu
    let hasChanges = false; // Có thay đổi hay không

    // Quản lý toast stack
    let toastQueue = [];
    const MAX_TOASTS = 4;
    let toastIdCounter = 0;

    // Function to show toast messages with stack management
    function showToast(title, message, type = 'info', duration = 4000) {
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
                }, 400); // Tăng thời gian để animation hoàn thành
            }, 50);
        }, 50);

        // Tự động ẩn sau duration
        const currentToast = toastQueue.find((t) => t.id === toastId);
        if (currentToast) {
            currentToast.timeoutId = setTimeout(() => {
                // Kiểm tra lại xem toast có còn trong queue không trước khi ẩn
                const toastStillExists = toastQueue.find((t) => t.id === toastId);
                if (toastStillExists) {
                    hideToastById(toastId);
                } else {
                    // Fallback: Nếu toast không còn trong queue nhưng vẫn trong DOM, xóa luôn
                    const orphanElement = document.getElementById(toastId);
                    if (orphanElement && orphanElement.parentNode) {
                        orphanElement.parentNode.removeChild(orphanElement);
                    }
                }
            }, duration);
        }

        // Tạo Bootstrap toast instance
        const toast = new bootstrap.Toast(toastEl, {
            autohide: false,
            animation: false
        });
        toast.show();
    }

    // Tạo toast element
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
                // Xóa khỏi DOM
                if (toastEl.parentNode) {
                    toastEl.parentNode.removeChild(toastEl);
                }

                // Cập nhật lại vị trí các toast còn lại
                updateToastPositions();

                // Hide Bootstrap toast instance
                const toast = bootstrap.Toast.getInstance(toastEl);
                if (toast) {
                    toast.hide();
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
                // Nếu toast không còn trong queue, xóa khỏi DOM
                const existsInQueue = toastQueue.find((t) => t.id === toastId);
                if (!existsInQueue && element.parentNode) {
                    element.parentNode.removeChild(element);
                }
            });
        }
    }

    // Reset timeout cho tất cả toast để tránh bị đơ
    function resetAllToastTimeouts() {
        toastQueue.forEach((toast, index) => {
            // Clear timeout cũ
            if (toast.timeoutId) {
                clearTimeout(toast.timeoutId);
            }

            // Tạo timeout mới với thời gian phù hợp với vị trí
            // Toast ở vị trí cao hơn (index thấp) sẽ có timeout ngắn hơn
            const adjustedDuration = toast.duration + index * 1000; // Thêm 1s cho mỗi vị trí xuống dưới

            toast.timeoutId = setTimeout(() => {
                hideToastById(toast.id);
            }, adjustedDuration);
        });
    }

    // Function cũ hideToast - giờ sẽ hide toast hiện tại (toast đầu tiên)
    function hideToast() {
        if (toastQueue.length > 0) {
            hideToastById(toastQueue[0].id);
        }
    }

    // Functions quản lý dirty state
    function saveCurrentState() {
        originalRegions = JSON.parse(JSON.stringify(savedRegions));
        hasChanges = false;
    }

    function markAsChanged() {
        hasChanges = true;
    }

    function restoreOriginalState() {
        savedRegions = JSON.parse(JSON.stringify(originalRegions));
        hasChanges = false;
        updateRegionsList();

        // Đảm bảo cập nhật sau khi DOM được update
        setTimeout(() => {
            useOriginalBackground(); // Sử dụng ảnh gốc
            updateCamAreaBackground(); // Cập nhật cam-area về trạng thái ban đầu
        }, 10);
    }

    function hasUnsavedChanges() {
        return hasChanges || editingRegion !== null || currentPolygon.length > 0;
    }

    // Update regions list display
    function updateRegionsList() {
        const regionsList = document.getElementById('regionsList');

        if (savedRegions.length === 0) {
            regionsList.innerHTML = '<p class="text-muted small mb-0">Chưa có vùng nào được tạo</p>';
        } else {
            regionsList.innerHTML = savedRegions
                .map(
                    (region, index) => `
                        <div class="border rounded p-2 my-1" style="border-color: ${region.color} !important;">
                            <div class="d-flex justify-content-between align-items-start">
                                <div>
                                    <h6 class="mb-1" style="color: ${region.color};">${region.name}</h6>
                                    <small class="text-muted d-flex flex-1">Thời gian vắng mặt - Hiện tại (30')</small>
                                    <small class="text-muted d-flex flex-1">Thời gian đứng lâu - Hiện tại (5')</small>
                                </div>
                                <button type="button" class="btn btn-sm btn-outline-danger" onclick="deleteRegion(${index})">
                                    <i class="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    `
                )
                .join('');
        }
    }

    // Delete region function
    function deleteRegion(index) {
        if (confirm('Bạn có chắc chắn muốn xóa vùng này?')) {
            const regionName = savedRegions[index].name;
            savedRegions.splice(index, 1);

            markAsChanged(); // Đánh dấu có thay đổi
            updateRegionsList();

            // Đảm bảo sử dụng ảnh gốc và cập nhật
            setTimeout(() => {
                useOriginalBackground(); // Sử dụng ảnh gốc
                updateCamAreaBackground(); // Cập nhật cam-area ngay lập tức
            }, 10);

            // Show info message
            showToast('Đã xóa', `Vùng "${regionName}" đã được xóa tạm thời! Nhấn Lưu để xác nhận.`, 'warning');
        }
    }

    // Make deleteRegion available globally
    window.deleteRegion = deleteRegion;
    function getPointAtPosition(x, y, threshold = 8) {
        if (editingRegion) {
            for (let i = 0; i < editingRegion.points.length; i++) {
                const point = editingRegion.points[i];
                const distance = Math.sqrt((x - point.x) ** 2 + (y - point.y) ** 2);
                if (distance < threshold) {
                    return i;
                }
            }
        }
        return -1;
    }

    // Store background image to prevent flickering
    let backgroundImage = null;
    let originalBackgroundImage = null; // Lưu ảnh gốc ban đầu không có vùng
    let originalImageUrl = null; // Lưu URL ảnh gốc

    // Draw all elements
    function redraw() {
        // Use current canvas dimensions
        const logicalWidth = canvasWidth || 640;
        const logicalHeight = canvasHeight || Math.max(450, window.innerHeight * 0.5); // Dynamic fallback

        ctx.clearRect(0, 0, logicalWidth, logicalHeight);

        // Draw background if available
        if (backgroundImage) {
            // Use background-size: contain to maintain aspect ratio without cropping
            const imgAspect = backgroundImage.width / backgroundImage.height;
            const canvasAspect = logicalWidth / logicalHeight;

            let drawWidth,
                drawHeight,
                offsetX = 0,
                offsetY = 0;

            if (imgAspect > canvasAspect) {
                // Image is wider than canvas - fit width and add gray bars top/bottom
                drawWidth = logicalWidth;
                drawHeight = logicalWidth / imgAspect;
                offsetY = (logicalHeight - drawHeight) / 2;
            } else {
                // Image is taller than canvas - fit height and add gray bars left/right
                drawHeight = logicalHeight;
                drawWidth = logicalHeight * imgAspect;
                offsetX = (logicalWidth - drawWidth) / 2;
            }

            ctx.drawImage(backgroundImage, offsetX, offsetY, drawWidth, drawHeight);
        } else {
            // Fallback background
            ctx.fillStyle = '#6c757d';
            ctx.fillRect(0, 0, logicalWidth, logicalHeight);
        }

        // Draw saved regions
        savedRegions.forEach((region) => {
            drawPolygon(region.points, region.color, true, false);
        });

        // Draw editing region with draggable points
        if (editingRegion) {
            drawPolygon(editingRegion.points, editingRegion.color, true, false);
        }

        // Draw current polygon being drawn
        if (currentPolygon.length > 0) {
            drawPolygon(currentPolygon, '#ff0000', false, false);
        }
    }

    // Draw polygon
    function drawPolygon(points, color = '#ff0000', filled = false, showVertices = false) {
        if (points.length < 1) return;

        // Draw lines connecting points
        if (points.length > 1) {
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);

            for (let i = 1; i < points.length; i++) {
                ctx.lineTo(points[i].x, points[i].y);
            }

            if (filled && points.length >= 3) {
                ctx.closePath();
                ctx.fillStyle = color + '30'; // Semi-transparent
                ctx.fill();
            }

            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Draw vertices
        if (showVertices) {
            points.forEach((point, index) => {
                ctx.beginPath();
                ctx.arc(point.x, point.y, 6, 0, 2 * Math.PI);
                ctx.fillStyle = color;
                ctx.fill();
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Show point number
                ctx.fillStyle = '#ffffff';
                ctx.font = '10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText((index + 1).toString(), point.x, point.y + 3);
            });
        }
    }

    // Helper function to get correct mouse coordinates
    function getMouseCoords(e) {
        const rect = canvas.getBoundingClientRect();
        const currentScale = window.devicePixelRatio || 1;
        const x = (e.clientX - rect.left) * (canvasWidth / rect.width);
        const y = (e.clientY - rect.top) * (canvasHeight / rect.height);
        return { x, y };
    }

    // Helper function to check if coordinates are within image bounds
    function isWithinImageBounds(x, y) {
        // Always use original background image for consistent bounds checking
        const imageForBounds = originalBackgroundImage || backgroundImage;
        if (!imageForBounds) return true; // If no background, allow anywhere

        const logicalWidth = canvasWidth || 640;
        const logicalHeight = canvasHeight || Math.max(450, window.innerHeight * 0.5);

        // Calculate image bounds using original image dimensions
        const imgAspect = imageForBounds.width / imageForBounds.height;
        const canvasAspect = logicalWidth / logicalHeight;

        let drawWidth,
            drawHeight,
            offsetX = 0,
            offsetY = 0;

        if (imgAspect > canvasAspect) {
            // Image is wider than canvas - fit width and add gray bars top/bottom
            drawWidth = logicalWidth;
            drawHeight = logicalWidth / imgAspect;
            offsetY = (logicalHeight - drawHeight) / 2;
        } else {
            // Image is taller than canvas - fit height and add gray bars left/right
            drawHeight = logicalHeight;
            drawWidth = logicalHeight * imgAspect;
            offsetX = (logicalWidth - drawWidth) / 2;
        }

        // Check if coordinates are within the actual image bounds
        return x >= offsetX && x <= offsetX + drawWidth && y >= offsetY && y <= offsetY + drawHeight;
    }

    // Canvas click handler
    canvas.addEventListener('click', (e) => {
        const { x, y } = getMouseCoords(e);

        // Check if click is within image bounds
        if (!isWithinImageBounds(x, y)) {
            showToast('Vị trí không hợp lệ', 'Chỉ có thể vẽ vùng bên trong khung hình hiển thị!', 'warning', 2000);
            return;
        }

        // Check if clicking on a vertex for dragging
        if (editingRegion) {
            const pointIndex = getPointAtPosition(x, y);
            if (pointIndex !== -1) {
                return; // Will be handled by mousedown
            }
        }

        // If not editing and not creating, start new pentagon
        if (!editingRegion && currentPolygon.length < 5) {
            currentPolygon.push({ x, y });

            // Update point counter
            document.getElementById('pointCount').textContent = currentPolygon.length;
            document.getElementById('pointCounter').style.display = 'block';

            // Only redraw using the redraw function for consistency
            redraw();

            // Complete pentagon with 5 points
            if (currentPolygon.length === 5) {
                // Set as editing region
                editingRegion = {
                    points: [...currentPolygon],
                    color: '#ff0000'
                };

                currentPolygon = [];
                document.getElementById('pointCounter').style.display = 'none';
                redraw();

                // Show region configuration modal
                const regionModal = new bootstrap.Modal(document.getElementById('regionConfigModal'));
                regionModal.show();
            }
        }
    });

    // Canvas mouse down handler
    canvas.addEventListener('mousedown', (e) => {
        const { x, y } = getMouseCoords(e);

        // Check if clicking on a vertex for dragging
        if (editingRegion) {
            dragPointIndex = getPointAtPosition(x, y);
            if (dragPointIndex !== -1) {
                isDragging = true;
                return;
            }
        }
    });

    // Canvas mouse move handler
    canvas.addEventListener('mousemove', (e) => {
        const { x, y } = getMouseCoords(e);

        // Change cursor when hovering over vertices
        if (editingRegion && !isDragging) {
            const pointIndex = getPointAtPosition(x, y);
            canvas.style.cursor = pointIndex !== -1 ? 'move' : 'default';
        }

        // Show tooltip for regions in modal
        if (!isDragging && !editingRegion && currentPolygon.length === 0) {
            const coords = { x, y };
            const region = findRegionAtPoint(coords);

            if (region && region.name) {
                // Show tooltip for the region under cursor
                updateModalTooltip(canvas, region.name, e.clientX, e.clientY);
            } else {
                // Remove tooltip
                removeModalTooltip();
            }
        }

        // Drag vertex - constrain to image bounds
        if (isDragging && dragPointIndex !== -1 && editingRegion) {
            // Check if new position is within image bounds
            if (isWithinImageBounds(x, y)) {
                editingRegion.points[dragPointIndex] = { x, y };
                redraw();
            } else {
                // Show warning if trying to drag outside bounds
                showToast('Vị trí không hợp lệ', 'Không thể kéo điểm ra ngoài ảnh!', 'warning', 1500);
            }
            return;
        }
    });

    // Canvas mouse up handler
    canvas.addEventListener('mouseup', (e) => {
        if (isDragging) {
            isDragging = false;
            dragPointIndex = -1;
            return;
        }
    });

    // Canvas mouse leave handler - cleanup modal tooltip
    canvas.addEventListener('mouseleave', (e) => {
        removeModalTooltip();
    });

    // Double click to finish editing
    canvas.addEventListener('dblclick', (e) => {
        if (editingRegion) {
            // Show region configuration modal
            const regionModal = new bootstrap.Modal(document.getElementById('regionConfigModal'));
            regionModal.show();
        }
    });

    // Save region
    document.getElementById('saveRegion').addEventListener('click', () => {
        if (editingRegion) {
            const name = document.getElementById('regionName').value || `Vùng ${savedRegions.length + 1}`;
            const color = document.getElementById('regionColor').value;
            const timeFrom = document.getElementById('regionTimeFrom').value || '00:00';
            const timeTo = document.getElementById('regionTimeTo').value || '23:59';
            const timeRange = `${timeFrom} - ${timeTo}`;

            editingRegion.name = name;
            editingRegion.color = color;
            editingRegion.timeRange = timeRange;

            savedRegions.push({ ...editingRegion });
            editingRegion = null;
            markAsChanged(); // Đánh dấu có thay đổi
            updateRegionsList();

            // Đảm bảo redraw chạy sau khi DOM được cập nhật
            setTimeout(() => {
                useOriginalBackground(); // Sử dụng ảnh gốc
                updateCamAreaBackground(); // Cập nhật cam-area ngay lập tức
            }, 10);

            // Show success message
            showToast('Đã thêm vùng', `Vùng "${name}" đã được thêm tạm thời! Nhấn Lưu để xác nhận.`, 'success');

            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('regionConfigModal')).hide();

            // Reset form
            document.getElementById('regionName').value = '';
            document.getElementById('regionColor').value = '#dc3545';
            document.getElementById('regionTimeFrom').value = '00:00';
            document.getElementById('regionTimeTo').value = '23:59';
        }
    });

    // Discard region
    document.getElementById('discardRegion').addEventListener('click', () => {
        editingRegion = null;
        currentPolygon = [];
        document.getElementById('pointCounter').style.display = 'none';
        document.getElementById('pointCount').textContent = '0';
        redraw();

        // Close modal
        bootstrap.Modal.getInstance(document.getElementById('regionConfigModal')).hide();

        // Reset form
        document.getElementById('regionName').value = '';
        document.getElementById('regionColor').value = '#dc3545';
        document.getElementById('regionTimeFrom').value = '00:00';
        document.getElementById('regionTimeTo').value = '23:59';
    });
    // Handle modal close events to clear editing state
    document.getElementById('regionConfigModal').addEventListener('hidden.bs.modal', () => {
        // Cleanup modal tooltip when region config modal is closed
        removeModalTooltip();

        if (editingRegion) {
            // Clear editing state if modal is closed without saving
            editingRegion = null;
            currentPolygon = [];
            document.getElementById('pointCounter').style.display = 'none';
            document.getElementById('pointCount').textContent = '0';
            redraw();

            // Show warning message
            showToast('Hủy bỏ', 'Đã hủy bỏ việc tạo vùng mới.', 'warning');

            // Reset form
            document.getElementById('regionName').value = '';
            document.getElementById('regionColor').value = '#dc3545';
            document.getElementById('regionTimeFrom').value = '00:00';
            document.getElementById('regionTimeTo').value = '23:59';
        }
    });

    // Handle main camera modal close events
    document.getElementById('cameraModal').addEventListener('hide.bs.modal', (e) => {
        // Cleanup modal tooltip when modal is closing
        removeModalTooltip();

        if (hasUnsavedChanges()) {
            if (!confirm('Bạn có thay đổi chưa lưu. Bạn có muốn hủy bỏ tất cả thay đổi không?')) {
                e.preventDefault(); // Ngăn đóng modal
                return;
            }
            // User confirmed to discard changes
            restoreOriginalState();
            showToast('Đã hủy', 'Đã hủy bỏ tất cả thay đổi chưa lưu.', 'warning');
        }

        // Clear any incomplete drawing state
        editingRegion = null;
        currentPolygon = [];
        document.getElementById('pointCounter').style.display = 'none';
        document.getElementById('pointCount').textContent = '0';
        redraw();
    });

    // Handle when modal is fully hidden
    document.getElementById('cameraModal').addEventListener('hidden.bs.modal', () => {
        // Cleanup modal tooltip when modal is closed
        removeModalTooltip();

        // Không tự động cập nhật cam-area ở đây nữa
        // Chỉ cập nhật khi user bấm Lưu
    }); // Save all regions and apply to main cam-area
    document.getElementById('saveAllRegions').addEventListener('click', () => {
        // Clear any incomplete drawing state first
        editingRegion = null;
        currentPolygon = [];
        document.getElementById('pointCounter').style.display = 'none';
        document.getElementById('pointCount').textContent = '0';

        // Cập nhật cam-area chỉ khi bấm Lưu
        updateCamAreaBackground();

        // Lưu trạng thái mới làm original state
        saveCurrentState();

        // Show appropriate message
        if (savedRegions.length === 0) {
            showToast('Thành công', 'Đã xóa hết cấu hình vùng!', 'success');
        } else {
            showToast('Thành công', `Đã lưu cấu hình ${savedRegions.length} vùng thành công!`, 'success');
        }

        // Close the modal
        bootstrap.Modal.getInstance(document.getElementById('cameraModal')).hide();
    });

    // Helper function to manage custom tooltip with mouse following
    function updateTooltip(element, title, mouseX, mouseY) {
        // Clean up any existing custom tooltip first
        const existingTooltip = document.querySelector('.custom-region-tooltip');
        if (existingTooltip) {
            existingTooltip.remove();
        }

        if (title) {
            // Create custom tooltip element
            const tooltipElement = document.createElement('div');
            tooltipElement.className = 'custom-region-tooltip';
            tooltipElement.textContent = title;

            // Style the custom tooltip (optimized for performance)
            Object.assign(tooltipElement.style, {
                position: 'fixed',
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                color: 'white',
                padding: '6px 12px',
                borderRadius: '4px',
                fontSize: '14px',
                fontWeight: '500',
                zIndex: '9999',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                transition: 'opacity 0.15s ease',
                opacity: '0',
                willChange: 'transform, opacity' // Optimize for animations
            });

            // Position tooltip near mouse cursor
            if (mouseX !== undefined && mouseY !== undefined) {
                tooltipElement.style.left = `${mouseX + 15}px`;
                tooltipElement.style.top = `${mouseY - 35}px`;
            }

            // Add to body
            document.body.appendChild(tooltipElement);

            // Immediate fade in (no setTimeout delay)
            requestAnimationFrame(() => {
                tooltipElement.style.opacity = '1';
            });

            // Optimize screen boundary check with requestAnimationFrame
            requestAnimationFrame(() => {
                const rect = tooltipElement.getBoundingClientRect();
                const viewportWidth = window.innerWidth;
                const viewportHeight = window.innerHeight;

                // Batch style updates for better performance
                const updates = {};

                if (rect.right > viewportWidth) {
                    updates.left = `${mouseX - rect.width - 15}px`;
                }
                if (rect.left < 0) {
                    updates.left = '10px';
                }
                if (rect.top < 0) {
                    updates.top = `${mouseY + 15}px`;
                }
                if (rect.bottom > viewportHeight) {
                    updates.top = `${viewportHeight - rect.height - 10}px`;
                }

                // Apply all updates at once
                Object.assign(tooltipElement.style, updates);
            });
        }
    }

    // Helper functions for modal tooltip
    let currentModalTooltipName = null;

    function updateModalTooltip(canvas, title, mouseX, mouseY) {
        // Only update if different region or no tooltip exists
        if (currentModalTooltipName === title) {
            // Update position for same region
            const existingTooltip = document.querySelector('.custom-modal-tooltip');
            if (existingTooltip) {
                existingTooltip.style.left = `${mouseX + 15}px`;
                existingTooltip.style.top = `${mouseY - 35}px`;

                // Re-adjust position if off screen
                const rect = existingTooltip.getBoundingClientRect();
                const viewportWidth = window.innerWidth;
                const viewportHeight = window.innerHeight;

                if (rect.right > viewportWidth) {
                    existingTooltip.style.left = `${mouseX - rect.width - 15}px`;
                }
                if (rect.left < 0) {
                    existingTooltip.style.left = '10px';
                }
                if (rect.top < 0) {
                    existingTooltip.style.top = `${mouseY + 15}px`;
                }
                if (rect.bottom > viewportHeight) {
                    existingTooltip.style.top = `${viewportHeight - rect.height - 10}px`;
                }
            }
            return;
        }

        // Remove existing modal tooltip
        removeModalTooltip();

        if (title) {
            currentModalTooltipName = title;

            // Create custom modal tooltip element
            const tooltipElement = document.createElement('div');
            tooltipElement.className = 'custom-modal-tooltip';
            tooltipElement.textContent = title;

            // Style the custom tooltip (similar to main tooltip but different class)
            tooltipElement.style.position = 'fixed';
            tooltipElement.style.backgroundColor = 'rgba(13, 110, 253, 0.9)'; // Bootstrap primary color
            tooltipElement.style.color = 'white';
            tooltipElement.style.padding = '6px 12px';
            tooltipElement.style.borderRadius = '4px';
            tooltipElement.style.fontSize = '14px';
            tooltipElement.style.fontWeight = '500';
            tooltipElement.style.zIndex = '10000'; // Higher than modal
            tooltipElement.style.pointerEvents = 'none';
            tooltipElement.style.whiteSpace = 'nowrap';
            tooltipElement.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
            tooltipElement.style.transition = 'opacity 0.2s ease';
            tooltipElement.style.opacity = '0';

            // Position tooltip near mouse cursor
            if (mouseX !== undefined && mouseY !== undefined) {
                tooltipElement.style.left = `${mouseX + 15}px`;
                tooltipElement.style.top = `${mouseY - 35}px`;
            }
            // Add to body
            document.body.appendChild(tooltipElement);

            // Fade in animation
            setTimeout(() => {
                tooltipElement.style.opacity = '1';
            }, 50);

            // Adjust position if tooltip goes off screen
            setTimeout(() => {
                const rect = tooltipElement.getBoundingClientRect();
                const viewportWidth = window.innerWidth;
                const viewportHeight = window.innerHeight;

                // Adjust horizontal position if off screen
                if (rect.right > viewportWidth) {
                    tooltipElement.style.left = `${mouseX - rect.width - 15}px`;
                }
                if (rect.left < 0) {
                    tooltipElement.style.left = '10px';
                }

                // Adjust vertical position if off screen
                if (rect.top < 0) {
                    tooltipElement.style.top = `${mouseY + 15}px`;
                }
                if (rect.bottom > viewportHeight) {
                    tooltipElement.style.top = `${viewportHeight - rect.height - 10}px`;
                }
            }, 100);
        }
    }

    function removeModalTooltip() {
        const existingTooltip = document.querySelector('.custom-modal-tooltip');
        if (existingTooltip) {
            existingTooltip.style.opacity = '0';
            setTimeout(() => {
                if (existingTooltip.parentNode) {
                    existingTooltip.remove();
                }
            }, 200);
        }
        currentModalTooltipName = null;
    }

    // Helper function to check if point is inside polygon using ray casting algorithm
    function isPointInPolygon(point, polygon) {
        let inside = false;
        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
            if (polygon[i].y > point.y !== polygon[j].y > point.y && point.x < ((polygon[j].x - polygon[i].x) * (point.y - polygon[i].y)) / (polygon[j].y - polygon[i].y) + polygon[i].x) {
                inside = !inside;
            }
        }
        return inside;
    }

    // Function to convert mouse coordinates to canvas coordinates
    function getCamAreaCoords(e, camArea) {
        const rect = camArea.getBoundingClientRect();
        const camAreaWidth = rect.width;
        const camAreaHeight = rect.height;

        // Calculate relative position (0-1)
        const relativeX = (e.clientX - rect.left) / camAreaWidth;
        const relativeY = (e.clientY - rect.top) / camAreaHeight;

        // Convert to canvas coordinates
        const logicalWidth = canvasWidth || 640;
        const logicalHeight = canvasHeight || 450;

        const x = relativeX * logicalWidth;
        const y = relativeY * logicalHeight;

        return { x, y };
    }

    // Function to find which region contains the mouse point
    function findRegionAtPoint(point) {
        // Check regions in reverse order (last drawn on top)
        for (let i = savedRegions.length - 1; i >= 0; i--) {
            const region = savedRegions[i];
            if (region.points.length >= 3 && isPointInPolygon(point, region.points)) {
                return region;
            }
        }
        return null;
    }

    // Setup hover detection for regions
    function setupRegionHoverDetection(camArea) {
        if (!camArea) {
            camArea = document.querySelector('.cam-area');
            if (!camArea) return;
        }

        let currentTooltip = null;
        let hoverTimeout = null;

        function handleMouseMove(e) {
            // Only handle mousemove, don't prevent other events
            clearTimeout(hoverTimeout);

            // Use immediate execution for smooth tooltip following
            const coords = getCamAreaCoords(e, camArea);
            const region = findRegionAtPoint(coords);

            if (region) {
                // Show/update tooltip for this region near mouse position
                if (currentTooltip !== region.name) {
                    updateTooltip(camArea, region.name, e.clientX, e.clientY);
                    currentTooltip = region.name;
                } else {
                    // Update tooltip position immediately for same region
                    const existingTooltip = document.querySelector('.custom-region-tooltip');
                    if (existingTooltip) {
                        existingTooltip.style.left = `${e.clientX + 15}px`;
                        existingTooltip.style.top = `${e.clientY - 35}px`;

                        // Re-adjust position if off screen (optimized)
                        const rect = existingTooltip.getBoundingClientRect();
                        const viewportWidth = window.innerWidth;
                        const viewportHeight = window.innerHeight;

                        if (rect.right > viewportWidth) {
                            existingTooltip.style.left = `${e.clientX - rect.width - 15}px`;
                        }
                        if (rect.left < 0) {
                            existingTooltip.style.left = '10px';
                        }
                        if (rect.top < 0) {
                            existingTooltip.style.top = `${e.clientY + 15}px`;
                        }
                        if (rect.bottom > viewportHeight) {
                            existingTooltip.style.top = `${viewportHeight - rect.height - 10}px`;
                        }
                    }
                }
            } else {
                // Remove tooltip with small delay to prevent flickering
                if (currentTooltip) {
                    hoverTimeout = setTimeout(() => {
                        updateTooltip(camArea, null);
                        currentTooltip = null;
                    }, 50);
                }
            }
        }
        function handleMouseLeave(e) {
            clearTimeout(hoverTimeout);
            if (currentTooltip) {
                // Remove custom tooltip immediately
                const existingTooltip = document.querySelector('.custom-region-tooltip');
                if (existingTooltip) {
                    existingTooltip.style.opacity = '0';
                    setTimeout(() => {
                        if (existingTooltip.parentNode) {
                            existingTooltip.remove();
                        }
                    }, 200);
                }
                currentTooltip = null;
            }
        }

        // Use passive and capture: false to ensure no interference with click events
        camArea.addEventListener('mousemove', handleMouseMove, { passive: true, capture: false });
        camArea.addEventListener('mouseleave', handleMouseLeave, { passive: true, capture: false });

        // Store event handlers for cleanup
        camArea._regionHoverHandlers = {
            mousemove: handleMouseMove,
            mouseleave: handleMouseLeave
        };
    }

    // Remove hover detection for regions
    function removeRegionHoverDetection(camArea) {
        if (!camArea) {
            camArea = document.querySelector('.cam-area');
            if (!camArea) return;
        }

        if (camArea._regionHoverHandlers) {
            camArea.removeEventListener('mousemove', camArea._regionHoverHandlers.mousemove);
            camArea.removeEventListener('mouseleave', camArea._regionHoverHandlers.mouseleave);
            delete camArea._regionHoverHandlers;
        }

        // Remove any existing custom tooltip
        const existingTooltip = document.querySelector('.custom-region-tooltip');
        if (existingTooltip) {
            existingTooltip.remove();
        }

        // Remove any existing modal tooltip
        removeModalTooltip();

        // Clean up any Bootstrap tooltip elements (fallback)
        const tooltipElements = camArea.querySelectorAll('.region-tooltip-target');
        tooltipElements.forEach((tooltipElement) => {
            const existingTooltip = bootstrap.Tooltip && bootstrap.Tooltip.getInstance(tooltipElement);
            if (existingTooltip) {
                existingTooltip.hide();
                existingTooltip.dispose();
            }
            tooltipElement.remove();
        });
    }

    // Function to update cam-area background with canvas content
    function updateCamAreaBackground() {
        const camArea = document.querySelector('.cam-area');
        const camLink = camArea.querySelector('.cam-link');
        const overlay = camArea.querySelector('.bg-secondary.bg-opacity-50');
        const textContent = camArea.querySelector('.position-relative.z-3');
        const regionNameDisplay = document.getElementById('regionNameDisplay');

        if (savedRegions.length > 0) {
            // Có vùng được cấu hình - hiển thị ảnh có vùng
            // Get cam-area dimensions for better quality
            const camAreaRect = camArea.getBoundingClientRect();

            // Create a high-resolution canvas to capture the final image with regions
            const finalCanvas = document.createElement('canvas');
            const finalCtx = finalCanvas.getContext('2d');

            // Use current canvas dimensions or fallback
            const logicalWidth = canvasWidth || 640;
            const logicalHeight = canvasHeight || 450;
            const scale = 2; // 2x resolution for sharper image

            finalCanvas.width = logicalWidth * scale;
            finalCanvas.height = logicalHeight * scale;
            finalCtx.scale(scale, scale);

            // Enable image smoothing for better quality
            finalCtx.imageSmoothingEnabled = true;
            finalCtx.imageSmoothingQuality = 'high';

            // Clear the entire canvas first
            finalCtx.clearRect(0, 0, logicalWidth, logicalHeight);

            // Draw background with aspect ratio preservation
            // Sử dụng ảnh gốc nếu có, nếu không thì dùng backgroundImage hiện tại
            const imageToUse = originalBackgroundImage || backgroundImage;
            if (imageToUse) {
                // Maintain aspect ratio while filling canvas
                const imgAspect = imageToUse.width / imageToUse.height;
                const canvasAspect = logicalWidth / logicalHeight;

                let drawWidth,
                    drawHeight,
                    offsetX = 0,
                    offsetY = 0;

                if (imgAspect > canvasAspect) {
                    // Image is wider than canvas - fit width and add gray bars top/bottom (like contain)
                    drawWidth = logicalWidth;
                    drawHeight = logicalWidth / imgAspect;
                    offsetY = (logicalHeight - drawHeight) / 2;
                } else {
                    // Image is taller than canvas - fit height and add gray bars left/right (like contain)
                    drawHeight = logicalHeight;
                    drawWidth = logicalHeight * imgAspect;
                    offsetX = (logicalWidth - drawWidth) / 2;
                }

                finalCtx.drawImage(imageToUse, offsetX, offsetY, drawWidth, drawHeight);
            } else {
                finalCtx.fillStyle = '#6c757d';
                finalCtx.fillRect(0, 0, logicalWidth, logicalHeight);
            }

            // Draw all saved regions with scaled coordinates
            savedRegions.forEach((region) => {
                drawPolygonOnContext(finalCtx, region.points, region.color, true, false);
            });

            // Convert canvas to data URL with high quality
            const dataURL = finalCanvas.toDataURL('image/png', 1.0);
            camLink.style.backgroundImage = `url(${dataURL})`;
            camLink.style.backgroundSize = 'contain'; // Now safe to use contain since canvas matches cam-area aspect ratio
            camLink.style.backgroundPosition = 'center';
            camLink.style.backgroundRepeat = 'no-repeat';
            camLink.style.imageRendering = 'crisp-edges'; // Prevent blur on resize

            // Remove the overlay and text content
            if (overlay) overlay.style.display = 'none';
            if (textContent) textContent.style.display = 'none';

            // Show the "Sửa cấu hình" link
            if (regionNameDisplay) {
                regionNameDisplay.classList.remove('d-none');
            }

            // Add mouse hover detection for regions on cam-area
            setupRegionHoverDetection(camArea);

            // Ensure modal attributes are preserved
            camArea.setAttribute('data-bs-toggle', 'modal');
            camArea.setAttribute('data-bs-target', '#cameraModal');
            camArea.style.cursor = 'pointer';
        } else {
            // Không có vùng nào - trở về trạng thái ban đầu
            // Xóa background image của cam-link để không hiển thị vùng nào
            camLink.style.backgroundImage = '';
            camLink.style.backgroundSize = '';
            camLink.style.backgroundPosition = '';
            camLink.style.backgroundRepeat = '';
            camLink.style.imageRendering = '';

            // Hiển thị lại overlay và text content
            if (overlay) overlay.style.display = 'block';
            if (textContent) textContent.style.display = 'block';

            // Hide the "Sửa cấu hình" link
            if (regionNameDisplay) {
                regionNameDisplay.classList.add('d-none');
            }

            // Remove region hover detection
            removeRegionHoverDetection(camArea);
        }
    }

    // Helper function to draw polygon on a specific context
    function drawPolygonOnContext(ctx, points, color = '#ff0000', filled = false, showVertices = false) {
        if (points.length < 1) return;

        // Draw lines connecting points
        if (points.length > 1) {
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);

            for (let i = 1; i < points.length; i++) {
                ctx.lineTo(points[i].x, points[i].y);
            }

            if (filled && points.length >= 3) {
                ctx.closePath();
                ctx.fillStyle = color + '30'; // Semi-transparent
                ctx.fill();
            }

            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Draw vertices
        if (showVertices) {
            points.forEach((point, index) => {
                ctx.beginPath();
                ctx.arc(point.x, point.y, 6, 0, 2 * Math.PI);
                ctx.fillStyle = color;
                ctx.fill();
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Show point number
                ctx.fillStyle = '#ffffff';
                ctx.font = '10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText((index + 1).toString(), point.x, point.y + 3);
            });
        }
    }
    // Initialize canvas
    setTimeout(() => {
        updateRegionsList();
        redraw();
        // Initialize tooltips if Bootstrap is available
        if (window.bootstrap && bootstrap.Tooltip) {
            // Initialize existing tooltips
            const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
            tooltipTriggerList.map(function (tooltipTriggerEl) {
                return new bootstrap.Tooltip(tooltipTriggerEl);
            });
        }
    }, 100);

    // Thêm function để test toast stack
    function testToastStack() {
        showToast('Test 1', 'Đây là toast đầu tiên', 'info');

        setTimeout(() => {
            showToast('Test 2', 'Đây là toast thứ hai', 'success');
        }, 1000);

        setTimeout(() => {
            showToast('Test 3', 'Đây là toast thứ ba', 'warning');
        }, 2000);

        setTimeout(() => {
            showToast('Test 4', 'Đây là toast thứ tư', 'error');
        }, 3000);

        setTimeout(() => {
            showToast('Test 5', 'Đây là toast thứ năm - toast đầu sẽ bị đẩy ra', 'info');
        }, 4000);
    }

    // Make functions available globally
    window.testToastStack = testToastStack;
    window.hideAllToasts = hideAllToasts;
    window.cleanupOrphanToasts = cleanupOrphanToasts; // Thêm function cleanup
});
