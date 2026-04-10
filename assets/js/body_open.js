function check_sidebar_darkmode() {

    // Check Sidebar Toggle
    var sidebar = localStorage.getItem('sidebar');
    if (sidebar == 'collapsed') {
        document.body.classList.add("sidebar-collapsed");
    } else {
        document.body.classList.remove("sidebar-collapsed");
    }

    // Check Theme Mode
    var mode = localStorage.getItem('mode');
    if (mode == 'dark') {
        document.body.classList.add("dark-mode");
        document.getElementsByTagName('html')[0].setAttribute('data-bs-theme', 'dark');
    } else {
        document.body.classList.remove("dark-mode");
        document.getElementsByTagName('html')[0].removeAttribute('data-bs-theme');
    }

    // Check filterVisible



}
check_sidebar_darkmode();