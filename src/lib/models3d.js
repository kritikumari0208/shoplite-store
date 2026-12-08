/**
 * DummyJSON has only 2D photos, so this maps a few furniture products to free
 * glTF sample models to show how a "View in 3D" feature works. In a real store
 * each product would have its own model URL from the catalogue API.
 */

const base = import.meta.env.BASE_URL
const KHRONOS = 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models'

const MODELS = {
  // "Annibale Colombo Sofa"
  12: {
    src: `${base}models/GlamVelvetSofa.glb`,
    name: 'Glam Velvet Sofa',
    author: 'Eric Chadwick, Wayfair LLC',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl: `${KHRONOS}/GlamVelvetSofa`,
  },
  // "Knoll Saarinen Executive Conference Chair"
  14: {
    src: `${base}models/SheenChair.glb`,
    name: 'Sheen Chair',
    author: 'Eric Chadwick, Wayfair LLC',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceUrl: `${KHRONOS}/SheenChair`,
  },
}

export const getModel3D = (productId) => MODELS[productId]
