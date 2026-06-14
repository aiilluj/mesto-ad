import { createCardElement, deleteCardElement, updateLikeState } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";
import { enableValidation, clearValidation } from "./components/validation.js";
import {
  getUserInfo,
  getCardList,
  setUserInfo,
  setUserAvatar,
  addNewCard,
  deleteCardFromServer,
  changeLikeCardStatus,
} from "./components/api.js";

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

enableValidation(validationSettings);

const cardsContainer = document.querySelector(".places__list");

const editProfilePopup = document.querySelector(".popup_type_edit");
const editProfileForm = editProfilePopup.querySelector(".popup__form");
const nameInput = editProfileForm.querySelector(".popup__input_type_name");
const aboutInput = editProfileForm.querySelector(".popup__input_type_description");

const newCardPopup = document.querySelector(".popup_type_new-card");
const newCardForm = newCardPopup.querySelector(".popup__form");
const cardNameInput = newCardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = newCardForm.querySelector(".popup__input_type_url");

const previewPopup = document.querySelector(".popup_type_image");
const previewImage = previewPopup.querySelector(".popup__image");
const previewCaption = previewPopup.querySelector(".popup__caption");

const cardStatsPopup = document.querySelector(".popup_type_info");
const cardStatsTitle = cardStatsPopup.querySelector(".popup__title");
const cardStatsInfoList = cardStatsPopup.querySelector(".popup__info");
const cardStatsLikesLabel = cardStatsPopup.querySelector(".popup__text");
const cardStatsUserList = cardStatsPopup.querySelector(".popup__list");

// ----- НОВЫЙ ПОПАП ПОДТВЕРЖДЕНИЯ УДАЛЕНИЯ -----
const removeCardPopup = document.querySelector(".popup_type_remove-card");
const removeCardForm = removeCardPopup.querySelector(".popup__form");

const editProfileButton = document.querySelector(".profile__edit-button");
const addCardButton = document.querySelector(".profile__add-button");

const profileName = document.querySelector(".profile__title");
const profileAbout = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const editAvatarPopup = document.querySelector(".popup_type_edit-avatar");
const editAvatarForm = editAvatarPopup.querySelector(".popup__form");
const avatarLinkInput = editAvatarForm.querySelector(".popup__input");

let userId = null;

// Переменные для удаления
let cardToDelete = null;   // { cardElement, cardId }

function setButtonLoadingState(buttonElement, loadingText) {
  const initialText = buttonElement.textContent;
  buttonElement.textContent = loadingText;
  return () => {
    buttonElement.textContent = initialText;
  };
}

function formatCardDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function buildStatRow(term, description) {
  const template = document.getElementById("popup-info-definition-template");
  const row = template.content.cloneNode(true);
  row.querySelector(".popup__info-term").textContent = term;
  row.querySelector(".popup__info-description").textContent = description;
  return row;
}

function buildUserPreview(userName) {
  const template = document.getElementById("popup-info-user-preview-template");
  const item = template.content.cloneNode(true);
  item.querySelector(".popup__list-item").textContent = userName;
  return item;
}

function closePopupWithReset(popupElement, formElement = null) {
  if (formElement) {
    formElement.reset();
    clearValidation(formElement, validationSettings);
  }


closeModalWindow(popupElement);
}

function openEditProfilePopup() {
  nameInput.value = profileName.textContent;
  aboutInput.value = profileAbout.textContent;
  clearValidation(editProfileForm, validationSettings);
  openModalWindow(editProfilePopup);
}

function openAddCardPopup() {
  clearValidation(newCardForm, validationSettings);
  openModalWindow(newCardPopup);
}

function openEditAvatarPopup() {
  clearValidation(editAvatarForm, validationSettings);
  openModalWindow(editAvatarPopup);
}

function openCardStatsPopup(cardData) {
  cardStatsTitle.textContent = cardData.name;
  cardStatsInfoList.innerHTML = "";
  cardStatsUserList.innerHTML = "";

  cardStatsInfoList.append(
    buildStatRow("Описание:", cardData.name),
    buildStatRow("Дата создания:", formatCardDate(cardData.createdAt)),
    buildStatRow("Владелец:", cardData.owner.name),
    buildStatRow("Количество лайков:", String(cardData.likes.length))
  );

  // ИСПРАВЛЕНО: убран лишний пробел
  cardStatsLikesLabel.textContent = "Лайкнули:";

  cardData.likes.forEach((user) => {
    cardStatsUserList.append(buildUserPreview(user.name));
  });

  openModalWindow(cardStatsPopup);
}

