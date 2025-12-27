
// --- State ---

/**
 * @typedef {{
 *  w: number;
 *  h: number;
 *  x?: number;
 *  y?: number;
 *  rotate?: 90 | 180 | 270;
 * }} Monitor
 */


/**
 * @type {{
 *   ms: Monitor[];
 *   image: {
 *       src: string | null;
 *       el: HTMLImageElement | null;
 *       x: number;
 *       y: number;
 *       scale: number;
 *       width: number;
 *       height: number;
 *   },
 *   view: {
 *       panX: number;
 *       panY: number;
 *   },
 *   isDraggingImage: boolean;
 *   imgDragStartX: number;
 *   imgDragStartY: number;
 *   initialImgX: number;
 *   initialImgY: number;
 *   isPanningView: boolean;
 *   panStartX: number;
 *   panStartY: number;
 *   initialPanX: number;
 *   initialPanY: number;
 * }}
 */
const state = {
    ms: [
        { w: 1920, h: 1080 },
    ],
    image: {
        src: null,
        el: null,
        x: 0,
        y: 0,
        scale: 0.5, // Default view scale
        width: 0,
        height: 0
    },
    view: {
        panX: 0,
        panY: 0
    },
    // Dragging Image State
    isDraggingImage: false,
    imgDragStartX: 0,
    imgDragStartY: 0,
    initialImgX: 0,
    initialImgY: 0,

    // Panning View State
    isPanningView: false,
    panStartX: 0,
    panStartY: 0,
    initialPanX: 0,
    initialPanY: 0
};

// --- Elements ---
/**
 * @type {{
 *    stage: HTMLDivElement;
 *    world: HTMLDivElement;
 *    imgLayer: HTMLDivElement;
 *    monitors: HTMLDivElement[];
 *    holes: SVGRectElement[];
 *    configsContainer: HTMLDivElement;
 *    inputs: {
 *        upload: HTMLInputElement;
 *        monitors: {
 *          w: HTMLInputElement;
 *          h: HTMLInputElement;
 *          x?: HTMLInputElement;
 *          y?: HTMLInputElement;
 *        }[];
 *        zoom: HTMLInputElement;
 *        zoomText: HTMLSpanElement;
 *    };
 *    canvas: HTMLCanvasElement;
 *   addMonitorBtn: HTMLButtonElement;
 *   holesGroup: HTMLElement;
 *   spotlightSvg: HTMLCanvasElement;
 * }}
 * 
 * TODO: bỏ zoom và zoomText
 */
const els = {
    stage: /** @type {HTMLDivElement} */ (document.getElementById('stage')),
    spotlightSvg: /** @type {HTMLCanvasElement} */ (document.getElementById('spotlight-svg')),
    world: /** @type {HTMLDivElement} */ (document.getElementById('world')),
    imgLayer: /** @type {HTMLDivElement} */ (document.getElementById('img-layer')),
    monitors: [],
    holes: [],
    configsContainer: /** @type {HTMLDivElement} */ (document.getElementById('monitorConfigs')),
    inputs: {
        upload: /** @type {HTMLInputElement} */ (document.getElementById('uploadInput')),
        monitors: [
            {
                w: /** @type {HTMLInputElement} */ (document.getElementById('m1W')),
                h: /** @type {HTMLInputElement} */ (document.getElementById('m1H')),
            }
        ],
        zoom: /** @type {HTMLInputElement} */ (document.getElementById('zoomRange')),
        zoomText: /** @type {HTMLSpanElement} */ (document.getElementById('zoomVal'))
    },
    canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('processCanvas')),
    addMonitorBtn: /** @type {HTMLButtonElement} */ (document.getElementById('addMonitorBtn')),
    holesGroup: /** @type {HTMLElement} */ (document.getElementById('holes-group')),
};

// --- Initialization ---


function util_createMonitorDiv(index) {
    const monitorEl = document.createElement('div');
    monitorEl.id = `monitor${index + 1}`;
    monitorEl.className = 'monitor-frame';
    monitorEl.innerText = `Màn ${index + 1}`;

    console.log('Creating monitor element:', monitorEl);
    els.world.appendChild(monitorEl);
    els.monitors.push(monitorEl);


    // create hole element
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('id', `hole-monitor${index + 1}`);
    rect.setAttribute('fill', 'rgba(0,0,0,0.7)');
    els.holesGroup.appendChild(rect);
    els.holes.push(rect);

    // TODO: handle rotate 
}

