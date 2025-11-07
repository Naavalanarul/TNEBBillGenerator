// ===============================================
// THEME MANAGEMENT
// ===============================================
const themeToggle = document.getElementById('themeToggle');
const htmlElement = document.documentElement;

const currentTheme = localStorage.getItem('theme') || 'light';
htmlElement.setAttribute('data-theme', currentTheme);

themeToggle.addEventListener('click', () => {
    const theme = htmlElement.getAttribute('data-theme');
    const newTheme = theme === 'light' ? 'dark' : 'light';
    htmlElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    themeToggle.style.transform = 'rotate(360deg)';
    setTimeout(() => {
        themeToggle.style.transform = 'rotate(0deg)';
    }, 300);
});

// ===============================================
// APPLIANCE DATA STORAGE
// ===============================================
let appliances = [];
let editingApplianceId = null;

const loadAppliances = () => {
    const saved = localStorage.getItem('appliances');
    if (saved) {
        try {
            appliances = JSON.parse(saved);
            updateDisplay();
        } catch (error) {
            console.error('Error loading appliances:', error);
            appliances = [];
        }
    }
};

const saveAppliances = () => {
    try {
        localStorage.setItem('appliances', JSON.stringify(appliances));
    } catch (error) {
        console.error('Error saving appliances:', error);
        showNotification('Failed to save data', 'error');
    }
};

// ===============================================
// HP TO WATTS CONVERSION
// ===============================================
const hpToWatts = (hp) => {
    return hp * 745.699872;
};

document.querySelectorAll('.hp-input').forEach(input => {
    const card = input.closest('.appliance-card');
    const wattsDisplay = card.querySelector('.watts-display');

    const updateWatts = () => {
        const hp = parseFloat(input.value) || 0;
        const watts = hpToWatts(hp);
        wattsDisplay.textContent = watts.toFixed(2);
    };

    input.addEventListener('input', updateWatts);
    updateWatts();
});

// ===============================================
// SMARTPHONE CHARGING TIME CALCULATION
// ===============================================
const calculateChargingTime = (capacityMah, voltageV, chargerWatts) => {
    const batteryWh = (capacityMah * voltageV) / 1000;
    const chargingTime = (batteryWh / chargerWatts) * 1.2;
    return chargingTime;
};

document.querySelectorAll('.appliance-card[data-category="smartphone"]').forEach(card => {
    const chargerWattsInput = card.querySelector('.charger-watts-input');
    const batteryCapacityInput = card.querySelector('.battery-capacity-input');
    const voltageInput = card.querySelector('.voltage-input');
    const calculatedHoursSpan = card.querySelector('.calculated-hours');

    const updateChargingTime = () => {
        const chargerWatts = parseFloat(chargerWattsInput.value) || 18;
        const capacityMah = parseFloat(batteryCapacityInput.value) || 5000;
        const voltage = parseFloat(voltageInput.value) || 5;
        const hours = calculateChargingTime(capacityMah, voltage, chargerWatts);
        calculatedHoursSpan.textContent = hours.toFixed(2);
    };

    chargerWattsInput.addEventListener('input', updateChargingTime);
    batteryCapacityInput.addEventListener('input', updateChargingTime);
    voltageInput.addEventListener('input', updateChargingTime);
    updateChargingTime();
});

// ===============================================
// CUSTOM APPLIANCE FORM
// ===============================================
const customApplianceForm = document.getElementById('customApplianceForm');
const submitBtnText = document.getElementById('submitBtnText');

if (customApplianceForm) {
    customApplianceForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('customName').value.trim();
        const watts = parseFloat(document.getElementById('customWatts').value) || 0;
        const hours = parseFloat(document.getElementById('customHours').value) || 0;
        const days = parseInt(document.getElementById('customDays').value) || 0;
        const quantity = parseInt(document.getElementById('customQuantity').value) || 1;

        // Validation with 0.001 minimum
        if (name && watts >= 0.001 && hours >= 0.001 && days > 0) {
            if (editingApplianceId !== null) {
                // Update existing appliance
                const index = appliances.findIndex(app => app.id === editingApplianceId);
                if (index !== -1) {
                    appliances[index] = {
                        ...appliances[index],
                        name: name,
                        watts: parseFloat(watts.toFixed(3)),
                        quantity: quantity,
                        hours: parseFloat(hours.toFixed(3)),
                        days: days
                    };
                    showNotification(`${name} updated successfully`, 'success');
                    editingApplianceId = null;
                    submitBtnText.textContent = 'Add to Calculator';
                }
            } else {
                // Add new appliance
                const appliance = {
                    id: Date.now(),
                    name: name,
                    category: 'custom',
                    watts: parseFloat(watts.toFixed(3)),
                    quantity: quantity,
                    hours: parseFloat(hours.toFixed(3)),
                    days: days
                };
                appliances.push(appliance);
                showNotification(`${name} added successfully`, 'success');
            }

            saveAppliances();
            updateDisplay();

            // Reset form
            customApplianceForm.reset();
            customApplianceForm.classList.add('form-success');
            setTimeout(() => {
                customApplianceForm.classList.remove('form-success');
            }, 500);
        } else {
            showNotification('Please fill all fields with valid values (min 0.001)', 'error');
        }
    });
}

