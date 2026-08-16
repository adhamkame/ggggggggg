document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('generator-form');
    const qrResult = document.getElementById('qr-result');
    const qrcodeDiv = document.getElementById('qrcode');
    const btnDownload = document.getElementById('btn-download');

    let qrCodeInstance = null;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const studentData = {
            name: document.getElementById('name').value.trim(),
            studentPhone: document.getElementById('studentPhone').value.trim(),
            guardianPhone: document.getElementById('guardianPhone').value.trim(),
            gradeLevel: document.getElementById('gradeLevel').value.trim(),
            group: document.getElementById('group').value.trim()
        };

        // Encode the student's data as a JSON string inside the QR code
        const qrText = JSON.stringify(studentData);

        // Clear any previously generated QR code
        qrcodeDiv.innerHTML = '';

        qrCodeInstance = new QRCode(qrcodeDiv, {
            text: qrText,
            width: 256,
            height: 256,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.H
        });

        qrResult.classList.remove('hidden');
        qrResult.scrollIntoView({ behavior: 'smooth' });
    });

    btnDownload.addEventListener('click', () => {
        // qrcodejs renders either a <canvas> or an <img> depending on the browser
        const canvas = qrcodeDiv.querySelector('canvas');
        const img = qrcodeDiv.querySelector('img');

        const studentName = document.getElementById('name').value.trim() || 'student';
        const fileName = `qr-${studentName.replace(/\s+/g, '_').toLowerCase()}.png`;

        let dataUrl;
        if (canvas) {
            dataUrl = canvas.toDataURL('image/png');
        } else if (img) {
            dataUrl = img.src;
        } else {
            return;
        }

        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
});