function util_createInputSetForMonitor(index) {

    const inputSetDiv = document.createElement('div');
    inputSetDiv.className = 'bg-gray-100 dark:bg-gray-700 p-3 rounded-lg space-y-2';

    inputSetDiv.innerHTML = /* HTML */ `
            <div class="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg space-y-2">
            <div class="flex justify-between items-center">
                <label class="text-sm font-semibold text-orange-500 dark:text-orange-300">Màn hình ${index + 1} (Phụ/Dọc)</label>
                <i class="fa-solid fa-mobile-screen-button transform rotate-90 text-gray-600 dark:text-gray-400"></i>
            </div>
            <div class="grid grid-cols-2 gap-2">
                <div>
                    <label class="text-xs text-gray-600 dark:text-gray-400">Rộng (px)</label>
                    <input type="number" id="m${index + 1}W" value="1080">
                </div>
                <div>
                    <label class="text-xs text-gray-600 dark:text-gray-400">Cao (px)</label>
                    <input type="number" id="m${index + 1}H" value="1920">
                </div>
            </div>
            
            <hr class="border-gray-300 dark:border-gray-600 my-2">
            <label class="text-xs font-semibold text-gray-700 dark:text-gray-300">Vị trí Màn 2 so với Màn 1</label>
            
            <div class="grid grid-cols-2 gap-2">
                <div>
                    <label class="text-xs text-gray-600 dark:text-gray-400">Tọa độ X (Offset)</label>
                    <input type="number" id="m${index + 1}X" value="-1630" step="10">
                </div>
                <div>
                    <label class="text-xs text-gray-600 dark:text-gray-400">Tọa độ Y (Offset)</label>
                    <input type="number" id="m${index + 1}Y" value="-1030" step="10">
                </div>
            </div>
        </div>`;

    // insert into 
    els.configsContainer.insertBefore(inputSetDiv, els.addMonitorBtn);

    const inputSet = {
        w: /** @type {HTMLInputElement} */ (inputSetDiv.querySelector('#m' + (index + 1) + 'W')),
        h: /** @type {HTMLInputElement} */ (inputSetDiv.querySelector('#m' + (index + 1) + 'H')),
        x: /** @type {HTMLInputElement} */ (inputSetDiv.querySelector('#m' + (index + 1) + 'X')),
        y: /** @type {HTMLInputElement} */ (inputSetDiv.querySelector('#m' + (index + 1) + 'Y')),
    };

    // Add to els.inputs.monitors
    els.inputs.monitors.push(inputSet);
    return inputSet;
}

function init() {

    // 1.create div for each monitor
    for (let i = 0; i < state.ms.length; i++) util_createMonitorDiv(i);

    // 2. create input set for each monitor except the first
    for (let i = 1; i < state.ms.length; i++) util_createInputSetForMonitor(i);

    els.inputs.upload.addEventListener('change', handleUpload);

    els.inputs.monitors.forEach(inputSet => {
        Object.values(inputSet).forEach(input => {
            input.addEventListener('change', updateConfig);
        });
    });

    els.inputs.zoom.addEventListener('change', (e) => {
        state.image.scale = parseFloat(/** @type {*} */ (e.target).value);
        els.inputs.zoomText.innerText = Math.round(state.image.scale * 100) + '%';
        render();
    });

    // Mouse Events
    els.stage.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    // Scroll to Zoom
    els.stage.addEventListener('wheel', handleWheel, { passive: false });

    els.addMonitorBtn.addEventListener('click', addMonitor);

    // Initial Render
    updateConfig();
}

// --- Handlers ---

function handleUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            state.image.el = img;
            state.image.width = img.width;
            state.image.height = img.height;
            console.log('Loaded image:', img.width, img.height);
            state.image.src = /** @type {string} */(event.target.result);

            // Reset View Pan
            state.view.panX = 0;
            state.view.panY = 0;

            // Auto fit scale
            render();
        };
        img.src =  /** @type {string} */ (event.target.result);
    };
    reader.readAsDataURL(file);
}

