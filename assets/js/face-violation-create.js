// Xử lý dropzone cho ảnh khuôn mặt
const imageFaceDropzone = document.getElementById('imageFaceDropzone');
const faceImagesContainer = imageFaceDropzone.parentElement.querySelector('.row.g-2');
const imageSlots = faceImagesContainer.querySelectorAll('.col-4.col-md-3');
let faceImages = [];

// Hàm thay thế ảnh vào slot cụ thể
function replaceImageInSlot(file, slotIndex) {
    const reader = new FileReader();
    reader.onload = function (e) {
        const slot = imageSlots[slotIndex];
        const mediaPlaceholder = slot.querySelector('.media-placeholder');

        // Tạo cấu trúc HTML đúng theo design system của media-placeholder
        mediaPlaceholder.innerHTML = `
                    <div class="bg"></div>
                    <img src="${e.target.result}" class="image object-fit-cover" alt="Uploaded face image">
                    <div class="media-inner d-flex justify-content-end align-items-start p-2">
                        <button class="btn btn-none btn-24 delete-btn" data-slot-index="${slotIndex}"><i class="fa-solid fa-lg fa-xmark text-danger"></i></button>
                    </div>
                `;

        // Store file reference in the slot element
        slot.dataset.fileIndex = faceImages.length;

        // Thêm event listener cho nút xóa với preventDefault để tránh event bubbling
        const deleteButton = mediaPlaceholder.querySelector('.delete-btn');
        deleteButton.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            // Khôi phục lại nội dung upload ban đầu
            mediaPlaceholder.innerHTML = `
                        <div class="upload-content text-center position-absolute translate-middle top-50 start-50 opacity-75">
                            <i class="fa-regular fa-file-image fa-2x text-muted mb-2"></i>
                            <p class="small text-muted mb-0">Chọn ảnh</p>
                        </div>
                        <div class="media-inner d-flex justify-content-end align-items-start position-absolute top-0 end-0 p-2 d-none">
                            <button class="btn btn-none btn-24"><i class="fa-solid fa-lg fa-xmark text-danger"></i></button>
                        </div>
                    `;

            // Xóa file khỏi mảng
            const fileIndex = parseInt(slot.dataset.fileIndex);
            if (fileIndex >= 0 && fileIndex < faceImages.length) {
                faceImages.splice(fileIndex, 1);
            }

            // Clear the file index
            delete slot.dataset.fileIndex;
        });

        faceImages.push(file);
    };
    reader.readAsDataURL(file);
}

// Tìm slot trống tiếp theo (cho dropzone chính)
function getNextEmptySlot() {
    for (let i = 0; i < imageSlots.length; i++) {
        const slot = imageSlots[i];
        const uploadContent = slot.querySelector('.upload-content');
        const hasImage = slot.querySelector('.image');

        // Slot trống nếu có upload-content và không có image
        if (uploadContent && !hasImage) {
            return i;
        }
    }
    return -1; // Không có slot trống
}

// Thêm event listener click cho từng slot
imageSlots.forEach((slot, index) => {
    const mediaPlaceholder = slot.querySelector('.media-placeholder');
    mediaPlaceholder.addEventListener('click', function (e) {
        // Nếu click vào nút xóa thì không làm gì
        if (e.target.closest('.delete-btn')) {
            return;
        }

        const uploadContent = slot.querySelector('.upload-content');
        const hasImage = slot.querySelector('.image');

        // Chỉ cho phép upload nếu slot đang trống (có uploadContent và không có image)
        if (uploadContent && !hasImage) {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.addEventListener('change', function () {
                const file = this.files[0];
                if (file && file.type.startsWith('image/')) {
                    if (file.size <= 2 * 1024 * 1024) {
                        // 2MB limit
                        replaceImageInSlot(file, index);
                    } else {
                        alert('Kích thước file quá lớn. Tối đa 2MB.');
                    }
                }
            });
            input.click();
        }
    });
});

