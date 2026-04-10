// Global variables to store chart instances
let morningChart = null;
let afternoonChart = null;

// Function to create simple SVG chart fallback if Chart.js fails
function createFallbackChart(canvasId, data, title) {
    const canvas = document.getElementById(canvasId);
    const container = canvas.parentElement;

    // Create SVG as fallback
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', '0 0 400 100');
    svg.style.position = 'absolute';
    svg.style.top = '0';
    svg.style.left = '0';

    // Create path for step chart
    let pathData = `M 0 ${100 - data[0] * 10}`;
    for (let i = 1; i < data.length; i++) {
        const x = (i / (data.length - 1)) * 400;
        const y = 100 - data[i] * 10;
        const prevY = 100 - data[i - 1] * 10;
        pathData += ` L ${x} ${prevY} L ${x} ${y}`;
    }

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathData);
    path.setAttribute('stroke', '#000000');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');

    svg.appendChild(path);
    container.style.position = 'relative';
    container.appendChild(svg);

    console.log(`Created fallback SVG chart for ${canvasId}`);
}

// Initialize charts when modal is shown
document.getElementById('areaDetailModal').addEventListener('shown.bs.modal', function () {
    console.log('Modal shown, initializing charts...');

    // Wait longer for modal animation to complete and ensure Chart.js is fully loaded
    setTimeout(() => {
        // Check if Chart.js is available
        if (typeof Chart === 'undefined') {
            console.error('Chart.js is not loaded! Using fallback SVG charts...');

            // Create fallback SVG charts
            createFallbackChart('morningChart', [2, 1, 3, 4, 1, 1, 1, 3, 2, 2], 'Morning Chart');
            createFallbackChart('afternoonChart', [2, 1, 2, 1, 1, 2, 8, 6, 3, 2, 2, 2, 2], 'Afternoon Chart');
            return;
        }

        // Destroy existing charts if they exist
        if (morningChart) {
            morningChart.destroy();
        }
        if (afternoonChart) {
            afternoonChart.destroy();
        }

        // Ensure canvas elements are properly sized before creating charts
        const morningCanvas = document.getElementById('morningChart');
        const afternoonCanvas = document.getElementById('afternoonChart');

        if (morningCanvas) {
            morningCanvas.style.width = '100%';
            morningCanvas.style.height = '100%';
        }
        if (afternoonCanvas) {
            afternoonCanvas.style.width = '100%';
            afternoonCanvas.style.height = '100%';
        }

        // Small delay to ensure DOM is fully ready
        setTimeout(() => {
            // Morning Chart (09:00 - 12:00)
            const morningCtx = document.getElementById('morningChart');
            if (morningCtx) {
                console.log('Creating morning chart...');
                try {
                    morningChart = new Chart(morningCtx.getContext('2d'), {
                        type: 'line',
                        data: {
                            labels: ['09:00', '09:20', '09:40', '10:00', '10:20', '10:40', '11:00', '11:20', '11:40', '12:00'],
                            datasets: [
                                {
                                    label: 'Số người vắng mặt',
                                    data: [2, 1, 3, 4, 1, 1, 1, 3, 2, 2],
                                    borderColor: '#000000',
                                    backgroundColor: 'transparent',
                                    borderWidth: 2,
                                    stepped: true,
                                    tension: 0,
                                    pointRadius: 0,
                                    pointHoverRadius: 4,
                                    fill: false
                                }
                            ]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: {
                                    display: false
                                }
                            },
                            scales: {
                                x: {
                                    display: false,
                                    grid: {
                                        display: false
                                    }
                                },
                                y: {
                                    display: false,
                                    min: 0,
                                    max: 10,
                                    grid: {
                                        display: false
                                    }
                                }
                            },
                            elements: {
                                point: {
                                    radius: 0
                                }
                            },
                            animation: {
                                duration: 1800,
                                easing: 'easeInOutCubic',
                                delay: 100
                            },
                            interaction: {
                                intersect: false,
                                mode: 'index'
                            }
                        }
                    });
                    console.log('Morning chart created successfully');
                } catch (error) {
                    console.error('Error creating morning chart:', error);
                    createFallbackChart('morningChart', [2, 1, 3, 4, 1, 1, 1, 3, 2, 2], 'Morning Chart');
                }
            }

            // Afternoon Chart (13:00 - 17:00) with slight delay
            setTimeout(() => {
                const afternoonCtx = document.getElementById('afternoonChart');
                if (afternoonCtx) {
                    console.log('Creating afternoon chart...');
                    try {
                        afternoonChart = new Chart(afternoonCtx.getContext('2d'), {
                            type: 'line',
                            data: {
                                labels: ['13:00', '13:20', '13:40', '14:00', '14:20', '14:40', '15:00', '15:20', '15:40', '16:00', '16:20', '16:40', '17:00'],
                                datasets: [
                                    {
                                        label: 'Số người vắng mặt',
                                        data: [2, 1, 2, 1, 1, 2, 8, 6, 3, 2, 2, 2, 2],
                                        borderColor: '#000000',
                                        backgroundColor: 'transparent',
                                        borderWidth: 2,
                                        stepped: true,
                                        tension: 0,
                                        pointRadius: 0,
                                        pointHoverRadius: 4,
                                        fill: false
                                    }
                                ]
                            },
                            options: {
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                    legend: {
                                        display: false
                                    }
                                },
                                scales: {
                                    x: {
                                        display: false,
                                        grid: {
                                            display: false
                                        }
                                    },
                                    y: {
                                        display: false,
                                        min: 0,
                                        max: 10,
                                        grid: {
                                            display: false
                                        }
                                    }
                                },
                                elements: {
                                    point: {
                                        radius: 0
                                    }
                                },
                                animation: {
                                    duration: 1800,
                                    easing: 'easeInOutCubic',
                                    delay: 100
                                },
                                interaction: {
                                    intersect: false,
                                    mode: 'index'
                                }
                            }
                        });
                        console.log('Afternoon chart created successfully');
                    } catch (error) {
                        console.error('Error creating afternoon chart:', error);
                        createFallbackChart('afternoonChart', [2, 1, 2, 1, 1, 2, 8, 6, 3, 2, 2, 2, 2], 'Afternoon Chart');
                    }
                }
            }, 200); // 200ms delay for second chart
        }, 100); // 100ms delay after canvas setup
    }, 500); // 500ms total delay for modal animation
});