// ===============================================
// EDIT APPLIANCE FUNCTION
// ===============================================
window.editAppliance = (id) => {
    const appliance = appliances.find(app => app.id === id);
    if (!appliance) return;

    editingApplianceId = id;

    // Populate form fields
    document.getElementById('customName').value = appliance.name;
    document.getElementById('customWatts').value = appliance.watts;
    document.getElementById('customHours').value = appliance.hours;
    document.getElementById('customDays').value = appliance.days;
    document.getElementById('customQuantity').value = appliance.quantity;

    // Update button text
    submitBtnText.textContent = 'Update Appliance';

    // Scroll to form
    const customForm = document.querySelector('.custom-appliance-section');
    if (customForm) {
        customForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Highlight form
    customForm.classList.add('editing-mode');
    setTimeout(() => {
        customForm.classList.remove('editing-mode');
    }, 1500);

    showNotification(`Editing ${appliance.name}`, 'info');
};

// ===============================================
// CANCEL EDIT (ESC KEY)
// ===============================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && editingApplianceId !== null) {
        editingApplianceId = null;
        customApplianceForm.reset();
        submitBtnText.textContent = 'Add to Calculator';
        showNotification('Edit cancelled', 'info');
    }
});

// ===============================================
// ADD APPLIANCE FROM CATALOG
// ===============================================
document.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();

        const card = e.target.closest('.appliance-card');
        const category = card.dataset.category;

        let watts = 0;
        let hours = 0;

        // Handle HP conversion for water motors
        const hpInput = card.querySelector('.hp-input');
        if (hpInput) {
            const hp = parseFloat(hpInput.value) || 0;
            watts = hpToWatts(hp);
        }
        // Handle smartphone charger
        else if (category === 'smartphone') {
            const chargerWatts = parseFloat(card.querySelector('.charger-watts-input').value) || 0;
            watts = chargerWatts;
            const capacityMah = parseFloat(card.querySelector('.battery-capacity-input').value) || 5000;
            const voltage = parseFloat(card.querySelector('.voltage-input').value) || 5;
            hours = calculateChargingTime(capacityMah, voltage, chargerWatts);
        }
        // Standard watts input
        else {
            const wattsInput = card.querySelector('.watts-input');
            watts = parseFloat(wattsInput.value) || 0;
        }

        if (!hours) {
            const hoursInput = card.querySelector('.hours-input');
            hours = parseFloat(hoursInput.value) || 0;
        }

        const quantity = parseInt(card.querySelector('.quantity-input').value) || 0;
        const days = parseInt(card.querySelector('.days-input').value) || 0;

        const name = card.querySelector('h3').textContent.trim();

        // Validation with 0.001 minimum
        if (watts >= 0.001 && quantity > 0 && hours >= 0.001 && days > 0) {
            const appliance = {
                id: Date.now(),
                name,
                category,
                watts: parseFloat(watts.toFixed(3)),
                quantity,
                hours: parseFloat(hours.toFixed(3)),
                days
            };

            appliances.push(appliance);
            saveAppliances();
            updateDisplay();

            btn.classList.add('btn-success');
            setTimeout(() => {
                btn.classList.remove('btn-success');
            }, 600);

            showNotification(`${name} added to bill`, 'success');
        } else {
            showNotification('Please fill all fields with valid values (min 0.001)', 'error');
        }
    });
});

// ===============================================
// REMOVE APPLIANCE
// ===============================================
window.removeAppliance = (id) => {
    const appliance = appliances.find(app => app.id === id);
    appliances = appliances.filter(app => app.id !== id);

    // Cancel edit mode if this appliance was being edited
    if (editingApplianceId === id) {
        editingApplianceId = null;
        customApplianceForm.reset();
        submitBtnText.textContent = 'Add to Calculator';
    }

    saveAppliances();
    updateDisplay();

    if (appliance) {
        showNotification(`${appliance.name} removed from bill`, 'info');
    }
};