function updateConfig() {
    for (let i = 0; i < state.ms.length; i++) {
        const monitor = state.ms[i];
        const inputSet = els.inputs.monitors[i];
        monitor.w = parseInt(inputSet.w.value) || monitor.w;
        monitor.h = parseInt(inputSet.h.value) || monitor.h;
        if (i > 0) { // For monitors other than the first, update x/y
            monitor.x = parseInt(inputSet.x.value) || monitor.x || 0;
            monitor.y = parseInt(inputSet.y.value) || monitor.y || 0;
        }
    }
    render();
}

function addMonitor() {
    state.ms.push({ w: 1080, h: 1920, x: -1080, y: -420 });


    const newIndex = state.ms.length - 1;
    const inputSet = util_createInputSetForMonitor(newIndex);
    util_createMonitorDiv(newIndex);

    Object.values(inputSet).forEach(input => {
        input.addEventListener('input', updateConfig);
    });

    render();
    updateConfig();
}

function handleMouseDown(e) {
    // Middle Mouse Button (Button 1) -> Pan View
    if (e.button === 1) {
        e.preventDefault();
        state.isPanningView = true;
        state.panStartX = e.clientX;
        state.panStartY = e.clientY;
        state.initialPanX = state.view.panX;
        state.initialPanY = state.view.panY;
        els.stage.style.cursor = 'move';
        return;
    }

    // Left Mouse Button (Button 0) -> Drag Image
    if (e.button === 0 && state.image.el) {
        state.isDraggingImage = true;
        state.imgDragStartX = e.clientX;
        state.imgDragStartY = e.clientY;
        state.initialImgX = state.image.x;
        state.initialImgY = state.image.y;
        els.stage.style.cursor = 'grabbing';
    }
}

function handleMouseMove(e) {
    // Panning View
    if (state.isPanningView) {
        e.preventDefault();
        const dx = e.clientX - state.panStartX;
        const dy = e.clientY - state.panStartY;
        state.view.panX = state.initialPanX + dx;
        state.view.panY = state.initialPanY + dy;
        render();
        return;
    }

    // Dragging Image
    if (state.isDraggingImage) {
        e.preventDefault();
        // We divide by scale so the image moves 1:1 with mouse regardless of zoom
        const dx = (e.clientX - state.imgDragStartX) / state.image.scale;
        const dy = (e.clientY - state.imgDragStartY) / state.image.scale;
        state.image.x = state.initialImgX + dx;
        state.image.y = state.initialImgY + dy;
        render();
    }
}

function handleMouseUp() {
    state.isDraggingImage = false;
    state.isPanningView = false;
    els.stage.style.cursor = 'grab';
}

function handleWheel(e) {
    e.preventDefault();
    // Just zoom scaling
    const scaleStep = 0.05;
    let newScale = state.image.scale;
    if (e.deltaY < 0) newScale += scaleStep;
    else newScale -= scaleStep;

    newScale = Math.min(Math.max(newScale, 0.05), 5);

    state.image.scale = newScale;
    els.inputs.zoom.value = newScale + '';
    els.inputs.zoomText.innerText = Math.round(newScale * 100) + '%';
    render();
}

function resetView() {
    state.view.panX = 0;
    state.view.panY = 0;
    render();
}

// --- Rendering ---

