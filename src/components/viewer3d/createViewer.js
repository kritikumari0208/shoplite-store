import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

/**
 * Plain Three.js viewer (no React inside), so the 3D lifecycle is explicit:
 * create, then load, then render loop, then dispose. React only mounts and
 * unmounts it.
 */
export function createViewer(container, url, cb) {
  let disposed = false

  // Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.domElement.style.touchAction = 'none'
  renderer.domElement.style.outline = 'none'
  container.appendChild(renderer.domElement)

  // Scene, with a soft studio environment that gives realistic reflections on fabric and wood.
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTexture

  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100)

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.2)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(2048, 2048)
  keyLight.shadow.radius = 6
  keyLight.shadow.bias = -0.0005
  scene.add(keyLight)

  // A ground plane that is invisible except for the shadow, so the model "sits" on the page.
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShadowMaterial({ opacity: 0.18 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  // Controls
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.enablePan = false
  controls.autoRotate = true
  controls.autoRotateSpeed = 1.2
  controls.maxPolarAngle = Math.PI / 2 - 0.04 // do not go below the floor
  controls.addEventListener('start', cb.onInteract)

  const home = { position: new THREE.Vector3(), target: new THREE.Vector3() }

  // Resize to the container
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container
    if (w === 0 || h === 0) return
    renderer.setSize(w, h, false)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)
  resize()

  renderer.setAnimationLoop(() => {
    controls.update()
    renderer.render(scene, camera)
  })

  // Load the model
  let gltf = null
  let variantNames = []

  new GLTFLoader().load(
    url,
    (loaded) => {
      if (disposed) return disposeObject(loaded.scene)
      gltf = loaded
      const model = loaded.scene
      const embeddedLights = []
      model.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true
          o.receiveShadow = true
        }
        // Some files bring their own lights (KHR_lights_punctual). Remove them
        // so every model gets the same studio lighting.
        if (o.isLight) embeddedLights.push(o)
      })
      for (const light of embeddedLights) light.removeFromParent()

      // Center the model, put it on the floor, and frame the camera around it.
      const box = new THREE.Box3().setFromObject(model)
      const size = box.getSize(new THREE.Vector3())
      const center = box.getCenter(new THREE.Vector3())
      model.position.sub(new THREE.Vector3(center.x, box.min.y, center.z))
      scene.add(model)

      const radius = size.length() / 2
      const fitDistance = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))
      home.target.set(0, size.y * 0.45, 0)
      home.position.set(fitDistance * 0.55, size.y * 0.45 + fitDistance * 0.3, fitDistance * 0.8)
      camera.near = radius / 100
      camera.far = fitDistance * 10
      camera.updateProjectionMatrix()
      controls.minDistance = radius * 1.2
      controls.maxDistance = fitDistance * 2
      applyHome()

      ground.scale.setScalar(radius * 8)
      keyLight.position.set(radius * 2, radius * 4, radius * 2)
      const s = keyLight.shadow.camera
      s.left = s.bottom = -radius * 2
      s.right = s.top = radius * 2
      s.near = 0.01
      s.far = radius * 10
      s.updateProjectionMatrix()

      const ext = loaded.userData.gltfExtensions?.KHR_materials_variants

      variantNames = ext?.variants.map((v) => v.name) ?? []
      cb.onLoad({ variants: variantNames })
    },
    (e) =>
      cb.onProgress(
        e.lengthComputable && e.total > 0 ? Math.round((e.loaded / e.total) * 100) : null,
      ),
    () => {
      if (!disposed)
        cb.onError('Could not load the 3D model. Please check your connection and try again.')
    },
  )

  function applyHome() {
    camera.position.copy(home.position)
    controls.target.copy(home.target)
    controls.update()
  }

  /**
   * KHR_materials_variants: the glTF file holds several colourways. Each mesh
   * says which material to use for each variant. This follows the official
   * three.js "gltf variants" example.
   */
  async function selectVariant(name) {
    if (!gltf) return
    const index = variantNames.indexOf(name)
    const parser = gltf.parser
    const jobs = []
    gltf.scene.traverse((object) => {
      const mesh = object
      const ext = mesh.userData.gltfExtensions?.KHR_materials_variants

      if (!mesh.isMesh || !ext) return
      mesh.userData.originalMaterial ??= mesh.material
      const mapping = ext.mappings.find((m) => m.variants.includes(index))
      if (!mapping) {
        mesh.material = mesh.userData.originalMaterial
        return
      }
      jobs.push(
        parser.getDependency('material', mapping.material).then((material) => {
          mesh.material = material
          parser.assignFinalMaterial(mesh)
        }),
      )
    })
    await Promise.all(jobs)
  }

  return {
    resetView: applyHome,
    setAutoRotate: (on) => {
      controls.autoRotate = on
    },
    selectVariant,
    dispose: () => {
      disposed = true
      renderer.setAnimationLoop(null)
      resizeObserver.disconnect()
      controls.removeEventListener('start', cb.onInteract)
      controls.dispose()
      if (gltf) disposeObject(gltf.scene)
      ground.geometry.dispose()
      ground.material.dispose()
      envTexture.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}

/** Free GPU memory: geometries, materials and their textures. */
function disposeObject(root) {
  root.traverse((o) => {
    const mesh = o
    if (!mesh.isMesh) return
    mesh.geometry.dispose()
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const m of materials) {
      for (const value of Object.values(m)) {
        if (value instanceof THREE.Texture) value.dispose()
      }
      m.dispose()
    }
  })
}

export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}
