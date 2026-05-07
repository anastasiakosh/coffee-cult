document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('canvas-container');

    // 1. Инициализация сцены, камеры и рендерера
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false }); // antialias: false для жестких "пиксельных" краев
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Группа для вращения всей чашки
    const cupGroup = new THREE.Group();
    scene.add(cupGroup);

    // 2. Материалы и геометрия
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    
    // Определяем цвета (белый, серый для тени, 2 оттенка коричневого)
    const matWhite = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const matGrey = new THREE.MeshLambertMaterial({ color: 0xaaaaaa });
    const matCoffeeDark = new THREE.MeshLambertMaterial({ color: 0x3c2a1e });
    const matCoffeeLight = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });

    // Функция добавления одного 3D-пикселя (вокселя)
    function addPixel(x, y, z, material) {
        const pixel = new THREE.Mesh(geometry, material);
        pixel.position.set(x, y, z);
        cupGroup.add(pixel);
    }

    // 3. Построение 3D-модели (Воксельная сетка)
    const radius = 5;
    const height = 10;

    // Генерация дна и стенок
    for (let y = 0; y < height; y++) {
        for (let x = -radius - 1; x <= radius + 1; x++) {
            for (let z = -radius - 1; z <= radius + 1; z++) {
                // Вычисляем расстояние от центра (цилиндрическая форма)
                let dist = Math.sqrt(x * x + z * z);
                
                if (dist <= radius) {
                    if (y === 0) {
                        // Дно (нижний слой серый для объема)
                        addPixel(x, y, z, matGrey);
                    } else if (y === 1) {
                        // Внутреннее дно (белое)
                        addPixel(x, y, z, matWhite);
                    } else if (dist >= radius - 1.5) {
                        // Стенки чашки
                        addPixel(x, y, z, matWhite);
                    } else if (y === height - 2) {
                        // Поверхность кофе (чередование двух оттенков коричневого)
                        const coffeeMat = (Math.random() > 0.5) ? matCoffeeDark : matCoffeeLight;
                        addPixel(x, y, z, coffeeMat);
                    }
                }
            }
        }
    }

    // Построение ручки (сбоку по оси X)
    const handleStartX = radius;
    for (let y = 2; y <= 7; y++) {
        for (let z = -1; z <= 1; z++) { // Толщина ручки по оси Z
            if (y === 2 || y === 7) {
                addPixel(handleStartX, y, z, matWhite);
                addPixel(handleStartX + 1, y, z, matWhite);
                addPixel(handleStartX + 2, y, z, matWhite);
            } else {
                addPixel(handleStartX + 2, y, z, matWhite);
            }
        }
    }

    // Центрируем модель
    cupGroup.position.y = -5;

    // 4. Освещение
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7); // Базовый свет
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6); // Направленный свет для теней
    directionalLight.position.set(10, 20, 15);
    scene.add(directionalLight);

    // Установка камеры
    camera.position.set(0, 15, 25);
    camera.lookAt(0, 0, 0);

    // 5. Анимация
    function animate() {
        requestAnimationFrame(animate);
        
        // Чашка вращается вокруг своей оси Y
        cupGroup.rotation.y += 0.01;
        
        renderer.render(scene, camera);
    }
    animate();

    // Адаптивность при ресайзе окна
    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
});