import heroSmartFarm from './images/hero_smart_farm_1796547937126.jpg';
import leafTomatoBlight from './images/leaf_tomato_blight_1796547936437.jpg';
import leafCornRust from './images/leaf_corn_rust_1796547936801.jpg';
import leafPotatoBlight from './images/leaf_potato_blight_1796547937305.jpg';
import leafHealthyCrop from './images/leaf_healthy_crop_1796547937499.jpg';

export const ASSETS = {
  heroSmartFarm,
  leafTomatoBlight,
  leafCornRust,
  leafPotatoBlight,
  leafHealthyCrop,
};

export const PRESET_LEAF_SAMPLES = [
  {
    name: 'Tomato Early Blight',
    crop: 'Tomato',
    disease: 'Early Blight (Alternaria solani)',
    url: leafTomatoBlight,
  },
  {
    name: 'Corn Common Rust',
    crop: 'Corn',
    disease: 'Common Rust (Puccinia sorghi)',
    url: leafCornRust,
  },
  {
    name: 'Potato Late Blight',
    crop: 'Potato',
    disease: 'Late Blight (Phytophthora infestans)',
    url: leafPotatoBlight,
  },
  {
    name: 'Healthy Orchard Leaf',
    crop: 'Apple',
    disease: 'Healthy Leaf (No Pathogen)',
    url: leafHealthyCrop,
  },
];
