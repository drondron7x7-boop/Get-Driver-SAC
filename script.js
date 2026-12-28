"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const logoSuperior = document.querySelector(".brand-image");

  if (logoSuperior) {
    const ajustarLogoSuperior = () => {
      if (logoSuperior.naturalWidth && logoSuperior.naturalHeight) {
        logoSuperior.classList.toggle(
          "logo-con-margenes",
          logoSuperior.naturalWidth / logoSuperior.naturalHeight < 3
        );
      }
    };

    logoSuperior.addEventListener("load", ajustarLogoSuperior);

    if (logoSuperior.complete) {
      ajustarLogoSuperior();
    }
  }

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
  const photoSourceDialog =
    document.getElementById("photoSourceDialog");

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
    !viewport ||
    !photoSourceDialog
  ) {
    console.error("No se encontraron los elementos necesarios de Get Driver.");
    return;
  }

  const buttonSound = new Audio("assets/audios/click-botones.MP3");
  buttonSound.preload = "auto";
  buttonSound.volume = 0.30;

  function playButtonSound() {
    try {
      buttonSound.pause();
      buttonSound.currentTime = 0;

      const playback = buttonSound.play();

      if (playback && typeof playback.catch === "function") {
        playback.catch(() => {});
      }
    } catch (error) {
      console.warn(
        "No se pudo reproducir el sonido del botón.",
        error
      );
    }
  }

  const introParts = [
    {
      at: 0,
      text: "¡Hola! Soy Álex, tu guía de Get Driver."
    },
    {
      at: 2.6,
      text: "¿Sabías que en Arequipa se piden alrededor de 100 mil viajes por aplicativo cada día?"
    },
    {
      at: 7.0,
      text: "¡Imagina todas las oportunidades que estás perdiendo!"
    },
    {
      at: 9.7,
      text: "Con Get Driver, puedes conectar con nuevos pasajeros, aprovechar mejor tu tiempo, ampliar tus oportunidades y generar ingresos."
    },
    {
      at: 17.4,
      text: "En esta página te guiaré paso a paso para realizar tu afiliación y formar parte de nuestra gran familia de conductores Get Driver."
    },
    {
      at: 24.7,
      text: "¡Vamos, comencemos!"
    }
  ];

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

  const yearInput = document.getElementById("vehicleYear");
  const yearIncrease = document.getElementById("yearIncrease");
  const yearDecrease = document.getElementById("yearDecrease");
  const minYear = 2010;
  const maxYear = 2027;

  function clampYear() {
    const text = yearInput.value.trim();

    if (!text) {
      return;
    }

    const number = Number(text);

    if (!Number.isFinite(number)) {
      yearInput.value = "";
      return;
    }

    yearInput.value = String(
      Math.max(
        minYear,
        Math.min(maxYear, Math.round(number))
      )
    );
  }

  function changeYear(delta) {
    const current = Number(yearInput.value);

    const base =
      yearInput.value === "" || !Number.isFinite(current)
        ? minYear - (delta > 0 ? 1 : -1)
        : current;

    yearInput.value = String(
      Math.max(
        minYear,
        Math.min(maxYear, base + delta)
      )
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

  let currentVoice = null;

  const introPlayButton =
    document.getElementById("introPlayButton");

  const introPlayLabel =
    document.getElementById("introPlayLabel");

  const introAudioStatus =
    document.getElementById("introAudioStatus");

  let introCompleted = false;
  let introStarted = false;

  const introVoice = new Audio(
    scenes[0].dataset.audio
  );

  introVoice.preload = "auto";
  introVoice.load();

  function stopVoice() {
    if (currentVoice) {
      currentVoice.pause();

      try {
        currentVoice.currentTime = 0;
      } catch (error) {}

      currentVoice = null;
    }
  }

  function updateIntroControls() {
    const onIntro = sceneIndex === 0;

    introPlayButton.classList.toggle(
      "is-playing",
      introStarted && onIntro
    );

    introPlayLabel.textContent = introStarted
      ? "Volver a escuchar"
      : introCompleted
        ? "Repetir bienvenida"
        : "Escuchar a Álex";

    introPlayButton.disabled = false;

    introPlayButton.setAttribute(
      "aria-label",
      introPlayLabel.textContent
    );

    introAudioStatus.textContent = introStarted
      ? "Álex está hablando. Se habilitará «Comenzar» al terminar."
      : introCompleted
        ? "¡Bienvenida completada! Ya puedes pulsar «Comenzar»."
        : "Escucha la bienvenida para comenzar tu afiliación.";
  }

  function startIntroVoice() {
    if (sceneIndex !== 0) {
      return;
    }

    playButtonSound();

    scenes[0]
      .querySelector(".speech")
      ?.classList.add("is-visible");

    const voice = introVoice;

    if (
      currentVoice &&
      currentVoice !== voice
    ) {
      currentVoice.pause();
    }

    voice.pause();

    try {
      voice.currentTime = 0;
    } catch (error) {}

    currentVoice = voice;
    introStarted = true;
    introCompleted = false;
    introCurrentPart = -1;

    updateNavigation();
    updateIntroControls();

    const playback = voice.play();

    if (
      playback &&
      typeof playback.catch === "function"
    ) {
      playback.catch(error => {
        if (
          currentVoice !== voice ||
          sceneIndex !== 0
        ) {
          return;
        }

        introStarted = false;
        introCompleted = true;

        updateNavigation();
        updateIntroControls();

        introAudioStatus.textContent =
          "No se pudo reproducir el audio. Puedes intentar de nuevo o continuar.";

        console.warn(
          "No se pudo reproducir la bienvenida:",
          error
        );
      });
    }
  }

  introVoice.addEventListener("ended", () => {
    if (
      sceneIndex !== 0 ||
      currentVoice !== introVoice
    ) {
      return;
    }

    introStarted = false;
    introCompleted = true;

    updateNavigation();
    updateIntroControls();
  });

  function playVoice(scene) {
    const path = scene.dataset.audio;

    if (
      !path ||
      scene === scenes[0]
    ) {
      return;
    }

    const voice = new Audio(path);

    voice.preload = "auto";
    currentVoice = voice;

    const playback = voice.play();

    if (
      playback &&
      typeof playback.catch === "function"
    ) {
      playback.catch(error => {
        console.info(
          "Audio no disponible:",
          path,
          error
        );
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

  const photoUrls = new Map();

  let sceneIndex = 0;
  let version = 0;
  let timers = [];
  let typingTimer = null;
  let touchStart = null;
  let introTimer = null;
  let introCurrentPart = -1;
  let trackingReference = "";

  function schedule(callback, ms) {
    timers.push(
      window.setTimeout(callback, ms)
    );
  }

  function clearAnimations() {
    version++;

    stopVoice();

    timers.forEach(timer => {
      window.clearTimeout(timer);
    });

    timers = [];

    if (introTimer !== null) {
      window.clearInterval(introTimer);
      introTimer = null;
    }

    if (typingTimer !== null) {
      window.clearInterval(typingTimer);
      typingTimer = null;
    }
  }

  function updateNavigation() {
    previousButton.disabled =
      sceneIndex === 0;

    if (sceneIndex === 0) {
      nextLabel.textContent = "Comenzar";
      nextArrow.textContent = "→";

    } else if (
      sceneIndex === scenes.length - 2
    ) {
      nextLabel.textContent = "Finalizar solicitud";
      nextArrow.textContent = "→";

    } else if (
      sceneIndex === scenes.length - 1
    ) {
      nextLabel.textContent = "Nueva solicitud";
      nextArrow.textContent = "↻";

    } else {
      nextLabel.textContent = "Siguiente";
      nextArrow.textContent = "→";
    }

    nextButton.disabled =
      sceneIndex === 0 && !introCompleted;

    [...dotsContainer.children].forEach(
      (dot, index) => {
        dot.disabled =
          sceneIndex === 0 &&
          !introCompleted &&
          index !== 0;
      }
    );

    progressFill.style.width =
      `${((sceneIndex + 1) / scenes.length) * 100}%`;

    [...dotsContainer.children].forEach(
      (dot, index) => {
        dot.classList.toggle(
          "is-current",
          index === sceneIndex
        );

        if (index === sceneIndex) {
          dot.setAttribute(
            "aria-current",
            "step"
          );
        } else {
          dot.removeAttribute(
            "aria-current"
          );
        }
      }
    );
  }

  function alignDialogue(scene) {
    if (
      !scene.classList.contains("is-active")
    ) {
      return;
    }

    const guide =
      scene.querySelector(".guide");

    const bubble =
      guide?.querySelector(".speech");

    const image =
      guide?.querySelector(".mascot-image");

    if (!guide || !bubble) {
      return;
    }

    if (
      window.matchMedia("(max-width: 680px)").matches
    ) {
      bubble.style.top = "";
      bubble.style.removeProperty("--tail-y");
      return;
    }

    const area =
      guide.getBoundingClientRect();

    let mouthY = area.height * 0.4;

    if (
      image?.naturalWidth > 0 &&
      image.closest(".mascot-pose")
        ?.classList.contains("has-image")
    ) {
      const box =
        image.getBoundingClientRect();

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

    const bubbleHeight =
      bubble.offsetHeight;

    const top = Math.max(
      8,
      Math.min(
        Math.max(
          8,
          area.height - bubbleHeight - 8
        ),
        mouthY - bubbleHeight * 0.48
      )
    );

    bubble.style.top =
      `${top}px`;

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

  scenes.forEach(scene => {
    const guide =
      template.content.firstElementChild.cloneNode(true);

    const image =
      guide.querySelector(".mascot-image");

    const pose =
      guide.querySelector(".mascot-pose");

    image.alt = `Alex de Get Driver: ${
      scene.querySelector("h1,h2")
        ?.textContent.trim() ||
      "afiliación"
    }`;

    image.addEventListener("load", () => {
      pose.classList.toggle(
        "has-image",
        image.naturalWidth > 0
      );

      if (
        scene.classList.contains("is-active")
      ) {
        alignDialogue(scene);
      }
    });

    image.addEventListener("error", () => {
      pose.classList.remove("has-image");

      console.error(
        "Falta el GIF:",
        scene.dataset.gif
      );
    });

    scene.querySelector(
      ".scene-shell"
    ).prepend(guide);

    // Coloca el botón Play junto a Álex,
    // sin modificar el resto del diseño.
    if (scene === scenes[0]) {
      const audioActions =
        scene.querySelector(".intro-audio-actions");

      if (audioActions) {
        guide.appendChild(audioActions);
      }
    }
  });

  introPlayButton.addEventListener(
    "click",
    startIntroVoice
  );

  function loadMascot(scene) {
    const image =
      scene.querySelector(".mascot-image");

    if (
      !image ||
      image.dataset.requested === "true"
    ) {
      return;
    }

    image.dataset.requested = "true";
    image.src = scene.dataset.gif || "";

    if (
      image.complete &&
      image.naturalWidth > 0
    ) {
      image.closest(".mascot-pose")
        .classList.add("has-image");
    }
  }

  scenes.forEach((scene, index) => {
    const dot =
      document.createElement("button");

    dot.className = "dot";
    dot.type = "button";

    dot.setAttribute(
      "aria-label",
      `Ir a ${
        scene.querySelector("h1,h2")
          ?.textContent.trim() ||
        `etapa ${index + 1}`
      }`
    );

    dot.addEventListener(
      "click",
      () => showScene(index)
    );

    dotsContainer.appendChild(dot);
  });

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

        bubble.classList.add(
          "is-complete"
        );
      }
    }, 31);
  }

  function beginIntroDialogue(
    scene,
    text,
    bubble,
    currentVersion
  ) {
    introCurrentPart = -1;

    function refresh() {
      if (
        version !== currentVersion ||
        sceneIndex !== 0
      ) {
        return;
      }

      const audioTime =
        currentVoice === introVoice &&
        !introVoice.error
          ? introVoice.currentTime
          : 0;

      let selected = 0;

      for (
        let i = 1;
        i < introParts.length;
        i++
      ) {
        if (
          audioTime >= introParts[i].at
        ) {
          selected = i;
        }
      }

      if (
        selected === introCurrentPart
      ) {
        return;
      }

      introCurrentPart = selected;

      text.classList.remove(
        "is-new-phrase"
      );

      text.textContent =
        introParts[selected].text;

      void text.offsetWidth;

      text.classList.add(
        "is-new-phrase"
      );

      bubble.classList.toggle(
        "is-complete",
        selected === introParts.length - 1
      );

      window.requestAnimationFrame(() => {
        alignDialogue(scene);
      });
    }

    refresh();

    introTimer = window.setInterval(
      refresh,
      140
    );
  }

  function playScene() {
    clearAnimations();

    const currentVersion = version;
    const scene = scenes[sceneIndex];

    const entrance =
      scene.querySelector(
        ".character-entrance"
      );

    const bubble =
      scene.querySelector(".speech");

    const speechText =
      scene.querySelector(".speech-text");

    const reveals = [
      ...scene.querySelectorAll(
        "[data-reveal]"
      )
    ];

    const message =
      scene.dataset.dialogue || "";

    loadMascot(scene);

    const isIntro =
      sceneIndex === 0;

    if (!isIntro) {
      playVoice(scene);
    } else {
      updateIntroControls();
    }

    scene.classList.add("is-playing");

    entrance.classList.remove(
      "is-entered"
    );

    bubble.classList.remove(
      "is-visible",
      "is-complete"
    );

    reveals.forEach(element => {
      element.classList.remove("shown");
    });

    speechText.style.minHeight = "";

    speechText.classList.remove(
      "is-new-phrase"
    );

    speechText.textContent =
      isIntro
        ? introParts[0].text
        : message;

    if (!isIntro) {
      speechText.style.minHeight = `${
        Math.max(
          65,
          Math.ceil(
            speechText.getBoundingClientRect().height
          )
        )
      }px`;

      speechText.textContent = "";
    }

    alignDialogue(scene);
    void scene.offsetWidth;

    if (reducedMotion.matches) {
      entrance.classList.add(
        "is-entered"
      );

      bubble.classList.add(
        "is-visible",
        "is-complete"
      );

      if (isIntro) {
        beginIntroDialogue(
          scene,
          speechText,
          bubble,
          currentVersion
        );
      } else {
        speechText.textContent = message;
      }

      reveals.forEach(element => {
        element.classList.add("shown");
      });

      alignDialogue(scene);
      return;
    }

    schedule(() => {
      entrance.classList.add(
        "is-entered"
      );
    }, 120);

    schedule(() => {
      if (
        currentVersion !== version
      ) {
        return;
      }

      bubble.classList.add(
        "is-visible"
      );

      if (isIntro) {
        beginIntroDialogue(
          scene,
          speechText,
          bubble,
          currentVersion
        );
      } else {
        typeDialogue(
          speechText,
          bubble,
          message,
          currentVersion
        );
      }
    }, isIntro
      ? 950
      : (scene.dataset.audio ? 170 : 680)
    );

    reveals.forEach((element, index) => {
      schedule(() => {
        if (
          currentVersion === version
        ) {
          element.classList.add(
            "shown"
          );
        }
      }, 760 + index * 290);
    });

    schedule(() => {
      if (
        currentVersion === version
      ) {
        alignDialogue(scene);
      }
    }, 1120);
  }

  function getRandomSuffix() {
    const alphabet =
      "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    const values =
      new Uint8Array(5);

    if (
      window.crypto?.getRandomValues
    ) {
      window.crypto.getRandomValues(
        values
      );
    } else {
      for (
        let i = 0;
        i < values.length;
        i++
      ) {
        values[i] =
          Math.floor(Math.random() * 256);
      }
    }

    return [...values]
      .map(value =>
        alphabet[
          value % alphabet.length
        ]
      )
      .join("");
  }

  function generateTrackingReference() {
    const now = new Date();

    const yy =
      String(
        now.getFullYear()
      ).slice(-2);

    const mm =
      String(
        now.getMonth() + 1
      ).padStart(2, "0");

    const dd =
      String(
        now.getDate()
      ).padStart(2, "0");

    return `GD-${yy}${mm}${dd}-${getRandomSuffix()}`;
  }

  function prepareTracking() {
    if (!trackingReference) {
      trackingReference =
        generateTrackingReference();
    }

    document.getElementById(
      "trackingNumber"
    ).textContent =
      trackingReference;
  }

  function fitCurrentScene() {
    const scene =
      scenes[sceneIndex];

    const shell =
      scene?.querySelector(
        ".scene-shell"
      );

    if (!shell) {
      return;
    }

    shell.style.zoom = "";

    if (
      window.innerWidth <= 680
    ) {
      return;
    }

    const styles =
      window.getComputedStyle(
        scene
      );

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

  function showScene(index) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= scenes.length ||
      (
        sceneIndex === 0 &&
        index > 0 &&
        !introCompleted
      )
    ) {
      return;
    }

    playButtonSound();
    clearAnimations();

    const old =
      scenes[sceneIndex];

    old.classList.remove(
      "is-active",
      "is-playing"
    );

    old.setAttribute(
      "aria-hidden",
      "true"
    );

    sceneIndex = index;

    if (
      sceneIndex === 0
    ) {
      introStarted = false;
    }

    const scene =
      scenes[sceneIndex];

    scene.classList.add(
      "is-active"
    );

    scene.setAttribute(
      "aria-hidden",
      "false"
    );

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

  function resetForm() {
    fieldIds.forEach(id => {
      document.getElementById(
        id
      ).value = "";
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
    introCompleted = false;
    introStarted = false;

    updateIntroControls();
  }

  function updateUpload(input) {
    const file =
      input.files?.[0];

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

    if (
      documentIds.includes(input.id)
    ) {
      const label =
        card.querySelector(
          "[data-file-label]"
        );

      const badge =
        card.querySelector(
          ".file-badge"
        );

      if (label) {
        label.textContent = file
          ? file.name
          : "Selecciona un archivo";
      }

      if (badge) {
        badge.innerHTML =
          file ? checkmarkSvg : "+";
      }

    } else {
      const img =
        card.querySelector(
          ".photo-preview"
        );

      const label =
        card.querySelector(
          ".photo-text"
        );

      if (
        photoUrls.has(input.id)
      ) {
        URL.revokeObjectURL(
          photoUrls.get(input.id)
        );
      }

      photoUrls.delete(input.id);

      if (file) {
        const objectUrl =
          URL.createObjectURL(
            file
          );

        photoUrls.set(
          input.id,
          objectUrl
        );

        img.src = objectUrl;
        img.alt =
          `Imagen seleccionada: ${file.name}`;

      } else {
        img.src =
          img.dataset.example;

        img.alt =
          "Imagen de ejemplo";
      }

      if (label) {
        label.textContent = file
          ? "✓ Foto adjuntada"
          : "Seleccionar foto +";
      }
    }
  }

  document.querySelectorAll(
    ".file-upload"
  ).forEach(input => {
    input.dataset.originalAccept =
      input.getAttribute("accept") || "";

    if (
      photoIds.includes(input.id)
    ) {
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

    input.addEventListener(
      "change",
      () => {
        restoreUploadOptions(input);

        const file =
          input.files?.[0];

        if (
          file &&
          (
            file.size > 15 * 1024 * 1024 ||
            (
              photoIds.includes(
                input.id
              )
                ? !file.type.startsWith(
                    "image/"
                  )
                : !(
                    file.type.startsWith(
                      "image/"
                    ) ||
                    file.type ===
                      "application/pdf"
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
      }
    );

    input.addEventListener(
      "cancel",
      () => restoreUploadOptions(input)
    );
  });

  let activePhotoInput = null;

  function restoreUploadOptions(input) {
    const accept =
      input.dataset.originalAccept;

    if (accept) {
      input.setAttribute("accept", accept);
    } else {
      input.removeAttribute("accept");
    }

    input.removeAttribute("capture");
  }

  photoSourceDialog.addEventListener("click", event => {
    const sourceButton =
      event.target instanceof Element
        ? event.target.closest("[data-photo-source]")
        : null;

    if (!sourceButton || !activePhotoInput) {
      return;
    }

    const input = activePhotoInput;
    activePhotoInput = null;

    photoSourceDialog.close();

    if (sourceButton.dataset.photoSource === "camera") {
      input.setAttribute("accept", "image/*");
      input.setAttribute(
        "capture",
        input.id === "photoSelfie" ? "user" : "environment"
      );
    } else {
      restoreUploadOptions(input);
    }

    input.click();
  });

  photoSourceDialog.addEventListener("close", () => {
    activePhotoInput = null;
  });

  document.querySelectorAll(
    ".attach-document, .attach-background, .attach-photo"
  ).forEach(card => {
    card.addEventListener("click", event => {
      if (
        event.target instanceof Element &&
        event.target.closest(".file-upload")
      ) {
        return;
      }

      const input = card.querySelector(".file-upload");

      if (!input) {
        return;
      }

      event.preventDefault();

      if (
        window.matchMedia(
          "(pointer: coarse), (max-width: 680px)"
        ).matches
      ) {
        activePhotoInput = input;
        photoSourceDialog.showModal();
      } else {
        restoreUploadOptions(input);
        input.click();
      }
    });
  });

  document.getElementById(
    "copyTracking"
  )?.addEventListener(
    "click",
    async () => {
      playButtonSound();

      if (!trackingReference) {
        return;
      }

      const button =
        document.getElementById(
          "copyTracking"
        );

      const original =
        button.innerHTML;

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
            document.createElement(
              "textarea"
            );

          temp.value =
            trackingReference;

          temp.style.position =
            "fixed";

          temp.style.left =
            "-9999px";

          document.body.appendChild(
            temp
          );

          temp.select();

          copied =
            document.execCommand(
              "copy"
            );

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
          button.innerHTML =
            original;
        }, 1800);

      } else {
        button.textContent =
          "Selecciona el código para copiar";

        window.setTimeout(() => {
          button.innerHTML =
            original;
        }, 2500);
      }
    }
  );

  previousButton.addEventListener(
    "click",
    () => showScene(
      sceneIndex - 1
    )
  );

  nextButton.addEventListener(
    "click",
    () => {
      if (
        sceneIndex ===
          scenes.length - 1
      ) {
        resetForm();
        showScene(0);

      } else {
        showScene(
          sceneIndex + 1
        );
      }
    }
  );

  replayButton.addEventListener(
    "click",
    () => {
      if (sceneIndex === 0) {
        startIntroVoice();
      } else {
        playButtonSound();
        playScene();
      }
    }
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

  window.addEventListener(
    "resize",
    () => {
      queueSceneFit();

      alignDialogue(
        scenes[sceneIndex]
      );
    }
  );

  window.addEventListener(
    "load",
    queueSceneFit
  );

  if (document.fonts?.ready) {
    document.fonts.ready.then(
      queueSceneFit
    );
  }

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

      if (
        event.key ===
        "ArrowRight"
      ) {
        if (
          sceneIndex ===
            scenes.length - 1
        ) {
          resetForm();
        }

        showScene(
          sceneIndex ===
            scenes.length - 1
              ? 0
              : sceneIndex + 1
        );
      }

      if (
        event.key ===
        "ArrowLeft"
      ) {
        showScene(
          sceneIndex - 1
        );
      }
    }
  );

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
        touch.screenX -
        touchStart.x;

      const dy =
        touch.screenY -
        touchStart.y;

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
        showScene(
          sceneIndex - 1
        );
      }
    },
    { passive: true }
  );

  scenes.forEach(
    (scene, index) => {
      scene.setAttribute(
        "aria-hidden",
        String(index !== 0)
      );
    }
  );

  document.documentElement.classList.add(
    "js"
  );

  updateNavigation();
  updateIntroControls();
  playScene();
  queueSceneFit();
});