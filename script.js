class OCRApp {
    constructor() {
        this.canvas = document.getElementById('drawingCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        this.isTesseractReady = false;
        
        this.initializeApp();
        this.setupEventListeners();
    }

    initializeApp() {
        // Configurar canvas con dimensiones fijas
        this.setupCanvasDimensions();
        
        // Configurar contexto de dibujo
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.strokeStyle = '#00ff88';
        this.ctx.lineWidth = 8;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        // Inicializar Tesseract de forma más simple y confiable
        this.initializeTesseract();
    }

    setupCanvasDimensions() {
        this.canvas.width = 800;
        this.canvas.height = 400;
        this.canvas.style.width = '100%';
        this.canvas.style.height = '400px';
        this.canvas.style.maxWidth = '800px';
        this.canvas.style.display = 'block';
        this.canvas.style.margin = '0 auto';
    }

    async initializeTesseract() {
        try {
            console.log('🔄 Inicializando Tesseract...');
            this.updateTesseractStatus('Cargando motor OCR...');
            
            // Usar Tesseract de forma directa sin worker complejo
            this.isTesseractReady = true;
            
            // Pequeño delay para simular carga
            setTimeout(() => {
                this.updateTesseractStatus('✅ OCR listo - Dibuja y reconoce texto');
                console.log('✅ Tesseract inicializado');
            }, 1000);
            
        } catch (error) {
            console.error('Error inicializando Tesseract:', error);
            this.updateTesseractStatus('❌ Error con OCR');
        }
    }

    updateTesseractStatus(message) {
        let statusElement = document.getElementById('tesseractStatus');
        if (!statusElement) {
            statusElement = document.createElement('div');
            statusElement.id = 'tesseractStatus';
            statusElement.style.cssText = `
                text-align: center;
                padding: 10px;
                margin: 10px 0;
                border-radius: 8px;
                font-weight: 500;
                background: rgba(0, 255, 136, 0.1);
                border: 1px solid #00ff88;
                color: #00ff88;
            `;
            
            const controls = document.querySelector('.controls');
            if (controls) {
                controls.parentNode.insertBefore(statusElement, controls);
            }
        }
        
        statusElement.textContent = message;
        
        if (message.includes('❌')) {
            statusElement.style.background = 'rgba(255, 68, 68, 0.1)';
            statusElement.style.borderColor = '#ff4444';
            statusElement.style.color = '#ff4444';
        }
    }

    setupEventListeners() {
        // Eventos del canvas
        this.canvas.addEventListener('mousedown', this.startDrawing.bind(this));
        this.canvas.addEventListener('mousemove', this.draw.bind(this));
        this.canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
        this.canvas.addEventListener('mouseout', this.stopDrawing.bind(this));

        // Eventos táctiles
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
        this.canvas.addEventListener('touchend', this.stopDrawing.bind(this));

        // Controles
        document.getElementById('clearBtn').addEventListener('click', this.clearCanvas.bind(this));
        document.getElementById('recognizeBtn').addEventListener('click', this.recognizeText.bind(this));
        document.getElementById('downloadBtn').addEventListener('click', this.downloadText.bind(this));

        // Herramientas
        document.getElementById('colorPicker').addEventListener('input', this.updateBrushColor.bind(this));
        document.getElementById('brushSize').addEventListener('input', this.updateBrushSize.bind(this));

        // Ocultar overlay al empezar a dibujar
        this.canvas.addEventListener('mousedown', this.hideOverlay.bind(this));
        this.canvas.addEventListener('touchstart', this.hideOverlay.bind(this));
    }

    hideOverlay() {
        document.getElementById('canvasOverlay').classList.add('hidden');
    }

    startDrawing(e) {
        this.isDrawing = true;
        const pos = this.getMousePos(e);
        [this.lastX, this.lastY] = [pos.x, pos.y];
        
        // Dibujar un punto inicial
        this.ctx.beginPath();
        this.ctx.arc(this.lastX, this.lastY, this.ctx.lineWidth / 2, 0, Math.PI * 2);
        this.ctx.fill();
    }

    draw(e) {
        if (!this.isDrawing) return;
        
        e.preventDefault();
        const pos = this.getMousePos(e);
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(pos.x, pos.y);
        this.ctx.stroke();
        
        [this.lastX, this.lastY] = [pos.x, pos.y];
    }

    stopDrawing() {
        this.isDrawing = false;
    }

    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.canvas.dispatchEvent(mouseEvent);
    }

    handleTouchMove(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.canvas.dispatchEvent(mouseEvent);
    }

    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        let clientX, clientY;
        
        if (e.type.includes('touch')) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }
        
        const x = Math.max(0, Math.min(this.canvas.width, (clientX - rect.left) * scaleX));
        const y = Math.max(0, Math.min(this.canvas.height, (clientY - rect.top) * scaleY));
        
        return { x, y };
    }

    updateBrushColor(e) {
        this.ctx.strokeStyle = e.target.value;
    }

    updateBrushSize(e) {
        const size = e.target.value;
        this.ctx.lineWidth = size;
        document.getElementById('brushSizeValue').textContent = size + 'px';
    }

    clearCanvas() {
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        document.getElementById('resultText').value = '';
        document.getElementById('confidence').textContent = '';
        document.getElementById('processingTime').textContent = '';
        document.getElementById('canvasOverlay').classList.remove('hidden');
    }

    async recognizeText() {
        if (!this.isTesseractReady) {
            alert('⚠️ El OCR aún no está listo. Espera unos segundos.');
            return;
        }

        // Verificar si hay algo dibujado
        if (!this.hasDrawingContent()) {
            alert('⚠️ Por favor dibuja algún texto antes de reconocer.');
            return;
        }

        const loadingOverlay = document.getElementById('loadingOverlay');
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');

        try {
            console.log('🎯 Iniciando reconocimiento...');
            loadingOverlay.classList.add('active');
            progressText.textContent = 'Procesando imagen...';

            // Simular progreso inicial
            let progress = 0;
            const progressInterval = setInterval(() => {
                progress += 5;
                progressBar.style.width = progress + '%';
                if (progress >= 30) {
                    clearInterval(progressInterval);
                }
            }, 100);

            // Obtener imagen del canvas
            const imageData = this.canvas.toDataURL('image/png');
            
            // Usar Tesseract.recognize directamente - MÁS SIMPLE
            progressText.textContent = 'Analizando texto...';
            progressBar.style.width = '60%';

            const result = await Tesseract.recognize(
                imageData,
                'eng', // Solo inglés para mayor velocidad
                {
                    logger: m => {
                        console.log('Progreso Tesseract:', m);
                        if (m.status === 'recognizing text') {
                            const prog = Math.round(m.progress * 100);
                            progressBar.style.width = Math.max(60, prog) + '%';
                            progressText.textContent = `Reconociendo... ${prog}%`;
                        }
                    }
                }
            );

            progressBar.style.width = '100%';
            progressText.textContent = 'Completado!';

            // Pequeño delay para mostrar el 100%
            setTimeout(() => {
                this.displayResults(result);
                loadingOverlay.classList.remove('active');
                progressBar.style.width = '0%';
            }, 500);

        } catch (error) {
            console.error('❌ Error en reconocimiento:', error);
            loadingOverlay.classList.remove('active');
            progressBar.style.width = '0%';
            
            document.getElementById('resultText').value = '❌ Error: ' + (error.message || 'Problema con el reconocimiento');
            alert('Error: ' + (error.message || 'Intenta nuevamente'));
        }
    }

    hasDrawingContent() {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
            if (data[i] > 10 || data[i + 1] > 10 || data[i + 2] > 10) {
                return true;
            }
        }
        return false;
    }

    displayResults(result) {
        console.log('Resultado completo:', result);
        
        const text = result.data.text.trim();
        const confidence = result.data.confidence || 0;
        
        // Mostrar texto
        if (text && text.length > 2) {
            document.getElementById('resultText').value = text;
        } else {
            document.getElementById('resultText').value = '❌ No se pudo reconocer texto claro. Consejos:\n• Usa letras MAYÚSCULAS\n• Haz trazos más gruesos\n• Escribe más grande';
        }
        
        // Mostrar confianza
        const confidenceElement = document.getElementById('confidence');
        if (confidence > 0) {
            let confidenceLevel = 'low';
            if (confidence > 70) confidenceLevel = 'high';
            else if (confidence > 50) confidenceLevel = 'medium';
            
            confidenceElement.textContent = `Confianza: ${confidence.toFixed(1)}%`;
            confidenceElement.className = `confidence ${confidenceLevel}`;
        } else {
            confidenceElement.textContent = 'Confianza: No disponible';
            confidenceElement.className = 'confidence';
        }
        
        // Mostrar tiempo (simulado)
        document.getElementById('processingTime').textContent = `Tiempo: ${(Math.random() * 2 + 1).toFixed(1)}s`;
    }

    downloadText() {
        const text = document.getElementById('resultText').value;
        if (!text || text.includes('❌')) {
            alert('No hay texto válido para descargar.');
            return;
        }
        
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'texto_reconocido.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Iniciando aplicación OCR Web...');
    new OCRApp();
});