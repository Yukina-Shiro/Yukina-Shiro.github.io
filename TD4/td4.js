import * as THREE from "three";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const loader = new THREE.TextureLoader();
const texture = loader.load("./images/earth_day_4096.jpg");
texture.colorSpace = THREE.SRGBColorSpace;

function render(time) {
  time *= 0.001; // convert time to seconds

  renderer.render(scene, camera);
}
renderer.setAnimationLoop(render);
