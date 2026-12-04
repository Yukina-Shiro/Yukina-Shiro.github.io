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

const material = new THREE.MeshBasicMaterial({
  map: texture,
});

const geometry = new THREE.SphereGeometry(2, 64, 32);

camera.position.z = 5;

const color = 0xffffff;
const intensity = 3;
const light = new THREE.AmbientLight(color, intensity);
scene.add(light);

function makeInstance(geometry, material, x) {
  const sphere = new THREE.Mesh(geometry, material);
  scene.add(sphere);

  sphere.position.x = x;

  return sphere;
}

const sphere = makeInstance(geometry, material, 0);

function render(time) {
  time *= 0.001; // convert time to seconds

  renderer.render(scene, camera);
}
renderer.setAnimationLoop(render);

function latLngToVector3(lat, lng, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/*

fetch(
  'https://api.restcountries.com/countries/v5?q=canada',
  { headers: { 'Authorization': 'Bearer rc_live_82f35facc4d7473486cd51dbfbdfce01' } }
)
  .then(function (response) { return response.json(); })
  .then(function (data) { console.log(data); });

*/
