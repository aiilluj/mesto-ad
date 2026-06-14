const ESCAPE_KEY = "Escape";

function onEscapeKeydown(evt) {
  if (evt.key === ESCAPE_KEY) {
    const openedPopup = document.querySelector(".popup_is-opened");
    if (openedPopup) {
      closeModalWindow(openedPopup);
    }
  }
}

export function openModalWindow(popupElement) {
  popupElement.classList.add("popup_is-opened");
  document.addEventListener("keydown", onEscapeKeydown);
}

export function closeModalWindow(popupElement) {
  popupElement.classList.remove("popup_is-opened");
  document.removeEventListener("keydown", onEscapeKeydown);
}

export function setCloseModalWindowEventListeners(popupElement) {
  const closeButton = popupElement.querySelector(".popup__close");

  if (closeButton) {
    closeButton.addEventListener("click", () => closeModalWindow(popupElement));
  }

  popupElement.addEventListener("mousedown", (evt) => {
    if (evt.target === popupElement) {
      closeModalWindow(popupElement);
    }
  });
}
