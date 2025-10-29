// Об'єкт з функціями-валідаторами
const validators = {
    required: (value) => value.trim() !== '',
    onlyLetters: (value) => /^[a-zA-Zа-яА-ЯіІїЇєЄґҐ\s']+$/.test(value),
    startsWithCapital: (value) => /^[A-ZА-ЯІЇЄҐ]/.test(value),
    validEmail: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    minLength: (value, min) => value.length >= min,
    hasUpperCase: (value) => /[A-ZА-ЯІЇЄҐ]/.test(value),
    hasLowerCase: (value) => /[a-zа-яіїєґ]/.test(value),
    hasDigit: (value) => /\d/.test(value),
    hasSpecialChar: (value) => /[!@#$%^&*]/.test(value)
};

// Правила валідації для кожного поля
const validationRules = {
    firstName: [
        { key: 'required', message: "Поле обов'язкове для заповнення" },
        { key: 'onlyLetters', message: "Допускаються лише українські чи англійські літери" },
        { key: 'startsWithCapital', message: "Ім'я повинно починатися з великої літери" }
    ],
    lastName: [
        { key: 'required', message: "Поле обов'язкове для заповнення" },
        { key: 'onlyLetters', message: "Допускаються лише українські чи англійські літери" },
        { key: 'startsWithCapital', message: "Прізвище повинно починатися з великої літери" }
    ],
    email: [
        { key: 'required', message: "Поле обов'язкове для заповнення" },
        { key: 'validEmail', message: "Невірний формат e-mail" }
    ],
    password: [
        { key: 'required', message: "Поле обов'язкове для заповнення" },
        { key: 'minLength', message: "Пароль має містити мінімум 8 символів", param: 8 },
        { key: 'hasUpperCase', message: "Пароль має містити хоча б одну велику літеру" },
        { key: 'hasLowerCase', message: "Пароль має містити хоча б одну малу літеру" },
        { key: 'hasDigit', message: "Пароль має містити хоча б одну цифру" },
        { key: 'hasSpecialChar', message: "Пароль має містити хоча б один спеціальний символ (!@#$%^&*)" }
    ]
};

// Клас для валідації форми
class FormValidator {
    constructor(validators, rules) {
        this.validators = validators;
        this.rules = rules;
        this.fieldsValidity = {};
        
        this.initializeEvents();
    }

    initializeEvents() {
        // Жива валідація для всіх полів
        const inputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="password"]');
        inputs.forEach(input => {
            input.addEventListener('input', (e) => {
                this.validateField(e.target);
                this.updateSubmitButton();
            });
        });

        // Обробник для чекбокса показу пароля
        const showPasswordCheckbox = document.getElementById('showPassword');
        const passwordField = document.getElementById('password');
        
        showPasswordCheckbox.addEventListener('change', (e) => {
            passwordField.type = e.target.checked ? 'text' : 'password';
        });

        // Обробник відправки форми
        const form = document.getElementById('registrationForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });
    }

    validateField(field) {
        const fieldName = field.name;
        const value = field.value;
        const rules = this.rules[fieldName];
        let isValid = true;

        // Очищаємо попередні повідомлення про помилки
        this.clearFieldError(field);

        // Перевіряємо всі правила для поля
        for (const rule of rules) {
            const validator = this.validators[rule.key];
            const param = rule.param;
            const isValidRule = param ? validator(value, param) : validator(value);

            if (!isValidRule) {
                this.showFieldError(field, rule.message);
                isValid = false;
                break; // Показуємо тільки першу помилку
            }
        }

        // Оновлюємо візуальний стан поля
        this.updateFieldVisualState(field, isValid);
        
        // Зберігаємо стан валідності поля
        this.fieldsValidity[fieldName] = isValid;
        
        return isValid;
    }

    showFieldError(field, message) {
        const errorElement = field.parentNode.querySelector('.error-message');
        errorElement.textContent = message;
    }

    clearFieldError(field) {
        const errorElement = field.parentNode.querySelector('.error-message');
        errorElement.textContent = '';
    }

    updateFieldVisualState(field, isValid) {
        field.classList.remove('valid', 'invalid');
        field.classList.add(isValid ? 'valid' : 'invalid');
    }

    updateSubmitButton() {
        const submitBtn = document.getElementById('submitBtn');
        const allFieldsValid = Object.values(this.fieldsValidity).every(valid => valid === true);
        const allFieldsFilled = Object.keys(this.rules).every(fieldName => {
            const field = document.querySelector(`[name="${fieldName}"]`);
            return field.value.trim() !== '';
        });

        submitBtn.disabled = !(allFieldsValid && allFieldsFilled);
    }

    handleFormSubmit() {
        // Перевіряємо всі поля перед відправкою
        let allValid = true;
        const fields = document.querySelectorAll('input[type="text"], input[type="email"], input[type="password"]');
        
        fields.forEach(field => {
            if (!this.validateField(field)) {
                allValid = false;
            }
        });

        if (allValid) {
            // Формуємо об'єкт з даними форми
            const formData = {
                firstName: document.getElementById('firstName').value,
                lastName: document.getElementById('lastName').value,
                email: document.getElementById('email').value,
                password: document.getElementById('password').value
            };

            // Виводимо дані в консоль (замість відправки на сервер)
            console.log('Форма успішно відправлена!', formData);
            alert('Форма успішно відправлена! Перевірте консоль браузера для перегляду даних.');
            
            // Очищаємо форму після успішної відправки
            document.getElementById('registrationForm').reset();
            
            // Скидаємо стан валідності
            this.fieldsValidity = {};
            this.updateSubmitButton();
        } else {
            console.log('Форма містить помилки. Виправте їх перед відправкою.');
        }
    }
}

// Ініціалізація валідатора при завантаженні сторінки
document.addEventListener('DOMContentLoaded', () => {
    new FormValidator(validators, validationRules);
});