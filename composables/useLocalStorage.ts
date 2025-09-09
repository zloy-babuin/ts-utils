type StoredValue = {
    key: string;
    type: string;
    data: string;
    timestamp: number;
    ttl?: number; // в секундах
};

export function useLocalStorage<T>() {
    function set(key: string, value: T, ttlInSeconds?: number): void {
        let type: string = typeof value;

        if (value instanceof Date) type = 'date';
        else if (Array.isArray(value)) type = 'array';
        else if (value === null) type = 'null';
        else if (value === undefined) type = 'undefined';

        const payload: StoredValue = {
            key,
            type,
            data: JSON.stringify(value),
            timestamp: Date.now(),
            ttl: ttlInSeconds
        };

        localStorage.setItem(key, JSON.stringify(payload));
    }

    function get(key: string): T | null {
        const raw = localStorage.getItem(key);
        if (!raw) return null;

        try {
            const parsed: StoredValue = JSON.parse(raw);

            // Проверка TTL
            if (parsed.ttl !== undefined) {
                const now = Date.now();
                const expiresAt = parsed.timestamp + parsed.ttl * 1000;
                if (now > expiresAt) {
                    localStorage.removeItem(key);
                    return null;
                }
            }

            const value = JSON.parse(parsed.data);

            // Восстановление типа
            switch (parsed.type) {
                case 'date':
                    return new Date(value) as T;
                case 'undefined':
                    return undefined as T;
                case 'null':
                    return null;
                default:
                    return value as T;
            }
        } catch {
            return null;
        }
    }

    function remove(key: string): void {
        localStorage.removeItem(key);
    }

    function getMeta(key: string): Omit<StoredValue, 'data'> | null {
        const raw = localStorage.getItem(key);
        if (!raw) return null;

        try {
            const parsed: StoredValue = JSON.parse(raw);
            const { data, ...meta } = parsed;
            return meta;
        } catch {
            return null;
        }
    }

    return { set, get, remove, getMeta };
}