// Xử lý click cho dropzone chính (thêm vào slot trống đầu tiên)
imageFaceDropzone.addEventListener('click', function () {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;

    input.addEventListener('change', function () {
        const files = Array.from(this.files);

        // Lọc và phân loại các file
        const validFiles = [];
        const invalidFiles = [];

        files.forEach((file) => {
            if (file && file.type.startsWith('image/')) {
                if (file.size <= 2 * 1024 * 1024) {
                    // 2MB limit
                    validFiles.push(file);
                } else {
                    invalidFiles.push(file.name);
                }
            }
        });

        // Hiển thị thông báo lỗi nếu có file không hợp lệ
        if (invalidFiles.length > 0) {
            alert(`Các file sau có kích thước quá lớn (tối đa 2MB):\n${invalidFiles.join('\n')}\n\nCác file hợp lệ khác sẽ được tải lên.`);
        }

        // Kiểm tra số lượng slot trống
        const emptySlots = [];
        for (let i = 0; i < imageSlots.length; i++) {
            const slot = imageSlots[i];
            const uploadContent = slot.querySelector('.upload-content');
            const hasImage = slot.querySelector('.image');
            if (uploadContent && !hasImage) {
                emptySlots.push(i);
            }
        }

        // Xử lý từng file hợp lệ
        validFiles.forEach((file, index) => {
            if (index < emptySlots.length) {
                setTimeout(() => {
                    replaceImageInSlot(file, emptySlots[index]);
                }, index * 100); // Delay 100ms giữa mỗi file để DOM cập nhật
            }
        });

        // Thông báo nếu có quá nhiều file
        if (validFiles.length > emptySlots.length) {
            alert(`Chỉ có thể tải lên tối đa ${emptySlots.length} ảnh nữa. ${validFiles.length - emptySlots.length} ảnh cuối đã bị bỏ qua.`);
        }
    });

    input.click();
});

// Xử lý drag & drop cho ảnh khuôn mặt
imageFaceDropzone.addEventListener('dragover', function (e) {
    e.preventDefault();
    this.style.backgroundColor = '#f8f9fa';
});

imageFaceDropzone.addEventListener('dragleave', function (e) {
    e.preventDefault();
    this.style.backgroundColor = '';
});

imageFaceDropzone.addEventListener('drop', function (e) {
    e.preventDefault();
    this.style.backgroundColor = '';

    const files = Array.from(e.dataTransfer.files);

    // Lọc và phân loại các file
    const validFiles = [];
    const invalidFiles = [];

    files.forEach((file) => {
        if (file && file.type.startsWith('image/')) {
            if (file.size <= 2 * 1024 * 1024) {
                // 2MB limit
                validFiles.push(file);
            } else {
                invalidFiles.push(file.name);
            }
        }
    });

    // Hiển thị thông báo lỗi nếu có file không hợp lệ
    if (invalidFiles.length > 0) {
        alert(`Các file sau có kích thước quá lớn (tối đa 2MB):\n${invalidFiles.join('\n')}\n\nCác file hợp lệ khác sẽ được tải lên.`);
    }

    // Kiểm tra số lượng slot trống
    const emptySlots = [];
    for (let i = 0; i < imageSlots.length; i++) {
        const slot = imageSlots[i];
        const uploadContent = slot.querySelector('.upload-content');
        const hasImage = slot.querySelector('.image');
        if (uploadContent && !hasImage) {
            emptySlots.push(i);
        }
    }

    // Xử lý từng file hợp lệ
    validFiles.forEach((file, index) => {
        if (index < emptySlots.length) {
            setTimeout(() => {
                replaceImageInSlot(file, emptySlots[index]);
            }, index * 100); // Delay 100ms giữa mỗi file để DOM cập nhật
        }
    });

    // Thông báo nếu có quá nhiều file
    if (validFiles.length > emptySlots.length) {
        alert(`Chỉ có thể tải lên tối đa ${emptySlots.length} ảnh nữa. ${validFiles.length - emptySlots.length} ảnh cuối đã bị bỏ qua.`);
    }
}); // Xử lý nút "Thêm vào danh sách"
document.querySelector('.btn-outline-secondary').addEventListener('click', function () {
    const name = document.querySelector('input[type="text"]').value;
    const list = document.querySelector('#list').value;

    if (!name.trim()) {
        alert('Vui lòng nhập tên đối tượng.');
        return;
    }

    if (!list) {
        alert('Vui lòng chọn danh sách.');
        return;
    }

    if (faceImages.length === 0) {
        alert('Vui lòng thêm ít nhất 1 ảnh khuôn mặt.');
        return;
    }

    // Thực hiện logic thêm vào danh sách
    console.log('Thêm đối tượng:', { name, list, faceImages });
    alert('Đã thêm đối tượng vào danh sách thành công!');
});
