// Elements
const photoInput = document.getElementById('photo');
const photoUpload = document.getElementById('photoUpload');
const photoPreview = document.getElementById('photoPreview');
const uploadPlaceholder = document.getElementById('uploadPlaceholder');
const downloadBtn = document.getElementById('downloadBtn');
const progressFill = document.getElementById('progressFill');
const filledCount = document.getElementById('filledCount');
const progressHint = document.getElementById('progressHint');
let uploadedPhotoData = null;

// Required fields config
const requiredFields = document.querySelectorAll('.required-field');

// Progress tracking
function updateProgress() {
    let filled = 0;
    requiredFields.forEach(field => {
        if (field.value.trim().length > 0) {
            filled++;
            field.classList.add('filled');
        } else {
            field.classList.remove('filled');
        }
    });

    const percent = (filled / 4) * 100;
    progressFill.style.width = percent + '%';
    filledCount.textContent = filled;

    if (filled === 4) {
        progressFill.classList.add('done');
        progressHint.textContent = 'All required fields filled! You can download now.';
        progressHint.classList.add('done');
        downloadBtn.classList.remove('btn-locked');
        downloadBtn.classList.add('btn-unlocked');
    } else {
        progressFill.classList.remove('done');
        progressHint.textContent = 'Fill Name, College, Roll No & Course to unlock download';
        progressHint.classList.remove('done');
        downloadBtn.classList.remove('btn-unlocked');
        downloadBtn.classList.add('btn-locked');
    }
}

// Attach live tracking to required fields
requiredFields.forEach(field => {
    field.addEventListener('input', updateProgress);
});

// Photo Upload - Click
photoUpload.addEventListener('click', function(e) {
    photoInput.click();
});

photoInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        showToast('Please upload a valid image file', 'error');
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showToast('Image size should be under 5MB', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(ev) {
        uploadedPhotoData = ev.target.result;
        photoPreview.src = ev.target.result;
        photoPreview.classList.add('active');
        uploadPlaceholder.style.display = 'none';
        photoUpload.classList.add('has-photo');
    };
    reader.readAsDataURL(file);
});

// Drag & Drop
photoUpload.addEventListener('dragover', function(e) {
    e.preventDefault();
    this.style.borderColor = '#2563eb';
    this.style.background = 'rgba(37, 99, 235, 0.15)';
});

photoUpload.addEventListener('dragleave', function(e) {
    e.preventDefault();
    this.style.borderColor = '';
    this.style.background = '';
});

photoUpload.addEventListener('drop', function(e) {
    e.preventDefault();
    this.style.borderColor = '';
    this.style.background = '';
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        photoInput.files = dataTransfer.files;
        photoInput.dispatchEvent(new Event('change'));
    }
});