// Clean up charts when modal is hidden
document.getElementById('areaDetailModal').addEventListener('hidden.bs.modal', function () {
    if (morningChart) {
        morningChart.destroy();
        morningChart = null;
    }
    if (afternoonChart) {
        afternoonChart.destroy();
        afternoonChart = null;
    }

    // Clean up any SVG fallbacks
    const svgs = document.querySelectorAll('#morningChart + svg, #afternoonChart + svg');
    svgs.forEach((svg) => svg.remove());
});

// Function to create doughnut charts for work areas
function initWorkAreaCharts() {
    // Update rate value colors first
    updateRateValueColors();

    // Function to get absence color based on percentage
    function getAbsenceColor(percentage) {
        if (percentage >= 40) return '#dc3545'; // Red for high absence (>=40%)
        if (percentage >= 25) return '#fd7e14'; // Orange for medium absence (25-39%)
        return '#198754'; // Green for low absence (<25%)
    }

    // Function to extract absence rates from HTML
    function getAreaData(areaNumber) {
        const areaElement = document.querySelector(`[data-area="${areaNumber}"]`);
        if (!areaElement) return { morning: 0, afternoon: 0 };

        const rateElements = areaElement.querySelectorAll('.rate-value');
        const morningRate = rateElements[0] ? parseFloat(rateElements[0].textContent.replace('%', '')) : 0;
        const afternoonRate = rateElements[1] ? parseFloat(rateElements[1].textContent.replace('%', '')) : 0;

        return {
            morning: morningRate,
            afternoon: afternoonRate
        };
    }

    // Get data for Area 1
    const area1Data = getAreaData(1);
    const area1MorningAbsent = area1Data.morning;
    const area1MorningPresent = 100 - area1MorningAbsent;
    const area1AfternoonAbsent = area1Data.afternoon;
    const area1AfternoonPresent = 100 - area1AfternoonAbsent;

    // Calculate proportional data for chart (each shift takes 50% of the chart)
    const area1MorningAbsentChart = (area1MorningAbsent / 100) * 50;
    const area1MorningPresentChart = (area1MorningPresent / 100) * 50;
    const area1AfternoonAbsentChart = (area1AfternoonAbsent / 100) * 50;
    const area1AfternoonPresentChart = (area1AfternoonPresent / 100) * 50;

    // Area 1 Chart
    const area1Ctx = document.getElementById('area1Chart').getContext('2d');
    new Chart(area1Ctx, {
        type: 'doughnut',
        data: {
            labels: ['Ca sáng - Vắng mặt', 'Ca sáng - Có mặt', 'Ca chiều - Vắng mặt', 'Ca chiều - Có mặt'],
            datasets: [
                {
                    label: 'Chi tiết theo ca',
                    data: [area1MorningAbsentChart, area1MorningPresentChart, area1AfternoonAbsentChart, area1AfternoonPresentChart],
                    backgroundColor: [
                        getAbsenceColor(area1MorningAbsent), // Color based on morning absence rate
                        '#8fd8a0ff', // Green for morning presence
                        getAbsenceColor(area1AfternoonAbsent), // Color based on afternoon absence rate
                        '#8fd8a0ff' // Green for afternoon presence
                    ],
                    borderWidth: 2,
                    borderColor: '#fff',
                    cutout: '45%'
                },
                {
                    label: 'Tổng quan theo ca',
                    data: [50, 50], // Morning: 50%, Afternoon: 50%
                    backgroundColor: [
                        '#6c757d', // Gray for morning
                        '#495057' // Dark gray for afternoon
                    ],
                    borderWidth: 2,
                    borderColor: '#fff',
                    cutout: '75%'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'nearest',
                intersect: false
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: true,
                    position: 'nearest',
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#fff',
                    borderWidth: 1,
                    cornerRadius: 6,
                    displayColors: false,
                    titleAlign: 'center',
                    bodyAlign: 'left',
                    xAlign: 'center',
                    yAlign: 'bottom',
                    caretPadding: 10,
                    titleFont: {
                        size: 12,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 11
                    },
                    callbacks: {
                        title: function (context) {
                            return 'Khu vực 1';
                        },
                        label: function (context) {
                            const datasetIndex = context.datasetIndex;
                            const dataIndex = context.dataIndex;

                            if (datasetIndex === 0) {
                                // Inner ring - detailed breakdown
                                const labels = [`Sáng - Vắng mặt: ${area1MorningAbsent}%`, `Sáng - Có mặt: ${area1MorningPresent}%`, `Chiều - Vắng mặt: ${area1AfternoonAbsent}%`, `Chiều - Có mặt: ${area1AfternoonPresent}%`];
                                return labels[dataIndex];
                            } else {
                                // Outer ring - shift overview
                                const labels = ['Ca sáng', 'Ca chiều'];
                                return `${labels[dataIndex]}: 50%`;
                            }
                        }
                    }
                }
            }
        }
    });

    // Get data for Area 2
    const area2Data = getAreaData(2);
    const area2MorningAbsent = area2Data.morning;
    const area2MorningPresent = 100 - area2MorningAbsent;
    const area2AfternoonAbsent = area2Data.afternoon;
    const area2AfternoonPresent = 100 - area2AfternoonAbsent;

    // Calculate proportional data for chart (each shift takes 50% of the chart)
    const area2MorningAbsentChart = (area2MorningAbsent / 100) * 50;
    const area2MorningPresentChart = (area2MorningPresent / 100) * 50;
    const area2AfternoonAbsentChart = (area2AfternoonAbsent / 100) * 50;
    const area2AfternoonPresentChart = (area2AfternoonPresent / 100) * 50;

    // Area 2 Chart
    const area2Ctx = document.getElementById('area2Chart').getContext('2d');
    new Chart(area2Ctx, {
        type: 'doughnut',
        data: {
            labels: ['Ca sáng - Vắng mặt', 'Ca sáng - Có mặt', 'Ca chiều - Vắng mặt', 'Ca chiều - Có mặt'],
            datasets: [
                {
                    label: 'Chi tiết theo ca',
                    data: [area2MorningAbsentChart, area2MorningPresentChart, area2AfternoonAbsentChart, area2AfternoonPresentChart],
                    backgroundColor: [
                        getAbsenceColor(area2MorningAbsent), // Color based on morning absence rate
                        '#8fd8a0ff', // Green for morning presence
                        getAbsenceColor(area2AfternoonAbsent), // Color based on afternoon absence rate
                        '#8fd8a0ff' // Green for afternoon presence
                    ],
                    borderWidth: 2,
                    borderColor: '#fff',
                    cutout: '45%'
                },
                {
                    label: 'Tổng quan theo ca',
                    data: [50, 50], // Morning: 50%, Afternoon: 50%
                    backgroundColor: [
                        '#6c757d', // Gray for morning
                        '#495057' // Dark gray for afternoon
                    ],
                    borderWidth: 2,
                    borderColor: '#fff',
                    cutout: '75%'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'nearest',
                intersect: false
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: true,
                    position: 'nearest',
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#fff',
                    borderWidth: 1,
                    cornerRadius: 6,
                    displayColors: false,
                    titleAlign: 'center',
                    bodyAlign: 'left',
                    xAlign: 'center',
                    yAlign: 'bottom',
                    caretPadding: 10,
                    titleFont: {
                        size: 12,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 11
                    },
                    callbacks: {
                        title: function (context) {
                            return 'Khu vực 2';
                        },
                        label: function (context) {
                            const datasetIndex = context.datasetIndex;
                            const dataIndex = context.dataIndex;

                            if (datasetIndex === 0) {
                                // Inner ring - detailed breakdown
                                const labels = [`Sáng - Vắng mặt: ${area2MorningAbsent}%`, `Sáng - Có mặt: ${area2MorningPresent}%`, `Chiều - Vắng mặt: ${area2AfternoonAbsent}%`, `Chiều - Có mặt: ${area2AfternoonPresent}%`];
                                return labels[dataIndex];
                            } else {
                                // Outer ring - shift overview
                                const labels = ['Ca sáng', 'Ca chiều'];
                                return `${labels[dataIndex]}: 50%`;
                            }
                        }
                    }
                }
            }
        }
    });
}

// Function to update rate value colors based on percentage
function updateRateValueColors() {
    // Function to get rate color class based on percentage
    function getRateColorClass(percentage) {
        if (percentage >= 40) return 'rate-high'; // Red for high absence (>=40%)
        if (percentage >= 25) return 'rate-medium'; // Orange for medium absence (25-39%)
        return 'rate-low'; // Green for low absence (<25%)
    }

    // Find all rate-value elements and update their color classes
    const rateElements = document.querySelectorAll('.rate-value');
    rateElements.forEach((element) => {
        // Extract percentage from text content
        const percentageText = element.textContent.trim();
        const percentage = parseFloat(percentageText.replace('%', ''));

        if (!isNaN(percentage)) {
            // Remove all existing rate color classes
            element.classList.remove('rate-high', 'rate-medium', 'rate-low');

            // Add the appropriate color class based on percentage
            const colorClass = getRateColorClass(percentage);
            element.classList.add(colorClass);
        }
    });
}

// Test Chart.js loading
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM loaded, Chart.js available:', typeof Chart !== 'undefined');
    if (typeof Chart !== 'undefined') {
        console.log('Chart.js version:', Chart.version);
    }

    // Update rate value colors when page loads
    updateRateValueColors();
});
