import axios from 'axios';
import { getProvinces, getDistricts, getWards } from 'vietnam-provinces';

/**
 * Location Service - Handles international address data
 * Uses vietnam-provinces package for complete Vietnamese location data
 */

// Countries list
const staticCountries = [
    { name: 'Vietnam', code: 'VN', dialCode: '+84', flag: '🇻🇳' },
    { name: 'United States', code: 'US', dialCode: '+1', flag: '🇺🇸' },
    { name: 'United Kingdom', code: 'GB', dialCode: '+44', flag: '🇬🇧' },
    { name: 'Canada', code: 'CA', dialCode: '+1', flag: '🇨🇦' },
    { name: 'Australia', code: 'AU', dialCode: '+61', flag: '🇦🇺' },
    { name: 'Singapore', code: 'SG', dialCode: '+65', flag: '🇸🇬' },
    { name: 'Thailand', code: 'TH', dialCode: '+66', flag: '🇹🇭' },
    { name: 'Japan', code: 'JP', dialCode: '+81', flag: '🇯🇵' },
    { name: 'South Korea', code: 'KR', dialCode: '+82', flag: '🇰🇷' },
    { name: 'China', code: 'CN', dialCode: '+86', flag: '🇨🇳' },
    { name: 'Malaysia', code: 'MY', dialCode: '+60', flag: '🇲🇾' },
    { name: 'Indonesia', code: 'ID', dialCode: '+62', flag: '🇮🇩' },
    { name: 'Philippines', code: 'PH', dialCode: '+63', flag: '🇵🇭' },
    { name: 'India', code: 'IN', dialCode: '+91', flag: '🇮🇳' },
    { name: 'France', code: 'FR', dialCode: '+33', flag: '🇫🇷' },
    { name: 'Germany', code: 'DE', dialCode: '+49', flag: '🇩🇪' }
].sort((a, b) => a.name.localeCompare(b.name));

class LocationService {
    constructor() {
        this.countriesCache = staticCountries;
    }

    /**
     * Get all countries with phone codes
     * @returns {Promise<Array>} List of countries with name, code, dialCode
     */
    async getCountries() {
        return this.countriesCache;
    }

    /**
     * Get provinces/states for a specific country
     * Currently supports Vietnam, can be extended
     */
    async getProvinces(countryCode) {
        if (countryCode === 'VN' || countryCode === 'Vietnam') {
            return this.getVietnamProvinces();
        }

        return [];
    }

    /**
     * Get Vietnam provinces using vietnam-provinces package
     */
    async getVietnamProvinces() {
        try {
            const provincesList = getProvinces();
            return provincesList.map(p => ({
                code: p.code,
                name: p.name,
                nameEn: p.name,
                fullName: p.name,
                type: 'province'
            }));
        } catch (error) {
            console.error('Failed to get provinces:', error);
            return [];
        }
    }

    /**
     * Get districts for a province using vietnam-provinces package
     */
    async getDistricts(provinceCode, countryCode = 'VN') {
        if (countryCode === 'VN' || countryCode === 'Vietnam') {
            try {
                // Ensure provinceCode is a string as expected by the package
                const codeStr = String(provinceCode);
                const districtsList = getDistricts(codeStr);
                return districtsList.map(d => ({
                    code: d.code,
                    name: d.name,
                    nameEn: d.name,
                    fullName: d.name,
                    provinceCode: provinceCode
                }));
            } catch (error) {
                console.error('Failed to get districts:', error);
                return [];
            }
        }

        return [];
    }

    /**
     * Get wards for a district using vietnam-provinces package
     */
    async getWards(districtCode, countryCode = 'VN') {
        if (countryCode === 'VN' || countryCode === 'Vietnam') {
            try {
                // Ensure districtCode is a string as expected by the package
                const codeStr = String(districtCode);
                const wardsList = getWards(codeStr);
                return wardsList.map(w => ({
                    code: w.code,
                    name: w.name,
                    nameEn: w.name,
                    fullName: w.name,
                    districtCode: districtCode
                }));
            } catch (error) {
                console.error('Failed to get wards:', error);
                return [];
            }
        }

        return [];
    }



    /**
     * Validate postal code based on country
     */
    validatePostalCode(postalCode, countryCode) {
        if (!postalCode) return true; // Optional field

        const patterns = {
            'US': /^\d{5}(-\d{4})?$/, // ZIP Code
            'CA': /^[A-Z]\d[A-Z] \d[A-Z]\d$/, // Canadian postal code
            'GB': /^[A-Z]{1,2}\d{1,2}[A-Z]? \d[A-Z]{2}$/, // UK postcode
            'VN': /^\d{6}$/, // Vietnam postal code
            'JP': /^\d{3}-\d{4}$/, // Japan
            'CN': /^\d{6}$/, // China
            'KR': /^\d{5}$/, // South Korea
            'TH': /^\d{5}$/, // Thailand
            // Add more as needed
        };

        const pattern = patterns[countryCode];
        if (pattern) {
            return pattern.test(postalCode);
        }

        // For countries without specific pattern, accept any alphanumeric
        return /^[A-Z0-9\s-]{3,10}$/i.test(postalCode);
    }

    /**
     * Validate phone number based on country
     * Vietnam: 10-11 digits only
     */
    validatePhoneNumber(phoneNumber, countryCode) {
        // Remove all non-digit characters
        const cleaned = phoneNumber.replace(/\D/g, '');

        // Vietnam: strictly 10-11 digits
        if (countryCode === 'VN' || countryCode === 'Vietnam') {
            return /^\d{10,11}$/.test(cleaned);
        }

        // Other countries: 7-15 digits (más flexible)
        return /^\d{7,15}$/.test(cleaned);
    }

    /**
     * Fallback country list (in case API fails)
     */
    getFallbackCountries() {
        return [
            { name: 'Vietnam', code: 'VN', dialCode: '+84', flag: '🇻🇳' },
            { name: 'United States', code: 'US', dialCode: '+1', flag: '🇺🇸' },
            { name: 'United Kingdom', code: 'GB', dialCode: '+44', flag: '🇬🇧' },
            { name: 'Canada', code: 'CA', dialCode: '+1', flag: '🇨🇦' },
            { name: 'Australia', code: 'AU', dialCode: '+61', flag: '🇦🇺' },
            { name: 'Singapore', code: 'SG', dialCode: '+65', flag: '🇸🇬' },
            { name: 'Thailand', code: 'TH', dialCode: '+66', flag: '🇹🇭' },
            { name: 'Japan', code: 'JP', dialCode: '+81', flag: '🇯🇵' },
            { name: 'South Korea', code: 'KR', dialCode: '+82', flag: '🇰🇷' },
            { name: 'China', code: 'CN', dialCode: '+86', flag: '🇨🇳' }
        ].sort((a, b) => a.name.localeCompare(b.name));
    }
}

export const locationService = new LocationService();