// Generate Card
function generateCard() {
    let firstError = null;

    requiredFields.forEach(field => {
        field.classList.remove('error');
        if (!field.value.trim()) {
            field.classList.add('error');
            if (!firstError) firstError = field;

            const clearError = () => {
                field.classList.remove('error');
                field.removeEventListener('input', clearError);
            };
            field.addEventListener('input', clearError);
        }
    });

    if (firstError) {
        firstError.focus();
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('Please fill all 4 required fields', 'error');
        return;
    }

    if (!uploadedPhotoData) {
        showToast('Please upload a student photo', 'error');
        photoUpload.style.animation = 'shake 0.5s ease';
        setTimeout(() => { photoUpload.style.animation = ''; }, 500);
        return;
    }

    // Fill card
    document.getElementById('displayCollegeName').textContent = document.getElementById('collegeName').value;
    document.getElementById('displayName').textContent = document.getElementById('studentName').value;
    document.getElementById('displayRollNo').textContent = document.getElementById('rollNo').value;
    document.getElementById('displayCourse').textContent = document.getElementById('course').value;

    const dobVal = document.getElementById('dob').value;
    if (dobVal) {
        const d = new Date(dobVal);
        document.getElementById('displayDob').textContent = d.toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric'
        });
    }

    document.getElementById('displayBloodGroup').textContent = document.getElementById('bloodGroup').value || '-';
    document.getElementById('displayValidUpto').textContent = document.getElementById('validUpto').value || '-';
    document.getElementById('displayPhone').textContent = document.getElementById('phone').value || '-';
    document.getElementById('displayAddress').textContent = document.getElementById('address').value || '-';
    document.getElementById('cardPhoto').src = uploadedPhotoData;

    // College logo initial
    const collegeName = document.getElementById('collegeName').value;
    document.querySelector('.logo-text').textContent = collegeName.charAt(0).toUpperCase();

    // Generate barcode
    generateBarcode(document.getElementById('rollNo').value);

    // Card animation
    const card = document.getElementById('idCard');
    card.style.animation = 'none';
    card.offsetHeight;
    card.style.animation = 'cardPop 0.6s cubic-bezier(0.68, -0.55, 0.27, 1.55)';

    // Scroll to card on mobile
    if (window.innerWidth <= 960) {
        document.querySelector('.card-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    showToast('ID Card generated!', 'success');
}

// Generate Barcode Visual
function generateBarcode(text) {
    const container = document.getElementById('barcodeLines');
    container.innerHTML = '';

    const chars = text.split('');
    const seed = chars.reduce((acc, c) => acc + c.charCodeAt(0), 0);

    for (let i = 0; i < 35; i++) {
        const span = document.createElement('span');
        const pseudoRand = ((seed * (i + 1) * 7 + i * 13) % 5);

        if (pseudoRand === 0) {
            span.style.width = '1px';
            span.style.height = '18px';
        } else if (pseudoRand === 1) {
            span.style.width = '2px';
            span.style.height = '25px';
        } else if (pseudoRand === 2) {
            span.style.width = '3px';
            span.style.height = '22px';
        } else if (pseudoRand === 3) {
            span.style.width = '1.5px';
            span.style.height = '28px';
        } else {
            span.style.width = '2.5px';
            span.style.height = '20px';
        }

        container.appendChild(span);
    }

    document.getElementById('barcodeText').textContent = text.toUpperCase();
}

// Download as PDF
async function downloadCard() {
    // Block if not unlocked
    if (downloadBtn.classList.contains('btn-locked')) {
        showToast('Fill all 4 required fields first', 'error');
        return;
    }

    if (!uploadedPhotoData) {
        showToast('Please upload a student photo', 'error');
        return;
    }

    const card = document.getElementById('idCard');

    btn = downloadBtn;
    btn.classList.add('loading');
    const originalText = btn.textContent;
    btn.textContent = 'Generating...';

    try {
        const origTransform = card.style.transform;
        const origBoxShadow = card.style.boxShadow;
        card.style.transform = 'none';
        card.style.boxShadow = 'none';

        const canvas = await html2canvas(card, {
            scale: 3,
            useCORS: true,
            backgroundColor: '#ffffff',
            logging: false
        });

        card.style.transform = origTransform;
        card.style.boxShadow = origBoxShadow;

        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = 80;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        const x = (pdfWidth - imgWidth) / 2;
        const y = (pdfHeight - imgHeight) / 2;

        pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);

        const name = document.getElementById('studentName').value || 'student';
        const roll = document.getElementById('rollNo').value || 'id';
        pdf.save(`ID_Card_${name.replace(/\s+/g, '_')}_${roll}.pdf`);

        showToast('PDF downloaded!', 'success');
    } catch (err) {
        console.error(err);
        showToast('Error generating PDF. Try again.', 'error');
    }

    btn.classList.remove('loading');
    btn.textContent = originalText;
}

// Reset Form
function resetForm() {
    document.getElementById('studentForm').reset();
    uploadedPhotoData = null;
    photoPreview.classList.remove('active');
    uploadPlaceholder.style.display = '';
    photoUpload.classList.remove('has-photo');

    // Remove all error states
    document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    requiredFields.forEach(f => f.classList.remove('filled'));

    // Reset progress
    progressFill.style.width = '0%';
    progressFill.classList.remove('done');
    filledCount.textContent = '0';
    progressHint.textContent = 'Fill Name, College, Roll No & Course to unlock download';
    progressHint.classList.remove('done');
    downloadBtn.classList.remove('btn-unlocked');
    downloadBtn.classList.add('btn-locked');

    // Reset card
    document.getElementById('displayCollegeName').textContent = 'College Name';
    document.getElementById('displayName').textContent = '-';
    document.getElementById('displayRollNo').textContent = '-';
    document.getElementById('displayCourse').textContent = '-';
    document.getElementById('displayDob').textContent = '-';
    document.getElementById('displayBloodGroup').textContent = '-';
    document.getElementById('displayValidUpto').textContent = '-';
    document.getElementById('displayPhone').textContent = '-';
    document.getElementById('displayAddress').textContent = '-';
    document.getElementById('cardPhoto').src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 120'%3E%3Crect fill='%23f0f0f5' width='100' height='120'/%3E%3Ccircle cx='50' cy='42' r='18' fill='%23ddd'/%3E%3Cellipse cx='50' cy='85' rx='28' ry='20' fill='%23ddd'/%3E%3C/svg%3E";
    document.getElementById('barcodeText').textContent = 'STU000000';
    document.querySelector('.logo-text').textContent = 'C';

    const container = document.getElementById('barcodeLines');
    container.innerHTML = '<span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>';

    showToast('Form reset', 'info');
}

// Toast Notification
function showToast(message, type) {
    type = type || 'info';
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toastIcon');
    const toastMessage = document.getElementById('toastMessage');

    toast.className = 'toast';
    toast.classList.add(type);

    if (type === 'success') toastIcon.textContent = '\u2713';
    else if (type === 'error') toastIcon.textContent = '\u2717';
    else toastIcon.textContent = 'i';

    toastMessage.textContent = message;

    void toast.offsetWidth;
    toast.classList.add('show');

    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}
