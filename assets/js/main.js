//Function Toggle Class
function toggleClass(element, className) {
    if (!element || !className) {
        return;
    }

    var classString = element.className,
        nameIndex = classString.indexOf(className);
    if (nameIndex == -1) {
        classString += ' ' + className;
    } else {
        classString = classString.substr(0, nameIndex) + classString.substr(nameIndex + className.length);
    }
    element.className = classString;
}

//Function Check HasClass
function hasClass(element, cls) {
    return (' ' + element.className + ' ').indexOf(' ' + cls + ' ') > -1;
}

/* Sidebar Toggle */
let btn_sidebar_toggle = document.getElementById('btn-sidebar-toggle');
if (btn_sidebar_toggle !== null) {
    btn_sidebar_toggle.addEventListener('click', function () {

        toggleClass(document.body, 'sidebar-collapsed');
        setTimeout(function (e) {
            if (hasClass(document.body, 'sidebar-collapsed')) {
                localStorage.setItem('sidebar', 'collapsed');
            } else {
                localStorage.setItem('sidebar', '');
            }
        }, 500);
    });
}

let btn_theme_mode = document.getElementById('btn-theme-mode');
if (btn_theme_mode !== null) {
    btn_theme_mode.addEventListener('click', function () {
        toggleClass(document.body, 'dark-mode');
        setTimeout(function (e) {
            if (hasClass(document.body, 'dark-mode')) {
                localStorage.setItem('mode', 'dark');
                document.getElementsByTagName('html')[0].setAttribute('data-bs-theme', 'dark');
            } else {
                localStorage.setItem('mode', '');
                document.getElementsByTagName('html')[0].removeAttribute('data-bs-theme');
            }
        }, 500);
    });
}

// Function ToggleCheckboxs
function toggleCheckboxs(cbName) {
    var chk = event.target;
    var boxes = document.getElementsByName(cbName);

    //Check uncheck All
    if (chk.checked == true) {
        for (i = 0; i < boxes.length; i++)
            boxes[i].checked = true;
    } else {
        for (i = 0; i < boxes.length; i++)
            boxes[i].checked = false
    }
    // Uncheck check all
    for (i = 0; i < boxes.length; i++) {
        boxes[i].addEventListener('click', function () {
            if (!event.target.checked) {
                chk.checked = false;
            }
        });
    }
}

// Enabale Tooltip
var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'))
var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
});


// Enabale overlayscrollbars
var {
    OverlayScrollbars,
    ScrollbarsHidingPlugin,
    SizeObserverPlugin,
    ClickScrollPlugin
} = OverlayScrollbarsGlobal;


// OS Theme Light
const customScrollsLight = document.querySelectorAll(".custom-scroll-light");
customScrollsLight.forEach((customScrollItem) => {
    OverlayScrollbars(customScrollItem, {
        scrollbars: {
            theme: 'os-theme-light'
        }
    });

});

// OS Theme Dark
const customScrolls = document.querySelectorAll(".custom-scroll");
customScrolls.forEach((customScrollItem) => {
    OverlayScrollbars(customScrollItem, {});
});

//Modal Animation
const modals = document.querySelectorAll(".modal");
modals.forEach((modal) => {
    modal.addEventListener('shown.bs.modal', event => {
        if (!modal.classList.contains('no-modal-custom-anim')) {
            modal.classList.add('animate__animated');
            modal.classList.add('animate__faster');
            modal.classList.add('animate__backInUp');
        }
    });

    modal.addEventListener('hide.bs.modal', event => {
        if (!modal.classList.contains('no-modal-custom-anim')) {
            modal.classList.remove('animate__animated');
            modal.classList.remove('animate__faster');
            modal.classList.remove('animate__backInUp');
            modal.classList.add('fade');
        }
    });

    modal.addEventListener('hidden.bs.modal', event => {
        if (!modal.classList.contains('no-modal-custom-anim')) {
            modal.classList.remove('fade');
        }
    });
});


// Filter Save
let btn_filter_save = document.getElementById('btn-filter-save');
if (btn_filter_save !== null) {
    btn_filter_save.addEventListener('click', function () {
        const notification = new Notification({
            text: 'Đã lưu bộ lọc',
            position: 'bottom-left',
            showProgress: true,
            pauseOnHover: true,
            pauseOnFocusLoss: true,
            pauseOnHover: true,
            pauseOnFocusLoss: true,
            autoClose: 2000,
        });
        document.querySelector('.btn-filter-toggle').classList.add('active');
    });
}

// Filter Reset
let btn_filter_reset = document.getElementById('btn-filter-reset')
if (btn_filter_reset !== null) {
    btn_filter_reset.addEventListener('click', function () {
        const notification = new Notification({
            text: 'Trở lại mặc định',
            position: 'bottom-left',
            showProgress: true,
            pauseOnHover: true,
            pauseOnFocusLoss: true,
            pauseOnHover: true,
            pauseOnFocusLoss: true,
            autoClose: 2000,
        });
        document.querySelector('.btn-filter-toggle').classList.remove('active');
    });
}

//Table Row Check
const table_checkboxes = document.querySelectorAll("table tbody .td-check input[type=checkbox]");
if (table_checkboxes !== null) {
    table_checkboxes.forEach((checkboxItem) => {
        checkboxItem.addEventListener('click', function () {
            if (checkboxItem.checked) {
                //Add class Selected on tr
                checkboxItem.parentElement.parentElement.parentElement.classList.add('selected');
            } else {
                //Remove class Selected on tr
                checkboxItem.parentElement.parentElement.parentElement.classList.remove('selected');
            }
        });
    });
}

const licensePlateInputs = document.querySelectorAll(".licensePlateInput");
licensePlateInputs.forEach((licensePlateInput) => {
    new Cleave(licensePlateInput, {
        delimiter: '-',
        blocks: [4, 5],
        uppercase: true
    });
});

const phoneInputs = document.querySelectorAll(".phoneInput");
phoneInputs.forEach((phoneInput) => {
    new Cleave(phoneInput, {
        phone: true,
        phoneRegionCode: 'VN'
    });
});


//filterVisible Toggle
const filterVisibleToggle = document.getElementById("filterVisible");
const filterOffCanvas_el = document.getElementById("filterOffCanvas");


if ((filterVisibleToggle !== null) && (filterOffCanvas_el !== null)) {
    const filterOffCanvas = new bootstrap.Offcanvas(filterOffCanvas_el);
    filterVisibleToggle.addEventListener("change", function () {
        if (filterVisibleToggle.checked == true) {
            localStorage.setItem('filtervisible', 'show');
            document.body.classList.add("filter-visible");
            filterOffCanvas.hide();
        } else {
            localStorage.setItem('filtervisible', '');
            document.body.classList.remove("filter-visible");
            filterOffCanvas.show();
        }
    });
}
//filterVisible Check
const filter_visible = localStorage.getItem('filtervisible');
if ((filter_visible == 'show') && (filterVisibleToggle !== null) && (filterOffCanvas_el !== null)) {
    document.body.classList.add("filter-visible");
    if (filterVisibleToggle !== null) {
        filterVisibleToggle.checked = true;
    }

} else {
    document.body.classList.remove("filter-visible");
    if (filterVisibleToggle !== null) {
        filterVisibleToggle.checked = false;
    }
}
