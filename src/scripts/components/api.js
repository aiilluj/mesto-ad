const apiConfig = {
  baseUrl: "https://mesto.nomoreparties.co/v1/apf-cohort-203",
  headers: {
    authorization: "5ed77287-399e-4810-9d79-13a9c12fe600",
    "Content-Type": "application/json",
  },
};

// Проверяет успешность ответа сервера
function handleServerResponse(res) {
  if (res.ok) {
    return res.json();
  }
  return Promise.reject(`Ошибка: ${res.status}`);
}

// Получить данные текущего пользователя
export function getUserInfo() {
  return fetch(`${apiConfig.baseUrl}/users/me`, {
    headers: apiConfig.headers,
  }).then(handleServerResponse);
}

// Получить список карточек
export function getCardList() {
  return fetch(`${apiConfig.baseUrl}/cards`, {
    headers: apiConfig.headers,
  }).then(handleServerResponse);
}

// Обновить имя и описание пользователя
export function setUserInfo({ name, about }) {
  return fetch(`${apiConfig.baseUrl}/users/me`, {
    method: "PATCH",
    headers: apiConfig.headers,
    body: JSON.stringify({ name, about }),
  }).then(handleServerResponse);
}

// Обновить аватар пользователя
export function setUserAvatar(avatar) {
  return fetch(`${apiConfig.baseUrl}/users/me/avatar`, {
    method: "PATCH",
    headers: apiConfig.headers,
    body: JSON.stringify({ avatar }),
  }).then(handleServerResponse);
}

// Создать новую карточку
export function addNewCard({ name, link }) {
  return fetch(`${apiConfig.baseUrl}/cards`, {
    method: "POST",
    headers: apiConfig.headers,
    body: JSON.stringify({ name, link }),
  }).then(handleServerResponse);
}

// Удалить карточку по идентификатору
export function deleteCardFromServer(cardId) {
  return fetch(`${apiConfig.baseUrl}/cards/${cardId}`, {
    method: "DELETE",
    headers: apiConfig.headers,
  }).then(handleServerResponse);
}

// Поставить или снять лайк с карточки
export function changeLikeCardStatus(cardId, isLiked) {
  return fetch(`${apiConfig.baseUrl}/cards/likes/${cardId}`, {
    method: isLiked ? "DELETE" : "PUT",
    headers: apiConfig.headers,
  }).then(handleServerResponse);
}
