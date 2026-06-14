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

// Настройки модуля валидации
const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

enableValidation(validationSettings);

// Контейнер для карточек
const cardsContainer = document.querySelector(".places__list");

// Попап и форма редактирования профиля
const editProfilePopup = document.querySelector(".popup_type_edit");
const editProfileForm = editProfilePopup.querySelector(".popup__form");
const nameInput = editProfileForm.querySelector(".popup__input_type_name");
const aboutInput = editProfileForm.querySelector(".popup__input_type_description");

// Попап и форма добавления карточки
const newCardPopup = document.querySelector(".popup_type_new-card");
const newCardForm = newCardPopup.querySelector(".popup__form");
const cardNameInput = newCardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = newCardForm.querySelector(".popup__input_type_url");

// Попап просмотра изображения
const previewPopup = document.querySelector(".popup_type_image");
const previewImage = previewPopup.querySelector(".popup__image");
const previewCaption = previewPopup.querySelector(".popup__caption");

// Попап со статистикой карточки
const cardStatsPopup = document.querySelector(".popup_type_info");
const cardStatsTitle = cardStatsPopup.querySelector(".popup__title");
const cardStatsInfoList = cardStatsPopup.querySelector(".popup__info");
const cardStatsLikesLabel = cardStatsPopup.querySelector(".popup__text");
const cardStatsUserList = cardStatsPopup.querySelector(".popup__list");

// Кнопки открытия попапов
const editProfileButton = document.querySelector(".profile__edit-button");
const addCardButton = document.querySelector(".profile__add-button");

// Элементы профиля на странице
const profileName = document.querySelector(".profile__title");
const profileAbout = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

// Попап и форма редактирования аватара
const editAvatarPopup = document.querySelector(".popup_type_edit-avatar");
const editAvatarForm = editAvatarPopup.querySelector(".popup__form");
const avatarLinkInput = editAvatarForm.querySelector(".popup__input");

// Идентификатор текущего пользователя
let userId = null;

// Переключает текст кнопки на время выполнения запроса
function setButtonLoadingState(buttonElement, loadingText) {
  const initialText = buttonElement.textContent;
  buttonElement.textContent = loadingText;
  return () => {
    buttonElement.textContent = initialText;
  };
}

// Форматирует дату создания карточки для отображения
function formatCardDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Создаёт строку статистики из темплейта
function buildStatRow(term, description) {
  const template = document.getElementById("popup-info-definition-template");
  const row = template.content.cloneNode(true);
  row.querySelector(".popup__info-term").textContent = term;
  row.querySelector(".popup__info-description").textContent = description;
  return row;
}

// Создаёт элемент списка пользователей из темплейта
function buildUserPreview(userName) {
  const template = document.getElementById("popup-info-user-preview-template");
  const item = template.content.cloneNode(true);
  item.querySelector(".popup__list-item").textContent = userName;
  return item;
}

// Закрытие попапа с очисткой формы
function closePopupWithReset(popupElement, formElement = null) {
  if (formElement) {
    formElement.reset();
    clearValidation(formElement, validationSettings);
  }
  closeModalWindow(popupElement);
}

// Открытие попапа с подстановкой значений
function openEditProfilePopup() {
  nameInput.value = profileName.textContent;
  aboutInput.value = profileAbout.textContent;
  clearValidation(editProfileForm, validationSettings);
  openModalWindow(editProfilePopup);
}

// Открытие попапа добавления карточки
function openAddCardPopup() {
  clearValidation(newCardForm, validationSettings);
  openModalWindow(newCardPopup);
}

// Открытие попапа редактирования аватара
function openEditAvatarPopup() {
  clearValidation(editAvatarForm, validationSettings);
  openModalWindow(editAvatarPopup);
}

// Открытие попапа с информацией о карточке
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

  cardStatsLikesLabel.textContent = "Лайкнули :";

  cardData.likes.forEach((user) => {
    cardStatsUserList.append(buildUserPreview(user.name));
  });

  openModalWindow(cardStatsPopup);
}

// Обработчик клика по картинке карточки
function handleCardImageClick({ name, link }) {
  previewImage.src = link;
  previewImage.alt = name;
  previewCaption.textContent = name;
  openModalWindow(previewPopup);
}

// Обработчик клика по лайку
function handleLikeButtonClick(cardElement, cardId) {
  const likeButton = cardElement.querySelector(".card__like-button");
  const isLiked = likeButton.classList.contains("card__like-button_is-active");

  changeLikeCardStatus(cardId, isLiked)
    .then((updatedCard) => {
      updateLikeState(cardElement, !isLiked, updatedCard.likes.length);
    })
    .catch((err) => console.log(err));
}

// Обработчик клика по кнопке информации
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

// Создание карточки с обработчиками
function buildCard(cardData) {
  return createCardElement(cardData, userId, {
    onPreviewPicture: handleCardImageClick,
    onLikeClick: handleLikeButtonClick,
    onDeleteClick: handleDeleteButtonClick,
    onInfoClick: handleInfoButtonClick,
  });
}

// Обработчик удаления карточки
function handleDeleteButtonClick(cardElement, cardId) {
  deleteCardFromServer(cardId)
    .then(() => {
      deleteCardElement(cardElement);
    })
    .catch((err) => console.log(err));
}

// Сохранение профиля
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

// Сохранение аватара
function handleEditAvatarSubmit(evt) {
  evt.preventDefault();
  const submitButton = editAvatarForm.querySelector(".popup__button");
  const restoreButton = setButtonLoadingState(submitButton, "Сохранение...");

  setUserAvatar(avatarLinkInput.value)
    .then((userData) => {
      profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
      closePopupWithReset(editAvatarPopup, editAvatarForm);
    })
    .catch((err) => console.log(err))
    .finally(restoreButton);
}

// Создание новой карточки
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

// Подписки на отправку форм
editProfileForm.addEventListener("submit", handleEditProfileSubmit);
newCardForm.addEventListener("submit", handleNewCardSubmit);
editAvatarForm.addEventListener("submit", handleEditAvatarSubmit);

// Открытие попапов
editProfileButton.addEventListener("click", openEditProfilePopup);
addCardButton.addEventListener("click", openAddCardPopup);
profileAvatar.addEventListener("click", openEditAvatarPopup);

// Первичная загрузка данных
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

// Закрытие всех попапов
document.querySelectorAll(".popup").forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});