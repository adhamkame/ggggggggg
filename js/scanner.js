document.addEventListener('DOMContentLoaded', () => {
    const scannerView = document.getElementById('scanner-view');
    const detailsView = document.getElementById('details-view');
    const btnManualScan = document.getElementById('btn-manual-scan');
    const btnScanAgain = document.getElementById('btn-scan-again');
    const btnPaid = document.getElementById('btn-paid');
    const btnAttended = document.getElementById('btn-attended');

    const readerId = 'reader';
    let html5QrCode = null;
    let isScanning = false;

    function startScanner() {
        html5QrCode = new Html5Qrcode(readerId);

        Html5Qrcode.getCameras().then((cameras) => {
            if (!cameras || cameras.length === 0) {
                alert('No camera found on this device.');
                return;
            }

            // Prefer a back/rear camera if one is available
            const rearCamera = cameras.find(c => /back|rear|environment/i.test(c.label));
            const cameraId = rearCamera ? rearCamera.id : cameras[0].id;

            html5QrCode.start(
                cameraId,
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 }
                },
                onScanSuccess,
                () => { /* ignore per-frame scan errors */ }
            ).then(() => {
                isScanning = true;
            }).catch((err) => {
                console.error('Unable to start scanning:', err);
                alert('Could not access the camera. Please check camera permissions.');
            });
        }).catch((err) => {
            console.error('Unable to get cameras:', err);
            alert('Could not access the camera. Please check camera permissions.');
        });
    }

    function stopScanner() {
        if (html5QrCode && isScanning) {
            return html5QrCode.stop().then(() => {
                isScanning = false;
                html5QrCode.clear();
            }).catch((err) => {
                console.error('Error stopping scanner:', err);
            });
        }
        return Promise.resolve();
    }

    function onScanSuccess(decodedText) {
        let studentData;
        try {
            studentData = JSON.parse(decodedText);
        } catch (e) {
            // Not JSON — ignore and keep scanning
            return;
        }

        stopScanner().then(() => {
            showStudentDetails(studentData);
        });
    }

    function showStudentDetails(data) {
        document.getElementById('display-name').textContent = data.name || '';
        document.getElementById('display-s-phone').textContent = data.studentPhone || '';
        document.getElementById('display-g-phone').textContent = data.guardianPhone || '';
        document.getElementById('display-grade').textContent = data.gradeLevel || '';
        document.getElementById('display-group').textContent = data.group || '';

        // Reset toggle buttons for the newly scanned student
        btnPaid.classList.remove('active');
        btnAttended.classList.remove('active');

        scannerView.classList.add('hidden');
        detailsView.classList.remove('hidden');
    }

    btnPaid.addEventListener('click', () => {
        btnPaid.classList.toggle('active');
    });

    btnAttended.addEventListener('click', () => {
        btnAttended.classList.toggle('active');
    });

    btnScanAgain.addEventListener('click', () => {
        detailsView.classList.add('hidden');
        scannerView.classList.remove('hidden');
        startScanner();
    });

    if (btnManualScan) {
        btnManualScan.addEventListener('click', () => {
            if (!isScanning) {
                startScanner();
            }
        });
    }

    startScanner();
});