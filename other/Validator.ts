export class Validator {
    static validateRequired(value: any): boolean {
        return value !== null && value !== undefined && value.toString().trim() !== '';
    }

    static validateEmail(value: string | null | undefined): boolean {
        if (!value) return false;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return Validator.validateRegEx(value, emailRegex);
    }

    static validatePhone(value: string | null | undefined): boolean {
        if (!value) {
            return false;
        }

        const digitsOnly = value.replace(/\D/g, '');

        const phoneRegex = /^79\d{9}$/;

        return Validator.validateRegEx(digitsOnly, phoneRegex);
    }

    static validateMinLength(value: string | null | undefined, min: number): boolean {
        if (!value) return false;
        return value.trim().length >= min;
    }

    static validateMaxLength(value: string | null | undefined, max: number): boolean {
        if (!value) return false;
        return value.trim().length <= max;
    }

    static validatePasswordStrength(value: string | null | undefined): boolean {
        if (!value) return false;
        const strongPasswordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/;
        return Validator.validateRegEx(value, strongPasswordRegex);
    }

    static validateRegEx(value: string | null | undefined, regex: RegExp): boolean {
        if (!value) return false;
        return regex.test(value);
    }

    static validateJson(value: string | null | undefined): boolean {
        if (!value) return false;
        try {
            JSON.parse(value);
            return true;
        } catch {
            return false;
        }
    }

}
