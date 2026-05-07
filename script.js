document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('canvas-container');
    if (!container) return; // Защита для внутренних страниц без 3D

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const cupGroup = new THREE.Group();
    scene.add(cupGroup);

    const geometry = new THREE.BoxGeometry(1, 1, 1);
    
    const matWhite = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const matHighlight = new THREE.MeshLambertMaterial({ color: 0xeaeaea }); 
    const matEdgeShadow = new THREE.MeshLambertMaterial({ color: 0x888888 }); 
    
    const matCoffeeDark = new THREE.MeshLambertMaterial({ color: 0x1a0f0a });
    const matCoffeeLight = new THREE.MeshLambertMaterial({ color: 0x2c1408 });

    function addPixel(x, y, z, material) {
        const pixel = new THREE.Mesh(geometry, material);
        pixel.position.set(x, y, z);
        cupGroup.add(pixel);
    }

    const radius = 7;
    const height = 14;

    for (let y = 0; y < height; y++) {
        for (let x = -radius - 1; x <= radius + 1; x++) {
            for (let z = -radius - 1; z <= radius + 1; z++) {
                let dist = Math.sqrt(x * x + z * z);
                
                if (dist <= radius) {
                    if (y === 0 || y === 1) {
                        addPixel(x, y, z, y === 0 ? matEdgeShadow : matWhite);
                    } else if (dist >= radius - 1.2) {
                        let angle = Math.atan2(z, x);
                        if (angle > Math.PI/4 && angle < Math.PI) {
                            addPixel(x, y, z, matWhite);
                        } else if (dist > radius - 0.5) {
                            addPixel(x, y, z, matEdgeShadow);
                        } else {
                            addPixel(x, y, z, matHighlight);
                        }
                    } else if (y === height - 2) {
                        const coffeeMat = (Math.random() > 0.4) ? matCoffeeDark : matCoffeeLight;
                        addPixel(x, y, z, coffeeMat);
                    }
                }
            }
        }
    }

    const handleStartX = radius;
    for (let y = 3; y <= 9; y++) {
        for (let z = -1; z <= 1; z++) {
            if (y === 3 || y === 9) {
                addPixel(handleStartX, y, z, matWhite);
                addPixel(handleStartX + 1, y, z, matWhite);
                addPixel(handleStartX + 2, y, z, matEdgeShadow);
            } else {
                addPixel(handleStartX + 2, y, z, matWhite);
            }
        }
    }

    cupGroup.position.y = -7;

    const steamClusters = [];
    const clusterCount = 8;
    
    for (let i = 0; i < clusterCount; i++) {
        const cluster = new THREE.Group();
        
        const pixelsInCluster = 3 + Math.floor(Math.random() * 3);
        for(let j = 0; j < pixelsInCluster; j++) {
            const steamPixel = new THREE.Mesh(geometry, matWhite);
            steamPixel.position.set(
                (Math.random() - 0.5) * 1.5,
                (Math.random() - 0.5) * 1.5,
                (Math.random() - 0.5) * 1.5
            );
            cluster.add(steamPixel);
        }

        const startX = (Math.random() - 0.5) * (radius - 2);
        const startZ = (Math.random() - 0.5) * (radius - 2);
        const startY = height - 2 + Math.random() * 10;
        
        cluster.position.set(startX, startY, startZ);
        
        cluster.userData = {
            baseX: startX,
            speedY: 0.04 + Math.random() * 0.03,
            wobbleSpeed: 0.01 + Math.random() * 0.02,
            wobbleOffset: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.02
        };
        
        cupGroup.add(cluster);
        steamClusters.push(cluster);
    }

    const ambientLight = new THREE.AmbientLight(0xfff0f0, 0.8);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffe0e0, 0.6);
    dirLight.position.set(10, 20, 15);
    scene.add(dirLight);

    camera.position.set(0, 15, 38);
    camera.lookAt(0, 0, 0);

    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();
        
        cupGroup.rotation.y += 0.005;

        steamClusters.forEach(cluster => {
            const data = cluster.userData;
            cluster.position.y += data.speedY;
            cluster.position.x = data.baseX + Math.sin(elapsedTime * data.wobbleSpeed * 100 + data.wobbleOffset) * 2;
            
            cluster.rotation.y += data.rotationSpeed;
            cluster.rotation.z += data.rotationSpeed * 0.5;

            if (cluster.position.y > height + 12) {
                cluster.position.y = height - 2;
                cluster.userData.baseX = (Math.random() - 0.5) * (radius - 2);
                cluster.rotation.set(0,0,0);
            }
            
            const heightFactor = Math.max(0, 1 - (cluster.position.y - height) / 12);
            cluster.scale.setScalar(heightFactor * 0.9 + 0.1); 
        });
        
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
});