function handleCardImageClick({ name, link }) {
  previewImage.src = link;
  previewImage.alt = name;
  previewCaption.textContent = name;
  openModalWindow(previewPopup);
}

function handleLikeButtonClick(cardElement, cardId) {
  const likeButton = cardElement.querySelector(".card__like-button");
  const isLiked = likeButton.classList.contains("card__like-button_is-active");

  changeLikeCardStatus(cardId, isLiked)
    .then((updatedCard) => {
      updateLikeState(cardElement, !isLiked, updatedCard.likes.length);
    })
    .catch((err) => console.log(err));
}

function handleInfoButtonClick(cardId) {
  getCardList()
    .then((cards) => {
      const cardData = cards.find((card) => card._id === cardId);
      if (cardData) {
        openCardStatsPopup(cardData);
      }
    })
    .catch((err) => console.log(err));
}

function buildCard(cardData) {
  return createCardElement(cardData, userId, {
    onPreviewPicture: handleCardImageClick,
    onLikeClick: handleLikeButtonClick,
    onDeleteClick: handleDeleteButtonClick,   // теперь открывает попап подтверждения
    onInfoClick: handleInfoButtonClick,
  });
}

// ------------------ НОВЫЙ ОБРАБОТЧИК УДАЛЕНИЯ ------------------
function handleDeleteButtonClick(cardElement, cardId) {
  cardToDelete = { cardElement, cardId };
  openModalWindow(removeCardPopup);  // открываем попап подтверждения
}

// Обработчик подтверждения удаления (сабмит формы попапа)
function handleRemoveCardSubmit(evt) {
  evt.preventDefault();
  if (!cardToDelete) return;

  const submitButton = removeCardForm.querySelector(".popup__button");
  const restoreButton = setButtonLoadingState(submitButton, "Удаление...");

  deleteCardFromServer(cardToDelete.cardId)
    .then(() => {
      deleteCardElement(cardToDelete.cardElement);
      closeModalWindow(removeCardPopup);
      cardToDelete = null;
    })
    .catch((err) => console.log(err))
    .finally(restoreButton);
}
// -------------------------------------------------------------

function handleEditProfileSubmit(evt) {
  evt.preventDefault();
  const submitButton = editProfileForm.querySelector(".popup__button");
  const restoreButton = setButtonLoadingState(submitButton, "Сохранение...");

  setUserInfo({
    name: nameInput.value,
    about: aboutInput.value,
  })
    .then((userData) => {
      profileName.textContent = userData.name;
      profileAbout.textContent = userData.about;
      closePopupWithReset(editProfilePopup);
    })
    .catch((err) => console.log(err))
    .finally(restoreButton);
}

function handleEditAvatarSubmit(evt) {
  evt.preventDefault();
  const submitButton = editAvatarForm.querySelector(".popup__button");
  const restoreButton = setButtonLoadingState(submitButton, "Сохранение...");

  setUserAvatar(avatarLinkInput.value)
    .then((userData) =>


{
      profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
      closePopupWithReset(editAvatarPopup, editAvatarForm);
    })
    .catch((err) => console.log(err))
    .finally(restoreButton);
}

function handleNewCardSubmit(evt) {
  evt.preventDefault();
  const submitButton = newCardForm.querySelector(".popup__button");
  const restoreButton = setButtonLoadingState(submitButton, "Создание...");

  addNewCard({
    name: cardNameInput.value,
    link: cardLinkInput.value,
  })
    .then((newCard) => {
      cardsContainer.prepend(buildCard(newCard));
      closePopupWithReset(newCardPopup, newCardForm);
    })
    .catch((err) => console.log(err))
    .finally(restoreButton);
}

editProfileForm.addEventListener("submit", handleEditProfileSubmit);
newCardForm.addEventListener("submit", handleNewCardSubmit);
editAvatarForm.addEventListener("submit", handleEditAvatarSubmit);
removeCardForm.addEventListener("submit", handleRemoveCardSubmit);  // добавляем слушатель

editProfileButton.addEventListener("click", openEditProfilePopup);
addCardButton.addEventListener("click", openAddCardPopup);
profileAvatar.addEventListener("click", openEditAvatarPopup);

Promise.all([getCardList(), getUserInfo()])
  .then(([cards, userData]) => {
    userId = userData._id;

    profileName.textContent = userData.name;
    profileAbout.textContent = userData.about;
    profileAvatar.style.backgroundImage = `url(${userData.avatar})`;

    cards.forEach((cardData) => {
      cardsContainer.append(buildCard(cardData));
    });
  })
  .catch((err) => console.log(err));

document.querySelectorAll(".popup").forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});