// ===============================================
// CALCULATE BILL WITH TNEB TARIFF
// ===============================================
const calculateBill = () => {
    let dailyKWh = 0;

    appliances.forEach(app => {
        const weeklyKWh = (app.watts * app.hours * app.days * app.quantity) / 1000;
        const dailyAvg = weeklyKWh / 7;
        dailyKWh += dailyAvg;
    });

    const monthlyKWh = dailyKWh * 30;
    const biMonthlyKWh = dailyKWh * 60;

    const calculateCost = (units) => {
        let cost = 0;
        let remaining = units;

        const slabs = [
            { limit: 400, rate: 4.95 },
            { limit: 100, rate: 6.65 },
            { limit: 100, rate: 8.80 },
            { limit: 200, rate: 9.95 },
            { limit: 200, rate: 11.05 },
            { limit: Infinity, rate: 12.15 }
        ];

        for (let slab of slabs) {
            if (remaining <= 0) break;
            const unitsInSlab = Math.min(remaining, slab.limit);
            cost += unitsInSlab * slab.rate;
            remaining -= unitsInSlab;
        }

        return cost;
    };

    const biMonthlyCost = calculateCost(biMonthlyKWh);
    const monthlyCost = calculateCost(monthlyKWh / 2) * 2;
    const dailyCost = biMonthlyCost / 60;

    return {
        perDay: { units: dailyKWh, cost: dailyCost },
        monthly: { units: monthlyKWh, cost: monthlyCost },
        biMonthly: { units: biMonthlyKWh, cost: biMonthlyCost }
    };
};

// ===============================================
// UPDATE DISPLAY WITH ANIMATIONS
// ===============================================
const updateDisplay = () => {
    const applianceList = document.getElementById('applianceList');
    const applianceCount = document.getElementById('applianceCount');

    if (applianceCount) {
        const currentCount = appliances.length;
        applianceCount.textContent = currentCount;
        applianceCount.classList.add('badge-pulse');
        setTimeout(() => {
            applianceCount.classList.remove('badge-pulse');
        }, 300);
    }

    if (applianceList) {
        if (appliances.length === 0) {
            applianceList.innerHTML = `
                <div class="empty-state fade-in">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <p>No appliances added</p>
                    <small>Select devices from catalog</small>
                </div>
            `;
        } else {
            applianceList.innerHTML = appliances.map((app, index) => {
                const weeklyKWh = (app.watts * app.hours * app.days * app.quantity) / 1000;
                const dailyKWh = (weeklyKWh / 7).toFixed(3);

                return `
                    <div class="appliance-item slide-up" style="animation-delay: ${index * 0.05}s">
                        <div class="appliance-info">
                            <h4>${app.name}</h4>
                            <p>${app.watts}W × ${app.hours}h × ${app.days}d × ${app.quantity}qty</p>
                            <p style="color: #43e97b; font-weight: 600; margin-top: 4px;">Daily: ${dailyKWh} kWh</p>
                        </div>
                        <div class="appliance-actions">
                            <button onclick="editAppliance(${app.id})" title="Edit appliance" class="edit-btn">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
                            </button>
                            <button onclick="removeAppliance(${app.id})" title="Remove appliance" class="remove-btn">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    const bill = calculateBill();

    const updateStat = (elementId, value) => {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value;
            element.classList.add('stat-update');
            setTimeout(() => {
                element.classList.remove('stat-update');
            }, 400);
        }
    };

    updateStat('perDayUnits', `${bill.perDay.units.toFixed(3)} kWh`);
    updateStat('perDayCost', `₹${bill.perDay.cost.toFixed(2)}`);

    updateStat('monthlyUnits', `${bill.monthly.units.toFixed(3)} kWh`);
    updateStat('monthlyCost', `₹${bill.monthly.cost.toFixed(2)}`);

    updateStat('biMonthlyUnits', `${bill.biMonthly.units.toFixed(3)} kWh`);
    updateStat('biMonthlyCost', `₹${bill.biMonthly.cost.toFixed(2)}`);
};

// ===============================================
// EXPORT PDF
// ===============================================
const exportPDFBtn = document.getElementById('exportPDF');

if (exportPDFBtn) {
    exportPDFBtn.addEventListener('click', async () => {
        if (appliances.length === 0) {
            showNotification('No appliances to export. Add devices first.', 'error');
            return;
        }

        const originalText = exportPDFBtn.innerHTML;
        exportPDFBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin">
                <circle cx="12" cy="12" r="10"></circle>
            </svg>
            Generating...
        `;
        exportPDFBtn.disabled = true;

        const bill = calculateBill();

        const exportData = {
            appliances: appliances,
            calculations: bill,
            date: new Date().toLocaleDateString('en-IN'),
            exportFields: {
                showBillInfo: true,
                showApplianceDetails: true,
                showPower: true,
                showQuantity: true,
                showHoursPerDay: true,
                showDaysPerWeek: true,
                showDailyConsumption: true,
                showWeeklyConsumption: true,
                showTotals: true,
                showBillingSummary: true,
                showPerDay: true,
                showMonthly: true,
                showBiMonthly: true,
                showTariffInfo: true,
                showFooter: true
            }
        };

        try {
            const response = await fetch('/generate-pdf', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(exportData)
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `TNEB_Bill_${Date.now()}.pdf`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);

                showNotification('PDF exported successfully', 'success');
            } else {
                throw new Error('Failed to generate PDF');
            }
        } catch (error) {
            console.error('Export error:', error);
            showNotification('Failed to export PDF. Please try again.', 'error');
        } finally {
            exportPDFBtn.innerHTML = originalText;
            exportPDFBtn.disabled = false;
        }
    });
}

// ===============================================
// CLEAR ALL
// ===============================================
const clearAllBtn = document.getElementById('clearAll');

if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
        if (appliances.length === 0) {
            showNotification('No appliances to clear', 'info');
            return;
        }

        if (confirm(`Are you sure you want to clear all ${appliances.length} appliances?`)) {
            appliances = [];
            editingApplianceId = null;
            customApplianceForm.reset();
            submitBtnText.textContent = 'Add to Calculator';
            saveAppliances();
            updateDisplay();
            showNotification('All appliances cleared', 'success');
        }
    });
}

