// Поиск элемента ошибки, связанного с конкретным полем
function getErrorElement(formElement, inputElement) {
  return formElement.querySelector(`#${inputElement.id}-error`);
}

// Отображает текст ошибки и подсвечивает поле
function showInputError(formElement, inputElement, errorMessage, settings) {
  const errorElement = getErrorElement(formElement, inputElement);
  inputElement.classList.add(settings.inputErrorClass);
  errorElement.textContent = errorMessage;
  errorElement.classList.add(settings.errorClass);
}

// Скрывает текст ошибки и снимает подсветку поля
function hideInputError(formElement, inputElement, settings) {
  const errorElement = getErrorElement(formElement, inputElement);
  inputElement.classList.remove(settings.inputErrorClass);
  errorElement.textContent = "";
  errorElement.classList.remove(settings.errorClass);
}

// Определяет текст ошибки для конкретного поля
function getValidationMessage(inputElement) {
  if (inputElement.validity.patternMismatch && inputElement.dataset.errorMessage) {
    return inputElement.dataset.errorMessage;
  }
  return inputElement.validationMessage;
}

// Проверяет одно поле и показывает/скрывает ошибку
function checkInputValidity(formElement, inputElement, settings) {
  if (inputElement.validity.valid) {
    hideInputError(formElement, inputElement, settings);
  } else {
    showInputError(formElement, inputElement, getValidationMessage(inputElement), settings);
  }
}

// Проверяет, есть ли среди полей формы хотя бы одно невалидное
function hasInvalidInput(inputElements) {
  return inputElements.some((inputElement) => !inputElement.validity.valid);
}

// Делает кнопку отправки формы недоступной
function disableSubmitButton(buttonElement, settings) {
  buttonElement.classList.add(settings.inactiveButtonClass);
  buttonElement.disabled = true;
}

// Делает кнопку отправки формы доступной
function enableSubmitButton(buttonElement, settings) {
  buttonElement.classList.remove(settings.inactiveButtonClass);
  buttonElement.disabled = false;
}

// Переключает состояние кнопки отправки в зависимости от валидности полей
function toggleButtonState(inputElements, buttonElement, settings) {
  if (hasInvalidInput(inputElements)) {
    disableSubmitButton(buttonElement, settings);
  } else {
    enableSubmitButton(buttonElement, settings);
  }
}

// Навешивает обработчики ввода на поля формы
function setEventListeners(formElement, settings) {
  const inputElements = Array.from(formElement.querySelectorAll(settings.inputSelector));
  const submitButton = formElement.querySelector(settings.submitButtonSelector);

  toggleButtonState(inputElements, submitButton, settings);

  inputElements.forEach((inputElement) => {
    inputElement.addEventListener("input", () => {
      checkInputValidity(formElement, inputElement, settings);
      toggleButtonState(inputElements, submitButton, settings);
    });
  });
}

// Сбрасывает ошибки формы и блокирует кнопку отправки
export function clearValidation(formElement, settings) {
  const inputElements = Array.from(formElement.querySelectorAll(settings.inputSelector));
  const submitButton = formElement.querySelector(settings.submitButtonSelector);

  inputElements.forEach((inputElement) => {
    hideInputError(formElement, inputElement, settings);
  });

  disableSubmitButton(submitButton, settings);
}

// Включает валидацию для всех форм, найденных на странице
export function enableValidation(settings) {
  const formElements = Array.from(document.querySelectorAll(settings.formSelector));

  formElements.forEach((formElement) => {
    formElement.addEventListener("submit", (evt) => evt.preventDefault());
    setEventListeners(formElement, settings);
  });
}
