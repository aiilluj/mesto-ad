const CARD_TEMPLATE_ID = "card-template";
const LIKE_ACTIVE_CLASS = "card__like-button_is-active";

// Клонирует разметку карточки из темплейта
function getCardTemplate() {
  return document
    .getElementById(CARD_TEMPLATE_ID)
    .content.querySelector(".card")
    .cloneNode(true);
}

// Удаляет карточку со страницы
export function deleteCardElement(cardElement) {
  cardElement.remove();
}

// Обновляет вид кнопки лайка и счётчик лайков
export function updateLikeState(cardElement, isLiked, likesCount) {
  const likeButton = cardElement.querySelector(".card__like-button");
  const likeCounter = cardElement.querySelector(".card__like-count");

  likeButton.classList.toggle(LIKE_ACTIVE_CLASS, isLiked);

  if (likeCounter) {
    likeCounter.textContent = likesCount;
  }
}

// Устанавливает обработчики на карточку
function setCardEventListeners(cardElement, cardId, handlers) {
  const { onPreviewPicture, onLikeClick, onDeleteClick, onInfoClick } = handlers;
  
  const cardImage = cardElement.querySelector(".card__image");
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");
  const infoButton = cardElement.querySelector(".card__control-button_type_info");

  if (onLikeClick) {
    likeButton.addEventListener("click", () => onLikeClick(cardElement, cardId));
  }

  if (onDeleteClick && deleteButton) {
    deleteButton.addEventListener("click", () => onDeleteClick(cardElement, cardId));
  }

  if (onInfoClick && infoButton) {
    infoButton.addEventListener("click", () => onInfoClick(cardId));
  }

  if (onPreviewPicture) {
    cardImage.addEventListener("click", () => {
      const cardTitle = cardElement.querySelector(".card__title");
      onPreviewPicture({ name: cardTitle.textContent, link: cardImage.src });
    });
  }
}

// Устанавливает содержимое карточки
function setCardContent(cardElement, cardData, userId) {
  const cardImage = cardElement.querySelector(".card__image");
  const cardTitle = cardElement.querySelector(".card__title");
  const likeButton = cardElement.querySelector(".card__like-button");
  const likeCounter = cardElement.querySelector(".card__like-count");
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");

  cardImage.src = cardData.link;
  cardImage.alt = cardData.name;
  cardTitle.textContent = cardData.name;

  if (likeCounter) {
    likeCounter.textContent = cardData.likes.length;
  }

  const isOwnLike = cardData.likes.some((user) => user._id === userId);
  likeButton.classList.toggle(LIKE_ACTIVE_CLASS, isOwnLike);

  const isOwnCard = cardData.owner._id === userId;
  if (!isOwnCard && deleteButton) {
    deleteButton.remove();
  }
}

// Собирает DOM-элемент карточки на основе данных карточки
export function createCardElement(cardData, userId, handlers) {
  const cardElement = getCardTemplate();
  
  setCardContent(cardElement, cardData, userId);
  setCardEventListeners(cardElement, cardData._id, handlers);

  return cardElement;
}