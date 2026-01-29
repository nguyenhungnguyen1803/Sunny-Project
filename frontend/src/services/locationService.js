import axios from 'axios';

/**
 * Location Service - Handles international address data
 * Uses public APIs for country, province, district data
 */

// REST Countries API for country data
const COUNTRIES_API = 'https://restcountries.com/v3.1/all';

// Vietnam Province API
const VIETNAM_PROVINCES_API = 'https://provinces.open-api.vn/api/p/';
const VIETNAM_DISTRICTS_API = 'https://provinces.open-api.vn/api/d/';
const VIETNAM_WARDS_API = 'https://provinces.open-api.vn/api/w/';

class LocationService {
    constructor() {
        this.countriesCache = null;
        this.vietnamProvincesCache = null;
    }

    /**
     * Get all countries with phone codes
     * @returns {Promise<Array>} List of countries with name, code, dialCode
     */
    async getCountries() {
        if (this.countriesCache) {
            return this.countriesCache;
        }

        try {
            const response = await axios.get(COUNTRIES_API);
            const countries = response.data.map(country => ({
                name: country.name.common,
                nativeName: country.name.official,
                code: country.cca2, // ISO 2-letter code
                code3: country.cca3, // ISO 3-letter code
                dialCode: country.idd?.root ?
                    `${country.idd.root}${country.idd.suffixes?.[0] || ''}` : '',
                flag: country.flags?.svg || country.flags?.png || '',
                currencies: country.currencies,
                region: country.region,
                subregion: country.subregion
            })).sort((a, b) => a.name.localeCompare(b.name));

            this.countriesCache = countries;
            return countries;
        } catch (error) {
            console.error('Failed to fetch countries:', error);
            // Return fallback list with common countries
            return this.getFallbackCountries();
        }
    }

    /**
     * Get provinces/states for a specific country
     * Currently supports Vietnam, can be extended
     */
    async getProvinces(countryCode) {
        if (countryCode === 'VN' || countryCode === 'Vietnam') {
            return this.getVietnamProvinces();
        }

        // For other countries, return empty array
        // Can be extended with other country-specific APIs
        return [];
    }

    /**
     * Get Vietnam provinces
     */
    async getVietnamProvinces() {
        if (this.vietnamProvincesCache) {
            return this.vietnamProvincesCache;
        }

        try {
            const response = await axios.get(VIETNAM_PROVINCES_API);
            const provinces = response.data.map(p => ({
                code: p.code,
                name: p.name,
                nameEn: p.name_en || p.name,
                fullName: p.full_name || p.name,
                type: p.code_name
            }));

            this.vietnamProvincesCache = provinces;
            return provinces;
        } catch (error) {
            console.error('Failed to fetch Vietnam provinces:', error);
            return [];
        }
    }

    /**
     * Get districts for a province
     */
    async getDistricts(provinceCode, countryCode = 'VN') {
        if (countryCode === 'VN' || countryCode === 'Vietnam') {
            try {
                const response = await axios.get(`${VIETNAM_PROVINCES_API}${provinceCode}?depth=2`);
                return response.data.districts.map(d => ({
                    code: d.code,
                    name: d.name,
                    nameEn: d.name_en || d.name,
                    fullName: d.full_name || d.name,
                    provinceCode: provinceCode
                }));
            } catch (error) {
                console.error('Failed to fetch districts:', error);
                return [];
            }
        }

        return [];
    }

    /**
     * Get wards for a district
     */
    async getWards(districtCode, countryCode = 'VN') {
        if (countryCode === 'VN' || countryCode === 'Vietnam') {
            try {
                const response = await axios.get(`${VIETNAM_DISTRICTS_API}${districtCode}?depth=2`);
                return response.data.wards.map(w => ({
                    code: w.code,
                    name: w.name,
                    nameEn: w.name_en || w.name,
                    fullName: w.full_name || w.name,
                    districtCode: districtCode
                }));
            } catch (error) {
                console.error('Failed to fetch wards:', error);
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
