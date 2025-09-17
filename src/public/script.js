document.addEventListener('DOMContentLoaded', async () => {
    // --- Force CPU backend for TensorFlow.js ---
    await tf.ready();
    await tf.setBackend('webgl').catch(() => tf.setBackend('cpu'));
    console.log(`TensorFlow.js backend set to: ${tf.getBackend()}`);
    console.log('TensorFlow.js backend set to CPU.');

    // --- DOM Elements ---
    const statusMessage = document.getElementById('status-message');
    const video = document.getElementById('camera-feed');
    const overlay = document.getElementById('overlay');
    const startCameraBtn = document.getElementById('start-camera');
    const plateList = document.getElementById('plate-list');
    const manualForm = document.getElementById('manual-form');
    const manualPlateInput = document.getElementById('manual-plate');
    const manualDescriptionInput = document.getElementById('manual-description'); // Added
    const ctx = overlay.getContext('2d');

    // --- App State ---
    let model = null;
    let isDetecting = false;
    const detectionInterval = 1000; // ms
    const API_BASE_URL = '/api';

    // --- TensorFlow.js Model Loading ---
    async function loadModel() {
        statusMessage.textContent = 'Loading model...';
        try {
            const modelURL = '/models/yolov8n_plate_tfjs/model.json';
            model = await tf.loadGraphModel(modelURL);
            statusMessage.textContent = 'Model loaded. Ready to start camera.';
            startCameraBtn.disabled = false;
        } catch (error) {
            console.error('Error loading model:', error);
            statusMessage.textContent = 'Error loading model. Check console.';
        }
    }

    // --- Camera and Detection Logic ---
    async function startCamera() {
        startCameraBtn.disabled = true;
        statusMessage.textContent = 'Starting camera...';
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            video.srcObject = stream;
            video.play(); 

            video.addEventListener('loadeddata', () => {
                overlay.width = video.videoWidth;
                overlay.height = video.videoHeight;
                statusMessage.textContent = 'Camera active. Detecting...';
                setInterval(detectPlates, detectionInterval);
            });
        } catch (error) {
            console.error('Error accessing camera:', error);
            statusMessage.textContent = 'Could not access camera. Please grant permission.';
            startCameraBtn.disabled = false;
        }
    }

    async function detectPlates() {
        if (!model || isDetecting || video.readyState < 2) return;
        isDetecting = true;

        tf.engine().startScope();
        const tfVideo = tf.browser.fromPixels(video);
        const resized = tf.image.resizeBilinear(tfVideo, [640, 640]).div(255.0).expandDims(0);

        const predictions = await model.executeAsync(resized);
        const [boxes, scores] = predictions;
        const boxes_data = boxes.dataSync();
        const scores_data = scores.dataSync();

        ctx.clearRect(0, 0, overlay.width, overlay.height);

        for (let i = 0; i < scores_data.length; ++i) {
            if (scores_data[i] > 0.75) {
                const [y_min, x_min, y_max, x_max] = boxes_data.slice(i * 4, (i + 1) * 4);
                
                const width = (x_max - x_min) * overlay.width;
                const height = (y_max - y_min) * overlay.height;
                const x = x_min * overlay.width;
                const y = y_min * overlay.height;
                ctx.strokeStyle = '#FFFF00';
                ctx.lineWidth = 4;
                ctx.strokeRect(x, y, width, height);

                processDetectedPlate(x, y, width, height);
                isDetecting = false;
                tf.engine().endScope();
                return;
            }
        }

        isDetecting = false;
        tf.engine().endScope();
    }

    async function processDetectedPlate(x, y, width, height) {
        statusMessage.textContent = 'Plate detected! Processing...';
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = width;
        tempCanvas.height = height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(video, x, y, width, height, 0, 0, width, height);

        tempCanvas.toBlob(async (blob) => {
            const formData = new FormData();
            formData.append('plateImage', blob, 'plate.jpg');
            
            try {
                const response = await fetch('/api/plates/recognize', { method: 'POST', body: formData });
                if (!response.ok) throw new Error('Server recognition failed');
                
                const result = await response.json();
                if (result.plateNumber) {
                    await registerPlate(result.plateNumber, 'Detected by AI'); // Pass default description
                }
            } catch (error) {
                console.error('Error in recognition or registration:', error);
                statusMessage.textContent = 'Error processing plate. Try again.';
            }
        }, 'image/jpeg');
    }

    // --- API and UI Interaction ---
    async function registerPlate(plateNumber, description) { // Modified
        try {
            const response = await fetch(`${API_BASE_URL}/plates/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ plateNumber, description }), // Modified
            });
            if (!response.ok) {
                 const errorBody = await response.text();
                 throw new Error(`Server registration failed: ${response.status} ${errorBody}`);
            }

            const newPlate = await response.json();
            addPlateToList(newPlate.plateNumber, newPlate.timestamp, newPlate.description); // Modified
            statusMessage.textContent = `Plate ${newPlate.plateNumber} registered!`;
        } catch (error) {
            console.error('Error registering plate:', error);
        }
    }

    function addPlateToList(plateNumber, timestamp, description) { // Modified
        const date = new Date(timestamp).toLocaleString();
        const li = document.createElement('li');
        li.className = 'list-group-item bg-dark text-white d-flex justify-content-between align-items-center';
        li.innerHTML = `
            <div>
                <span class="fw-bold">${plateNumber}</span>
                <small class="d-block text-muted">${description || ''}</small>
            </div>
            <span class="badge bg-primary rounded-pill">${date}</span>`; // Modified
        plateList.prepend(li);
    }

    async function fetchInitialPlates() {
        try {
            const response = await fetch('/api/plates');
            if (!response.ok) throw new Error('Could not fetch plates');
            const plates = await response.json();
            plateList.innerHTML = '';
            plates.forEach(plate => addPlateToList(plate.plateNumber, plate.timestamp, plate.description)); // Modified
        } catch (error) {
            console.error('Error fetching initial plates:', error);
        }
    }

    // --- Event Listeners ---
    startCameraBtn.addEventListener('click', startCamera);

    manualForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const plate = manualPlateInput.value.trim().toUpperCase();
        const description = manualDescriptionInput.value.trim(); // Added
        if (plate) {
            await registerPlate(plate, description); // Modified
            manualPlateInput.value = '';
            manualDescriptionInput.value = ''; // Added
        }
    });

    // --- Initial Load ---
    startCameraBtn.disabled = true;
    loadModel();
    fetchInitialPlates();
});
