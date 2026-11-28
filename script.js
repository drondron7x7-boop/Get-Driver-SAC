
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const scenes = [...document.querySelectorAll(".scene")];
  const template = document.getElementById("mascotTemplate");
  const previousButton = document.getElementById("prevButton");
  const nextButton = document.getElementById("nextButton");
  const nextLabel = document.getElementById("nextLabel");
  const nextArrow = document.getElementById("nextArrow");
  const replayButton = document.getElementById("replayButton");
  const dotsContainer = document.getElementById("sceneDots");
  const progressFill = document.getElementById("progressFill");
  const viewport = document.getElementById("viewport");
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  if (
    !scenes.length ||
    !template ||
    !previousButton ||
    !nextButton ||
    !nextLabel ||
    !nextArrow ||
    !replayButton ||
    !dotsContainer ||
    !progressFill ||
    !viewport
  ) {
    console.error(
      "No se encontraron los elementos necesarios de Get Driver."
    );
    return;
  }

  const documentIds = [
    "docDni",
    "docLicense",
    "docSoat",
    "docProperty",
    "docPolice",
    "docCriminal"
  ];

  const photoIds = [
    "photoFront",
    "photoBack",
    "photoLeft",
    "photoRight",
    "photoInsideFront",
    "photoInsideBack",
    "photoSelfie"
  ];

  const fieldIds = [
    "fullName",
    "documentType",
    "documentNumber",
    "phone",
    "email",
    "vehicleBrand",
    "vehicleModel",
    "vehicleYear",
    "vehiclePlate"
  ];

  /* TIPO DE DOCUMENTO */

  document.querySelectorAll(
    'input[name="documentTypeChoice"]'
  ).forEach(radio => {
    radio.addEventListener("change", () => {
      if (radio.checked) {
        document.getElementById("documentType").value =
          radio.value;
      }
    });
  });

  /* SELECTOR DE AÑO */

  const yearInput = document.getElementById("vehicleYear");
  const yearIncrease = document.getElementById("yearIncrease");
  const yearDecrease = document.getElementById("yearDecrease");
  const minYear = 2010;
  const maxYear = 2027;

  function clampYear() {
    const text = yearInput.value.trim();
    if (!text) return;

    const n = Number(text);

    if (!Number.isFinite(n)) {
      yearInput.value = "";
      return;
    }

    yearInput.value = String(
      Math.max(minYear, Math.min(maxYear, Math.round(n)))
    );
  }

  function changeYear(delta) {
    const current = Number(yearInput.value);

    const base =
      yearInput.value === "" || !Number.isFinite(current)
        ? minYear - (delta > 0 ? 1 : -1)
        : current;

    yearInput.value = String(
      Math.max(minYear, Math.min(maxYear, base + delta))
    );

    yearInput.dispatchEvent(
      new Event("input", { bubbles: true })
    );

    yearInput.focus({ preventScroll: true });
  }

  yearIncrease?.addEventListener(
    "click",
    () => changeYear(1)
  );

  yearDecrease?.addEventListener(
    "click",
    () => changeYear(-1)
  );

  yearInput?.addEventListener("change", clampYear);
  yearInput?.addEventListener("blur", clampYear);

  /* AUDIOS DE ÁLEX */

  let currentVoice = null;

  function stopVoice() {
    if (currentVoice) {
      currentVoice.pause();
      currentVoice.removeAttribute("src");
      currentVoice.load();
      currentVoice = null;
    }
  }

  function playVoice(scene) {
    const path = scene.dataset.audio;

    if (!path) return;

    const voice = new Audio(path);
    voice.preload = "auto";
    currentVoice = voice;

    const playback = voice.play();

    if (
      playback &&
      typeof playback.catch === "function"
    ) {
      playback.catch(() => {
        if (currentVoice === voice) {
          console.info("Audio no disponible:", path);
        }
      });
    }
  }

  const checkmarkSvg = `
    <svg class="checkmark-icon"
         viewBox="0 0 24 24"
         aria-hidden="true">
      <path d="M4.5 12.4 9.7 17.4 19.4 7.5"/>
    </svg>
  `;

  /* ESTADO DE LA PÁGINA */

  const photoUrls = new Map();

  let sceneIndex = 0;
  let version = 0;
  let timers = [];
  let typingTimer = null;
  let touchStart = null;
  let trackingReference = "";

  function schedule(callback, ms) {
    timers.push(window.setTimeout(callback, ms));
  }

  function clearAnimations() {
    version++;
    stopVoice();

    timers.forEach(timer => {
      window.clearTimeout(timer);
    });

    timers = [];

    if (typingTimer !== null) {
      window.clearInterval(typingTimer);
      typingTimer = null;
    }
  }

  /* NAVEGACIÓN */

  function updateNavigation() {
    previousButton.disabled = sceneIndex === 0;

    if (sceneIndex === 0) {
      nextLabel.textContent = "Comenzar";
      nextArrow.textContent = "→";
    } else if (sceneIndex === scenes.length - 2) {
      nextLabel.textContent = "Finalizar solicitud";
      nextArrow.textContent = "→";
    } else if (sceneIndex === scenes.length - 1) {
      nextLabel.textContent = "Nueva solicitud";
      nextArrow.textContent = "↻";
    } else {
      nextLabel.textContent = "Siguiente";
      nextArrow.textContent = "→";
    }

    nextButton.disabled = false;

    progressFill.style.width =
      `${((sceneIndex + 1) / scenes.length) * 100}%`;

    [...dotsContainer.children].forEach((dot, index) => {
      dot.classList.toggle("is-current", index === sceneIndex);

      if (index === sceneIndex) {
        dot.setAttribute("aria-current", "step");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  /* POSICIÓN DE LA BURBUJA */

  function alignDialogue(scene) {
    if (!scene.classList.contains("is-active")) {
      return;
    }

    const guide = scene.querySelector(".guide");
    const bubble = guide?.querySelector(".speech");
    const image = guide?.querySelector(".mascot-image");

    if (!guide || !bubble) {
      return;
    }

    const area = guide.getBoundingClientRect();
    let mouthY = area.height * 0.4;

    if (
      image?.naturalWidth > 0 &&
      image.closest(".mascot-pose")
        ?.classList.contains("has-image")
    ) {
      const box = image.getBoundingClientRect();

      const ratio = Math.min(
        box.width / image.naturalWidth,
        box.height / image.naturalHeight
      );

      const renderedHeight =
        image.naturalHeight * ratio;

      mouthY =
        box.bottom -
        renderedHeight +
        renderedHeight *
          Number(scene.dataset.mouthY ?? 0.265) -
        area.top;
    }

    const bubbleHeight = bubble.offsetHeight;

    const top = Math.max(
      8,
      Math.min(
        Math.max(8, area.height - bubbleHeight - 8),
        mouthY - bubbleHeight * 0.48
      )
    );

    bubble.style.top = `${top}px`;

    bubble.style.setProperty(
      "--tail-y",
      `${Math.max(
        17,
        Math.min(
          bubbleHeight - 29,
          mouthY - top - 10
        )
      )}px`
    );
  }

  /* INSERTAR MASCOTA EN LAS ESCENAS */

  scenes.forEach(scene => {
    const guide =
      template.content.firstElementChild.cloneNode(true);

    const image = guide.querySelector(".mascot-image");
    const pose = guide.querySelector(".mascot-pose");

    image.alt = `Alex de Get Driver: ${
      scene.querySelector("h1,h2")?.textContent.trim() ||
      "afiliación"
    }`;

    image.addEventListener("load", () => {
      pose.classList.toggle(
        "has-image",
        image.naturalWidth > 0
      );

      if (scene.classList.contains("is-active")) {
        alignDialogue(scene);
      }
    });

    image.addEventListener("error", () => {
      pose.classList.remove("has-image");

      const notice = guide.querySelector(
        ".mascot-placeholder small"
      );

      if (notice) {
        notice.textContent = "No se encontró el GIF";
      }

      console.error(
        "Falta el GIF:",
        scene.dataset.gif
      );
    });

    scene.querySelector(".scene-shell").prepend(guide);
  });

  function loadMascot(scene) {
    const image = scene.querySelector(".mascot-image");

    if (
      !image ||
      image.dataset.requested === "true"
    ) {
      return;
    }

    image.dataset.requested = "true";
    image.src = scene.dataset.gif || "";

    if (image.complete && image.naturalWidth > 0) {
      image.closest(".mascot-pose")
        .classList.add("has-image");
    }
  }

  /* INDICADORES DE ETAPAS */

  scenes.forEach((scene, index) => {
    const dot = document.createElement("button");

    dot.className = "dot";
    dot.type = "button";

    dot.setAttribute(
      "aria-label",
      `Ir a ${
        scene.querySelector("h1,h2")?.textContent.trim() ||
        `etapa ${index + 1}`
      }`
    );

    dot.addEventListener("click", () => {
      showScene(index);
    });

    dotsContainer.appendChild(dot);
  });

  /* ESCRITURA DE DIÁLOGOS */

  function typeDialogue(
    text,
    bubble,
    message,
    currentVersion
  ) {
    if (reducedMotion.matches) {
      text.textContent = message;
      bubble.classList.add("is-complete");
      return;
    }

    const letters = Array.from(message);
    let count = 0;

    typingTimer = window.setInterval(() => {
      if (version !== currentVersion) {
        return;
      }

      text.textContent =
        letters.slice(0, ++count).join("");

      if (count >= letters.length) {
        window.clearInterval(typingTimer);
        typingTimer = null;
        bubble.classList.add("is-complete");
      }
    }, 31);
  }

  /* ANIMACIONES Y VOZ */

  function playScene() {
    clearAnimations();

    const currentVersion = version;
    const scene = scenes[sceneIndex];
    const entrance =
      scene.querySelector(".character-entrance");
    const bubble = scene.querySelector(".speech");
    const speechText = scene.querySelector(".speech-text");

    const reveals = [
      ...scene.querySelectorAll("[data-reveal]")
    ];

    const message = scene.dataset.dialogue || "";

    loadMascot(scene);
    playVoice(scene);

    scene.classList.add("is-playing");
    entrance.classList.remove("is-entered");
    bubble.classList.remove("is-visible", "is-complete");

    reveals.forEach(element => {
      element.classList.remove("shown");
    });

    speechText.style.minHeight = "";
    speechText.textContent = message;

    speechText.style.minHeight = `${
      Math.max(
        65,
        Math.ceil(
          speechText.getBoundingClientRect().height
        )
      )
    }px`;

    speechText.textContent = "";

    alignDialogue(scene);
    void scene.offsetWidth;

    if (reducedMotion.matches) {
      entrance.classList.add("is-entered");

      bubble.classList.add(
        "is-visible",
        "is-complete"
      );

      speechText.textContent = message;

      reveals.forEach(element => {
        element.classList.add("shown");
      });

      alignDialogue(scene);
      return;
    }

    schedule(() => {
      entrance.classList.add("is-entered");
    }, 120);

    schedule(() => {
      if (currentVersion !== version) {
        return;
      }

      bubble.classList.add("is-visible");

      typeDialogue(
        speechText,
        bubble,
        message,
        currentVersion
      );
    }, scene.dataset.audio ? 170 : 680);

    reveals.forEach((element, i) => {
      schedule(() => {
        if (currentVersion === version) {
          element.classList.add("shown");
        }
      }, 760 + i * 290);
    });

    schedule(() => {
      if (currentVersion === version) {
        alignDialogue(scene);
      }
    }, 1120);
  }

  /* CÓDIGO DE SEGUIMIENTO */

  function getRandomSuffix() {
    const alphabet =
      "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    const values = new Uint8Array(5);

    if (window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(values);
    } else {
      for (let i = 0; i < values.length; i++) {
        values[i] = Math.floor(Math.random() * 256);
      }
    }

    return [...values]
      .map(
        value => alphabet[value % alphabet.length]
      )
      .join("");
  }

  function generateTrackingReference() {
    const now = new Date();

    const yy =
      String(now.getFullYear()).slice(-2);

    const mm =
      String(now.getMonth() + 1).padStart(2, "0");

    const dd =
      String(now.getDate()).padStart(2, "0");

    return `GD-${yy}${mm}${dd}-${getRandomSuffix()}`;
  }

  function prepareTracking() {
    if (!trackingReference) {
      trackingReference =
        generateTrackingReference();
    }

    document.getElementById(
      "trackingNumber"
    ).textContent = trackingReference;
  }

  /* AJUSTAR CADA ESCENA AL ALTO DE LA PANTALLA */

  function fitCurrentScene() {
    const scene = scenes[sceneIndex];

    const shell =
      scene?.querySelector(".scene-shell");

    if (!shell) {
      return;
    }

    shell.style.zoom = "";

    // En celulares se permite desplazamiento vertical
    // para mantener los campos legibles.
    if (window.innerWidth <= 680) {
      return;
    }

    const styles =
      window.getComputedStyle(scene);

    const available =
      scene.clientHeight -
      (parseFloat(styles.paddingTop) || 0) -
      (parseFloat(styles.paddingBottom) || 0);

    const naturalHeight =
      shell.getBoundingClientRect().height;

    if (
      available <= 0 ||
      naturalHeight <= 0
    ) {
      return;
    }

    const scale = Math.min(
      1,
      (available - 3) / naturalHeight
    );

    shell.style.zoom = String(
      Math.max(0.1, scale)
    );

    alignDialogue(scene);
  }

  function queueSceneFit() {
    window.requestAnimationFrame(() => {
      fitCurrentScene();
    });
  }

  /* CAMBIAR DE ETAPA */

  function showScene(index) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= scenes.length
    ) {
      return;
    }

    clearAnimations();

    const old = scenes[sceneIndex];

    old.classList.remove(
      "is-active",
      "is-playing"
    );

    old.setAttribute(
      "aria-hidden",
      "true"
    );

    sceneIndex = index;

    const scene = scenes[sceneIndex];

    scene.classList.add("is-active");
    scene.setAttribute("aria-hidden", "false");
    scene.scrollTop = 0;

    if (
      sceneIndex === scenes.length - 1
    ) {
      prepareTracking();
    }

    updateNavigation();
    playScene();
    queueSceneFit();
  }

  /* REINICIAR CAMPOS */

  function resetForm() {
    fieldIds.forEach(id => {
      document.getElementById(id).value = "";
    });

    document.querySelectorAll(
      'input[name="documentTypeChoice"]'
    ).forEach(radio => {
      radio.checked = false;
    });

    document.querySelectorAll(
      'input[name="vehicleType"]'
    ).forEach(radio => {
      radio.checked = false;
    });

    document.querySelectorAll(
      ".file-upload"
    ).forEach(input => {
      input.value = "";
      updateUpload(input);
      queueSceneFit();
    });

    photoUrls.forEach(url => {
      URL.revokeObjectURL(url);
    });

    photoUrls.clear();
    trackingReference = "";
  }

  /* ACTUALIZAR DOCUMENTOS Y FOTOS ADJUNTAS */

  function updateUpload(input) {
    const file = input.files?.[0];

    const card = input.closest(
      ".attach-document, .attach-background, .attach-photo"
    );

    if (!card) {
      return;
    }

    card.classList.toggle(
      "uploaded",
      Boolean(file)
    );

    if (documentIds.includes(input.id)) {
      const label =
        card.querySelector("[data-file-label]");

      const badge =
        card.querySelector(".file-badge");

      if (label) {
        label.textContent = file
          ? file.name
          : "Selecciona un archivo";
      }

      if (badge) {
        if (file) {
          badge.innerHTML = checkmarkSvg;
        } else {
          badge.textContent = "+";
        }
      }

    } else {
      const img =
        card.querySelector(".photo-preview");

      const label =
        card.querySelector(".photo-text");

      if (photoUrls.has(input.id)) {
        URL.revokeObjectURL(
          photoUrls.get(input.id)
        );
      }

      photoUrls.delete(input.id);

      if (file) {
        const objectUrl =
          URL.createObjectURL(file);

        photoUrls.set(
          input.id,
          objectUrl
        );

        img.src = objectUrl;
        img.alt =
          `Imagen seleccionada: ${file.name}`;

      } else {
        img.src = img.dataset.example;
        img.alt = "Imagen de ejemplo";
      }

      if (label) {
        label.textContent = file
          ? "✓ Foto adjuntada"
          : "Seleccionar foto +";
      }
    }
  }

  /* SELECCIONAR Y VALIDAR ARCHIVOS */

  document.querySelectorAll(
    ".file-upload"
  ).forEach(input => {

    if (photoIds.includes(input.id)) {
      const img = input.closest(
        ".attach-photo"
      )?.querySelector(
        ".photo-preview"
      );

      if (img) {
        img.dataset.example =
          img.getAttribute("src");
      }
    }

    input.addEventListener("change", () => {
      const file = input.files?.[0];

      if (
        file &&
        (
          file.size > 15 * 1024 * 1024 ||
          (
            photoIds.includes(input.id)
              ? !file.type.startsWith("image/")
              : !(
                  file.type.startsWith("image/") ||
                  file.type === "application/pdf"
                )
          )
        )
      ) {
        input.value = "";

        alert(
          "Elige una imagen o PDF de hasta 15 MB. Las fotografías deben ser imágenes."
        );
      }

      updateUpload(input);
    });
  });

  /* COPIAR CÓDIGO DE SEGUIMIENTO */

  document.getElementById(
    "copyTracking"
  )?.addEventListener(
    "click",
    async () => {

      if (!trackingReference) {
        return;
      }

      const button =
        document.getElementById("copyTracking");

      const original = button.innerHTML;
      let copied = false;

      try {
        if (
          navigator.clipboard?.writeText
        ) {
          await navigator.clipboard.writeText(
            trackingReference
          );

          copied = true;

        } else {
          const temp =
            document.createElement("textarea");

          temp.value = trackingReference;
          temp.style.position = "fixed";
          temp.style.left = "-9999px";

          document.body.appendChild(temp);
          temp.select();

          copied =
            document.execCommand("copy");

          temp.remove();
        }

      } catch (error) {
        console.warn(
          "No se pudo copiar la referencia",
          error
        );
      }

      if (copied) {
        button.textContent =
          "¡Código copiado! ✓";

        window.setTimeout(() => {
          button.innerHTML = original;
        }, 1800);

      } else {
        button.textContent =
          "Selecciona el código para copiar";

        window.setTimeout(() => {
          button.innerHTML = original;
        }, 2500);
      }
    }
  );

  /* BOTONES Y NAVEGACIÓN */

  previousButton.addEventListener(
    "click",
    () => showScene(sceneIndex - 1)
  );

  nextButton.addEventListener(
    "click",
    () => {
      if (
        sceneIndex === scenes.length - 1
      ) {
        resetForm();
        showScene(0);
      } else {
        showScene(sceneIndex + 1);
      }
    }
  );

  replayButton.addEventListener(
    "click",
    playScene
  );

  document.getElementById(
    "homeLink"
  )?.addEventListener(
    "click",
    event => {
      event.preventDefault();
      showScene(0);
    }
  );

  /* REDIMENSIÓN Y FUENTES */

  window.addEventListener("resize", () => {
    queueSceneFit();
    alignDialogue(scenes[sceneIndex]);
  });

  window.addEventListener(
    "load",
    queueSceneFit
  );

  if (document.fonts?.ready) {
    document.fonts.ready.then(queueSceneFit);
  }

  /* NAVEGACIÓN MEDIANTE TECLADO */

  document.addEventListener(
    "keydown",
    event => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.target.closest(
          "button,a,input,textarea,select"
        )
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        if (
          sceneIndex === scenes.length - 1
        ) {
          resetForm();
        }

        showScene(
          sceneIndex === scenes.length - 1
            ? 0
            : sceneIndex + 1
        );
      }

      if (event.key === "ArrowLeft") {
        showScene(sceneIndex - 1);
      }
    }
  );

  /* NAVEGACIÓN TÁCTIL */

  viewport.addEventListener(
    "touchstart",
    event => {
      const touch =
        event.changedTouches[0];

      touchStart = {
        x: touch.screenX,
        y: touch.screenY
      };
    },
    { passive: true }
  );

  viewport.addEventListener(
    "touchend",
    event => {
      if (!touchStart) {
        return;
      }

      const touch =
        event.changedTouches[0];

      const dx =
        touch.screenX - touchStart.x;

      const dy =
        touch.screenY - touchStart.y;

      touchStart = null;

      if (
        event.target.closest(
          "button,a,label,input"
        ) ||
        Math.abs(dx) < 85 ||
        Math.abs(dy) > 65
      ) {
        return;
      }

      if (dx < 0) {
        showScene(
          Math.min(
            sceneIndex + 1,
            scenes.length - 1
          )
        );
      } else {
        showScene(sceneIndex - 1);
      }
    },
    { passive: true }
  );

  /* INICIALIZACIÓN */

  scenes.forEach((scene, index) => {
    scene.setAttribute(
      "aria-hidden",
      String(index !== 0)
    );
  });

  document.documentElement.classList.add("js");

  updateNavigation();
  playScene();
  queueSceneFit();
});
