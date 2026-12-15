// The float Japanese "best" model needs the portable non-SIMD WASM core.
const detect = require('../.tmp-python/ocr/node_modules/wasm-feature-detect');
detect.simd = async () => false;
detect.relaxedSimd = async () => false;
require('../.tmp-python/ocr/node_modules/tesseract.js/src/worker-script/node/index.js');
