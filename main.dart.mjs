// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: x0 => new Int16Array(x0),
      AC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      AD: x0 => x0.clientX,
      AE: (x0,x1) => x0.getComputedStyle(x1),
      AF: x0 => x0.right,
      AG: x0 => x0.pathname,
      AH: x0 => x0.clipboard,
      AI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      AJ: () => globalThis.Module_soloud._isInited(),
      AK: (x0,x1) => { x0.target = x1 },
      AL: (x0,x1,x2) => x0.setAttribute(x1,x2),
      AM: (x0,x1) => { x0.multiple = x1 },
      AN: (x0,x1,x2,x3) => globalThis.Module_soloud._initEngine(x0,x1,x2,x3),
      B: s => printToConsole(s),
      BB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      BC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      BD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      BE: x0 => x0.documentElement,
      BF: x0 => x0.clientY,
      BG: (x0,x1) => x0.querySelectorAll(x1),
      BH: (x0,x1) => x0.writeText(x1),
      BI: x0 => x0.id,
      BJ: (x0,x1) => globalThis.Module_soloud._setPause(x0,x1),
      BK: (x0,x1) => { x0.href = x1 },
      BL: (x0,x1) => { x0.allowFullscreen = x1 },
      BM: (x0,x1) => { x0.draggable = x1 },
      BN: () => globalThis.Module_soloud._disposeAllSound(),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => new Uint16Array(x0),
      CC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      CD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      CE: x0 => x0.computedStyleMap(),
      CF: x0 => x0.clientX,
      CG: (x0,x1) => x0.requestAnimationFrame(x1),
      CH: x0 => x0.unlock(),
      CI: x0 => x0.offsetHeight,
      CJ: (x0,x1) => globalThis.Module_soloud._seek(x0,x1),
      CK: (x0,x1) => x0.createElement(x1),
      CL: (x0,x1) => { x0.allow = x1 },
      CM: (x0,x1) => { x0.type = x1 },
      CN: () => globalThis.Module_soloud._dispose(),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: x0 => new Int32Array(x0),
      DC: (x0,x1) => x0.querySelector(x1),
      DD: (x0,x1) => x0.closest(x1),
      DE: (x0,x1) => x0.get(x1),
      DF: x0 => x0.changedTouches,
      DG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DH: (x0,x1) => x0.lock(x1),
      DI: x0 => x0.offsetWidth,
      DJ: x0 => globalThis.Module_soloud._malloc(x0),
      DK: () => globalThis.document,
      DL: (x0,x1) => { x0.height = x1 },
      DM: (x0,x1,x2) => globalThis.Module_soloud._addAudioDataStream(x0,x1,x2),
      DN: () => globalThis.Module_soloud._createWorkerInWasm(),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      EC: (x0,x1) => x0.item(x1),
      ED: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      EE: (o, p) => p in o,
      EF: x0 => x0.key,
      EG: x0 => x0.now(),
      EH: x0 => x0.orientation,
      EI: x0 => x0.stopPropagation(),
      EJ: (x0,x1,x2,x3,x4,x5,x6) => globalThis.Module_soloud._play(x0,x1,x2,x3,x4,x5,x6),
      EK: x0 => x0.naturalHeight,
      EL: (x0,x1) => { x0.width = x1 },
      EM: x0 => globalThis.Module_soloud._resetBufferStream(x0),
      EN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      F: () => new Error().stack,
      FB: x0 => new Uint32Array(x0),
      FC: x0 => x0.length,
      FD: (handle) => clearTimeout(handle),
      FE: (x0,x1) => { x0.textContent = x1 },
      FF: x0 => x0.identifier,
      FG: x0 => x0.performance,
      FH: (x0,x1) => x0.querySelector(x1),
      FI: x0 => x0.disabled,
      FJ: (x0,x1) => globalThis.Module_soloud.getValue(x0,x1),
      FK: x0 => x0.naturalWidth,
      FL: (x0,x1) => { x0.border = x1 },
      FM: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => globalThis.Module_soloud._setBufferStream(x0,x1,x2,x3,x4,x5,x6,x7,x8),
      FN: (x0,x1) => { x0.onmessage = x1 },
      G: s => JSON.stringify(s),
      GB: x0 => new Float32Array(x0),
      GC: (x0,x1) => x0.querySelectorAll(x1),
      GD: x0 => x0.maxTouchPoints,
      GE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GF: x0 => x0.touches,
      GG: (d, digits) => d.toFixed(digits),
      GH: (x0,x1) => { x0.title = x1 },
      GI: (x0,x1) => { x0.min = x1 },
      GJ: x0 => globalThis.Module_soloud._free(x0),
      GK: (x0,x1) => x0.createElement(x1),
      GL: x0 => x0.style,
      GM: x0 => x0.getTracks(),
      GN: () => globalThis.Module_soloud.wasmWorker,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      HC: (x0,x1) => x0.getAttribute(x1),
      HD: x0 => x0.platform,
      HE: x0 => x0.matches,
      HF: x0 => x0.pressure,
      HG: x0 => x0.maxHeight,
      HH: (x0,x1) => x0.vibrate(x1),
      HI: (x0,x1) => { x0.max = x1 },
      HJ: x0 => globalThis.Module_soloud._getLength(x0),
      HK: (x0,x1) => { x0.pointerEvents = x1 },
      HL: (x0,x1) => { x0.src = x1 },
      HM: x0 => x0.stop(),
      HN: x0 => x0.input,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Float64Array(x0),
      IC: x0 => x0.remove(),
      ID: s => new Date(s * 1000).getTimezoneOffset() * 60,
      IE: (x0,x1) => x0.matchMedia(x1),
      IF: x0 => x0.tiltY,
      IG: x0 => x0.maxWidth,
      IH: x0 => x0.arrayBuffer(),
      II: (x0,x1) => { x0.disabled = x1 },
      IJ: (x0,x1,x2) => globalThis.Module_soloud.setValue(x0,x1,x2),
      IK: (x0,x1) => { x0.height = x1 },
      IL: x0 => x0.name,
      IM: (x0,x1) => x0.cancelAnimationFrame(x1),
      IN: x0 => globalThis.Module_soloud._disposeSound(x0),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (x0,x1) => x0.appendChild(x1),
      JD: Date.now,
      JE: x0 => x0.matches,
      JF: x0 => x0.tiltX,
      JG: x0 => x0.minHeight,
      JH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      JI: (x0,x1) => { x0.scrollLeft = x1 },
      JJ: (x0,x1,x2,x3,x4) => globalThis.Module_soloud._loadMem(x0,x1,x2,x3,x4),
      JK: (x0,x1) => { x0.width = x1 },
      JL: (x0,x1) => ({sysex: x0,software: x1}),
      JM: x0 => ({video: x0}),
      JN: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: x0 => new ArrayBuffer(x0),
      KC: (x0,x1) => x0.append(x1),
      KD: (x0,x1) => x0.contains(x1),
      KE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      KF: x0 => x0.pointerType,
      KG: x0 => x0.minWidth,
      KH: x0 => x0.status,
      KI: (x0,x1) => { x0.spellcheck = x1 },
      KJ: x0 => globalThis.Module_soloud._stop(x0),
      KK: x0 => x0.style,
      KL: (x0,x1) => x0.requestMIDIAccess(x1),
      KM: (x0,x1) => x0.getUserMedia(x1),
      KN: (x0,x1) => x0.getContext(x1),
      L: o => o === undefined,
      LB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      LC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      LD: (decoder, codeUnits) => decoder.decode(codeUnits),
      LE: f => f.dartFunction,
      LF: x0 => x0.pointerId,
      LG: (x0,x1) => x0.removeProperty(x1),
      LH: (x0,x1) => x0.fetch(x1),
      LI: (x0,x1) => { x0.disabled = x1 },
      LJ: x0 => globalThis.Module_soloud._getIsValidVoiceHandle(x0),
      LK: (x0,x1) => { x0.src = x1 },
      LL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LM: x0 => globalThis.FilesetResolver.forVisionTasks(x0),
      LN: (x0,x1) => { x0.height = x1 },
      M: o => String(o),
      MB: (x0,x1,x2) => new DataView(x0,x1,x2),
      MC: x0 => x0.style,
      MD: () => new TextDecoder("utf-8", {fatal: true}),
      ME: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MF: x0 => x0.getCoalescedEvents(),
      MG: (x0,x1) => x0.add(x1),
      MH: x0 => x0.content,
      MI: (a, i) => a.splice(i, 1),
      MJ: (x0,x1) => globalThis.Module_soloud._setVolume(x0,x1),
      MK: () => globalThis.document,
      ML: (x0,x1) => { x0.onstatechange = x1 },
      MM: (x0,x1) => globalThis.HandLandmarker.createFromOptions(x0,x1),
      MN: (x0,x1) => { x0.width = x1 },
      N: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      NB: (o, p) => o[p],
      NC: x0 => x0.debugShowSemanticsNodes,
      ND: () => new TextDecoder("utf-8", {fatal: false}),
      NE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      NF: s => s.trimLeft(),
      NG: x0 => x0.data,
      NH: x0 => x0.document,
      NI: a => a.pop(),
      NJ: x0 => ({mode: x0}),
      NK: x0 => x0.src,
      NL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      NM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NN: (x0,x1) => x0.transferFromImageBitmap(x1),
      O: (x0,x1) => x0.didCreateEngineInitializer(x1),
      OB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      OC: o => o,
      OD: (a, i, v) => a[i] = v,
      OE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      OF: (a, s) => a.join(s),
      OG: (x0,x1) => x0.removeAttribute(x1),
      OH: () => typeof dartUseDateNowForTicks !== "undefined",
      OI: x0 => new WeakRef(x0),
      OJ: x0 => globalThis.showDirectoryPicker(x0),
      OK: x0 => x0.close(),
      OL: x0 => x0.id,
      OM: (x0,x1) => x0.requestAnimationFrame(x1),
      ON: x0 => x0.rasterEndMilliseconds,
      P: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      PC: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      PD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      PE: (o, i) => o[i],
      PF: (x0,x1) => x0.error(x1),
      PG: (x0,x1) => { x0.value = x1 },
      PH: () => Date.now(),
      PI: x0 => x0.deref(),
      PJ: x0 => ({filters: x0}),
      PK: x0 => x0.height,
      PL: x0 => x0.forEach,
      PM: (x0,x1,x2) => x0.detectForVideo(x1,x2),
      PN: x0 => x0.rasterStartMilliseconds,
      Q: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      QB: o => o.byteOffset,
      QC: (x0,x1) => x0.warn(x1),
      QD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      QE: o => o.length,
      QF: () => globalThis.console,
      QG: (x0,x1) => { x0.value = x1 },
      QH: () => 1000 * performance.now(),
      QI: () => globalThis.WeakRef,
      QJ: (x0,x1) => x0.requestDevice(x1),
      QK: x0 => x0.width,
      QL: x0 => x0.outputs,
      QM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QN: x0 => x0.imageBitmaps,
      R: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      RB: o => o.buffer,
      RC: x0 => x0.console,
      RD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      RE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      RF: s => s.trimRight(),
      RG: x0 => x0.value,
      RH: x0 => new Uint8Array(x0),
      RI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      RJ: x0 => x0.open(),
      RK: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      RL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      RM: x0 => x0.readyState,
      RN: x0 => x0.canvasKitMaximumSurfaces,
      S: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      SB: Function.prototype.call.bind(DataView.prototype.getUint8),
      SC: () => globalThis.window,
      SD: (s) => +s,
      SE: x0 => x0.language,
      SF: x0 => x0.blur(),
      SG: x0 => x0.selectionDirection,
      SH: (x0,x1,x2) => x0.slice(x1,x2),
      SI: (a, s, e) => a.slice(s, e),
      SJ: (x0,x1) => x0.selectConfiguration(x1),
      SK: (x0,x1) => x0.createImageBitmap(x1),
      SL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SM: (o, p, v) => o[p] = v,
      SN: x0 => x0.nextSibling,
      T: x0 => new Promise(x0),
      TB: (b, o) => new DataView(b, o),
      TC: (o, c) => o instanceof c,
      TD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      TE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      TF: x0 => x0.button,
      TG: x0 => x0.selectionStart,
      TH: (x0,x1) => x0.decode(x1),
      TI: (x0,x1,x2) => x0.open(x1,x2),
      TJ: (x0,x1) => x0.claimInterface(x1),
      TK: x0 => new Blob(x0),
      TL: x0 => x0.data,
      TM: x0 => x0.videoHeight,
      TN: (x0,x1) => x0.debug(x1),
      U: (x0,x1,x2) => x0.call(x1,x2),
      UB: (b, o, l) => new DataView(b, o, l),
      UC: (string, token) => string.split(token),
      UD: s => s.trim(),
      UE: () => globalThis.window.FinalizationRegistry,
      UF: (x0,x1) => x0.prepend(x1),
      UG: x0 => x0.selectionEnd,
      UH: (x0,x1) => x0.adoptText(x1),
      UI: () => globalThis.window,
      UJ: (x0,x1,x2) => x0.selectAlternateInterface(x1,x2),
      UK: x0 => x0.close(),
      UL: x0 => x0.id,
      UM: x0 => x0.videoWidth,
      UN: x0 => x0.baseURI,
      V: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      VB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      VC: o => o instanceof Array,
      VD: (x0,x1) => x0[x1],
      VE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VF: x0 => x0.parentElement,
      VG: x0 => x0.value,
      VH: x0 => x0.first(),
      VI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      VJ: (x0,x1,x2,x3,x4) => ({requestType: x0,recipient: x1,request: x2,value: x3,index: x4}),
      VK: x0 => x0.naturalHeight,
      VL: x0 => x0.name,
      VM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VN: x0 => x0.hostElement,
      W: x0 => new Array(x0),
      WB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      WC: (a, i) => a[i],
      WD: x0 => x0.index,
      WE: x0 => new window.FinalizationRegistry(x0),
      WF: x0 => x0.innerHeight,
      WG: x0 => x0.selectionDirection,
      WH: x0 => x0.next(),
      WI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      WJ: (x0,x1) => x0.controlTransferOut(x1),
      WK: x0 => x0.naturalWidth,
      WL: x0 => x0.forEach,
      WM: (x0,x1) => { x0.srcObject = x1 },
      WN: x0 => x0.location,
      X: o => [o],
      XB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      XC: a => a.length,
      XD: x0 => x0.unicode,
      XE: (x0,x1) => x0.unregister(x1),
      XF: x0 => x0.innerWidth,
      XG: x0 => x0.selectionStart,
      XH: x0 => x0.current(),
      XI: (a, i) => a.splice(i, 1)[0],
      XJ: (x0,x1,x2) => x0.transferIn(x1,x2),
      XK: (x0,x1) => { x0.src = x1 },
      XL: x0 => x0.inputs,
      XM: x0 => x0.mediaDevices,
      XN: (x0,x1) => x0.getModifierState(x1),
      Y: (o0, o1) => [o0, o1],
      YB: (t, s) => t.set(s),
      YC: (x0,x1) => x0.test(x1),
      YD: (x0,x1) => x0.exec(x1),
      YE: x0 => x0.preventDefault(),
      YF: x0 => x0.height,
      YG: x0 => x0.selectionEnd,
      YH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      YI: (x0,x1) => x0.getRandomValues(x1),
      YJ: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof DataView) return 1;
        return 2;
      },
      YK: x0 => x0.displayHeight,
      YL: (x0,x1) => { x0.onmidimessage = x1 },
      YM: x0 => x0.navigator,
      YN: x0 => x0.metaKey,
      Z: (o0, o1, o2) => [o0, o1, o2],
      ZB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      ZC: x0 => x0.userAgent,
      ZD: (x0,x1) => { x0.lastIndex = x1 },
      ZE: x0 => x0.parent,
      ZF: x0 => x0.width,
      ZG: (x0,x1) => { x0.name = x1 },
      ZH: x0 => x0.v8BreakIterator,
      ZI: () => globalThis.crypto,
      ZJ: x0 => x0.data,
      ZK: x0 => x0.displayWidth,
      ZL: () => globalThis.navigator,
      ZM: (x0,x1) => { x0.transform = x1 },
      ZN: x0 => x0.altKey,
      a: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      aB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      aC: x0 => x0.navigator,
      aD: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      aE: x0 => x0.timeStamp,
      aF: x0 => x0.clientHeight,
      aG: (x0,x1) => { x0.placeholder = x1 },
      aH: () => globalThis.Intl,
      aI: l => new DataView(new ArrayBuffer(l)),
      aJ: x0 => x0.endpointNumber,
      aK: x0 => x0.duration,
      aL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aM: (x0,x1) => { x0.objectFit = x1 },
      aN: x0 => x0.ctrlKey,
      b: (x0,x1,x2) => { x0[x1] = x2 },
      bB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      bC: Function.prototype.call.bind(String.prototype.toLowerCase),
      bD: o => o instanceof RegExp,
      bE: (x0,x1) => x0.hasAttribute(x1),
      bF: x0 => x0.clientWidth,
      bG: (x0,x1) => { x0.autocomplete = x1 },
      bH: (x0,x1) => x0.segment(x1),
      bI: (x0,x1,x2) => x0.setItem(x1,x2),
      bJ: x0 => x0.direction,
      bK: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      bL: (x0,x1,x2) => x0.addEventListener(x1,x2),
      bM: (x0,x1) => { x0.autoplay = x1 },
      bN: x0 => x0.isComposing,
      c: o => o,
      cB: Function.prototype.call.bind(DataView.prototype.getUint32),
      cC: Object.is,
      cD: x0 => x0.dotAll,
      cE: x0 => x0.type,
      cF: x0 => x0.isConnected,
      cG: (x0,x1) => { x0.type = x1 },
      cH: x0 => x0.index,
      cI: x0 => x0.localStorage,
      cJ: x0 => x0.endpoints,
      cK: (x0,x1) => x0.decode(x1),
      cL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cM: x0 => x0.userAgent,
      cN: x0 => x0.code,
      d: (o, p) => o[p],
      dB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      dC: x0 => x0.vendor,
      dD: x0 => x0.ignoreCase,
      dE: (x0,x1) => x0.getModifierState(x1),
      dF: x0 => x0.head,
      dG: (x0,x1) => { x0.name = x1 },
      dH: x0 => x0.next(),
      dI: (x0,x1) => x0.getItem(x1),
      dJ: x0 => x0.interfaceNumber,
      dK: x0 => x0.image,
      dL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dM: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      dN: x0 => x0.repeat,
      e: () => globalThis,
      eB: Function.prototype.call.bind(DataView.prototype.getInt32),
      eC: (x0,x1) => x0.createTextNode(x1),
      eD: x0 => x0.multiline,
      eE: x0 => x0.buttons,
      eF: (x0,x1) => { x0.content = x1 },
      eG: (x0,x1) => { x0.placeholder = x1 },
      eH: x0 => x0.value,
      eI: (o, p) => p in o,
      eJ: x0 => x0.interfaceClass,
      eK: x0 => x0.close(),
      eL: (x0,x1) => x0.removeChild(x1),
      eM: x0 => x0.history,
      eN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      f: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      fC: (x0,x1) => { x0.id = x1 },
      fD: s => s.toUpperCase(),
      fE: x0 => x0.ctrlKey,
      fF: (x0,x1) => { x0.name = x1 },
      fG: (x0,x1) => { x0.scrollTop = x1 },
      fH: x0 => x0.done,
      fI: x0 => x0.groups,
      fJ: x0 => x0.alternates,
      fK: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      fL: (o, a) => o + a,
      fM: x0 => x0.href,
      fN: (x0,x1) => x0.key(x1),
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: o => o instanceof Uint16Array,
      gC: (x0,x1) => { x0.nonce = x1 },
      gD: x0 => x0.flags,
      gE: x0 => x0.getBoundingClientRect(),
      gF: (x0,x1) => x0.removeChild(x1),
      gG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      gH: (o, m, a) => o[m].apply(o, a),
      gI: () => new AbortController(),
      gJ: x0 => x0.interfaces,
      gK: x0 => new window.ImageDecoder(x0),
      gL: x0 => x0.children,
      gM: x0 => x0.location,
      gN: x0 => x0.length,
      h: (x0,x1) => ({addView: x0,removeView: x1}),
      hB: Function.prototype.call.bind(DataView.prototype.getUint16),
      hC: x0 => x0.nonce,
      hD: x0 => x0.length,
      hE: x0 => x0.y,
      hF: x0 => x0.firstChild,
      hG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      hH: x0 => x0.iterator,
      hI: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      hJ: x0 => x0.configuration,
      hK: x0 => x0.name,
      hL: x0 => x0.firstChild,
      hM: () => new Array(),
      hN: (x0,x1) => x0.querySelector(x1),
      i: (l, r) => l === r,
      iB: o => o instanceof Int16Array,
      iC: () => globalThis.window.flutterConfiguration,
      iD: x0 => x0.classList,
      iE: x0 => x0.x,
      iF: x0 => x0.viewConstraints,
      iG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      iH: () => globalThis.Symbol,
      iI: (x0,x1) => globalThis.fetch(x0,x1),
      iJ: x0 => ({vendorId: x0}),
      iK: x0 => x0.repetitionCount,
      iL: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      iM: (x0,x1) => new WebSocket(x0,x1),
      iN: (x0,x1) => { x0.id = x1 },
      j: x0 => x0.random(),
      jB: Function.prototype.call.bind(DataView.prototype.getInt16),
      jC: (x0,x1) => x0.attachShadow(x1),
      jD: x0 => x0.relatedTarget,
      jE: x0 => x0.top,
      jF: x0 => x0.hostElement,
      jG: x0 => x0.keyCode,
      jH: (x0,x1) => new Intl.Segmenter(x0,x1),
      jI: (x0,x1) => x0.get(x1),
      jJ: () => globalThis.navigator.usb,
      jK: x0 => x0.frameCount,
      jL: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      jM: x0 => x0.reason,
      jN: x0 => x0.extraAssets,
      k: o => o,
      kB: o => o instanceof Uint8ClampedArray,
      kC: (x0,x1) => x0.createElement(x1),
      kD: x0 => x0.hasFocus(),
      kE: x0 => x0.left,
      kF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kG: (x0,x1) => x0.scrollIntoView(x1),
      kH: x0 => x0.Segmenter,
      kI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      kJ: () => globalThis.showDirectoryPicker,
      kK: x0 => x0.selectedTrack,
      kL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kM: x0 => x0.code,
      kN: x0 => x0.fontManifest,
      l: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      lB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      lC: x0 => x0.scale,
      lD: x0 => x0.shiftKey,
      lE: x0 => x0.scrollTop,
      lF: x0 => ({runApp: x0}),
      lG: x0 => x0.multiViewEnabled,
      lH: x0 => x0.buffer,
      lI: (x0,x1) => x0.forEach(x1),
      lJ: o => o.byteLength,
      lK: x0 => x0.completed,
      lL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lM: (o, t) => typeof o === t,
      lN: x0 => x0.assetManifest,
      m: () => globalThis.Math,
      mB: Function.prototype.call.bind(DataView.prototype.setInt32),
      mC: x0 => x0.visualViewport,
      mD: x0 => x0.body,
      mE: x0 => x0.offsetTop,
      mF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      mG: (x0,x1) => x0.replaceWith(x1),
      mH: x0 => x0.wasmMemory,
      mI: x0 => x0.name,
      mJ: x0 => x0.name,
      mK: x0 => x0.ready,
      mL: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mM: x0 => x0.data,
      mN: x0 => x0.buildConfig,
      n: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      nB: Function.prototype.call.bind(DataView.prototype.setUint32),
      nC: x0 => x0.devicePixelRatio,
      nD: x0 => x0.visibilityState,
      nE: x0 => x0.scrollLeft,
      nF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      nG: (x0,x1) => { x0.className = x1 },
      nH: () => globalThis.window._flutter_skwasmInstance,
      nI: x0 => x0.statusText,
      nJ: x0 => x0.close(),
      nK: x0 => x0.tracks,
      nL: (x0,x1) => x0.item(x1),
      nM: (x0,x1,x2) => x0.close(x1,x2),
      nN: x0 => x0.length,
      o: b => !!b,
      oB: Function.prototype.call.bind(DataView.prototype.setInt16),
      oC: x0 => x0.height,
      oD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      oE: x0 => x0.offsetLeft,
      oF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      oG: (x0,x1) => { x0.tabIndex = x1 },
      oH: () => new TextDecoder(),
      oI: x0 => x0.url,
      oJ: (x0,x1) => x0.write(x1),
      oK: () => globalThis.window.ImageDecoder,
      oL: () => new FileReader(),
      oM: (x0,x1) => x0.close(x1),
      oN: x0 => x0.getReader(),
      p: () => globalThis.document,
      pB: Function.prototype.call.bind(DataView.prototype.setUint16),
      pC: x0 => x0.width,
      pD: x0 => x0.disconnect(),
      pE: x0 => x0.offsetParent,
      pF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      pG: (x0,x1) => { x0.action = x1 },
      pH: (map, o, v) => map.set(o, v),
      pI: x0 => x0.status,
      pJ: x0 => x0.createWritable(),
      pK: x0 => x0.decode(),
      pL: (x0,x1) => x0.readAsArrayBuffer(x1),
      pM: x0 => x0.close(),
      pN: x0 => x0.value,
      q: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qB: Function.prototype.call.bind(DataView.prototype.setUint8),
      qC: x0 => x0.screen,
      qD: x0 => new Intl.Locale(x0),
      qE: x0 => x0.offsetY,
      qF: x0 => x0.history,
      qG: (x0,x1) => { x0.method = x1 },
      qH: (map, o) => map.get(o),
      qI: x0 => x0.getReader(),
      qJ: x0 => ({create: x0}),
      qK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      qL: x0 => ({type: x0}),
      qM: (x0,x1) => x0.send(x1),
      qN: x0 => x0.done,
      r: (x0,x1) => x0.focus(x1),
      rB: Function.prototype.call.bind(DataView.prototype.setInt8),
      rC: (string, times) => string.repeat(times),
      rD: x0 => x0.region,
      rE: x0 => x0.offsetX,
      rF: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      rG: (x0,x1) => { x0.noValidate = x1 },
      rH: () => new WeakMap(),
      rI: x0 => x0.read(),
      rJ: (x0,x1,x2) => x0.getFileHandle(x1,x2),
      rK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rL: (x0,x1) => new Blob(x0,x1),
      rM: x0 => x0.readyState,
      rN: x0 => x0.read(),
      s: () => ({}),
      sB: Function.prototype.call.bind(DataView.prototype.getInt8),
      sC: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      sD: x0 => x0.script,
      sE: (o, p, r) => o.replace(p, () => r),
      sF: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      sG: x0 => x0.click(),
      sH: x0 => x0.debugSkipFontRetryDelay,
      sI: x0 => x0.value,
      sJ: x0 => x0.arrayBuffer(),
      sK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      sL: x0 => x0.size,
      sM: (x0,x1) => { x0.binaryType = x1 },
      sN: x0 => x0.body,
      t: (o, p, v) => o[p] = v,
      tB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      tC: x0 => x0.tabIndex,
      tD: x0 => x0.language,
      tE: (o, p, r) => o.replaceAll(p, () => r),
      tF: o => Object.keys(o),
      tG: (x0,x1) => x0.getElementsByClassName(x1),
      tH: (x0,x1,x2) => x0.set(x1,x2),
      tI: x0 => x0.done,
      tJ: x0 => x0.getFile(),
      tK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tL: x0 => x0.name,
      tM: x0 => new BroadcastChannel(x0),
      tN: (x0,x1) => new OffscreenCanvas(x0,x1),
      u: () => [],
      uB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      uC: (x0,x1) => x0.contains(x1),
      uD: x0 => x0.languages,
      uE: x0 => x0.deltaMode,
      uF: x0 => x0.state,
      uG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      uH: x0 => x0.fontFallbackBaseUrl,
      uI: x0 => x0.cancel(),
      uJ: (x0,x1,x2) => x0.transferOut(x1,x2),
      uK: x0 => x0.send(),
      uL: x0 => x0.type,
      uM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uN: x0 => x0.assetBase,
      v: (a, i) => a.push(i),
      vB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      vC: x0 => x0.activeElement,
      vD: (x0,x1) => x0.observe(x1),
      vE: x0 => x0.deltaY,
      vF: x0 => x0.state,
      vG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      vH: (handle) => clearInterval(handle),
      vI: x0 => x0.body,
      vJ: x0 => new Blob(x0),
      vK: x0 => x0.status,
      vL: x0 => x0.result,
      vM: x0 => x0.close(),
      vN: x0 => x0.loader,
      w: x0 => new Int8Array(x0),
      wB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      wC: x0 => x0.parentNode,
      wD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      wE: x0 => x0.deltaX,
      wF: (x0,x1) => x0.go(x1),
      wG: (x0,x1) => x0.dispatchEvent(x1),
      wH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      wI: x0 => x0.headers,
      wJ: x0 => globalThis.URL.createObjectURL(x0),
      wK: x0 => x0.response,
      wL: x0 => x0.length,
      wM: (x0,x1) => x0.postMessage(x1),
      wN: () => globalThis._flutter,
      x: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      xB: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      xC: x0 => x0.tagName,
      xD: x0 => new ResizeObserver(x0),
      xE: x0 => x0.wheelDeltaY,
      xF: x0 => x0.hash,
      xG: (x0,x1) => x0.createEvent(x1),
      xH: () => Date.now(),
      xI: x0 => x0.signal,
      xJ: x0 => x0.click(),
      xK: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      xL: x0 => x0.files,
      xM: (x0,x1) => { x0.onmessage = x1 },
      y: x0 => new Uint8Array(x0),
      yB: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      yC: x0 => x0.target,
      yD: (x0,x1) => x0.getPropertyValue(x1),
      yE: x0 => x0.wheelDeltaX,
      yF: x0 => x0.location,
      yG: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      yH: (x0,x1) => x0.send(x1),
      yI: x0 => x0.abort(),
      yJ: x0 => globalThis.URL.revokeObjectURL(x0),
      yK: (x0,x1) => { x0.responseType = x1 },
      yL: (x0,x1) => { x0.display = x1 },
      yM: (x0,x1) => x0.removeItem(x1),
      z: x0 => new Uint8ClampedArray(x0),
      zB: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      zC: x0 => x0.clientY,
      zD: x0 => globalThis.parseFloat(x0),
      zE: x0 => x0.bottom,
      zF: x0 => x0.search,
      zG: x0 => x0.readText(),
      zH: x0 => x0.pop(),
      zI: (x0,x1) => globalThis.Module_soloud._scheduleStop(x0,x1),
      zJ: (x0,x1) => { x0.download = x1 },
      zK: () => new XMLHttpRequest(),
      zL: (x0,x1) => { x0.accept = x1 },
      zM: () => globalThis.Module_soloud._getVisualizationEnabled(),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