function render() {
    const s = state.image.scale;

    // 1. Position the World (View Pan)
    // The #world is centered by CSS (top 50% left 50%).
    // We add the pan offset.
    els.world.style.transform = `translate(${state.view.panX}px, ${state.view.panY}px)`;


    // 2. Render Monitors
    els.monitors.forEach((monitorEl, index, arr) => {
        const monitor = state.ms[index];
        const monitor1 = state.ms[0];
        const halfMW = (monitor.w * s) / 2;
        const halfMH = (monitor.h * s) / 2;

        let left, top;
        if (index === 0) {
            // Monitor 1 centered on origin
            left = -halfMW;
            top = -halfMH;
        } else {

            left = (monitor.x * s) - halfMW;
            top = (monitor.y * s) - halfMH;
            monitorEl.style.transform = 'none';
        }

        monitorEl.style.width = `${monitor.w * s}px`;
        monitorEl.style.height = `${monitor.h * s}px`;
        monitorEl.style.left = `${left}px`;
        monitorEl.style.top = `${top}px`;
    });

    // 3. Render Image
    if (state.image.el) {
        els.imgLayer.style.backgroundImage = `url(${state.image.src})`;
        els.imgLayer.style.width = `${state.image.width}px`;
        els.imgLayer.style.height = `${state.image.height}px`;
        els.imgLayer.style.backgroundSize = 'contain';

        // TODO: fix image position when zoomed

        const imgHalfW = (state.image.width * s) / 2;
        const imgHalfH = (state.image.height * s) / 2;

        const imgX = -imgHalfW + (state.image.x * s);
        const imgY = -imgHalfH + (state.image.y * s);

        els.imgLayer.style.width = `${state.image.width * s}px`;
        els.imgLayer.style.height = `${state.image.height * s}px`;
        els.imgLayer.style.left = `${imgX}px`;
        els.imgLayer.style.top = `${imgY}px`;
    } else {
        els.imgLayer.style.backgroundImage = 'none';
    }


    const contentRect = els.stage.getBoundingClientRect();

    const svgWidth = contentRect.width;
    const svgHeight = contentRect.height;
    // 4. Render Holes
    els.holes.forEach((rectEl, index) => {
        const monitor = state.ms[index];
        const monitor1 = state.ms[0];
        const halfMW = (monitor.w * s) / 2;
        const halfMH = (monitor.h * s) / 2;

        let left, top;
        if (index === 0) {
            // Monitor 1 centered on origin
            left = (svgWidth / 2) - halfMW + state.view.panX;
            top = (svgHeight / 2) - halfMH + state.view.panY;
        } else {

            left = (svgWidth / 2) + (monitor.x * s) - halfMW + state.view.panX;
            top = (svgHeight / 2) + (monitor.y * s) - halfMH + state.view.panY;
        }

        rectEl.setAttribute('x', `${left}`);
        rectEl.setAttribute('y', `${top}`);
        rectEl.setAttribute('width', `${monitor.w * s}`);
        rectEl.setAttribute('height', `${monitor.h * s}`);
    });
}

// --- Export Logic ---

async function downloadMonitor() {
    if (!state.image.el) {
        alert("Vui lòng tải ảnh lên trước!");
        return;
    }

    // how to download multiple monitors as zip?
    // @ts-expect-error
    const zip = new JSZip();

    for (let i = 0; i < state.ms.length; i++) {
        let mW, mH, mX, mY;

        const monitor = state.ms[i];

        mW = monitor.w;
        mH = monitor.h;
        mX = monitor.x || 0;
        mY = monitor.y || 0;

        els.canvas.width = mW;
        els.canvas.height = mH;

        const ctx = els.canvas.getContext('2d');

        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, mW, mH);


        const sx = - mW / 2 + state.image.width / 2 + (mX - state.image.x);
        const sy = - mH / 2 + state.image.height / 2 + (mY - state.image.y);
        const sWidth = mW;
        const sHeight = mH;

        ctx.drawImage(
            state.image.el,
            sx,
            sy,
            sWidth,
            sHeight,
            0,
            0,
            mW,
            mH
        );

        await new Promise((resolve) => {
            els.canvas.toBlob((blob) => {
                if (blob) {
                    zip.file(`monitor_${i + 1}_wallpaper.png`, blob);
                }
                resolve();

                // test open new tab view
                resolve();
            }, 'image/png', 1);
        });
    }

    await zip.generateAsync({ type: 'blob' }).then((content) => {
        // @ts-expect-error
        saveAs(content, 'wallpapers.zip');
    });

    
}

init();

// --- Theme Toggle ---
function initTheme() {
    const themeToggleBtn = /** @type {HTMLElement} */ (document.getElementById('themeToggle'));
    const html = document.documentElement;

    // Check local storage or system preference
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        html.classList.add('dark');
    } else {
        html.classList.remove('dark');
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            html.classList.toggle('dark');
            if (html.classList.contains('dark')) {
                localStorage.theme = 'dark';
            } else {
                localStorage.theme = 'light';
            }
        });
    }
}

initTheme();