// ===============================================
// NOTIFICATION SYSTEM
// ===============================================
const showNotification = (message, type = 'info') => {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    const gradients = {
        success: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        error: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        info: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        warning: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    };

    notification.style.cssText = `
        position: fixed;
        top: 90px;
        right: 24px;
        padding: 16px 28px;
        background: ${gradients[type] || gradients.info};
        color: white;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        font-weight: 500;
        font-size: 0.95rem;
        animation: slideInRight 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        backdrop-filter: blur(10px);
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        setTimeout(() => notification.remove(), 400);
    }, 3000);
};

// ===============================================
// ANIMATION STYLES
// ===============================================
const addAnimationStyles = () => {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(400px); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(400px); opacity: 0; }
        }
        
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        
        .spin { animation: spin 1s linear infinite; }
        
        @keyframes badge-pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.2); }
        }
        
        .badge-pulse { animation: badge-pulse 0.3s ease-in-out; }
        
        @keyframes stat-update {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); color: #43e97b; }
            100% { transform: scale(1); }
        }
        
        .stat-update { animation: stat-update 0.4s ease-in-out; }
        
        .btn-success { animation: btn-success-pulse 0.6s ease-in-out; }
        
        @keyframes btn-success-pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(0.95); }
        }
        
        .form-success { animation: form-shake 0.5s ease-in-out; }
        
        @keyframes form-shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
        
        .edit-btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border: none;
            color: white;
            cursor: pointer;
            padding: 8px;
            border-radius: 8px;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 8px;
        }
        
        .edit-btn:hover {
            transform: scale(1.1);
            box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
        }
        
        .remove-btn {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .remove-btn:hover {
            transform: rotate(10deg) scale(1.1);
        }
        
        .appliance-actions {
            display: flex;
            gap: 8px;
        }
        
        .editing-mode {
            animation: editing-highlight 1.5s ease-in-out;
        }
        
        @keyframes editing-highlight {
            0%, 100% { box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12); }
            50% { box-shadow: 0 8px 32px rgba(102, 126, 234, 0.5); }
        }
        
        .fade-in { animation: fadeIn 0.5s ease-in; }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        .slide-up { animation: slideUp 0.4s ease-out; }
        
        @keyframes slideUp {
            from { transform: translateY(20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
};

// ===============================================
// PAGE LOAD ANIMATIONS
// ===============================================
const initPageAnimations = () => {
    const cards = document.querySelectorAll('.glass-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.animation = `fadeIn 0.6s ease-out ${index * 0.1}s forwards`;
    });
};

// ===============================================
// INITIALIZE APPLICATION
// ===============================================
const initApp = () => {
    addAnimationStyles();
    loadAppliances();
    initPageAnimations();
    console.log('%c⚡ TNEB Calculator Loaded Successfully', 'color: #667eea; font-size: 16px; font-weight: bold;');
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// ===============================================
// SMOOTH SCROLL
// ===============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ===============================================
// PERFORMANCE OPTIMIZATION
// ===============================================
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

document.querySelectorAll('input[type="number"]').forEach(input => {
    if (!input.closest('.custom-form')) {
        const debouncedUpdate = debounce(() => {
            input.style.borderColor = '#43e97b';
            setTimeout(() => {
                input.style.borderColor = '';
            }, 300);
        }, 300);

        input.addEventListener('input', debouncedUpdate);
    }
});
